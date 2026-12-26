import { HTTP_BACKEND } from "@/config";
import axios from "axios";

export async function getExistingShapes(roomSlug: string) {
    const token = localStorage.getItem("token");
    if (!token) return [];

    // Step 1 — get the numeric room ID from the slug
    const roomRes = await axios.get(`${HTTP_BACKEND}/room/${roomSlug}`);
    const room = roomRes.data.room;

    if (!room) {
        return [];
    }

    // Step 2 — fetch chats using the numeric ID
    const res = await axios.get(`${HTTP_BACKEND}/chats/${room.id}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const messages = res.data.messages;

    const shapes = messages.map((x: { message: string }) => {
        const messageData = JSON.parse(x.message);
        return messageData.shape;
    });

    return shapes;
}