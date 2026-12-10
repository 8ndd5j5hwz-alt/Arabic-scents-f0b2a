/**
 * Imports data/catalog/catalog.json (generated from Eman's catalogue spreadsheet) into the database.
 * Idempotent: products are matched by catalogue number. Prices, stock and admin edits to
 * visibility/featuring are never overwritten. Images are attached only when the files exist in
 * public/assets/products/NNN/.
 */
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import * as schema from "./db/schema";
import type { BottleStyle, MediaItem } from "./db/schema";

type CatalogProduct = {
  number: number;
  brand: string;
  nameEn: string;
  nameAr: string;
  lineEn: string | null;
  lineAr: string | null;
  concentration: string | null;
  sizeMl: number | null;
  descriptionEn: string;
  descriptionAr: string;
  notes: Record<"top" | "heart" | "base" | "key", [string[], string[]]>;
  accordEn: string | null;
  accordAr: string | null;
  images: { file: string; folder: string; archive: string }[];
  sourceUrl: string | null;
  dataStatus: string | null;
  internalNote: string | null;
  imageSource: string | null;
  notesSource: string | null;
};
type Catalog = { brands: { slug: string; nameEn: string; nameAr: string; website: string }[]; products: CatalogProduct[] };

const FAMILIES: Record<string, { en: string; ar: string; liquid: string; words: string[] }> = {
  oud: { en: "Oud", ar: "عودي", liquid: "#4a2410", words: ["oud", "agarwood"] },
  tobacco: { en: "Tobacco", ar: "تبغي", liquid: "#6b3a14", words: ["tobacco"] },
  amber: {
    en: "Amber",
    ar: "عنبري",
    liquid: "#c4721c",
    words: ["amber", "vanilla", "tonka", "benzoin", "labdanum", "caramel", "praline", "honey", "resin", "incense", "frankincense", "saffron", "cinnamon", "cocoa", "coffee"],
  },
  floral: {
    en: "Floral",
    ar: "زهري",
    liquid: "#e0a7a0",
    words: ["rose", "jasmine", "tuberose", "iris", "violet", "peony", "orchid", "flower", "lily", "ylang", "orange blossom", "gardenia", "blossom", "muguet", "neroli", "geranium", "floral"],
  },
  woody: {
    en: "Woody",
    ar: "خشبي",
    liquid: "#8a5a2b",
    words: ["sandalwood", "cedar", "vetiver", "patchouli", "guaiac", "wood", "akigalawood", "moss", "birch", "leather"],
  },
  musky: { en: "Musky", ar: "مسكي", liquid: "#eadcc0", words: ["musk", "cashmeran", "ambrette", "powder"] },
  fresh: {
    en: "Fresh",
    ar: "منعش",
    liquid: "#c9dde0",
    words: ["marine", "aqua", "citrus", "lemon", "grapefruit", "mint", "tea", "bergamot", "mandarin", "orange", "lavender", "basil", "rosemary", "lemongrass", "salt"],
  },
  fruity: {
    en: "Fruity",
    ar: "فاكهي",
    liquid: "#c44a5a",
    words: ["peach", "pear", "berry", "raspberry", "apple", "pineapple", "blackcurrant", "cassis", "cherry", "lychee", "pomegranate", "fig", "apricot", "grape", "fruit", "coconut", "rhubarb", "currant"],
  },
};
const ACCORD_AR: Record<string, string> = {
  "Woody Amber": "خشبي عنبري",
  "Amber Floral": "عنبري زهري",
  "Fruity Floral": "زهري فاكهي",
  "Floral Chypre": "شيبر زهري",
};

export function deriveFamily(p: CatalogProduct) {
  if (p.accordEn) return { key: "accord", en: p.accordEn, ar: ACCORD_AR[p.accordEn] ?? p.accordAr ?? p.accordEn, liquid: "#b5762a" };
  const notes = [...p.notes.top[0], ...p.notes.heart[0], ...p.notes.base[0], ...p.notes.key[0]].map((n) => n.toLowerCase());
  const all = notes.join(" | ") + " | " + p.nameEn.toLowerCase();
  if (FAMILIES.oud.words.some((w) => all.includes(w))) return { key: "oud", ...pick("oud") };
  if (all.includes("tobacco")) return { key: "tobacco", ...pick("tobacco") };
  let best = "musky";
  let score = -1;
  for (const k of ["amber", "floral", "woody", "musky", "fresh", "fruity"]) {
    // base notes weigh more than top notes: they define the character that stays.
    const s =
      count(p.notes.base[0], k) * 1.5 + count(p.notes.heart[0], k) * 1.2 + count(p.notes.key[0], k) + count(p.notes.top[0], k) * 0.6;
    if (s > score) {
      score = s;
      best = k;
    }
  }
  return { key: best, ...pick(best) };
}
function pick(k: string) {
  const f = FAMILIES[k];
  return { en: f.en, ar: f.ar, liquid: f.liquid };
}
function count(list: string[], k: string) {
  return list.filter((n) => FAMILIES[k].words.some((w) => n.toLowerCase().includes(w))).length;
}

const SHAPES: Record<string, BottleStyle["shape"]> = { assaf: "octagon", laverne: "tall", ibraq: "round", "almajed-oud": "flask" };
const CAPS: Record<string, BottleStyle["cap"]> = { assaf: "star", laverne: "faceted", ibraq: "dome", "almajed-oud": "crown" };
const FEATURED = new Set([1, 9, 27, 43, 51, 57, 77, 89]);
const SPECIAL = /elixi?e?r|extrait|\bvip\b|prestige|legacy/i;

