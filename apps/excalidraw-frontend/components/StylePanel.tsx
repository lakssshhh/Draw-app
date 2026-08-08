import { useState } from "react";
import { Game, ShapeStyle } from "@/draw/Game";

const STROKE_COLORS = ["#1e1e1e", "#e03131", "#2f9e44", "#1971c2", "#f08c00"];
const BG_COLORS = ["transparent", "#ffc9c9", "#b2f2bb", "#a5d8ff", "#ffec99"];
const CANVAS_BG_COLORS = ["#1e1e1e", "#ffffff", "#f08c00", "#2f9e44", "#1971c2", "#e03131", "#ffec99", "#a5d8ff"];

export function StylePanel({ game }: { game: Game | undefined }) {
    const [style, setStyle] = useState<ShapeStyle>(
        game?.getStyle() ?? {
            strokeColor: "#1e1e1e",
            backgroundColor: "transparent",
            strokeWidth: 2,
            strokeStyle: "solid",
            roughness: 1,
            edges: "round",
            opacity: 100,
        }
    );
    const [bgColor, setBgColor] = useState<string>(game?.getBackgroundColor() ?? "#1e1e1e");
    const [lastFillColor, setLastFillColor] = useState<string>(() => {
        const c = game?.getStyle()?.backgroundColor;
        return c && c !== "transparent" ? c : "#1971c2";
    });

    const fillEnabled = style.backgroundColor !== "transparent";

    const update = (partial: Partial<ShapeStyle>) => {
        const next = { ...style, ...partial };
        setStyle(next);
        if (partial.backgroundColor && partial.backgroundColor !== "transparent") {
            setLastFillColor(partial.backgroundColor);
        }
        game?.setStyle(partial);
    };

    const updateBackgroundColor = (c: string) => {
        setBgColor(c);
        game?.setBackgroundColor(c);
    };

    return (
        <div className="fixed top-20 left-3 z-10 w-52 bg-white border border-gray-200 rounded-xl shadow-sm p-3 flex flex-col gap-4 text-xs text-gray-500">
            {/* Canvas background */}
            <section>
                <p className="mb-1.5 font-medium">Canvas background</p>
                <div className="flex gap-1.5">
                    {CANVAS_BG_COLORS.map((c) => (
                        <button
                            key={c}
                            onClick={() => updateBackgroundColor(c)}
                            className={`w-6 h-6 rounded-md border-2 ${bgColor === c ? "border-blue-500" : "border-gray-200"}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
            </section>
            {/* Stroke */}
            <section>
                <p className="mb-1.5 font-medium">Stroke</p>
                <div className="flex gap-1.5">
                    {STROKE_COLORS.map((c) => (
                        <button
                            key={c}
                            onClick={() => update({ strokeColor: c })}
                            className={`w-6 h-6 rounded-md border-2 ${style.strokeColor === c ? "border-blue-500" : "border-transparent"}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
            </section>

            {/* Fill */}
            <section>
                <p className="mb-1.5 font-medium">Fill</p>
                <div className="flex items-center gap-1.5 mb-1.5">
                    <button
                        onClick={() => update({ backgroundColor: fillEnabled ? "transparent" : lastFillColor })}
                        className={`flex-1 h-8 rounded-md text-xs font-medium ${fillEnabled ? "bg-blue-100 text-blue-600" : "bg-gray-50 text-gray-400 hover:bg-gray-100"}`}
                    >
                        Fill {fillEnabled ? "On" : "Off"}
                    </button>
                    <input
                        type="color"
                        value={fillEnabled ? style.backgroundColor : lastFillColor}
                        onChange={(e) => update({ backgroundColor: e.target.value })}
                        className="w-8 h-8 rounded-md border border-gray-200 cursor-pointer"
                        title="Custom fill color"
                    />
                </div>
                <div className="flex gap-1.5">
                    {BG_COLORS.map((c) => (
                        <button
                            key={c}
                            onClick={() => update({ backgroundColor: c })}
                            className={`w-6 h-6 rounded-md border-2 ${style.backgroundColor === c ? "border-blue-500" : "border-gray-200"}`}
                            style={{
                                backgroundColor: c === "transparent" ? "#fff" : c,
                                backgroundImage: c === "transparent"
                                    ? "linear-gradient(45deg, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%), linear-gradient(45deg, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%)"
                                    : undefined,
                                backgroundSize: c === "transparent" ? "6px 6px" : undefined,
                                backgroundPosition: c === "transparent" ? "0 0, 3px 3px" : undefined,
                            }}
                        />
                    ))}
                </div>
            </section>

            {/* Stroke width */}
            <section>
                <p className="mb-1.5 font-medium">Stroke width</p>
                <div className="flex gap-1.5">
                    {[1, 2, 4].map((w) => (
                        <button
                            key={w}
                            onClick={() => update({ strokeWidth: w })}
                            className={`flex-1 h-8 rounded-md flex items-center justify-center ${style.strokeWidth === w ? "bg-blue-100" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                            <div style={{ height: w, width: 16, backgroundColor: "#4b5563", borderRadius: 2 }} />
                        </button>
                    ))}
                </div>
            </section>

            {/* Stroke style */}
            <section>
                <p className="mb-1.5 font-medium">Stroke style</p>
                <div className="flex gap-1.5">
                    {(["solid", "dashed", "dotted"] as const).map((s) => (
                        <button
                            key={s}
                            onClick={() => update({ strokeStyle: s })}
                            className={`flex-1 h-8 rounded-md flex items-center justify-center ${style.strokeStyle === s ? "bg-blue-100" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                            <svg width="20" height="2">
                                <line
                                    x1="0" y1="1" x2="20" y2="1"
                                    stroke="#4b5563" strokeWidth="2"
                                    strokeDasharray={s === "dashed" ? "5,3" : s === "dotted" ? "1,3" : undefined}
                                />
                            </svg>
                        </button>
                    ))}
                </div>
            </section>

            {/* Sloppiness */}
            <section>
                <p className="mb-1.5 font-medium">Sloppiness</p>
                <div className="flex gap-1.5">
                    {[0, 1, 2].map((r) => (
                        <button
                            key={r}
                            onClick={() => update({ roughness: r })}
                            className={`flex-1 h-8 rounded-md flex items-center justify-center ${style.roughness === r ? "bg-blue-100" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                            <svg width="20" height="12" viewBox="0 0 20 12">
                                <path
                                    d={r === 0 ? "M1,6 Q10,6 19,6" : r === 1 ? "M1,8 Q6,2 10,6 T19,4" : "M1,9 Q4,1 8,7 T15,2 T19,7"}
                                    stroke="#4b5563" strokeWidth="1.5" fill="none"
                                />
                            </svg>
                        </button>
                    ))}
                </div>
            </section>

            {/* Edges */}
            <section>
                <p className="mb-1.5 font-medium">Edges</p>
                <div className="flex gap-1.5">
                    {(["sharp", "round"] as const).map((e) => (
                        <button
                            key={e}
                            onClick={() => update({ edges: e })}
                            className={`flex-1 h-8 rounded-md flex items-center justify-center ${style.edges === e ? "bg-blue-100" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                            <div
                                className="w-4 h-4 border-2 border-gray-600"
                                style={{ borderRadius: e === "round" ? 4 : 0 }}
                            />
                        </button>
                    ))}
                </div>
            </section>

            {/* Opacity */}
            <section>
                <p className="mb-1.5 font-medium">Opacity</p>
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={style.opacity}
                    onChange={(e) => update({ opacity: Number(e.target.value) })}
                    className="w-full accent-blue-500"
                />
                <div className="flex justify-between mt-0.5">
                    <span>0</span>
                    <span>100</span>
                </div>
            </section>

            {/* Layers */}
            <section>
                <p className="mb-1.5 font-medium">Layers</p>
                <div className="flex gap-1.5">
                    <button onClick={() => game?.reorderLastShape("back")} className="flex-1 h-8 rounded-md bg-gray-50 hover:bg-gray-100 flex items-center justify-center">↓⎯</button>
                    <button onClick={() => game?.reorderLastShape("backward")} className="flex-1 h-8 rounded-md bg-gray-50 hover:bg-gray-100 flex items-center justify-center">↓</button>
                    <button onClick={() => game?.reorderLastShape("forward")} className="flex-1 h-8 rounded-md bg-gray-50 hover:bg-gray-100 flex items-center justify-center">↑</button>
                    <button onClick={() => game?.reorderLastShape("front")} className="flex-1 h-8 rounded-md bg-gray-50 hover:bg-gray-100 flex items-center justify-center">↑⎯</button>
                </div>
            </section>
        </div>
    );
}