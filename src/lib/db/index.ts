import "server-only";

import path from "node:path";
import { neon } from "@neondatabase/serverless";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * One database API for two engines:
 *  • Neon Postgres (serverless HTTP) whenever DATABASE_URL is set — production on Vercel.
 *  • PGlite (Postgres compiled to WebAssembly) otherwise — zero-setup local development,
 *    persisted in ./.data. Migrations from ./drizzle are applied automatically.
 */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

const globalForDb = globalThis as unknown as {
  __kathagoraDb?: Promise<Database>;
};

async function createLocalDb(): Promise<Database> {
  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL is not set. In Vercel open your project → Storage → connect a Neon Postgres database, then redeploy.",
    );
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");

  // `next build` prerenders in several worker processes; a shared on-disk
  // PGlite cannot be opened by more than one process, so builds use memory.
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";
  let client: InstanceType<typeof PGlite>;
  if (isBuild) {
    client = new PGlite();
  } else {
    const dataDir = path.join(process.cwd(), ".data", "pglite");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(dataDir, { recursive: true });
    client = new PGlite(dataDir);
  }

  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return db as unknown as Database;
}

function createDb(): Promise<Database> {
  if (connectionString) {
    const db = drizzleNeon({ client: neon(connectionString), schema });
    return Promise.resolve(db as unknown as Database);
  }
  return createLocalDb();
}

export function getDb(): Promise<Database> {
  if (!globalForDb.__kathagoraDb) {
    globalForDb.__kathagoraDb = createDb().catch((error) => {
      globalForDb.__kathagoraDb = undefined;
      throw error;
    });
  }
  return globalForDb.__kathagoraDb;
}

export { schema };
