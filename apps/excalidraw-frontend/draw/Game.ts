import { Tool } from "@/components/Canvas";
import { getExistingShapes } from "./http";
import { Point } from "framer-motion/dom";

export type ShapeStyle = {
    strokeColor: string;
    backgroundColor: string; // "transparent" or a hex/rgba
    strokeWidth: number;     // 1 (thin), 2 (bold), 4 (extra bold)
    strokeStyle: "solid" | "dashed" | "dotted";
    roughness: number;       // 0 = architect, 1 = artist, 2 = cartoonist
    edges: "sharp" | "round";
    opacity: number;         // 0-100
};

const DEFAULT_STYLE: ShapeStyle = {
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    edges: "round",
    opacity: 100,
};

type BaseShape = { style: ShapeStyle; id?: string };

type Shape = BaseShape & (
    | { type: "rect"; x: number; y: number; width: number; height: number }
    | { type: "circle"; centerX: number; centerY: number; radius: number }
    | { type: "pencil"; points: Point[] }
    | { type: "Minus"; startX: number; startY: number; endX: number; endY: number }
    | { type: "diamond"; x: number; y: number; width: number; height: number }
    | { type: "text"; x: number; y: number; text: string }
);

const uid = () => crypto.randomUUID();

export class Game {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private existingShapes: Shape[];
    private roomId: string;
    private clicked: boolean;
    private startX = 0;
    private startY = 0;
    private selectedTool: Tool = "circle";
    private currentPath: Point[] = [];
    private scale: number = 1;
    private currentStyle: ShapeStyle = { ...DEFAULT_STYLE };
    private backgroundColor: string = "#1e1e1e";

