"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole, type Role } from "@/lib/auth";
import { saveUpload } from "@/lib/storage";
import { slugify } from "@/lib/format";
import type { BottleStyle, MediaItem } from "@/lib/db/schema";

/* ------------------------------------------------------------------ helpers */

const EDIT: Role[] = ["editor", "admin"];
const ADMIN: Role[] = ["admin"];

const s = (fd: FormData, k: string, max = 20000) => String(fd.get(k) ?? "").trim().slice(0, max);
const opt = (fd: FormData, k: string) => s(fd, k) || null;
const b = (fd: FormData, k: string) => fd.get(k) === "on";
function int(fd: FormData, k: string): number | null {
  const v = s(fd, k);
  if (v === "") return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}
/** Decimal major units ("249.50") → integer minor units (24950). Empty → null. */
function minor(fd: FormData, k: string): number | null {
  const v = s(fd, k).replace(/,/g, "");
  if (v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid amount in ${k}`);
  return Math.round(n * 100);
}
const list = (fd: FormData, k: string) =>
  s(fd, k)
    .split(/[\n,،]/)
    .map((x) => x.trim())
    .filter(Boolean);
const file = (fd: FormData, k: string) => {
  const f = fd.get(k);
  return f instanceof File && f.size > 0 ? f : null;
};
async function upload(fd: FormData, k: string, kind: "image" | "model" | "video", folder: string) {
  const f = file(fd, k);
  return f ? saveUpload(f, kind, folder) : null;
}
function back(path: string, msg: { ok?: string; err?: string }): never {
  revalidatePath("/", "layout");
  const q = new URLSearchParams(msg as Record<string, string>).toString();
  const [base, hash] = path.split("#");
  redirect(`${base}${base.includes("?") ? "&" : "?"}${q}${hash ? `#${hash}` : ""}`);
}
function errMsg(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (/unique|duplicate/i.test(m)) return "That value is already in use (slug, SKU or code must be unique).";
  return m.slice(0, 200);
}
/** Run a mutation; on failure return to `path` with the error message. Redirects are never swallowed. */
async function run(path: string, okMsg: string, fn: () => Promise<string | void>): Promise<never> {
  let dest = path;
  try {
    const r = await fn();
    if (r) dest = r;
  } catch (e) {
    back(path, { err: errMsg(e) });
  }
  back(dest, { ok: okMsg });
}

/* ----------------------------------------------------------------- products */

const SHAPES = ["house", "octagon", "round", "tall", "flask"] as const;
const CAPS = ["star", "dome", "faceted", "crown"] as const;
const hex = (v: string, d: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);

export async function saveProduct(fd: FormData) {
  await requireRole(EDIT);
  const id = s(fd, "id") || null;
  const path = id ? `/admin/products/${id}` : "/admin/products/new";
  await run(path, "Product saved", async () => {
    const db = await getDb();
    const nameEn = s(fd, "nameEn", 200);
    const nameAr = s(fd, "nameAr", 200) || nameEn;
    if (!nameEn) throw new Error("English name is required");
    let slug = slugify(s(fd, "slug", 120) || nameEn);
    if (!slug) slug = `product-${Date.now()}`;
    const clash = await db
      .select({ id: schema.products.id })
      .from(schema.products)
      .where(id ? and(eq(schema.products.slug, slug), ne(schema.products.id, id)) : eq(schema.products.slug, slug));
    if (clash.length) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

    // Images: keep (minus removed), update alts, append uploads.
    let images: MediaItem[] = [];
    try {
      images = JSON.parse(s(fd, "imagesJson", 200000) || "[]");
    } catch {
      images = [];
    }
    const remove = new Set(fd.getAll("removeImage").map(String));
    images = images
      .map((im, i) => ({ ...im, altEn: s(fd, `imgAltEn_${i}`, 300) || im.altEn, altAr: s(fd, `imgAltAr_${i}`, 300) || im.altAr, _i: i }))
      .filter((im) => !remove.has(String(im._i)))
      .map(({ _i, ...im }) => im);
    for (const f of fd.getAll("newImages")) {
      if (f instanceof File && f.size > 0) {
        const url = await saveUpload(f, "image", `products/${slug}`);
        images.push({ url, altEn: nameEn, altAr: nameAr });
      }
    }
    const order = s(fd, "imageOrder");
    if (order) {
      // optional "2,0,1" re-ordering of the final list
      const idx = order.split(",").map((x) => Number(x.trim())).filter((x) => Number.isInteger(x) && x >= 0 && x < images.length);
      if (idx.length === images.length && new Set(idx).size === idx.length) images = idx.map((i) => images[i]);
    }

    let modelUrl = opt(fd, "modelUrl");
    if (b(fd, "removeModel")) modelUrl = null;
    modelUrl = (await upload(fd, "modelFile", "model", `models/${slug}`)) ?? modelUrl;
    const videoMp4 = (await upload(fd, "videoMp4File", "video", `videos/${slug}`)) ?? opt(fd, "videoMp4");
    const videoWebm = (await upload(fd, "videoWebmFile", "video", `videos/${slug}`)) ?? opt(fd, "videoWebm");

    const fill = Math.min(1, Math.max(0.1, Number(s(fd, "bottleFill")) || 0.75));
    const bottle: BottleStyle = {
      shape: (SHAPES as readonly string[]).includes(s(fd, "bottleShape")) ? (s(fd, "bottleShape") as BottleStyle["shape"]) : "octagon",
      cap: (CAPS as readonly string[]).includes(s(fd, "bottleCap")) ? (s(fd, "bottleCap") as BottleStyle["cap"]) : "star",
      liquid: hex(s(fd, "bottleLiquid"), "#b86a1c"),
      glassTint: hex(s(fd, "bottleGlass"), "#f4ead8"),
      metal: hex(s(fd, "bottleMetal"), "#c9a96a"),
      fill,
    };

    const values = {
      slug,
      nameEn,
      nameAr,
      subtitleEn: s(fd, "subtitleEn", 300),
      subtitleAr: s(fd, "subtitleAr", 300),
      lineEn: s(fd, "lineEn", 200),
      lineAr: s(fd, "lineAr", 200),
      descriptionEn: s(fd, "descriptionEn"),
      descriptionAr: s(fd, "descriptionAr"),
      familyEn: s(fd, "familyEn", 100),
      familyAr: s(fd, "familyAr", 100),
      concentration: s(fd, "concentration", 100),
      topNotesEn: list(fd, "topNotesEn"),
      topNotesAr: list(fd, "topNotesAr"),
      heartNotesEn: list(fd, "heartNotesEn"),
      heartNotesAr: list(fd, "heartNotesAr"),
      baseNotesEn: list(fd, "baseNotesEn"),
      baseNotesAr: list(fd, "baseNotesAr"),
      keyNotesEn: list(fd, "keyNotesEn"),
      keyNotesAr: list(fd, "keyNotesAr"),
      images,
      modelUrl,
      videoMp4,
      videoWebm,
      bottle,
      brandId: opt(fd, "brandId"),
      categoryId: opt(fd, "categoryId"),
      isFeatured: b(fd, "isFeatured"),
      isActive: b(fd, "isActive"),
      isSample: b(fd, "isSample"),
      sortOrder: int(fd, "sortOrder") ?? 0,
      internalNote: opt(fd, "internalNote"),
      updatedAt: new Date(),
    };

    const cols = fd.getAll("collections").map(String).filter(Boolean);
    const pid = await db.transaction(async (tx) => {
      let pid = id;
      if (pid) await tx.update(schema.products).set(values).where(eq(schema.products.id, pid));
      else {
        const [p] = await tx.insert(schema.products).values(values).returning({ id: schema.products.id });
        pid = p.id;
        const n = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.variants);
        await tx.insert(schema.variants).values({ productId: pid, sku: `AS-N${String((n[0]?.n ?? 0) + 1).padStart(4, "0")}`, price: null, stock: 0 });
      }
      await tx.delete(schema.productCollections).where(eq(schema.productCollections.productId, pid!));
      if (cols.length) await tx.insert(schema.productCollections).values(cols.map((collectionId) => ({ productId: pid!, collectionId })));
      return pid!;
    });
    return `/admin/products/${pid}`;
  });
}

export async function deleteProduct(fd: FormData) {
  await requireRole(ADMIN);
  const id = s(fd, "id");
  await run("/admin/products", "Product deleted", async () => {
    const db = await getDb();
    await db.delete(schema.products).where(eq(schema.products.id, id));
  });
}

export async function saveVariant(fd: FormData) {
  await requireRole(EDIT);
  const productId = s(fd, "productId");
  const id = s(fd, "id") || null;
  await run(`/admin/products/${productId}#variants`, "Size saved", async () => {
    const db = await getDb();
    const sku = s(fd, "sku", 60);
    if (!sku) throw new Error("SKU is required");
    const stock = int(fd, "stock") ?? 0;
    if (stock < 0) throw new Error("Stock cannot be negative");
    const v = {
      sku,
      sizeMl: int(fd, "sizeMl"),
      price: minor(fd, "price"),
      compareAtPrice: minor(fd, "compareAtPrice"),
      stock,
      sortOrder: int(fd, "sortOrder") ?? 0,
    };
    if (id) await db.update(schema.variants).set(v).where(eq(schema.variants.id, id));
    else await db.insert(schema.variants).values({ ...v, productId });
  });
}

