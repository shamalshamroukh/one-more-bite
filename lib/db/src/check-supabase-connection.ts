import { pool } from "./index.js";

if (
  process.env.NODE_ENV !== "production" &&
  process.env.USE_SUPABASE_DATABASE !== "true"
) {
  throw new Error("The app is not configured to use Supabase in this environment.");
}

try {
  await pool.query("SELECT 1");
  console.info("The app's configured database connection to Supabase is verified.");
} finally {
  await pool.end();
}
