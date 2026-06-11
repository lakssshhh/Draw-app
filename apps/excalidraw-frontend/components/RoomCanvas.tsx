"use client";

import { WS_BACKEND, HTTP_BACKEND } from "@/config";
import { useEffect, useState } from "react";
import { Canvas } from "./Canvas";
import axios from "axios";

export function RoomCanvas({ roomId }: { roomId: string }) {
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            window.location.href = "/signin";
            return;
        }

        // Keep a reference to the socket outside the async block for synchronous cleanup access
        let ws: WebSocket | null = null;

        const init = async () => {
            try {
                // 1. Join room via HTTP
                await axios.post(
                    `${HTTP_BACKEND}/room`,
                    { name: roomId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                // 2. Initialize WebSocket connection
                ws = new WebSocket(`${WS_BACKEND}?token=${token}`);

                ws.onopen = () => {
                    setSocket(ws);
                    ws?.send(
                        JSON.stringify({
                            type: "join_room",
                            roomId,
                        })
                    );
                };

                ws.onerror = () => {
                    setError("WebSocket connection failed.");
                };
                
            } catch (e) {
                setError("Failed to connect. Please sign in again.");
            }
        };

        init();

        // ✅ Proper synchronous cleanup function recognized by React
        return () => {
            if (ws) {
                ws.close();
            }
        };
    }, [roomId]);

    if (error) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-400 text-sm mb-4">{error}</p>
                    <a href="/signin" className="text-blue-400 text-sm underline">
                        Sign in again
                    </a>
                </div>
            </div>
        );
    }

    if (!socket) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <p className="text-zinc-400 text-sm animate-pulse">
                    Connecting to room...
                </p>
            </div>
        );
    }

    return <Canvas roomId={roomId} socket={socket} />;
}