export async function deleteVariant(fd: FormData) {
  await requireRole(EDIT);
  const productId = s(fd, "productId");
  await run(`/admin/products/${productId}#variants`, "Size removed", async () => {
    const db = await getDb();
    await db.delete(schema.variants).where(eq(schema.variants.id, s(fd, "id")));
  });
}

/* ------------------------------------------------ collections / brands / categories */

export async function saveCollection(fd: FormData) {
  await requireRole(EDIT);
  const id = s(fd, "id");
  await run("/admin/collections", "Collection saved", async () => {
    const db = await getDb();
    const [cur] = await db.select().from(schema.collections).where(eq(schema.collections.id, id));
    if (!cur) throw new Error("Collection not found");
    const img = await upload(fd, "imageFile", "image", `collections/${cur.slug}`);
    const image: MediaItem | null = b(fd, "removeImage")
      ? null
      : img
        ? { url: img, altEn: s(fd, "nameEn"), altAr: s(fd, "nameAr") }
        : cur.image;
    await db
      .update(schema.collections)
      .set({
        nameEn: s(fd, "nameEn", 120) || cur.nameEn,
        nameAr: s(fd, "nameAr", 120) || cur.nameAr,
        taglineEn: s(fd, "taglineEn", 300),
        taglineAr: s(fd, "taglineAr", 300),
        descriptionEn: s(fd, "descriptionEn"),
        descriptionAr: s(fd, "descriptionAr"),
        image,
        videoMp4: (await upload(fd, "videoMp4File", "video", `collections/${cur.slug}`)) ?? opt(fd, "videoMp4"),
        videoWebm: (await upload(fd, "videoWebmFile", "video", `collections/${cur.slug}`)) ?? opt(fd, "videoWebm"),
        sortOrder: int(fd, "sortOrder") ?? 0,
        isActive: b(fd, "isActive"),
      })
      .where(eq(schema.collections.id, id));
  });
}

