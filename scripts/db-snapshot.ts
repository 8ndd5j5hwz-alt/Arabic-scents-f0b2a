/**
 * Builds data/preview-db.tar.gz: a ready-made database (migrations, starter content, catalogue, admin)
 * used by hosted previews that have no DATABASE_URL (Netlify / Vercel without Postgres).
 *   ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run db:snapshot
 * Re-run after changing seed data or the catalogue, then commit the file.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const dir = path.resolve(".data/snapshot");
fs.rmSync(dir, { recursive: true, force: true });
execFileSync("npx", ["tsx", "scripts/db-setup.ts"], { stdio: "inherit", env: { ...process.env, PGLITE_DIR: dir, DATABASE_URL: "", POSTGRES_URL: "" } });

(async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite(dir);
  await pg.waitReady;
  const blob = await pg.dumpDataDir("gzip");
  fs.writeFileSync("data/preview-db.tar.gz", Buffer.from(await blob.arrayBuffer()));
  await pg.close();
  console.log(`✓ data/preview-db.tar.gz (${(fs.statSync("data/preview-db.tar.gz").size / 1e6).toFixed(1)} MB)`);
})();
