import { defineConfig } from "drizzle-kit";
import path from "path";

const useSupabase =
  process.env.NODE_ENV === "production" ||
  process.env.USE_SUPABASE_DATABASE === "true";
const databaseUrl = useSupabase
  ? process.env.SUPABASE_DATABASE_URL
  : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    useSupabase
      ? "Set SUPABASE_DATABASE_URL before running Drizzle against Supabase."
      : "Set DATABASE_URL before running Drizzle against the Replit development database.",
  );
}

export default defineConfig({
  schema: path.join(__dirname, "./src/schema/index.ts"),
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
