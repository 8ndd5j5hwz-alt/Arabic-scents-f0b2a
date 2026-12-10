import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { getDb, schema, type DB } from "./db";

export type CartLine = { variantId: string; quantity: number };
export type QuoteLine = {
  variantId: string;
  productId: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  sizeMl: number | null;
  unitPrice: number;
  quantity: number;
  stock: number;
  available: boolean;
};
export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  giftWrap: number;
  total: number;
  coupon: { code: string; valid: boolean; reason?: "invalid" | "min"; minSubtotal?: number } | null;
  shippingMethod: { code: string; price: number; freeOver: number | null } | null;
  unavailable: string[];
};

/** Authoritative server-side pricing. Client-side prices are never trusted. */
export async function quote(
  cart: CartLine[],
  opts: { coupon?: string | null; shipping?: string | null; giftWrap?: boolean } = {},
  dbArg?: DB,
): Promise<Quote> {
  const db = dbArg ?? (await getDb());
  const clean = cart
    .filter((l) => typeof l.variantId === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
    .slice(0, 50)
    .map((l) => ({ ...l, quantity: Math.min(l.quantity, 20) }));
  const ids = [...new Set(clean.map((l) => l.variantId))];
  const rows = ids.length
    ? await db
        .select({ v: schema.variants, p: schema.products })
        .from(schema.variants)
        .innerJoin(schema.products, eq(schema.products.id, schema.variants.productId))
        .where(and(inArray(schema.variants.id, ids), eq(schema.products.isActive, true)))
    : [];

  const lines: QuoteLine[] = [];
  const unavailable: string[] = [];
  for (const l of clean) {
    const r = rows.find((x) => x.v.id === l.variantId);
    if (!r || r.v.price == null || r.v.price <= 0) {
      unavailable.push(l.variantId);
      continue;
    }
    lines.push({
      variantId: r.v.id,
      productId: r.p.id,
      slug: r.p.slug,
      nameEn: r.p.nameEn,
      nameAr: r.p.nameAr,
      sizeMl: r.v.sizeMl,
      unitPrice: r.v.price,
      quantity: l.quantity,
      stock: r.v.stock,
      available: r.v.stock >= l.quantity,
    });
  }
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  let discount = 0;
  let coupon: Quote["coupon"] = null;
  if (opts.coupon) {
    const code = opts.coupon.trim().toUpperCase();
    const [c] = await db.select().from(schema.coupons).where(eq(schema.coupons.code, code));
    const valid =
      !!c && c.isActive && (!c.expiresAt || c.expiresAt > new Date()) && (c.maxUses == null || c.usedCount < c.maxUses);
    if (!valid) coupon = { code, valid: false, reason: "invalid" };
    else if (subtotal < c.minSubtotal) coupon = { code, valid: false, reason: "min", minSubtotal: c.minSubtotal };
    else {
      discount = c.type === "percent" ? Math.round((subtotal * Math.min(c.value, 100)) / 100) : Math.min(c.value, subtotal);
      coupon = { code, valid: true };
    }
  }

  let shipping = 0;
  let shippingMethod: Quote["shippingMethod"] = null;
  const methods = await db.select().from(schema.shippingMethods).where(eq(schema.shippingMethods.isActive, true));
  const m = methods.find((x) => x.code === opts.shipping) ?? methods.sort((a, b) => a.sortOrder - b.sortOrder)[0];
  if (m && lines.length) {
    shipping = m.freeOver != null && subtotal - discount >= m.freeOver ? 0 : m.price;
    shippingMethod = { code: m.code, price: m.price, freeOver: m.freeOver };
  }

  let giftWrap = 0;
  if (opts.giftWrap) {
    const [gw] = await db.select().from(schema.settings).where(eq(schema.settings.key, "giftWrapPrice"));
    giftWrap = Math.max(0, Math.round(Number(gw?.value ?? 0) * 100)) || 0;
  }

  return {
    lines,
    subtotal,
    discount,
    shipping,
    giftWrap,
    total: Math.max(0, subtotal - discount + shipping + giftWrap),
    coupon,
    shippingMethod,
    unavailable,
  };
}
