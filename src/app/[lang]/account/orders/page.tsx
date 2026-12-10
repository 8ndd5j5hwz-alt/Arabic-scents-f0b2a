import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDictionary, isLocale } from "@/lib/i18n";
import { getSession } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrdersTable } from "@/components/account/OrdersTable";

export const metadata: Metadata = { title: "Order history", robots: { index: false } };

export default async function Orders({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const session = await getSession();
  if (!session) redirect(`/${lang}/account?next=/${lang}/account/orders`);
  const t = getDictionary(lang);
  const db = await getDb();
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, session.userId)).orderBy(desc(schema.orders.createdAt));
  return (
    <>
      <PageHeader eyebrow={t.nav.account} title={t.account.orders} />
      <section className="container-luxe py-16">
        <OrdersTable orders={orders} t={t} lang={lang} />
      </section>
    </>
  );
}
