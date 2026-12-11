import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { getDb, schema } from "./db";

export const SESSION_COOKIE = "as_session";
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

export type Role = "customer" | "editor" | "admin";
export type Session = { userId: string; role: Role; name: string; email: string };

function secret() {
  // Prefer AUTH_SECRET. If only DATABASE_URL is set (e.g. a quick Vercel preview), derive a stable secret from it.
  const s =
    process.env.AUTH_SECRET ||
    (process.env.DATABASE_URL ? createHash("sha256").update(`as-session:${process.env.DATABASE_URL}`).digest("base64") : undefined);
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
      throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters");
    }
    return new TextEncoder().encode("dev-only-secret-change-me-dev-only-secret-change-me");
  }
  return new TextEncoder().encode(s);
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(s: Session) {
  const token = await new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function verifyToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

/** Current session, re-validated against the database (role changes / deleted users take effect). */
export const getSession = cache(async (): Promise<Session | null> => {
  const s = await verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const db = await getDb();
  const [u] = await db
    .select({ id: schema.users.id, role: schema.users.role, name: schema.users.name, email: schema.users.email })
    .from(schema.users)
    .where(eq(schema.users.id, s.userId));
  if (!u) return null;
  return { userId: u.id, role: u.role, name: u.name, email: u.email };
});

export async function requireRole(roles: Role[]) {
  const s = await getSession();
  if (!s || !roles.includes(s.role)) {
    const { redirect } = await import("next/navigation");
    redirect("/admin/login");
  }
  return s!;
}

/** Tiny in-memory rate limiter (per server instance). Use Redis/Upstash in multi-instance production. */
const hits = new Map<string, { n: number; t: number }>();
export function rateLimit(key: string, max = 8, windowMs = 60_000) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > windowMs) {
    hits.set(key, { n: 1, t: now });
    return true;
  }
  h.n++;
  return h.n <= max;
}