export async function saveBrand(fd: FormData) {
  await requireRole(EDIT);
  const id = s(fd, "id") || null;
  await run("/admin/brands", "Brand saved", async () => {
    const db = await getDb();
    const nameEn = s(fd, "nameEn", 120);
    if (!nameEn) throw new Error("Name is required");
    const slug = slugify(s(fd, "slug", 80) || nameEn);
    const logoUrl = (await upload(fd, "logoFile", "image", `brands/${slug}`)) ?? opt(fd, "logoUrl");
    const v = {
      slug,
      nameEn,
      nameAr: s(fd, "nameAr", 120) || nameEn,
      descriptionEn: s(fd, "descriptionEn"),
      descriptionAr: s(fd, "descriptionAr"),
      website: opt(fd, "website"),
      logoUrl,
      sortOrder: int(fd, "sortOrder") ?? 0,
      isActive: b(fd, "isActive"),
    };
    if (id) await db.update(schema.brands).set(v).where(eq(schema.brands.id, id));
    else await db.insert(schema.brands).values(v);
  });
}

export async function saveCategory(fd: FormData) {
  await requireRole(EDIT);
  const id = s(fd, "id") || null;
  await run("/admin/categories", "Category saved", async () => {
    const db = await getDb();
    const nameEn = s(fd, "nameEn", 120);
    if (!nameEn) throw new Error("Name is required");
    const v = { slug: slugify(s(fd, "slug", 80) || nameEn), nameEn, nameAr: s(fd, "nameAr", 120) || nameEn, sortOrder: int(fd, "sortOrder") ?? 0 };
    if (id) await db.update(schema.categories).set(v).where(eq(schema.categories.id, id));
    else await db.insert(schema.categories).values(v);
  });
}

