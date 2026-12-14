import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema/index.js";

const { Pool } = pg;

const useSupabase =
  process.env.NODE_ENV === "production" ||
  process.env.USE_SUPABASE_DATABASE === "true";
const databaseUrl = useSupabase
  ? process.env.SUPABASE_DATABASE_URL
  : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    useSupabase
      ? "SUPABASE_DATABASE_URL must be set when Supabase is the active database."
      : "DATABASE_URL must be set for the Replit development database.",
  );
}

export const pool = new Pool({ connectionString: databaseUrl });
export const db = drizzle(pool, { schema });

export * from "./schema/index.js";
