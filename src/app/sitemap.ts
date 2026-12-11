import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

export const dynamic = "force-dynamic";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000";
const PAGES = ["", "/shop", "/houses", "/collections", "/about", "/art-of-oud", "/contact", "/faq", "/shipping-returns", "/privacy", "/terms"];

function entry(path: string, lastModified?: Date, priority = 0.6): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE}/en${path}`,
    lastModified,
    priority,
    alternates: { languages: { en: `${SITE}/en${path}`, ar: `${SITE}/ar${path}` } },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await getDb();
  const [products, collections, brands] = await Promise.all([
    db.select({ slug: schema.products.slug, updatedAt: schema.products.updatedAt }).from(schema.products).where(eq(schema.products.isActive, true)),
    db.select({ slug: schema.collections.slug }).from(schema.collections).where(eq(schema.collections.isActive, true)),
    db.select({ slug: schema.brands.slug }).from(schema.brands).where(eq(schema.brands.isActive, true)),
  ]);
  return [
    ...PAGES.map((p) => entry(p, undefined, p === "" ? 1 : 0.7)),
    ...brands.map((b) => entry(`/houses/${b.slug}`, undefined, 0.8)),
    ...collections.map((c) => entry(`/collections/${c.slug}`, undefined, 0.8)),
    ...products.map((p) => entry(`/products/${p.slug}`, p.updatedAt, 0.8)),
  ];
}
