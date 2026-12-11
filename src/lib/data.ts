import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "./db";
import type { BottleStyle, MediaItem } from "./db/schema";
import { L, LA, type Locale } from "./i18n";

const { products, variants, collections, productCollections, brands, banners, contentBlocks, settings, reviews, shippingMethods, categories } =
  schema;

/** Serializable product shape passed to client components. */
export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  nameAlt: string;
  subtitle: string;
  family: string;
  brand: string;
  brandSlug: string;
  image: MediaItem | null;
  images: MediaItem[];
  bottle: BottleStyle | null;
  isSample: boolean;
  variants: { id: string; sizeMl: number | null; price: number | null; stock: number }[];
  /** lowest price among priced variants */
  fromPrice: number | null;
  purchasable: boolean;
};

type ProductRow = typeof products.$inferSelect & {
  variants: (typeof variants.$inferSelect)[];
  brand: typeof brands.$inferSelect | null;
};

export function toCard(p: ProductRow, l: Locale): ProductCardData {
  const vs = [...p.variants].sort((a, b) => a.sortOrder - b.sortOrder || (a.sizeMl ?? 0) - (b.sizeMl ?? 0));
  const priced = vs.filter((v) => v.price != null && v.price > 0);
  return {
    id: p.id,
    slug: p.slug,
    name: L(p, "name", l),
    nameAlt: L(p, "name", l === "ar" ? "en" : "ar"),
    subtitle: L(p, "subtitle", l),
    family: L(p, "family", l),
    brand: p.brand ? L(p.brand, "name", l) : "",
    brandSlug: p.brand?.slug ?? "",
    image: p.images[0] ?? null,
    images: p.images,
    bottle: p.bottle,
    isSample: p.isSample,
    variants: vs.map((v) => ({ id: v.id, sizeMl: v.sizeMl, price: v.price, stock: v.stock })),
    fromPrice: priced.length ? Math.min(...priced.map((v) => v.price!)) : null,
    purchasable: priced.some((v) => v.stock > 0),
  };
}

export const getSettings = cache(async () => {
  const db = await getDb();
  const rows = await db.select().from(settings);
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, string>;
  return { currency: "AED", ...map } as Record<string, string> & { currency: string };
});

export const getBanners = cache(async (placement: string) => {
  const db = await getDb();
  return db
    .select()
    .from(banners)
    .where(and(eq(banners.placement, placement), eq(banners.isActive, true)))
    .orderBy(asc(banners.sortOrder));
});

export const getContent = cache(async (keys: string[]) => {
  const db = await getDb();
  const rows = await db.select().from(contentBlocks).where(inArray(contentBlocks.key, keys));
  return Object.fromEntries(rows.map((r) => [r.key, r])) as Record<string, typeof contentBlocks.$inferSelect | undefined>;
});

export const getCollections = cache(async () => {
  const db = await getDb();
  const cols = await db.select().from(collections).where(eq(collections.isActive, true)).orderBy(asc(collections.sortOrder));
  const counts = await db
    .select({ id: productCollections.collectionId, n: sql<number>`count(*)::int` })
    .from(productCollections)
    .innerJoin(products, eq(products.id, productCollections.productId))
    .where(eq(products.isActive, true))
    .groupBy(productCollections.collectionId);
  return cols.map((c) => ({ ...c, count: counts.find((x) => x.id === c.id)?.n ?? 0 }));
});

export const getBrands = cache(async () => {
  const db = await getDb();
  return db.select().from(brands).where(eq(brands.isActive, true)).orderBy(asc(brands.sortOrder));
});

/** Active houses with their number of visible fragrances and a cover product (first featured, else first). */
export const getHouses = cache(async () => {
  const db = await getDb();
  const list = await db.select().from(brands).where(eq(brands.isActive, true)).orderBy(asc(brands.sortOrder), asc(brands.nameEn));
  const rows = await db
    .select({ brandId: products.brandId, n: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.isActive, true))
    .groupBy(products.brandId);
  return list.map((b) => ({ ...b, count: rows.find((r) => r.brandId === b.id)?.n ?? 0 }));
});

export const getHouse = cache(async (slug: string) => {
  const all = await getHouses();
  return all.find((b) => b.slug === slug) ?? null;
});

export const getCategories = cache(async () => {
  const db = await getDb();
  return db.select().from(categories).orderBy(asc(categories.sortOrder));
});

export const getFamilies = cache(async (l: Locale) => {
  const db = await getDb();
  const col = l === "ar" ? products.familyAr : products.familyEn;
  const rows = await db
    .selectDistinct({ en: products.familyEn, label: col })
    .from(products)
    .where(and(eq(products.isActive, true), sql`${products.familyEn} <> ''`))
    .orderBy(asc(products.familyEn));
  // one entry per family, even if translations ever diverge
  return rows.filter((r, i) => rows.findIndex((x) => x.en === r.en) === i);
});

const withRel = { variants: true, brand: true } as const;

export type ProductFilters = {
  q?: string;
  collection?: string;
  brand?: string;
  family?: string;
  category?: string;
  min?: number;
  max?: number;
  sort?: "featured" | "newest" | "price-asc" | "price-desc" | "name";
  limit?: number;
  offset?: number;
  featuredOnly?: boolean;
  ids?: string[];
};