export async function deleteCategory(fd: FormData) {
  await requireRole(ADMIN);
  await run("/admin/categories", "Category deleted", async () => {
    const db = await getDb();
    await db.delete(schema.categories).where(eq(schema.categories.id, s(fd, "id")));
  });
}

/* --------------------------------------------------------------------- orders */

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;
const PAY = ["unpaid", "pending", "paid", "failed", "refunded"] as const;

export async function updateOrder(fd: FormData) {
  await requireRole(ADMIN);
  const id = s(fd, "id");
  await run(`/admin/orders/${id}`, "Order updated", async () => {
    const db = await getDb();
    const status = s(fd, "status") as (typeof STATUSES)[number];
    const paymentStatus = s(fd, "paymentStatus") as (typeof PAY)[number];
    if (!STATUSES.includes(status) || !PAY.includes(paymentStatus)) throw new Error("Invalid status");
    await db.transaction(async (tx) => {
      const [cur] = await tx.select().from(schema.orders).where(eq(schema.orders.id, id));
      if (!cur) throw new Error("Order not found");
      const wasOpen = cur.status !== "cancelled" && cur.status !== "refunded";
      const nowClosed = status === "cancelled" || status === "refunded";
      // Return stock to inventory when an order is cancelled/refunded (once).
      if (wasOpen && nowClosed && b(fd, "restock")) {
        const items = await tx.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
        for (const it of items) {
          if (it.variantId)
            await tx
              .update(schema.variants)
              .set({ stock: sql`${schema.variants.stock} + ${it.quantity}` })
              .where(eq(schema.variants.id, it.variantId));
        }
      }
      await tx
        .update(schema.orders)
        .set({ status, paymentStatus, paymentRef: opt(fd, "paymentRef"), notes: opt(fd, "notes") })
        .where(eq(schema.orders.id, id));
    });
  });
}

/* ------------------------------------------------------------------ customers */

export async function setUserRole(fd: FormData) {
  const me = await requireRole(ADMIN);
  const id = s(fd, "id");
  await run("/admin/customers", "Role updated", async () => {
    const role = s(fd, "role");
    if (!["customer", "editor", "admin"].includes(role)) throw new Error("Invalid role");
    if (id === me.userId) throw new Error("You cannot change your own role");
    const db = await getDb();
    await db.update(schema.users).set({ role: role as Role }).where(eq(schema.users.id, id));
  });
}

/* -------------------------------------------------------------------- coupons */

