import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDictionary, isLocale } from "@/lib/i18n";
import { getSession } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { dateFmt, money } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default async function OrderDetail({ params }: { params: Promise<{ lang: string; number: string }> }) {
  const { lang, number } = await params;
  if (!isLocale(lang) || !/^\d+$/.test(number)) notFound();
  const session = await getSession();
  if (!session) redirect(`/${lang}/account`);
  const t = getDictionary(lang);
  const db = await getDb();
  const o = await db.query.orders.findFirst({
    where: and(eq(schema.orders.number, Number(number)), eq(schema.orders.userId, session.userId)),
    with: { items: true },
  });
  if (!o) notFound();
  const m = (n: number) => money(n, o.currency, lang);
  const steps = ["pending", "confirmed", "processing", "shipped", "delivered"] as const;
  const idx = steps.indexOf(o.status as (typeof steps)[number]);
  return (
    <>
      <PageHeader eyebrow={`${t.account.order} #${o.number}`} title={t.account.details} subtitle={dateFmt(o.createdAt, lang)} />
      <section className="container-luxe max-w-4xl py-16">
        <ol className="mb-14 grid grid-cols-5 gap-2 text-center text-[0.65rem] uppercase tracking-[0.12em] rtl:tracking-normal">
          {steps.map((s, i) => (
            <li key={s} className={`border-t-2 pt-3 ${i <= idx ? "border-gold text-champagne" : "border-line text-ivory-dim"}`}>
              {t.status[s]}
            </li>
          ))}
        </ol>
        {(o.status === "cancelled" || o.status === "refunded") && <p className="mb-10 text-danger">{t.status[o.status]}</p>}
        <ul className="divide-y divide-line border-y border-line">
          {o.items.map((i) => (
            <li key={i.id} className="flex justify-between py-4 text-sm">
              <span>{i.quantity} × {lang === "ar" ? i.nameAr : i.nameEn} {i.sizeMl ? `· ${i.sizeMl}${t.product.ml}` : ""}</span>
              <span>{m(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <div className="text-sm leading-relaxed text-ivory-dim">
            <p className="eyebrow mb-3">{t.checkout.delivery}</p>
            <p className="text-ivory">{o.shippingAddress.fullName}</p>
            <p>{o.shippingAddress.line1}</p>
            {o.shippingAddress.line2 && <p>{o.shippingAddress.line2}</p>}
            <p>{[o.shippingAddress.city, o.shippingAddress.region, o.shippingAddress.country].filter(Boolean).join(", ")}</p>
            <p dir="ltr" className="rtl:text-right">{o.phone}</p>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-ivory-dim">{t.cart.subtotal}</dt><dd>{m(o.subtotal)}</dd></div>
            {o.discount > 0 && <div className="flex justify-between text-success"><dt>{t.cart.discount}</dt><dd>−{m(o.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-ivory-dim">{t.cart.shipping}</dt><dd>{o.shipping ? m(o.shipping) : t.cart.free}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 font-display text-xl"><dt>{t.cart.total}</dt><dd className="text-champagne">{m(o.total)}</dd></div>
            <div className="flex justify-between pt-2 text-xs text-ivory-dim"><dt>{t.confirmation.payment}</dt><dd>{o.paymentMethod === "cod" ? t.checkout.cod : t.checkout.card} · {t.status[o.paymentStatus as keyof typeof t.status] ?? o.paymentStatus}</dd></div>
          </dl>
        </div>
        <Link href={`/${lang}/account/orders`} className="link-luxe mt-14 inline-block text-xs uppercase tracking-[0.2em] text-champagne rtl:tracking-normal">← {t.account.back}</Link>
      </section>
    </>
  );
}
