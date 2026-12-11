// src\db\index.ts
// import { Pool } from "pg";
// if (!process.env.DATABASE_URL) {
//     throw new Error("DATABASE_URL is not defined in the environment variables.");
// }

// export const pool = new Pool({
//     connectionString: process.env.DATABASE_URL,
// });


import { Pool } from "pg";
import { env } from "../config/env.js";

export const pool = new Pool({
    connectionString: env.DATABASE_URL,
});
