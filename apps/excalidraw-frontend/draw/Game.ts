import { Tool } from "@/components/Canvas";
import { getExistingShapes } from "./http";
import { Point } from "framer-motion/dom";

type Shape = {
    type: "rect";
    x: number;
    y: number;
    width: number;
    height: number;
} | {
    type: "circle";
    centerX: number;
    centerY: number;
    radius: number;
} | {
    type: "pencil";
    points: Point[];
} | {
    type: "Minus";
    startX: number;
    startY: number;
    endX: number;
    endY: number;
} | {
    type: "diamond";
    x: number;
    y: number;
    width: number;
    height: number;
} | {
    type: "text";
    x: number;
    y: number;
    text: string;
}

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

    setTool(tool: "circle" | "pencil" | "rect" | "Minus" | "diamond" | "text") {
        this.selectedTool = tool;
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
            }
        }
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = "rgba(0, 0, 0)";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.save();
        this.ctx.scale(this.scale, this.scale);
        this.ctx.lineWidth = 2 / this.scale;

        this.existingShapes.forEach((shape) => {
            if (shape.type === "rect") {
                this.ctx.strokeStyle = "rgba(255, 255, 255)";
                this.ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
            } else if (shape.type === "circle") {
                this.ctx.beginPath();
                this.ctx.arc(shape.centerX, shape.centerY, Math.abs(shape.radius), 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.closePath();                
            } else if (shape.type === "pencil") {
                if (shape.points.length === 0) return; 
                this.ctx.beginPath();
                this.ctx.moveTo(shape.points[0].x, shape.points[0].y);
                for (let i = 1; i < shape.points.length; i++) {
                    this.ctx.lineTo(shape.points[i].x, shape.points[i].y);
                }
                this.ctx.stroke();
                this.ctx.closePath();
            } else if (shape.type === "Minus") {
                this.ctx.beginPath();
                this.ctx.moveTo(shape.startX, shape.startY);
                this.ctx.lineTo(shape.endX, shape.endY);
                this.ctx.stroke();
                this.ctx.closePath();
            } else if (shape.type === "diamond") {
                this.ctx.beginPath();
                this.ctx.moveTo(shape.x + shape.width / 2, shape.y);
                this.ctx.lineTo(shape.x + shape.width, shape.y + shape.height / 2);
                this.ctx.lineTo(shape.x + shape.width / 2, shape.y + shape.height);
                this.ctx.lineTo(shape.x, shape.y + shape.height / 2);
                this.ctx.closePath();
                this.ctx.stroke();
            } else if (shape.type === "text") {
                this.ctx.fillStyle = "rgba(255, 255, 255)";
                this.ctx.font = "20px Arial";
                this.ctx.textBaseline = "top";
                this.ctx.fillText(shape.text, shape.x, shape.y);
            }
        });
        this.ctx.restore();
    }

    private spawnTextInput(worldX: number, worldY: number, clientX: number, clientY: number) {
        const input = document.createElement("input");
        input.type = "text";
        input.style.position = "fixed";
        input.style.left = `${clientX}px`;
        input.style.top = `${clientY}px`;
        input.style.background = "transparent";
        input.style.color = "white";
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
                    x: worldX,
                    y: worldY,
                    text: text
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

    mouseDownHandler = (e: MouseEvent) => {
        const { x, y } = this.getMouseCoords(e);
        
        if (this.selectedTool === "text") {
            this.spawnTextInput(x, y, e.clientX, e.clientY);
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

        let shape: Shape | null = null;
        
        if (this.selectedTool === "rect") {
            shape = {
                type: "rect",
                x: this.startX,
                y: this.startY,
                height,
                width
            };
        } else if (this.selectedTool === "circle") {
            const radius = Math.max(width, height) / 2;
            shape = {
                type: "circle",
                radius: radius,
                centerX: this.startX + radius,
                centerY: this.startY + radius,
            };
        } else if (this.selectedTool === "pencil") {
            shape = {
                type: "pencil",
                points: [...this.currentPath]
            };
            this.currentPath = [];
        } else if (this.selectedTool === "Minus") {
            shape = {
                type: "Minus",
                startX: this.startX,
                startY: this.startY,
                endX: x,
                endY: y
            };
        } else if (this.selectedTool === "diamond") {
            shape = {
                type: "diamond",
                x: this.startX,
                y: this.startY,
                width: width,
                height: height
            };
        }

        if (!shape) return;

        this.existingShapes.push(shape);

        this.socket.send(JSON.stringify({
            type: "chat",
            message: JSON.stringify({ shape }),
            roomId: this.roomId
        }));
    }

    mouseMoveHandler = (e: MouseEvent) => {
        if (this.clicked) {
            const { x, y } = this.getMouseCoords(e);
            const width = x - this.startX;
            const height = y - this.startY;
            
            this.clearCanvas();
            this.ctx.strokeStyle = "rgba(255, 255, 255)";
            this.ctx.save();
            this.ctx.scale(this.scale, this.scale);
            this.ctx.lineWidth = 2 / this.scale;
            
            if (this.selectedTool === "rect") {
                this.ctx.strokeRect(this.startX, this.startY, width, height);   
            } else if (this.selectedTool === "circle") {
                const radius = Math.max(width, height) / 2;
                const centerX = this.startX + radius;
                const centerY = this.startY + radius;
                this.ctx.beginPath();
                this.ctx.arc(centerX, centerY, Math.abs(radius), 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.closePath();                
            } else if (this.selectedTool === "pencil") {
                this.currentPath.push({ x, y });
                this.ctx.beginPath();
                this.ctx.moveTo(this.currentPath[0].x, this.currentPath[0].y);
                for (let i = 1; i < this.currentPath.length; i++) {
                    this.ctx.lineTo(this.currentPath[i].x, this.currentPath[i].y);
                }
                this.ctx.stroke();
                this.ctx.closePath();
            } else if (this.selectedTool === "Minus") {
                this.ctx.beginPath();
                this.ctx.moveTo(this.startX, this.startY);
                this.ctx.lineTo(x, y);
                this.ctx.stroke();
                this.ctx.closePath();
            } else if (this.selectedTool === "diamond") {
                this.ctx.beginPath();
                this.ctx.moveTo(this.startX + width / 2, this.startY);
                this.ctx.lineTo(this.startX + width, this.startY + height / 2);
                this.ctx.lineTo(this.startX + width / 2, this.startY + height);
                this.ctx.lineTo(this.startX, this.startY + height / 2);
                this.ctx.closePath();
                this.ctx.stroke();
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