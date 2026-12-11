import "server-only";
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

/**
 * Database client.
 * - Production: set DATABASE_URL to any Postgres (Supabase, Neon, RDS…).
 * - Local development without DATABASE_URL: an embedded Postgres (PGlite) stored in ./.data/pglite.
 */
export type DB = PostgresJsDatabase<typeof schema>;

const g = globalThis as unknown as { __asDb?: Promise<DB> };

async function create(): Promise<DB> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const client = postgres(url, { max: Number(process.env.DATABASE_POOL_SIZE ?? 5), prepare: false });
    return drizzlePg(client, { schema });
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  if (isPreview()) {
    // Hosted preview without Postgres: load the bundled snapshot into memory (changes are not kept).
    const fs = await import("node:fs");
    const path = await import("node:path");
    const rel = "data/preview-db.tar.gz";
    const candidates = [process.cwd(), process.env.LAMBDA_TASK_ROOT ?? "", "/var/task"].filter(Boolean).map((d) => path.join(d, rel));
    const found = candidates.find((f) => fs.existsSync(f));
    if (!found) throw new Error("Preview database snapshot not found: " + candidates.join(", "));
    const file = fs.readFileSync(found);
    const client = await PGlite.create({ loadDataDir: new Blob([file]) });
    return drizzle(client, { schema }) as unknown as DB;
  }
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  return drizzle(client, { schema }) as unknown as DB;
}

/** True on a hosted preview that runs on the bundled snapshot database instead of a real Postgres. */
export function isPreview() {
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) return false;
  return process.env.PREVIEW_DB === "1" || !!process.env.NETLIFY || !!process.env.VERCEL || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
}

export function getDb(): Promise<DB> {
  if (!g.__asDb) {
    g.__asDb = create().catch((e) => {
      g.__asDb = undefined; // retry on the next request instead of caching the failure
      throw e;
    });
  }
  return g.__asDb;
}

export { schema };