export async function importCatalog(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db: PgDatabase<any, typeof schema>,
  opts: { root?: string; log?: (s: string) => void } = {},
) {
  const root = opts.root ?? process.cwd();
  const log = opts.log ?? console.log;
  const catalog: Catalog = JSON.parse(fs.readFileSync(path.join(root, "data/catalog/catalog.json"), "utf8"));

  for (const [i, b] of catalog.brands.entries()) {
    await db
      .insert(schema.brands)
      .values({ slug: b.slug, nameEn: b.nameEn, nameAr: b.nameAr, website: b.website, sortOrder: i })
      .onConflictDoNothing({ target: schema.brands.slug });
  }
  const brandRows = await db.select().from(schema.brands);
  const cols = await db.select().from(schema.collections);
  const colBy = (t: string) => cols.find((c) => c.theme === t)?.id;
  const cats = await db.select().from(schema.categories);
  const catBy = (s: string) => cats.find((c) => c.slug === s)?.id ?? null;

  let created = 0;
  let updated = 0;
  let imagesFound = 0;
  for (const p of catalog.products) {
    const fam = deriveFamily(p);
    const num = String(p.number).padStart(3, "0");
    const images: MediaItem[] = p.images
      .filter((im) => fs.existsSync(path.join(root, "public/assets/products", num, im.file)))
      .map((im, j) => ({
        url: `/assets/products/${num}/${im.file}`,
        altEn: `${p.nameEn} — ${catalog.brands.find((b) => b.slug === p.brand)?.nameEn ?? ""}${j ? ` (${j + 1})` : ""}`,
        altAr: `${p.nameAr} — ${catalog.brands.find((b) => b.slug === p.brand)?.nameAr ?? ""}`,
      }));
    imagesFound += images.length;
    const data = {
      slug: `${p.brand}-${slugifyLatin(p.nameEn)}-${num}`,
      nameEn: p.nameEn,
      nameAr: p.nameAr,
      subtitleEn: p.lineEn ?? "",
      subtitleAr: p.lineAr ?? "",
      lineEn: p.lineEn ?? "",
      lineAr: p.lineAr ?? "",
      descriptionEn: p.descriptionEn,
      descriptionAr: p.descriptionAr,
      familyEn: fam.en,
      familyAr: fam.ar,
      concentration: p.concentration ?? "",
      topNotesEn: p.notes.top[0],
      topNotesAr: p.notes.top[1],
      heartNotesEn: p.notes.heart[0],
      heartNotesAr: p.notes.heart[1],
      baseNotesEn: p.notes.base[0],
      baseNotesAr: p.notes.base[1],
      keyNotesEn: p.notes.key[0],
      keyNotesAr: p.notes.key[1],
      bottle: {
        shape: SHAPES[p.brand] ?? "octagon",
        cap: CAPS[p.brand] ?? "star",
        liquid: fam.liquid,
        glassTint: "#f6efe2",
        metal: "#b89a62",
        fill: 0.78,
      } satisfies BottleStyle,
      brandId: brandRows.find((b) => b.slug === p.brand)?.id ?? null,
      categoryId: /gift set/i.test(p.nameEn) ? catBy("gift-sets") : /extrait/i.test(p.concentration ?? "") ? catBy("extrait") : p.concentration ? catBy("eau-de-parfum") : null,
      catalogNumber: p.number,
      sourceUrl: p.sourceUrl,
      dataStatus: p.dataStatus,
      internalNote: [p.internalNote, p.imageSource !== "official brand site" ? `Image source: ${p.imageSource}` : null, p.notesSource && p.notesSource !== "official brand site" ? `Notes source: ${p.notesSource}` : null]
        .filter(Boolean)
        .join("\n") || null,
      updatedAt: new Date(),
    };
    const [existing] = await db.select({ id: schema.products.id, images: schema.products.images }).from(schema.products).where(eq(schema.products.catalogNumber, p.number));
    let productId: string;
    if (existing) {
      // Re-runs never overwrite text edited in the admin unless CATALOG_OVERWRITE=1.
      // They do attach archive photos once they are copied into public/assets/products/NNN/.
      if (process.env.CATALOG_OVERWRITE === "1") {
        await db
          .update(schema.products)
          .set({ ...data, images: images.length ? images : existing.images })
          .where(eq(schema.products.id, existing.id));
      } else if (images.length && existing.images.length === 0) {
        await db.update(schema.products).set({ images, updatedAt: new Date() }).where(eq(schema.products.id, existing.id));
      }
      productId = existing.id;
      updated++;
    } else {
      const [row] = await db
        .insert(schema.products)
        .values({ ...data, images, isFeatured: FEATURED.has(p.number), isSample: false, sortOrder: p.number })
        .returning({ id: schema.products.id });
      productId = row.id;
      await db.insert(schema.variants).values({ productId, sizeMl: p.sizeMl, sku: `AS-${num}`, price: null, stock: 0 });
      created++;
    }
    // collection membership from notes (as defined in the catalogue readme)
    const text = [...Object.values(p.notes).flatMap(([en, ar]) => [...en, ...ar]), p.nameEn, p.nameAr].join(" ").toLowerCase();
    const memberships = [
      /oud|عود/.test(text) && colBy("oud"),
      /amber|عنبر/.test(text) && colBy("amber"),
      /musk|مسك/.test(text) && colBy("musk"),
      SPECIAL.test(p.nameEn + " " + (p.lineEn ?? "") + " " + (p.concentration ?? "")) && colBy("special"),
    ].filter((x): x is string => typeof x === "string");
    if (!existing) {
      if (memberships.length)
        await db.insert(schema.productCollections).values(memberships.map((collectionId) => ({ productId, collectionId }))).onConflictDoNothing();
    }
  }
  log(`✓ catalogue: ${created} created, ${updated} updated, ${imagesFound} product images attached`);
  return { created, updated, imagesFound };
}

function slugifyLatin(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

