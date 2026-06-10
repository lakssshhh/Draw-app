import { initDraw } from "@/draw";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "./Icons";
import { Circle, Pencil, RectangleHorizontalIcon,Minus, Diamond } from "lucide-react";
import { Game } from "@/draw/Game";

export type Tool = "circle" | "rect" | "pencil" | "Minus" | "diamond" | "text";

export function Canvas({
    roomId,
    socket
}: {
    socket: WebSocket;
    roomId: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [game, setGame] = useState<Game>();
    const [selectedTool, setSelectedTool] = useState<Tool>("circle")

    useEffect(() => {
        game?.setTool(selectedTool);
    }, [selectedTool, game]);

    useEffect(() => {

        if (canvasRef.current) {
            const g = new Game(canvasRef.current, roomId, socket);
            setGame(g);

            return () => {
                g.destroy();
            }
        }


    }, [canvasRef]);

    return <div style={{
        height: "100vh",
        overflow: "hidden"
    }}>
        <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight}></canvas>
        <Topbar setSelectedTool={setSelectedTool} selectedTool={selectedTool} />
    </div>
}
function Topbar({ selectedTool, setSelectedTool }: {
    selectedTool: Tool,
    setSelectedTool: (s: Tool) => void
}) {
    const tools: { tool: Tool; icon: React.ReactNode; label: string }[] = [
        { tool: "pencil", icon: <Pencil size={18} />, label: "Pen" },
        { tool: "rect", icon: <RectangleHorizontalIcon size={18} />, label: "Rectangle" },
        { tool: "circle", icon: <Circle size={18} />, label: "Circle" },
        { tool: "Minus", icon: <Minus size={18} />, label: "Line" },
        { tool: "diamond", icon: <Diamond size={18} />, label: "Diamond" },
        { tool: "text", icon: <span className="font-bold">T</span>, label: "Text" },
    ];
  return (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-10">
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
        </div>
    );
}