export async function saveCoupon(fd: FormData) {
  await requireRole(ADMIN);
  const id = s(fd, "id") || null;
  await run("/admin/coupons", "Coupon saved", async () => {
    const db = await getDb();
    const code = s(fd, "code", 40).toUpperCase().replace(/\s+/g, "");
    if (!code) throw new Error("Code is required");
    const type = s(fd, "type") === "fixed" ? "fixed" : "percent";
    const raw = Number(s(fd, "value"));
    if (!Number.isFinite(raw) || raw <= 0) throw new Error("Value must be greater than 0");
    if (type === "percent" && raw > 100) throw new Error("Percent cannot exceed 100");
    const v = {
      code,
      type: type as "fixed" | "percent",
      value: type === "percent" ? Math.round(raw) : Math.round(raw * 100),
      minSubtotal: minor(fd, "minSubtotal") ?? 0,
      maxUses: int(fd, "maxUses"),
      expiresAt: s(fd, "expiresAt") ? new Date(s(fd, "expiresAt")) : null,
      isActive: b(fd, "isActive"),
    };
    if (id) await db.update(schema.coupons).set(v).where(eq(schema.coupons.id, id));
    else await db.insert(schema.coupons).values(v);
  });
}

export async function deleteCoupon(fd: FormData) {
  await requireRole(ADMIN);
  await run("/admin/coupons", "Coupon deleted", async () => {
    const db = await getDb();
    await db.delete(schema.coupons).where(eq(schema.coupons.id, s(fd, "id")));
  });
}

/* ------------------------------------------------------------------- shipping */

export async function saveShipping(fd: FormData) {
  await requireRole(ADMIN);
  const id = s(fd, "id") || null;
  await run("/admin/shipping", "Shipping method saved", async () => {
    const db = await getDb();
    const nameEn = s(fd, "nameEn", 120);
    if (!nameEn) throw new Error("Name is required");
    const v = {
      code: slugify(s(fd, "code", 40) || nameEn),
      nameEn,
      nameAr: s(fd, "nameAr", 120) || nameEn,
      etaEn: s(fd, "etaEn", 120),
      etaAr: s(fd, "etaAr", 120),
      price: minor(fd, "price") ?? 0,
      freeOver: minor(fd, "freeOver"),
      isActive: b(fd, "isActive"),
      sortOrder: int(fd, "sortOrder") ?? 0,
    };
    if (id) await db.update(schema.shippingMethods).set(v).where(eq(schema.shippingMethods.id, id));
    else await db.insert(schema.shippingMethods).values(v);
  });
}

/* -------------------------------------------------------------------- banners */

export async function saveBanner(fd: FormData) {
  await requireRole(EDIT);
  const id = s(fd, "id") || null;
  await run(id ? `/admin/banners/${id}` : "/admin/banners", "Banner saved", async () => {
    const db = await getDb();
    const placement = s(fd, "placement");
    if (!["hero", "announcement", "campaign", "gift"].includes(placement)) throw new Error("Invalid placement");
    const folder = `banners/${placement}`;
    const v = {
      placement,
      titleEn: s(fd, "titleEn", 300),
      titleAr: s(fd, "titleAr", 300),
      subtitleEn: s(fd, "subtitleEn", 300),
      subtitleAr: s(fd, "subtitleAr", 300),
      bodyEn: s(fd, "bodyEn"),
      bodyAr: s(fd, "bodyAr"),
      ctaEn: s(fd, "ctaEn", 80),
      ctaAr: s(fd, "ctaAr", 80),
      href: s(fd, "href", 300),
      imageUrl: b(fd, "removeImage") ? null : ((await upload(fd, "imageFile", "image", folder)) ?? opt(fd, "imageUrl")),
      videoMp4: b(fd, "removeVideo") ? null : ((await upload(fd, "videoMp4File", "video", folder)) ?? opt(fd, "videoMp4")),
      videoWebm: b(fd, "removeVideo") ? null : ((await upload(fd, "videoWebmFile", "video", folder)) ?? opt(fd, "videoWebm")),
      posterUrl: (await upload(fd, "posterFile", "image", folder)) ?? opt(fd, "posterUrl"),
      isActive: b(fd, "isActive"),
      sortOrder: int(fd, "sortOrder") ?? 0,
    };
    if (id) await db.update(schema.banners).set(v).where(eq(schema.banners.id, id));
    else {
      const [r] = await db.insert(schema.banners).values(v).returning({ id: schema.banners.id });
      return `/admin/banners/${r.id}`;
    }
  });
}

