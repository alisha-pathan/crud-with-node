import type { Request, Response } from "express";
import { z } from "zod";
import * as authService from "../services/auth.service.js";

const authSchema = z.object({
    email: z.email("Invalid email format").trim().max(255),
    password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const register = async (req: Request, res: Response) => {
    const parsed = authSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Validation failed", details: z.flattenError(parsed.error) });
        return;
    }

    try {
        const user = await authService.registerUser(parsed.data.email, parsed.data.password);
        const token = await authService.signAccessToken(user);
        res.status(201).json({ user, token });
    } catch (err: any) {
        if (err?.code === "23505") {
            res.status(409).json({ error: "email is already registered" });
            return;
        }
        throw err;
    }
}

export const login = async (req: Request, res: Response) => {
    const parsed = authSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Validation failed", details: z.flattenError(parsed.error) });
        return;
    }

    const user = await authService.verifyUserCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
    }

    const token = await authService.signAccessToken(user);
    res.status(200).json({ user, token });
}