"use client";

import { WS_BACKEND } from "@/config";
import { useEffect, useState } from "react";
import { Canvas } from "./Canvas";

export function RoomCanvas({ roomId }: { roomId: string }) {
    const [socket, setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        const token = localStorage.getItem("token") ?? "";

        const ws = new WebSocket(`${WS_BACKEND}?token=${token}`);

        ws.onopen = () => {
            setSocket(ws);
            const data = JSON.stringify({
                type: "join_room",
                roomId
            });
            console.log(data);
            ws.send(data);
        };

        return () => {
            ws.close();
        };

    }, [roomId]);

    if (!socket) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <p className="text-zinc-400 text-sm animate-pulse">Connecting to room...</p>
            </div>
        );
    }

    return <Canvas roomId={roomId} socket={socket} />;
}