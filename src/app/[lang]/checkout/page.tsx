import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { isLocale, L } from "@/lib/i18n";
import { getShippingMethods } from "@/lib/data";
import { getSession } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { paymentMethods } from "@/lib/payments";
import { CheckoutForm } from "@/components/cart/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function Checkout({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [methods, session] = await Promise.all([getShippingMethods(), getSession()]);
  let prefill: { email: string; name: string; phone: string; address: Record<string, string> | null } | null = null;
  if (session) {
    const db = await getDb();
    const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.userId));
    const [a] = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, session.userId));
    prefill = { email: u.email, name: u.name, phone: u.phone ?? "", address: (a?.data as Record<string, string>) ?? null };
  }
  return (
    <CheckoutForm
      loggedIn={!!session}
      prefill={prefill}
      shipping={methods.map((m) => ({ code: m.code, name: L(m, "name", lang), eta: L(m, "eta", lang), price: m.price, freeOver: m.freeOver }))}
      payments={paymentMethods()}
    />
  );
}
