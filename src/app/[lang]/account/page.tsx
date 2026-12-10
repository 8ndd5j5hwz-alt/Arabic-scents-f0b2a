import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { fmt, getDictionary, isLocale } from "@/lib/i18n";
import { getSession } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { logout } from "@/lib/actions/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { AuthForms, ProfileForm } from "@/components/account/AuthForms";
import { OrdersTable } from "@/components/account/OrdersTable";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default async function Account({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { next } = await searchParams;
  const t = getDictionary(lang);
  const session = await getSession();
  if (!session)
    return (
      <>
        <PageHeader eyebrow={t.nav.account} title={t.account.title} />
        <section className="container-luxe py-16">
          <AuthForms next={next?.startsWith("/") ? next : undefined} />
        </section>
      </>
    );
  const db = await getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, session.userId));
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, session.userId)).orderBy(desc(schema.orders.createdAt)).limit(5);
  return (
    <>
      <PageHeader eyebrow={t.nav.account} title={fmt(t.account.hello, { name: user.name.split(" ")[0] })} />
      <section className="container-luxe grid gap-16 py-16 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="mb-8 font-display text-3xl">{t.account.profile}</h2>
          <p className="mb-6 text-sm text-ivory-dim">{user.email}</p>
          <ProfileForm name={user.name} phone={user.phone ?? ""} marketing={user.marketingOptIn} />
          <form action={logout} className="mt-10">
            <input type="hidden" name="locale" value={lang} />
            <button className="link-luxe text-xs uppercase tracking-[0.2em] text-ivory-dim rtl:tracking-normal">{t.account.signOut}</button>
          </form>
        </div>
        <div>
          <h2 className="mb-8 font-display text-3xl">{t.account.orders}</h2>
          <OrdersTable orders={orders} t={t} lang={lang} />
        </div>
      </section>
    </>
  );
}
