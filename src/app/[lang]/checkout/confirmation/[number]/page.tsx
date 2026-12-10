import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { fmt, getDictionary, isLocale } from "@/lib/i18n";
import { getSession } from "@/lib/auth";
import { money } from "@/lib/format";
import { Mark } from "@/components/ui/Emblem";
import { StarDivider } from "@/components/ui/Pattern";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false } };

export default async function Confirmation({ params, searchParams }: { params: Promise<{ lang: string; number: string }>; searchParams: Promise<{ token?: string }> }) {
  const { lang, number } = await params;
  const { token } = await searchParams;
  if (!isLocale(lang) || !/^\d+$/.test(number)) notFound();
  const t = getDictionary(lang);
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.number, Number(number)), with: { items: true } });
  const session = await getSession();
  if (!order || (order.accessToken !== token && order.userId !== session?.userId)) notFound();
  const m = (n: number) => money(n, order.currency, lang);

  return (
    <section className="container-luxe max-w-3xl py-20 text-center md:py-28">
      <Mark className="mx-auto h-24" alt="" />
      <h1 className="display-caps mt-10 font-display text-[length:var(--text-h1)] leading-none">{t.confirmation.title}</h1>
      <p className="mt-4 font-display text-2xl italic text-champagne rtl:not-italic">{t.confirmation.subtitle}</p>
      <StarDivider className="my-10" />
      <dl className="grid gap-6 text-sm sm:grid-cols-3">
        <div>
          <dt className="eyebrow">{t.confirmation.number}</dt>
          <dd className="mt-2 font-display text-3xl">#{order.number}</dd>
        </div>
        <div>
          <dt className="eyebrow">{t.confirmation.status}</dt>
          <dd className="mt-2">{t.status[order.status]}</dd>
        </div>
        <div>
          <dt className="eyebrow">{t.confirmation.payment}</dt>
          <dd className="mt-2">{order.paymentMethod === "cod" ? t.checkout.cod : t.checkout.card}</dd>
        </div>
      </dl>
      <ul className="mt-12 divide-y divide-line border-y border-line text-start">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between py-4 text-sm">
            <span>
              {i.quantity} × {lang === "ar" ? i.nameAr : i.nameEn} {i.sizeMl ? `· ${i.sizeMl}${t.product.ml}` : ""}
            </span>
            <span>{m(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="ms-auto mt-6 max-w-xs space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-ivory-dim">{t.cart.subtotal}</dt><dd>{m(order.subtotal)}</dd></div>
        {order.discount > 0 && <div className="flex justify-between text-success"><dt>{t.cart.discount}</dt><dd>−{m(order.discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-ivory-dim">{t.cart.shipping}</dt><dd>{order.shipping ? m(order.shipping) : t.cart.free}</dd></div>
        <div className="flex justify-between border-t border-line pt-3 font-display text-xl"><dt>{t.cart.total}</dt><dd className="text-champagne">{m(order.total)}</dd></div>
      </dl>
      <p className="mt-10 text-sm text-ivory-dim">{fmt(t.confirmation.emailSent, { email: order.email })}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href={`/${lang}/shop`} className="btn btn-gold">{t.confirmation.continue}</Link>
        {session && <Link href={`/${lang}/account/orders`} className="btn btn-ghost">{t.confirmation.viewOrders}</Link>}
      </div>
    </section>
  );
}
