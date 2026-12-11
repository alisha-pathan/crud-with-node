import z from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL isrequired"),
    CLIENT_URL: z.url("CLIENT_URL must be a valid URL").default("http://localhost:5173"),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    PASSWORD_PEPPER: z.string().min(32, "PASSWORD_PEPPER must be at least 32 characters")
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
    process.exit(1)
}
export const env = parsed.data;