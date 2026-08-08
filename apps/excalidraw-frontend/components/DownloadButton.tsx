"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileDown, Image as ImageIcon } from "lucide-react";
import { Game } from "@/draw/Game";

export function DownloadButton({ game }: { game: Game | undefined }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const close = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, []);

    const download = (format: "png" | "json") => {
        if (!game) return;
        const filename = `drawing-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.${format}`;

        if (format === "png") {
            const link = document.createElement("a");
            link.href = game.exportImage();
            link.download = filename;
            link.click();
        } else {
            const blob = new Blob([game.exportJSON()], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            link.click();
            URL.revokeObjectURL(url);
        }
        setOpen(false);
    };

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-sm text-xs text-gray-500 hover:text-gray-800 transition-colors"
            >
                <Download size={14} />
                Save
            </button>

            {open && (
                <div className="absolute top-full right-0 mt-2 w-40 bg-white border border-gray-200 rounded-xl shadow-sm p-1 z-20">
                    <button
                        onClick={() => download("png")}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                        <ImageIcon size={14} />
                        Download PNG
                    </button>
                    <button
                        onClick={() => download("json")}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                        <FileDown size={14} />
                        Save project (JSON)
                    </button>
                </div>
            )}
        </div>
    );
}
