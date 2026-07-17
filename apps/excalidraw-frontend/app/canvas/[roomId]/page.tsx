"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { RoomCanvas } from "@/components/RoomCanvas";

export default function CanvasPage({ params }: { params: Promise<{ roomId: string }> }) {
    const { roomId } = use(params);
    const [joined, setJoined] = useState(!!roomId);
    const [inputId, setInputId] = useState(roomId || "");
    const router = useRouter();

    if (!joined) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 w-full max-w-md flex flex-col gap-6">
                    <div>
                        <h1 className="text-white text-2xl font-semibold">Join a Room</h1>
                        <p className="text-zinc-400 text-sm mt-1">Enter a room ID to collaborate in real-time</p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <input
                            type="text"
                            placeholder="Enter room ID..."
                            value={inputId}
                            onChange={(e) => setInputId(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && inputId.trim() && router.push(`/canvas/${inputId.trim()}`)}
                            className="bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-colors placeholder:text-zinc-500"
                        />
                        <button
                            onClick={() => {
                                if (inputId.trim()) {
                                    if (inputId.trim() === roomId) {
                                        setJoined(true);
                                    } else {
                                        router.push(`/canvas/${inputId.trim()}`);
                                    }
                                }
                            }}
                            disabled={!inputId.trim()}
                            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-colors"
                        >
                            Join Room
                        </button>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-px bg-zinc-800" />
                        <span className="text-zinc-500 text-xs">or</span>
                        <div className="flex-1 h-px bg-zinc-800" />
                    </div>
                    <button
                        onClick={() => {
                            const newRoomId = Math.random().toString(36).substring(2, 9);
                            router.push(`/canvas/${newRoomId}`);
                        }}
                        className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white rounded-xl py-3 text-sm font-medium transition-colors"
                    >
                        Create New Room
                    </button>
                </div>
            </div>
        );
    }

    return <RoomCanvas roomId={roomId} />;
}