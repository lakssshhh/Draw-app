import { useEffect, useRef, useState } from "react";
import { Circle, Pencil, RectangleHorizontalIcon, Minus, Diamond, Copy, Check, Eraser } from "lucide-react";
import { Game } from "@/draw/Game";
import { StylePanel } from "@/components/StylePanel";
import { DownloadButton } from "@/components/DownloadButton";

export type Tool = "circle" | "rect" | "pencil" | "Minus" | "diamond" | "text" | "eraser";

export function Canvas({
    roomId,
    socket
}: {
    socket: WebSocket;
    roomId: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [game, setGame] = useState<Game>();
    const [selectedTool, setSelectedTool] = useState<Tool>("circle");

    useEffect(() => {
        game?.setTool(selectedTool);
    }, [selectedTool, game]);

    useEffect(() => {
        if (canvasRef.current) {
            const g = new Game(canvasRef.current, roomId, socket);
            setGame(g);
            return () => { g.destroy(); };
        }
    }, [canvasRef]);

    return (
        <div style={{ height: "100vh", overflow: "hidden" }}>
            <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight} />
            {/* ✅ Bug 2 fixed: roomId now passed down */}
            <Topbar setSelectedTool={setSelectedTool} selectedTool={selectedTool} roomId={roomId} game={game} />
            <StylePanel game={game} />
        </div>
    );
}

function Topbar({ selectedTool, setSelectedTool, roomId, game }: {
    selectedTool: Tool;
    setSelectedTool: (s: Tool) => void;
    roomId: string; // ✅ Bug 1 fixed: roomId added to type
    game: Game | undefined;
}) {
    const [copied, setCopied] = useState(false);

    const tools: { tool: Tool; icon: React.ReactNode; label: string }[] = [
        { tool: "pencil", icon: <Pencil size={18} />, label: "Pen" },
        { tool: "rect", icon: <RectangleHorizontalIcon size={18} />, label: "Rectangle" },
        { tool: "circle", icon: <Circle size={18} />, label: "Circle" },
        { tool: "Minus", icon: <Minus size={18} />, label: "Line" },
        { tool: "diamond", icon: <Diamond size={18} />, label: "Diamond" },
        { tool: "text", icon: <span className="font-bold text-sm">T</span>, label: "Text" },
        { tool: "eraser", icon: <Eraser size={18} />, label: "Eraser" },
    ];

    const copyRoomId = () => {
        navigator.clipboard.writeText(roomId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
            {/* Tool buttons */}
            <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl px-2 py-1.5 shadow-sm">
                {tools.map(({ tool, icon, label }) => (
                    <div key={tool} className="relative group">
                        <button
                            onClick={() => setSelectedTool(tool)}
                            className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors
                                ${selectedTool === tool
                                    ? "bg-blue-100 text-blue-600"
                                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                                }`}
                        >
                            {icon}
                        </button>
                        <span className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-0.5 text-xs bg-white border border-gray-200 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            {label}
                        </span>
                    </div>
                ))}
            </div>

            {roomId === "start" ? (
                <span className="rounded-xl bg-white px-3 py-2 text-xs text-gray-600 shadow-sm">Personal canvas</span>
            ) : (
                <button
                    onClick={copyRoomId}
                    className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-sm text-xs text-gray-500 hover:text-gray-800 transition-colors"
                >
                    {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    {copied ? "Copied!" : roomId}
                </button>
            )}

            <DownloadButton game={game} />
        </div>
    );
}