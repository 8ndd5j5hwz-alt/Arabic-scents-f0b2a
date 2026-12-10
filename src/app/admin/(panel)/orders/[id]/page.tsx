import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { updateOrder } from "@/lib/actions/admin";
import { dateFmt, money } from "@/lib/format";
import { Area, Card, Check, Field, Flash, PageTitle, Select, btnGhost } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";

export const metadata = { title: "Order" };

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["admin"]);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const o = await db.query.orders.findFirst({ where: eq(schema.orders.id, id), with: { items: true } });
  if (!o) notFound();
  const m = (v: number) => money(v, o.currency, "en");
  const a = o.shippingAddress;

  return (
    <>
      <PageTitle
        title={`Order #${o.number}`}
        sub={`Placed ${dateFmt(o.createdAt, "en")} · ${o.locale === "ar" ? "Arabic" : "English"} storefront`}
        action={<Link href="/admin/orders" className={btnGhost}>All orders</Link>}
      />
      <Flash ok={sp.ok} err={sp.err} />
      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <Card title="Items">
            <ul className="divide-y divide-line text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-3">
                  <span>
                    {i.productId ? <Link className="link-luxe" href={`/admin/products/${i.productId}`}>{i.nameEn}</Link> : i.nameEn}
                    {i.sizeMl ? ` · ${i.sizeMl} ml` : ""} × {i.quantity}
                  </span>
                  <span>{m(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ivory-dim">Subtotal</dt><dd>{m(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between"><dt className="text-ivory-dim">Discount {o.couponCode && `(${o.couponCode})`}</dt><dd>−{m(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ivory-dim">Shipping ({o.shippingMethod})</dt><dd>{m(o.shipping)}</dd></div>
              <div className="flex justify-between font-display text-xl"><dt>Total</dt><dd>{m(o.total)}</dd></div>
            </dl>
          </Card>
          <div className="grid gap-8 md:grid-cols-2">
            <Card title="Customer">
              <p className="text-sm leading-7">
                {a.fullName}<br />
                <a className="link-luxe" href={`mailto:${o.email}`}>{o.email}</a><br />
                <a className="link-luxe" href={`tel:${o.phone}`}>{o.phone}</a>
              </p>
              {o.userId ? <p className="mt-2 text-xs text-ivory-dim">Registered customer</p> : <p className="mt-2 text-xs text-ivory-dim">Guest checkout</p>}
            </Card>
            <Card title="Ship to">
              <p className="text-sm leading-7">
                {a.fullName}<br />{a.line1}{a.line2 ? <><br />{a.line2}</> : null}<br />
                {a.city}{a.region ? `, ${a.region}` : ""} {a.postalCode}<br />{a.country}<br />{a.phone}
              </p>
            </Card>
          </div>
          {(o.giftWrap || o.giftMessage) && (
            <Card title="Gift">
              <p className="text-sm">{o.giftWrap ? "Gift wrapping requested." : ""}</p>
              {o.giftMessage && <blockquote className="mt-3 border-s border-gold ps-4 text-sm italic">{o.giftMessage}</blockquote>}
            </Card>
          )}
        </div>

        <Card title="Fulfilment" className="h-fit">
          <form action={updateOrder} className="space-y-5">
            <input type="hidden" name="id" value={o.id} />
            <Select label="Order status" name="status" defaultValue={o.status} options={["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"].map((v) => ({ value: v, label: v }))} />
            <Select label={`Payment (${o.paymentMethod})`} name="paymentStatus" defaultValue={o.paymentStatus} options={["unpaid", "pending", "paid", "failed", "refunded"].map((v) => ({ value: v, label: v }))} />
            <Field label="Payment / tracking reference" name="paymentRef" defaultValue={o.paymentRef ?? ""} />
            <Area label="Notes" name="notes" defaultValue={o.notes ?? ""} rows={3} />
            {o.status !== "cancelled" && o.status !== "refunded" && <Check name="restock" label="Return items to stock if cancelling / refunding" defaultChecked />}
            <Submit>Update order</Submit>
          </form>
          <p className="mt-5 text-xs text-ivory-dim">The customer sees status changes on their order page. Automatic e-mail/SMS notifications need an e-mail provider (see handover notes).</p>
        </Card>
      </div>
    </>
  );
}
