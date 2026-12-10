"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createSession, destroySession, getSession, hashPassword, rateLimit, verifyPassword } from "@/lib/auth";
import type { FormState } from "./public";

const email = z.string().trim().toLowerCase().email().max(200);

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

function safeNext(next: FormDataEntryValue | null, fallback: string) {
  const n = String(next ?? "");
  return n.startsWith("/") && !n.startsWith("//") ? n : fallback;
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  if (!rateLimit(`login:${await ip()}`, 10)) return { ok: false, error: "rateLimit" };
  const e = email.safeParse(fd.get("email"));
  const pw = String(fd.get("password") ?? "");
  if (!e.success || !pw) return { ok: false, error: "credentials" };
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, e.data));
  if (!u || !(await verifyPassword(pw, u.passwordHash))) return { ok: false, error: "credentials" };
  await createSession({ userId: u.id, role: u.role, name: u.name, email: u.email });
  const admin = fd.get("area") === "admin";
  if (admin && u.role === "customer") {
    await destroySession();
    return { ok: false, error: "credentials" };
  }
  redirect(safeNext(fd.get("next"), admin ? "/admin" : `/${fd.get("locale") === "ar" ? "ar" : "en"}/account`));
}

const registerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email,
  password: z.string().min(8).max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  marketing: z.string().optional(),
  locale: z.enum(["en", "ar"]),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  if (!rateLimit(`reg:${await ip()}`, 5)) return { ok: false, error: "rateLimit" };
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const f = String(parsed.error.issues[0]?.path[0]);
    return { ok: false, error: f === "email" ? "email" : f === "password" ? "password" : "required", field: f };
  }
  const d = parsed.data;
  const db = await getDb();
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, d.email));
  if (exists) return { ok: false, error: "exists", field: "email" };
  const [u] = await db
    .insert(schema.users)
    .values({
      email: d.email,
      name: d.name,
      phone: d.phone || null,
      passwordHash: await hashPassword(d.password),
      role: "customer",
      locale: d.locale,
      marketingOptIn: d.marketing === "on",
    })
    .returning();
  // Link any guest orders placed with this email.
  await db.update(schema.orders).set({ userId: u.id }).where(eq(schema.orders.email, d.email));
  await createSession({ userId: u.id, role: u.role, name: u.name, email: u.email });
  redirect(safeNext(fd.get("next"), `/${d.locale}/account`));
}

export async function logout(fd: FormData) {
  await destroySession();
  redirect(fd.get("area") === "admin" ? "/admin/login" : `/${fd.get("locale") === "ar" ? "ar" : "en"}`);
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const s = await getSession();
  if (!s) return { ok: false, error: "generic" };
  const name = z.string().trim().min(1).max(120).safeParse(fd.get("name"));
  if (!name.success) return { ok: false, error: "required", field: "name" };
  const db = await getDb();
  await db
    .update(schema.users)
    .set({ name: name.data, phone: String(fd.get("phone") ?? "").slice(0, 40) || null, marketingOptIn: fd.get("marketing") === "on" })
    .where(eq(schema.users.id, s.userId));
  return { ok: true };
}
