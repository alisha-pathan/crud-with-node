// src/index.ts 

import express, { type Request, type Response, type NextFunction } from "express";
import { pool } from "./db/index.js";
import firstCrudRoutes from "./routes/firstCrud.routes.js";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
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
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});


