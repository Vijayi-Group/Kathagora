// Applies the SQL migrations in ./drizzle to the Neon database before `next build`.
// Locally (no DATABASE_URL) it does nothing: the built-in PGlite database migrates itself.
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

config({ path: [".env.local", ".env"], quiet: true });

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

if (!url) {
  if (process.env.VERCEL) {
    console.error(
      "\n✖ DATABASE_URL is missing.\n  In Vercel: Project → Storage → Create/Connect a Neon Postgres database, then redeploy.\n",
    );
    process.exit(1);
  }
  console.log("› No DATABASE_URL — using the local PGlite database (./.data). Skipping migrations.");
  process.exit(0);
}

try {
  const db = drizzle({ client: neon(url) });
  await migrate(db, { migrationsFolder: "drizzle" });
  console.log("✔ Database migrations applied");
} catch (error) {
  console.error("✖ Database migration failed:", error);
  process.exit(1);
}
