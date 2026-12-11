// src\services\auth.service.ts 
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { pool } from "../../db/index.js";
import { createHmac } from "node:crypto";
import { env } from "../../config/env.js";
import { ConflictError } from "../../errors/appError.js";

export interface PublicUser {
    id: number;
    email: string;
    created_at: Date;
}

interface UserRow extends PublicUser {
    password_hash: string;
}

// const getJwtSecret = (): Uint8Array => {
//     if (!process.env.JWT_SECRET) {
//         throw new Error("JWT_SECRET is missing in .env");
//     }

//     return new TextEncoder().encode(process.env.JWT_SECRET)
// }
// const applyPepper = (plainPassword: string): string => {
//     const pepper = process.env.PASSWORD_PEPPER;
//     if (!pepper) {
//         throw new Error("PASSWORD_PEPPER is missing in .env");
//     }
//     return createHmac("sha256", pepper).update(plainPassword).digest("hex")
// }

const jwtSecret = new TextEncoder().encode(env.JWT_SECRET);

const applyPepper = (plainPassword: string): string => {
    return createHmac("sha256", env.PASSWORD_PEPPER).update(plainPassword).digest("hex");
};

export const signAccessToken = async (user: PublicUser): Promise<string> => {
    return await new SignJWT({ email: user.email })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(user.id))
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(jwtSecret);
}

export const registerUser = async (
    email: string,
    plainPassword: string
): Promise<PublicUser> => {
    const pepperedPassword = applyPepper(plainPassword);
    const passwordHash = await bcrypt.hash(pepperedPassword, 10);

    try {
        const result = await pool.query<PublicUser>(
            "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at",
            [email.toLowerCase(), passwordHash]
        );
        return result.rows[0]!;
    } catch (err: unknown) {
        if (typeof err === "object" && err !== null && "code" in err && err.code === "23505") {
            throw new ConflictError("Email is already registered");
        }
        throw err;
    }


}

export const verifyUserCredentials = async (
    email: string,
    plainPassword: string
): Promise<PublicUser | null> => {

    const result = await pool.query<UserRow>(
        "SELECT id, email, password_hash, created_at FROM users WHERE email =  $1",
        [email.toLowerCase()]
    )

    const user = result.rows[0];

    if (!user) {
        return null;
    }

    const pepperPassword = applyPepper(plainPassword);
    const isMatch = await bcrypt.compare(pepperPassword, user.password_hash);
    if (!isMatch) {
        return null;
    }

    return {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
    };

}

