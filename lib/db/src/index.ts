import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

const databaseUrl =
  process.env.SUPABASE_DATABASE_URL ??
  (process.env.NODE_ENV === "production" ? undefined : process.env.DATABASE_URL);

if (!databaseUrl) {
  throw new Error(
    "SUPABASE_DATABASE_URL must be set for production; local development may use DATABASE_URL.",
  );
}

export const pool = new Pool({ connectionString: databaseUrl });
export const db = drizzle(pool, { schema });

export * from "./schema";