export async function listProducts(f: ProductFilters, l: Locale) {
  const db = await getDb();
  const where: SQL[] = [eq(products.isActive, true)];
  if (f.ids) where.push(f.ids.length ? inArray(products.id, f.ids) : sql`false`);
  if (f.featuredOnly) where.push(eq(products.isFeatured, true));
  if (f.family) where.push(eq(products.familyEn, f.family));
  if (f.brand) {
    const [b] = await db.select({ id: brands.id }).from(brands).where(eq(brands.slug, f.brand));
    where.push(b ? eq(products.brandId, b.id) : sql`false`);
  }
  if (f.category) {
    const [c] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, f.category));
    where.push(c ? eq(products.categoryId, c.id) : sql`false`);
  }
  if (f.collection) {
    const [c] = await db.select({ id: collections.id }).from(collections).where(eq(collections.slug, f.collection));
    where.push(
      c
        ? inArray(
            products.id,
            db.select({ id: productCollections.productId }).from(productCollections).where(eq(productCollections.collectionId, c.id)),
          )
        : sql`false`,
    );
  }
  if (f.q) {
    const q = `%${f.q.trim().replace(/[%_]/g, "")}%`;
    where.push(
      or(
        ilike(products.nameEn, q),
        ilike(products.nameAr, q),
        ilike(products.familyEn, q),
        ilike(products.familyAr, q),
        ilike(products.descriptionEn, q),
        ilike(products.descriptionAr, q),
        sql`(${products.topNotesEn}::text || ${products.heartNotesEn}::text || ${products.baseNotesEn}::text || ${products.keyNotesEn}::text || ${products.topNotesAr}::text || ${products.heartNotesAr}::text || ${products.baseNotesAr}::text || ${products.keyNotesAr}::text) ilike ${q}`,
        inArray(products.brandId, db.select({ id: brands.id }).from(brands).where(or(ilike(brands.nameEn, q), ilike(brands.nameAr, q)))),
      )!,
    );
  }
  // Raw column names: inside relational queries drizzle re-aliases table references.
  const minPrice = sql<number | null>`(select min(v.price) from variants v where v.product_id = ${products.id} and v.price > 0)`;
  if (f.min != null) where.push(sql`${minPrice} >= ${Math.round(f.min * 100)}`);
  if (f.max != null) where.push(sql`${minPrice} <= ${Math.round(f.max * 100)}`);

  const order = (() => {
    switch (f.sort) {
      case "newest":
        return [desc(products.createdAt), desc(products.catalogNumber)];
      case "price-asc":
        return [sql`${minPrice} asc nulls last`];
      case "price-desc":
        return [sql`${minPrice} desc nulls last`];
      case "name":
        return [asc(l === "ar" ? products.nameAr : products.nameEn)];
      default:
        return [desc(products.isFeatured), asc(products.sortOrder)];
    }
  })();

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .where(and(...where));
  const rows = await db.query.products.findMany({
    where: and(...where),
    with: withRel,
    orderBy: order,
    limit: f.limit ?? 24,
    offset: f.offset ?? 0,
  });
  return { total, items: rows.map((r) => toCard(r as ProductRow, l)) };
}

export async function getProduct(slug: string) {
  const db = await getDb();
  const p = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isActive, true)),
    with: { variants: true, brand: true, collections: { with: { collection: true } }, category: true },
  });
  return p ?? null;
}

export function productDetail(p: NonNullable<Awaited<ReturnType<typeof getProduct>>>, l: Locale) {
  return {
    ...toCard(p as unknown as ProductRow, l),
    description: L(p, "description", l),
    line: L(p, "line", l),
    concentration: p.concentration,
    notes: {
      top: LA(p, "topNotes", l),
      heart: LA(p, "heartNotes", l),
      base: LA(p, "baseNotes", l),
      key: LA(p, "keyNotes", l),
    },
    modelUrl: p.modelUrl,
    videoMp4: p.videoMp4,
    videoWebm: p.videoWebm,
    collections: p.collections.map((c) => ({ slug: c.collection.slug, name: L(c.collection, "name", l), theme: c.collection.theme })),
    brandWebsite: p.brand?.website ?? null,
  };
}
export type ProductDetail = ReturnType<typeof productDetail>;

export async function getRelated(productId: string, brandId: string | null, family: string, l: Locale, n = 4) {
  const db = await getDb();
  const rows = await db.query.products.findMany({
    where: and(
      eq(products.isActive, true),
      sql`${products.id} <> ${productId}`,
      or(eq(products.familyEn, family), brandId ? eq(products.brandId, brandId) : sql`false`),
    ),
    with: withRel,
    orderBy: [sql`case when ${products.familyEn} = ${family} then 0 else 1 end`, desc(products.isFeatured), asc(products.sortOrder)],
    limit: n,
  });
  return rows.map((r) => toCard(r as ProductRow, l));
}

export async function getApprovedReviews(productId: string) {
  const db = await getDb();
  return db
    .select()
    .from(reviews)
    .where(and(eq(reviews.productId, productId), eq(reviews.status, "approved")))
    .orderBy(desc(reviews.createdAt))
    .limit(30);
}

export async function getLatestApprovedReviews(n = 6) {
  const db = await getDb();
  return db
    .select({ r: reviews, nameEn: products.nameEn, nameAr: products.nameAr, slug: products.slug })
    .from(reviews)
    .innerJoin(products, eq(products.id, reviews.productId))
    .where(and(eq(reviews.status, "approved"), sql`${reviews.rating} >= 4`))
    .orderBy(desc(reviews.createdAt))
    .limit(n);
}

export const getShippingMethods = cache(async () => {
  const db = await getDb();
  return db.select().from(shippingMethods).where(eq(shippingMethods.isActive, true)).orderBy(asc(shippingMethods.sortOrder));
});

export async function getCollection(slug: string) {
  const db = await getDb();
  const [c] = await db.select().from(collections).where(and(eq(collections.slug, slug), eq(collections.isActive, true)));
  return c ?? null;
}
