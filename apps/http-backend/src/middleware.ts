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
    const token = req.headers["authorization"];

    if (!token || typeof token !== "string") {
        res.status(401).json({ message: "Unauthorized: No token provided" });
        return; 
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

        if (decoded && decoded.userId) {
            req.userId = decoded.userId as string;
            next();
        } else {
            res.status(403).json({ message: "Forbidden: Invalid token structure" });
        }
    } catch (error) {
        res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
    }
}