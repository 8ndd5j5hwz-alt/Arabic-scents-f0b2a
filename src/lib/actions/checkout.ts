"use server";

import crypto from "node:crypto";
import { z } from "zod";
import { and, eq, gte, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getSession, rateLimit } from "@/lib/auth";
import { quote, type CartLine } from "@/lib/pricing";
import { paymentMethods, startPayment } from "@/lib/payments";
import { headers } from "next/headers";

export async function getQuote(cart: CartLine[], coupon: string | null, shipping: string | null, giftWrap = false) {
  return quote(cart, { coupon, shipping, giftWrap });
}

const orderSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().regex(/^[+0-9 ()-]{7,20}$/),
  fullName: z.string().trim().min(2).max(120),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  region: z.string().trim().max(80).optional().or(z.literal("")),
  country: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  shipping: z.string().min(1).max(40),
  payment: z.enum(["cod", "card"]),
  coupon: z.string().max(40).optional().or(z.literal("")),
  giftWrap: z.string().optional(),
  giftMessage: z.string().max(300).optional().or(z.literal("")),
  notes: z.string().max(1000).optional().or(z.literal("")),
  locale: z.enum(["en", "ar"]),
  cart: z.string().max(10000),
});

export type PlaceOrderResult =
  | { ok: true; number: number; token: string; redirectUrl: string | null }
  | { ok: false; error: string; field?: string; detail?: string };

export async function placeOrder(fd: FormData): Promise<PlaceOrderResult> {
  const h = await headers();
  if (!rateLimit(`order:${h.get("x-forwarded-for") ?? "local"}`, 6)) return { ok: false, error: "rateLimit" };
  const parsed = orderSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const f = String(parsed.error.issues[0]?.path[0]);
    return { ok: false, error: f === "email" ? "email" : f === "phone" ? "phone" : "required", field: f };
  }
  const d = parsed.data;
  let cart: CartLine[];
  try {
    cart = z.array(z.object({ variantId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).max(50).parse(JSON.parse(d.cart));
  } catch {
    return { ok: false, error: "generic" };
  }
  if (!cart.length) return { ok: false, error: "generic" };
  const method = paymentMethods().find((m) => m.code === d.payment);
  if (!method?.enabled) return { ok: false, error: "payment" };

  const db = await getDb();
  const session = await getSession();
  const [cur] = await db.select().from(schema.settings).where(eq(schema.settings.key, "currency"));
  const currency = cur?.value ?? "AED";

  try {
    const result = await db.transaction(async (tx) => {
      const q = await quote(cart, { coupon: d.coupon || null, shipping: d.shipping, giftWrap: d.giftWrap === "on" }, tx as never);
      if (q.unavailable.length || !q.lines.length) throw new OrderError("stock", "");
      if (d.coupon && !q.coupon?.valid) throw new OrderError("coupon", "");
      for (const l of q.lines) {
        const upd = await tx
          .update(schema.variants)
          .set({ stock: sql`${schema.variants.stock} - ${l.quantity}` })
          .where(and(eq(schema.variants.id, l.variantId), gte(schema.variants.stock, l.quantity)))
          .returning({ id: schema.variants.id });
        if (!upd.length) throw new OrderError("stock", d.locale === "ar" ? l.nameAr : l.nameEn);
      }
      if (q.coupon?.valid) {
        await tx
          .update(schema.coupons)
          .set({ usedCount: sql`${schema.coupons.usedCount} + 1` })
          .where(eq(schema.coupons.code, q.coupon.code));
      }
      const token = crypto.randomBytes(18).toString("base64url");
      const [order] = await tx
        .insert(schema.orders)
        .values({
          userId: session?.userId ?? null,
          email: d.email,
          phone: d.phone,
          shippingAddress: {
            fullName: d.fullName,
            phone: d.phone,
            line1: d.line1,
            line2: d.line2 || undefined,
            city: d.city,
            region: d.region || undefined,
            country: d.country,
            postalCode: d.postalCode || undefined,
          },
          shippingMethod: q.shippingMethod?.code ?? d.shipping,
          paymentMethod: d.payment,
          paymentStatus: d.payment === "cod" ? "unpaid" : "pending",
          status: "pending",
          currency,
          subtotal: q.subtotal,
          discount: q.discount,
          shipping: q.shipping + q.giftWrap,
          total: q.total,
          couponCode: q.coupon?.valid ? q.coupon.code : null,
          giftWrap: d.giftWrap === "on",
          giftMessage: d.giftMessage || null,
          notes: d.notes || null,
          locale: d.locale,
          accessToken: token,
        })
        .returning();
      await tx.insert(schema.orderItems).values(
        q.lines.map((l) => ({
          orderId: order.id,
          productId: l.productId,
          variantId: l.variantId,
          nameEn: l.nameEn,
          nameAr: l.nameAr,
          sizeMl: l.sizeMl,
          unitPrice: l.unitPrice,
          quantity: l.quantity,
        })),
      );
      return order;
    });
    const redirectUrl = await startPayment(d.payment, {
      id: result.id,
      number: result.number,
      total: result.total,
      currency,
      email: d.email,
    });
    // Integration point: send order confirmation email (RESEND_API_KEY) & notify the team.
    return { ok: true, number: result.number, token: result.accessToken, redirectUrl };
  } catch (e) {
    if (e instanceof OrderError) return { ok: false, error: e.code, detail: e.detail };
    console.error("placeOrder failed", e);
    return { ok: false, error: "generic" };
  }
}

class OrderError extends Error {
  constructor(
    public code: string,
    public detail: string,
  ) {
    super(code);
  }
}
