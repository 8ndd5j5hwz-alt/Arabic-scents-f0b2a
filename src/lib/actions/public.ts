"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getSession, rateLimit } from "@/lib/auth";

export type FormState = { ok: boolean; error?: string; field?: string } | null;

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "local";
}

const email = z.string().trim().toLowerCase().email().max(200);

export async function subscribeNewsletter(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("company")) return { ok: true }; // honeypot
  if (!rateLimit(`nl:${await ip()}`, 5)) return { ok: false, error: "rateLimit" };
  const parsed = email.safeParse(fd.get("email"));
  if (!parsed.success) return { ok: false, error: "email" };
  const db = await getDb();
  await db
    .insert(schema.newsletterSubscribers)
    .values({ email: parsed.data, locale: String(fd.get("locale") ?? "en") === "ar" ? "ar" : "en" })
    .onConflictDoNothing();
  return { ok: true };
}

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email,
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(5).max(5000),
});

export async function sendContact(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("company")) return { ok: true };
  if (!rateLimit(`ct:${await ip()}`, 4)) return { ok: false, error: "rateLimit" };
  const parsed = contactSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const f = parsed.error.issues[0]?.path[0];
    return { ok: false, error: f === "email" ? "email" : "required", field: String(f) };
  }
  const db = await getDb();
  await db.insert(schema.contactMessages).values({ ...parsed.data, phone: parsed.data.phone || null });
  // Integration point: forward to client care inbox via RESEND_API_KEY / SMTP (see README).
  return { ok: true };
}

const reviewSchema = z.object({
  productId: z.string().uuid(),
  authorName: z.string().trim().min(1).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  body: z.string().trim().min(10).max(3000),
  locale: z.enum(["en", "ar"]),
});

/** Reviews are stored as "pending" and only shown after an admin approves them. */
export async function submitReview(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("company")) return { ok: true };
  if (!rateLimit(`rv:${await ip()}`, 3)) return { ok: false, error: "rateLimit" };
  const parsed = reviewSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, error: "required", field: String(parsed.error.issues[0]?.path[0]) };
  const db = await getDb();
  const session = await getSession();
  let verified = false;
  if (session) {
    const rows = await db
      .select({ id: schema.orderItems.id })
      .from(schema.orderItems)
      .innerJoin(schema.orders, eq(schema.orders.id, schema.orderItems.orderId))
      .where(and(eq(schema.orders.userId, session.userId), eq(schema.orderItems.productId, parsed.data.productId)));
    verified = rows.length > 0;
  }
  await db.insert(schema.reviews).values({
    ...parsed.data,
    title: parsed.data.title ?? "",
    userId: session?.userId ?? null,
    verifiedPurchase: verified,
    status: "pending",
  });
  return { ok: true };
}
