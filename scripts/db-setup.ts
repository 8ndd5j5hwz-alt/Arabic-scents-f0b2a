/**
 * Applies migrations and, when the database is empty, loads the sample starter content.
 *   npm run db:setup              (uses DATABASE_URL, or local PGlite in ./.data/pglite)
 *   ADMIN_EMAIL / ADMIN_PASSWORD  create the first administrator account.
 */
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import * as schema from "../src/lib/db/schema";
import { importCatalog } from "../src/lib/catalog-import";
import {
  seedBanners,
  seedCategories,
  seedCollections,
  seedContent,
  seedSettings,
  seedShipping,
} from "../src/lib/db/seed-data";

async function connect() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const client = postgres(url, { max: 1, prepare: false });
    const db = drizzle(client, { schema });
    return { db, migrate: () => migrate(db, { migrationsFolder: "./drizzle" }), close: () => client.end() };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  return { db, migrate: () => migrate(db, { migrationsFolder: "./drizzle" }), close: () => client.close() };
}

async function main() {
  const { db, migrate, close } = await connect();
  await migrate();
  console.log("✓ migrations applied");

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.collections);
  if (count === 0) {
    await db.insert(schema.collections).values(seedCollections);
    await db.insert(schema.categories).values(seedCategories);
    await db.insert(schema.shippingMethods).values(
      seedShipping.map((s) => ({ ...s, price: s.price || (s.code === "express" ? 4500 : 2000), freeOver: 75000 })),
    );
    await db.insert(schema.banners).values(seedBanners);
    await db.insert(schema.contentBlocks).values(seedContent);
    await db.insert(schema.settings).values(Object.entries(seedSettings).map(([key, value]) => ({ key, value })));
    console.log("✓ starter content loaded (collections, shipping, banners, editorial)");
  } else {
    console.log("• starter content already present");
  }
  // Products: (re)import the catalogue. Safe to re-run — prices & stock are preserved.
  await importCatalog(db);

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
    const passwordHash = await bcrypt.hash(password, 12);
    await db
      .insert(schema.users)
      .values({ email, passwordHash, name: "Administrator", role: "admin" })
      .onConflictDoUpdate({ target: schema.users.email, set: { role: "admin", passwordHash } });
    console.log(`✓ admin account ready: ${email}`);
  }
  await close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