    private getMouseCoords(e: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) / this.scale,
            y: (e.clientY - rect.top) / this.scale
        };
    }

    socket: WebSocket;

    constructor(canvas: HTMLCanvasElement, roomId: string, socket: WebSocket) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d")!;
        this.existingShapes = [];
        this.roomId = roomId;
        this.socket = socket;
        this.clicked = false;

        this.resizeCanvas();
        this.init();
        this.initHandlers();
        this.initMouseHandlers();

        window.addEventListener("resize", this.resizeHandler);
    }

    private resizeHandler = () => {
        this.resizeCanvas();
    };

    private resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        if (this.canvas.width !== rect.width || this.canvas.height !== rect.height) {
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
            this.clearCanvas();
        }
    }

    destroy() {
        window.removeEventListener("resize", this.resizeHandler);
        this.canvas.removeEventListener("mousedown", this.mouseDownHandler);
        this.canvas.removeEventListener("mouseup", this.mouseUpHandler);
        this.canvas.removeEventListener("mousemove", this.mouseMoveHandler);
        this.canvas.removeEventListener("wheel", this.wheelHandler);
    }

    setTool(tool: Tool) {
        this.selectedTool = tool;
    }

    // NEW: called by the StylePanel whenever the user changes any control
    setStyle(partial: Partial<ShapeStyle>) {
        this.currentStyle = { ...this.currentStyle, ...partial };
    }

    getStyle(): ShapeStyle {
        return this.currentStyle;
    }

    setBackgroundColor(color: string) {
        this.backgroundColor = color;
        this.clearCanvas();
        this.socket.send(JSON.stringify({
            type: "background",
            color,
            roomId: this.roomId
        }));
    }

    getBackgroundColor(): string {
        return this.backgroundColor;
    }

    exportImage(): string {
        return this.canvas.toDataURL("image/png");
    }

    exportJSON(): string {
        return JSON.stringify(this.existingShapes, null, 2);
    }

    // NEW: crude "layers" support — reorders the most recently added shape.
    // A real z-order UI needs shape selection, which this app doesn't have yet;
    // this operates on the last shape drawn so the panel isn't a no-op.
    reorderLastShape(action: "front" | "back" | "forward" | "backward") {
        const shapes = this.existingShapes;
        if (shapes.length < 2) return;
        const idx = shapes.length - 1;
        const shape = shapes[idx];
        shapes.splice(idx, 1);
        if (action === "front") shapes.push(shape);
        else if (action === "back") shapes.unshift(shape);
        else if (action === "forward") shapes.splice(Math.min(idx + 1, shapes.length), 0, shape);
        else shapes.splice(Math.max(idx - 1, 0), 0, shape);
        this.clearCanvas();
    }

    async init() {
        this.existingShapes = await getExistingShapes(this.roomId);
        this.clearCanvas();
    }

    initHandlers() {
        this.socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type == "chat") {
                const parsedShape = JSON.parse(message.message);
                this.existingShapes.push(parsedShape.shape);
                this.clearCanvas();
            } else if (message.type == "background") {
                this.backgroundColor = message.color;
                this.clearCanvas();
            } else if (message.type == "delete") {
                this.existingShapes = this.existingShapes.filter((s) => s.id !== message.shapeId);
                this.clearCanvas();
            }
        }
    }

    // NEW: applies a ShapeStyle to ctx before drawing a shape
    private applyStyle(style: ShapeStyle) {
        this.ctx.globalAlpha = style.opacity / 100;
        this.ctx.strokeStyle = style.strokeColor;
        this.ctx.fillStyle = style.backgroundColor;
        this.ctx.lineWidth = style.strokeWidth / this.scale;

        if (style.strokeStyle === "dashed") {
            this.ctx.setLineDash([8 / this.scale, 6 / this.scale]);
        } else if (style.strokeStyle === "dotted") {
            this.ctx.setLineDash([2 / this.scale, 5 / this.scale]);
        } else {
            this.ctx.setLineDash([]);
        }
    }

    // NEW: roughness -> jittered offset for a hand-drawn feel.
    // roughness 0 draws once (clean), 1-2 draw extra jittered passes.
    private jitter(style: ShapeStyle) {
        if (style.roughness === 0) return { dx: 0, dy: 0 };
        const magnitude = style.roughness * 1.2;
        return {
            dx: (Math.random() - 0.5) * magnitude,
            dy: (Math.random() - 0.5) * magnitude,
        };
    }

    private strokeAndMaybeFill(fill: boolean) {
        if (fill && this.ctx.fillStyle !== "transparent") this.ctx.fill();
        this.ctx.stroke();
    }

    private drawRect(x: number, y: number, width: number, height: number, style: ShapeStyle) {
        const passes = style.roughness === 0 ? 1 : style.roughness + 1;
        for (let p = 0; p < passes; p++) {
            const { dx, dy } = p === 0 ? { dx: 0, dy: 0 } : this.jitter(style);
            this.ctx.beginPath();
            if (style.edges === "round") {
                const r = Math.min(12, Math.abs(width) / 4, Math.abs(height) / 4);
                this.roundRectPath(x + dx, y + dy, width, height, r);
            } else {
                this.ctx.rect(x + dx, y + dy, width, height);
            }
            this.strokeAndMaybeFill(p === passes - 1);
        }
    }

    private roundRectPath(x: number, y: number, w: number, h: number, r: number) {
        const nx = w < 0 ? x + w : x;
        const ny = h < 0 ? y + h : y;
        const nw = Math.abs(w);
        const nh = Math.abs(h);
        this.ctx.moveTo(nx + r, ny);
        this.ctx.arcTo(nx + nw, ny, nx + nw, ny + nh, r);
        this.ctx.arcTo(nx + nw, ny + nh, nx, ny + nh, r);
        this.ctx.arcTo(nx, ny + nh, nx, ny, r);
        this.ctx.arcTo(nx, ny, nx + nw, ny, r);
        this.ctx.closePath();
    }

    private drawCircle(centerX: number, centerY: number, radius: number, style: ShapeStyle) {
        const passes = style.roughness === 0 ? 1 : style.roughness + 1;
        for (let p = 0; p < passes; p++) {
            const { dx, dy } = p === 0 ? { dx: 0, dy: 0 } : this.jitter(style);
            this.ctx.beginPath();
            this.ctx.arc(centerX + dx, centerY + dy, Math.abs(radius), 0, Math.PI * 2);
            this.strokeAndMaybeFill(p === passes - 1);
        }
    }

    private drawDiamond(x: number, y: number, width: number, height: number, style: ShapeStyle) {
        const passes = style.roughness === 0 ? 1 : style.roughness + 1;
        for (let p = 0; p < passes; p++) {
            const { dx, dy } = p === 0 ? { dx: 0, dy: 0 } : this.jitter(style);
            this.ctx.beginPath();
            this.ctx.moveTo(x + width / 2 + dx, y + dy);
            this.ctx.lineTo(x + width + dx, y + height / 2 + dy);
            this.ctx.lineTo(x + width / 2 + dx, y + height + dy);
            this.ctx.lineTo(x + dx, y + height / 2 + dy);
            this.ctx.closePath();
            this.strokeAndMaybeFill(p === passes - 1);
        }
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = this.backgroundColor;
        this.ctx.globalAlpha = 1;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        this.ctx.scale(this.scale, this.scale);

        this.existingShapes.forEach((shape) => {
            const style = shape.style ?? DEFAULT_STYLE;
            this.applyStyle(style);

            if (shape.type === "rect") {
                this.drawRect(shape.x, shape.y, shape.width, shape.height, style);
            } else if (shape.type === "circle") {
                this.drawCircle(shape.centerX, shape.centerY, shape.radius, style);
            } else if (shape.type === "pencil") {
                if (shape.points.length === 0) return;
                this.ctx.beginPath();
                this.ctx.moveTo(shape.points[0].x, shape.points[0].y);
                for (let i = 1; i < shape.points.length; i++) {
                    this.ctx.lineTo(shape.points[i].x, shape.points[i].y);
                }
                this.ctx.stroke();
            } else if (shape.type === "Minus") {
                this.ctx.beginPath();
                this.ctx.moveTo(shape.startX, shape.startY);
                this.ctx.lineTo(shape.endX, shape.endY);
                this.ctx.stroke();
            } else if (shape.type === "diamond") {
                this.drawDiamond(shape.x, shape.y, shape.width, shape.height, style);
            } else if (shape.type === "text") {
                this.ctx.globalAlpha = style.opacity / 100;
                this.ctx.fillStyle = style.strokeColor;
                this.ctx.font = "20px Arial";
                this.ctx.textBaseline = "top";
                this.ctx.fillText(shape.text, shape.x, shape.y);
            }
            this.ctx.setLineDash([]);
        });
        this.ctx.restore();
        this.ctx.globalAlpha = 1;
    }

    private spawnTextInput(worldX: number, worldY: number, clientX: number, clientY: number) {
        const input = document.createElement("input");
        input.type = "text";
        input.style.position = "fixed";
        input.style.left = `${clientX}px`;
        input.style.top = `${clientY}px`;
        input.style.background = "transparent";
        input.style.color = this.currentStyle.strokeColor;
        input.style.border = "1px dashed rgba(255, 255, 255, 0.5)";
        input.style.outline = "none";
        input.style.font = `${20 * this.scale}px Arial`;
        input.style.padding = "0px";
        input.style.margin = "0px";
        input.style.zIndex = "1000";

        document.body.appendChild(input);
        setTimeout(() => input.focus(), 0);

        const commitText = () => {
            const text = input.value.trim();
            if (text) {
                const shape: Shape = {
                    type: "text",
                    id: uid(),
                    x: worldX,
                    y: worldY,
                    text: text,
                    style: { ...this.currentStyle },
                };
                this.existingShapes.push(shape);
                this.clearCanvas();
                this.socket.send(JSON.stringify({
                    type: "chat",
                    message: JSON.stringify({ shape }),
                    roomId: this.roomId
                }));
            }
            if (document.body.contains(input)) {
                document.body.removeChild(input);
            }
        };

        input.addEventListener("blur", commitText);
        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                input.blur();
            }
        });
    }

    private distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        const cx = x1 + t * dx;
        const cy = y1 + t * dy;
        return Math.hypot(px - cx, py - cy);
    }

    private hitTest(shape: Shape, x: number, y: number) {
        const tol = 8 / this.scale;
        switch (shape.type) {
            case "rect": {
                const minX = Math.min(shape.x, shape.x + shape.width);
                const maxX = Math.max(shape.x, shape.x + shape.width);
                const minY = Math.min(shape.y, shape.y + shape.height);
                const maxY = Math.max(shape.y, shape.y + shape.height);
                return x >= minX - tol && x <= maxX + tol && y >= minY - tol && y <= maxY + tol;
            }
            case "circle": {
                return Math.hypot(x - shape.centerX, y - shape.centerY) <= Math.abs(shape.radius) + tol;
            }
            case "pencil": {
                if (shape.points.length === 0) return false;
                for (let i = 0; i < shape.points.length - 1; i++) {
                    if (this.distToSegment(x, y, shape.points[i].x, shape.points[i].y, shape.points[i + 1].x, shape.points[i + 1].y) <= tol) {
                        return true;
                    }
                }
                return false;
            }
            case "Minus": {
                return this.distToSegment(x, y, shape.startX, shape.startY, shape.endX, shape.endY) <= tol;
            }
            case "diamond": {
                const minX = Math.min(shape.x, shape.x + shape.width);
                const maxX = Math.max(shape.x, shape.x + shape.width);
                const minY = Math.min(shape.y, shape.y + shape.height);
                const maxY = Math.max(shape.y, shape.y + shape.height);
                return x >= minX - tol && x <= maxX + tol && y >= minY - tol && y <= maxY + tol;
            }
            case "text": {
                const w = shape.text.length * 10;
                return x >= shape.x - tol && x <= shape.x + w + tol && y >= shape.y - tol && y <= shape.y + 24 + tol;
            }
        }
    }

    private eraseAt(x: number, y: number) {
        const removed: Shape[] = [];
        for (let i = this.existingShapes.length - 1; i >= 0; i--) {
            if (this.hitTest(this.existingShapes[i], x, y)) {
                removed.push(this.existingShapes[i]);
                this.existingShapes.splice(i, 1);
            }
        }
        if (removed.length === 0) return;
        this.clearCanvas();
        removed.forEach((shape) => {
            this.socket.send(JSON.stringify({
                type: "delete",
                shapeId: shape.id,
                roomId: this.roomId
            }));
        });
    }

    mouseDownHandler = (e: MouseEvent) => {
        const { x, y } = this.getMouseCoords(e);

        if (this.selectedTool === "text") {
            this.spawnTextInput(x, y, e.clientX, e.clientY);
            return;
        }

        if (this.selectedTool === "eraser") {
            this.clicked = true;
            this.eraseAt(x, y);
            return;
        }

        this.clicked = true;
        this.startX = x;
        this.startY = y;

        if (this.selectedTool === "pencil") {
            this.currentPath = [{ x, y }];
        }
    }

    mouseUpHandler = (e: MouseEvent) => {
        if (!this.clicked) return;
        this.clicked = false;

        const { x, y } = this.getMouseCoords(e);
        const width = x - this.startX;
        const height = y - this.startY;
        const style = { ...this.currentStyle };

        let shape: Shape | null = null;

        if (this.selectedTool === "rect") {
            shape = { type: "rect", id: uid(), x: this.startX, y: this.startY, height, width, style };
        } else if (this.selectedTool === "circle") {
            const radius = Math.max(width, height) / 2;
            shape = {
                type: "circle",
                id: uid(),
                radius: radius,
                centerX: this.startX + radius,
                centerY: this.startY + radius,
                style,
            };
        } else if (this.selectedTool === "pencil") {
            shape = { type: "pencil", id: uid(), points: [...this.currentPath], style };
            this.currentPath = [];
        } else if (this.selectedTool === "Minus") {
            shape = { type: "Minus", id: uid(), startX: this.startX, startY: this.startY, endX: x, endY: y, style };
        } else if (this.selectedTool === "diamond") {
            shape = { type: "diamond", id: uid(), x: this.startX, y: this.startY, width: width, height: height, style };
        }

        if (!shape) return;

        this.existingShapes.push(shape);
        this.clearCanvas();

        this.socket.send(JSON.stringify({
            type: "chat",
            message: JSON.stringify({ shape }),
            roomId: this.roomId
        }));
    }

    mouseMoveHandler = (e: MouseEvent) => {
        if (this.clicked) {
            const { x, y } = this.getMouseCoords(e);

            if (this.selectedTool === "eraser") {
                this.eraseAt(x, y);
                return;
            }

            const width = x - this.startX;
            const height = y - this.startY;
            const style = this.currentStyle;

            this.clearCanvas();
            this.ctx.save();
            this.ctx.scale(this.scale, this.scale);
            this.applyStyle(style);

            if (this.selectedTool === "rect") {
                this.drawRect(this.startX, this.startY, width, height, style);
            } else if (this.selectedTool === "circle") {
                const radius = Math.max(width, height) / 2;
                this.drawCircle(this.startX + radius, this.startY + radius, radius, style);
            } else if (this.selectedTool === "pencil") {
                this.currentPath.push({ x, y });
                this.ctx.beginPath();
                this.ctx.moveTo(this.currentPath[0].x, this.currentPath[0].y);
                for (let i = 1; i < this.currentPath.length; i++) {
                    this.ctx.lineTo(this.currentPath[i].x, this.currentPath[i].y);
                }
                this.ctx.stroke();
            } else if (this.selectedTool === "Minus") {
                this.ctx.beginPath();
                this.ctx.moveTo(this.startX, this.startY);
                this.ctx.lineTo(x, y);
                this.ctx.stroke();
            } else if (this.selectedTool === "diamond") {
                this.drawDiamond(this.startX, this.startY, width, height, style);
            }
            this.ctx.restore();
        }
    }

    wheelHandler = (e: WheelEvent) => {
        e.preventDefault();
        if (e.deltaY < 0) {
            this.scale *= 1.1;
        } else {
            this.scale /= 1.1;
        }
        this.clearCanvas();
    }

    initMouseHandlers() {
        this.canvas.addEventListener("mousedown", this.mouseDownHandler);
        this.canvas.addEventListener("mouseup", this.mouseUpHandler);
        this.canvas.addEventListener("mousemove", this.mouseMoveHandler);
        this.canvas.addEventListener("wheel", this.wheelHandler, { passive: false });
    }
}