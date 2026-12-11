import type { NextFunction, Request, Response } from "express";
import { jwtVerify } from "jose";
import { env } from "../config/env.js";

export interface AuthUser {
    id: number;
    email: string;
}

export interface AuthenticatedRequest extends Request {
    user?: AuthUser;
}

const jwtSecret = new TextEncoder().encode(env.JWT_SECRET);

export const requireAuth = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Missing or invalid Authorization header" });
        return;
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
        res.status(401).json({ error: "Missing token" });
        return;
    }

    try {
        const { payload } = await jwtVerify(token, jwtSecret, {
            algorithms: ["HS256"],
        });

        const userId = Number(payload.sub);
        if (!Number.isInteger(userId) || userId <= 0 || typeof payload.email !== "string") {
            res.status(401).json({ error: "Invalid token payload" });
            return;
        }

        req.user = { id: userId, email: payload.email };
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired token" });
    }
};
