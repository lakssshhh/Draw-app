import { WebSocket, WebSocketServer } from 'ws';
import jwt from "jsonwebtoken";
import { JWT_SECRET } from '@repo/backend-common/types';
import { prismaClient } from "@repo/db/client";

const PORT = Number(process.env.PORT) || 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`WS backend running on port ${PORT}`);

interface User {
    ws: WebSocket;
    rooms: string[];
    userId: string;
}

const users: User[] = [];

function checkUser(token: string): string | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (typeof decoded === "string" || !decoded || !decoded.userId) {
            return null;
        }
        return decoded.userId;
    } catch (e) {
        return null;
    }
}

wss.on('connection', function connection(ws, request) {
    const url = request.url;
    if (!url) {
        return;
    }

    const queryParams = new URLSearchParams(url.split('?')[1]);
    const token = queryParams.get('token') || "";
    const userId = checkUser(token);

    if (!userId) {
        ws.close();
        return;
    }

    users.push({ userId, rooms: [], ws });

    ws.on('message', async function message(data) {
        let parsedData;
        if (typeof data !== "string") {
            parsedData = JSON.parse(data.toString());
        } else {
            parsedData = JSON.parse(data);
        }

        const roomSlug = parsedData?.roomId;
        if (typeof roomSlug !== "string") return;

        const isRecipient = (user: User) =>
            user.rooms.includes(roomSlug) && (roomSlug !== "start" || user.userId === userId);

        if (parsedData.type === "join_room") {
            const user = users.find(x => x.ws === ws);
            user?.rooms.push(parsedData.roomId);
        }

        if (parsedData.type === "leave_room") {
            const user = users.find(x => x.ws === ws);
            if (!user) return;
            user.rooms = user.rooms.filter(x => x !== parsedData.roomId);
        }

        if (parsedData.type === "chat") {
            const message = parsedData.message;

            const room = await prismaClient.room.findFirst({
                where: { SLUG: roomSlug }
            });

            if (!room) return;

            await prismaClient.chat.create({
                data: {
                    roomId: room.id,
                    message,
                    userId
                }
            });

            users.filter(isRecipient).forEach(user => {
                user.ws.send(JSON.stringify({
                    type: "chat",
                    message,
                    roomId: roomSlug
                }));
            });
        }

        if (parsedData.type === "background") {

            users.filter(isRecipient).forEach(user => {
                user.ws.send(JSON.stringify({
                    type: "background",
                    color: parsedData.color,
                    roomId: roomSlug
                }));
            });
        }

        if (parsedData.type === "delete") {

            const room = await prismaClient.room.findFirst({
                where: { SLUG: roomSlug }
            });

            if (room) {
                const chats = await prismaClient.chat.findMany({
                    where: {
                        roomId: room.id,
                        ...(roomSlug === "start" ? { userId } : {})
                    }
                });
                const target = chats.find((c) => {
                    try {
                        return JSON.parse(c.message)?.shape?.id === parsedData.shapeId;
                    } catch {
                        return false;
                    }
                });
                if (target) {
                    await prismaClient.chat.delete({ where: { id: target.id } });
                }
            }

            users.filter(isRecipient).forEach(user => {
                user.ws.send(JSON.stringify({
                    type: "delete",
                    shapeId: parsedData.shapeId,
                    roomId: roomSlug
                }));
            });
        }
    });

    ws.on('close', () => {
        const index = users.findIndex(x => x.ws === ws);
        if (index !== -1) {
            users.splice(index, 1);
        }
    });
});