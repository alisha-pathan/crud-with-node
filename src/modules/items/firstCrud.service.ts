// service layer : Pure TypeScript + SQL. It talks to Postgres (pool.query) and returns typed data. It knows nothing about HTTP (req or res).
// src\services\firstCrud.service.ts 
import { pool } from "../../db/index.js";

export interface FirstCrudItem {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    user_id: number;
    created_at: Date;
}

export const getAllItems = async (userId: number): Promise<FirstCrudItem[]> => {
    const result = await pool.query<FirstCrudItem>(
        "SELECT * FROM first_crud WHERE user_id = $1 ORDER BY created_at DESC",
        [userId]
    );
    return result.rows;
};

export const getItemById = async (
    id: number,
    userId: number
): Promise<FirstCrudItem | null> => {
    const result = await pool.query<FirstCrudItem>(
        "SELECT * FROM first_crud WHERE id = $1 AND user_id = $2",
        [id, userId]
    );
    return result.rows[0] ?? null;
};

export const createItem = async (
    userId: number,
    title: string,
    description?: string | null
): Promise<FirstCrudItem> => {
    const result = await pool.query<FirstCrudItem>(
        "INSERT INTO first_crud (user_id, title, description) VALUES ($1, $2, $3) RETURNING *",
        [userId, title, description ?? null]
    );
    return result.rows[0]!;
};

export const updateItem = async (
    id: number,
    userId: number,
    title: string,
    description: string | null,
    is_completed: boolean
): Promise<FirstCrudItem | null> => {
    const result = await pool.query<FirstCrudItem>(
        "UPDATE first_crud SET title = $1, description = $2, is_completed = $3 WHERE id = $4 AND user_id = $5 RETURNING *",
        [title, description, is_completed, id, userId]
    );
    return result.rows[0] ?? null;
};

export const patchItem = async (
    id: number,
    userId: number,
    updates: {
        title?: string | undefined;
        description?: string | null | undefined;
        is_completed?: boolean | undefined;
    }
): Promise<FirstCrudItem | null> => {
    const result = await pool.query<FirstCrudItem>(
        `UPDATE first_crud
     SET title = COALESCE($1, title),
         description = CASE WHEN $2::boolean THEN $3 ELSE description END,
         is_completed = COALESCE($4, is_completed)
     WHERE id = $5 AND user_id = $6
     RETURNING *`,
        [
            updates.title ?? null,
            updates.description !== undefined,
            updates.description ?? null,
            updates.is_completed ?? null,
            id,
            userId,
        ]
    );
    return result.rows[0] ?? null;
};

export const deleteItem = async (
    id: number,
    userId: number
): Promise<FirstCrudItem | null> => {
    const result = await pool.query<FirstCrudItem>(
        "DELETE FROM first_crud WHERE id = $1 AND user_id = $2 RETURNING *",
        [id, userId]
    );
    return result.rows[0] ?? null;
};
