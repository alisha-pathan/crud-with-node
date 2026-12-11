// src/index.ts 

import express, { type Request, type Response, type NextFunction } from "express";
import { pool } from "./db/index.js";
import firstCrudRoutes from "./modules/items/firstCrud.routes.js";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import { env } from "./config/env.js";
import { AppError } from "./errors/appError.js";

const app = express();
const PORT = env.PORT

app.use(
    cors({
        origin: env.CLIENT_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true, // Required later when we send HTTP-only cookies for Auth!
    })
);

app.use(express.json());

// Health check
app.get("/health", async (req: Request, res: Response) => {
    const result = await pool.query("SELECT NOW() as timestamp");
    res.status(200).json({ message: "ok", timestamp: result.rows[0].timestamp });
});

// Mount CRUD Routes
app.use("/auth", authRoutes);
app.use("/items", firstCrudRoutes);

// 404 Catch-All for unknown routes
app.use((req: Request, res: Response) => {
    res.status(404).json({ error: "Route not found" });
});

// Global Error Handler (Must have 4 parameters!)
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
    }

    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});