export async function deleteBanner(fd: FormData) {
  await requireRole(ADMIN);
  await run("/admin/banners", "Banner deleted", async () => {
    const db = await getDb();
    await db.delete(schema.banners).where(eq(schema.banners.id, s(fd, "id")));
  });
}

/* -------------------------------------------------------------------- content */

export async function saveContent(fd: FormData) {
  await requireRole(EDIT);
  const key = s(fd, "key", 80);
  await run(`/admin/content/${key}`, "Content saved", async () => {
    const db = await getDb();
    await db
      .update(schema.contentBlocks)
      .set({
        titleEn: s(fd, "titleEn", 300),
        titleAr: s(fd, "titleAr", 300),
        bodyEn: s(fd, "bodyEn", 100000),
        bodyAr: s(fd, "bodyAr", 100000),
        imageUrl: b(fd, "removeImage") ? null : ((await upload(fd, "imageFile", "image", `content/${key}`)) ?? opt(fd, "imageUrl")),
        videoMp4: (await upload(fd, "videoMp4File", "video", `content/${key}`)) ?? opt(fd, "videoMp4"),
        updatedAt: new Date(),
      })
      .where(eq(schema.contentBlocks.key, key));
  });
}

/* -------------------------------------------------------------------- reviews */

export async function moderateReview(fd: FormData) {
  await requireRole(EDIT);
  const status = s(fd, "status");
  await run(`/admin/reviews?status=${s(fd, "tab") || "pending"}`, "Review updated", async () => {
    const db = await getDb();
    if (status === "delete") await db.delete(schema.reviews).where(eq(schema.reviews.id, s(fd, "id")));
    else if (status === "approved" || status === "rejected" || status === "pending")
      await db.update(schema.reviews).set({ status }).where(eq(schema.reviews.id, s(fd, "id")));
    else throw new Error("Invalid action");
  });
}

/* ------------------------------------------------------------------- messages */

export async function markMessage(fd: FormData) {
  await requireRole(ADMIN);
  await run("/admin/messages", "Message updated", async () => {
    const db = await getDb();
    await db.update(schema.contactMessages).set({ isRead: s(fd, "read") === "1" }).where(eq(schema.contactMessages.id, s(fd, "id")));
  });
}

/* ------------------------------------------------------------------- settings */

const SETTING_KEYS = [
  "currency",
  "storeEmail",
  "storePhone",
  "storeAddress",
  "instagram",
  "tiktok",
  "snapchat",
  "whatsapp",
  "giftWrapPrice",
  "paymentBadges",
] as const;

export async function saveSettings(fd: FormData) {
  await requireRole(ADMIN);
  await run("/admin/settings", "Settings saved", async () => {
    const db = await getDb();
    for (const key of SETTING_KEYS) {
      let value = s(fd, key, 500);
      if (key === "currency") {
        value = value.toUpperCase();
        if (!/^[A-Z]{3}$/.test(value)) throw new Error("Currency must be a 3-letter ISO code, e.g. AED, SAR, EGP");
      }
      if (key === "giftWrapPrice") {
        const n = Number(value || 0);
        if (!Number.isFinite(n) || n < 0) throw new Error("Gift wrap price must be a positive number");
        value = String(n); // major units, e.g. 25
      }
      await db
        .insert(schema.settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    }
  });
}
