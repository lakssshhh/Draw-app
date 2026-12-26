import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '@repo/backend-common/types';
import { middleware } from './middleware';
import { CreateUserSchema, SignInUserSchema, CreateRoomSchema } from "@repo/common/types";
import { prismaClient } from '@repo/db/client';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors({ origin: "https://draw-app-frontend-bice.vercel.app" }));

app.post("/signup", async (req, res) => {
    const parsedData = CreateUserSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.status(400).json({ error: "Invalid input" });
        return;
    }
    try {
        const user = await prismaClient.user.create({
            data: {
                email: parsedData.data.username,
                password: parsedData.data.password,
                name: parsedData.data.name
            }
        });
        const token = jwt.sign({ userId: user.id }, JWT_SECRET);
        res.json({ token });
    } catch (error) {
        res.status(500).json({ error: "User already exists or error creating user" });
    }
});

app.post("/signin", async (req, res) => {
    const parsedData = SignInUserSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.status(400).json({ error: "Invalid input" });
        return;
    }
    const user = await prismaClient.user.findFirst({
        where: {
            email: parsedData.data.username,
            password: parsedData.data.password
        }
    });
    if (!user) {
        res.status(403).json({ error: "Invalid credentials" });
        return;
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    res.json({ token });
});

app.post("/room", middleware, async (req, res) => {
    const parsedData = CreateRoomSchema.safeParse(req.body);

    if (!parsedData.success) {
        return res.status(400).json({ error: "Invalid input" });
    }

    const existingRoom = await prismaClient.room.findUnique({
        where: {
            SLUG: parsedData.data.name
        }
    });

    if (existingRoom) {
        return res.json({
            roomID: existingRoom.id
        });
    }

    const room = await prismaClient.room.create({
        data: {
            SLUG: parsedData.data.name,
            adminId: req.userId!
        }
    });

    res.json({
        roomID: room.id
    });
});
app.get("/chats/:roomId", middleware, async (req, res) => {
    try {
        const roomId = Number(req.params.roomId);
        const messages = await prismaClient.chat.findMany({
            where: {
                roomId,
                OR: [
                    { userId: req.userId! },
                    { room: { SLUG: { not: "start" } } }
                ]
            },
            orderBy: { id: "desc" },
            take: 1000
        });
        res.json({ messages });
    } catch (e) {
        res.json({ messages: [] });
    }
});

app.get("/room/:slug", async (req, res) => {
    const slug = req.params.slug;
    const room = await prismaClient.room.findFirst({
        where: { SLUG: slug }
    });
    res.json({ room });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
    console.log(`HTTP backend running on port ${PORT}`);
});