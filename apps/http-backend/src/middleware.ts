import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '@repo/backend-common/types';

declare global {
    namespace Express {
        export interface Request {
            userId?: string;
        }
    }
}

export function middleware(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers["authorization"];

    // 1. Verify header presence and validity
    if (!authHeader || typeof authHeader !== "string") {
        res.status(401).json({ message: "Unauthorized: No token provided" });
        return; 
    }

    // 2. Extract token from "Bearer <token>" formatting securely
    const token = authHeader.startsWith("Bearer ") 
        ? authHeader.split(" ")[1] 
        : authHeader;

    if (!token) {
        res.status(401).json({ message: "Unauthorized: Malformed Authorization Header" });
        return;
    }

    try {
        // 3. Verify Token payload integrity
        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

        if (decoded && decoded.userId !== undefined) {
            // Normalize to String safely to handle both Int (1) and String ("uuid") Database IDs
            req.userId = String(decoded.userId); 
            next();
        } else {
            res.status(403).json({ message: "Forbidden: Invalid token structure" });
        }
    } catch (error) {
        res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
    }
}