import Link from "next/link";
import { and, desc, eq, inArray, isNotNull, isNull, lt, ne, notInArray, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { dateFmt, money } from "@/lib/format";
import { Badge, Card, PageTitle, Table } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

const n = sql<number>`count(*)::int`;

export default async function Dashboard() {
  const s = await requireRole(["editor", "admin"]);
  const db = await getDb();
  const { currency } = await getSettings();
  const P = schema.products;
  const V = schema.variants;
  const O = schema.orders;

  const [
    [{ n: products }],
    [{ n: active }],
    [{ n: priced }],
    [{ n: withPhotos }],
    [{ n: sizeMissing }],
    [{ n: inStock }],
    [{ n: orders }],
    [{ n: openOrders }],
    [{ v: revenue }],
    [{ n: pendingReviews }],
    [{ n: unread }],
    [{ n: subs }],
    recent,
    low,
  ] = await Promise.all([
    db.select({ n }).from(P),
    db.select({ n }).from(P).where(eq(P.isActive, true)),
    db.select({ n: sql<number>`count(distinct ${V.productId})::int` }).from(V).where(isNotNull(V.price)),
    db.select({ n }).from(P).where(sql`jsonb_array_length(${P.images}) > 0`),
    db.select({ n: sql<number>`count(distinct ${V.productId})::int` }).from(V).where(isNull(V.sizeMl)),
    db.select({ n: sql<number>`count(distinct ${V.productId})::int` }).from(V).where(sql`${V.stock} > 0`),
    db.select({ n }).from(O),
    db.select({ n }).from(O).where(inArray(O.status, ["pending", "confirmed", "processing"])),
    db.select({ v: sql<number>`coalesce(sum(${O.total}),0)::int` }).from(O).where(notInArray(O.status, ["cancelled", "refunded"])),
    db.select({ n }).from(schema.reviews).where(eq(schema.reviews.status, "pending")),
    db.select({ n }).from(schema.contactMessages).where(eq(schema.contactMessages.isRead, false)),
    db.select({ n }).from(schema.newsletterSubscribers),
    db.select().from(O).orderBy(desc(O.createdAt)).limit(6),
    db
      .select({ id: P.id, nameEn: P.nameEn, sku: V.sku, stock: V.stock, size: V.sizeMl })
      .from(V)
      .innerJoin(P, eq(P.id, V.productId))
      .where(and(isNotNull(V.price), lt(V.stock, 5), ne(P.isActive, false)))
      .orderBy(V.stock)
      .limit(8),
  ]);

  const pct = (x: number) => (products ? Math.round((x / products) * 100) : 0);
  const readiness = [
    { label: "Have a price", v: priced, href: "/admin/products?filter=unpriced", todo: "Set prices" },
    { label: "Have product photos", v: withPhotos, href: "/admin/products?filter=nophotos", todo: "Upload photos" },
    { label: "Have stock", v: inStock, href: "/admin/products?filter=nostock", todo: "Set stock" },
    { label: "Have a published size", v: products - sizeMissing, href: "/admin/products?filter=nosize", todo: "Add sizes" },
  ];

  const stats = [
    { label: "Products", v: `${active} / ${products}`, sub: "active / total" },
    ...(s.role === "admin"
      ? [
          { label: "Orders", v: String(orders), sub: `${openOrders} to fulfil` },
          { label: "Revenue", v: money(revenue, currency, "en"), sub: "excl. cancelled" },
        ]
      : []),
    { label: "Reviews to moderate", v: String(pendingReviews), sub: "pending" },
    ...(s.role === "admin"
      ? [
          { label: "Unread messages", v: String(unread), sub: "contact form" },
          { label: "Subscribers", v: String(subs), sub: "newsletter" },
        ]
      : []),
  ];

  return (
    <>
      <PageTitle title={`Welcome, ${s.name.split(" ")[0]}`} sub="Everything that powers the ARABIC SCENTS storefront is managed here." />

      <div className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 xl:grid-cols-6">
        {stats.map((x) => (
          <div key={x.label} className="bg-ink p-5">
            <p className="text-[0.62rem] uppercase tracking-[0.2em] text-ivory-dim">{x.label}</p>
            <p className="mt-3 font-display text-3xl">{x.v}</p>
            <p className="mt-1 text-xs text-ivory-dim/70">{x.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <Card title="Catalogue readiness">
          <p className="mb-5 text-sm text-ivory-dim">
            Products only become purchasable once they have a price and stock. Until then the store shows &ldquo;Price coming soon&rdquo;.
          </p>
          <ul className="space-y-5">
            {readiness.map((r) => (
              <li key={r.label}>
                <div className="mb-2 flex items-baseline justify-between text-sm">
                  <span>{r.label}</span>
                  <span className="text-ivory-dim">
                    {r.v} of {products}
                    {r.v < products && (
                      <Link href={r.href} className="link-luxe ms-3 text-champagne">
                        {r.todo} →
                      </Link>
                    )}
                  </span>
                </div>
                <div className="h-px w-full bg-line">
                  <div className="h-px bg-gold" style={{ width: `${pct(r.v)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Low stock (priced sizes under 5)">
          {low.length === 0 ? (
            <p className="text-sm text-ivory-dim">Nothing to restock yet.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {low.map((l) => (
                <li key={l.sku} className="flex justify-between py-2.5">
                  <Link href={`/admin/products/${l.id}#variants`} className="link-luxe">
                    {l.nameEn} {l.size ? `· ${l.size} ml` : ""}
                  </Link>
                  <span className={l.stock === 0 ? "text-danger" : "text-amber-300"}>{l.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {s.role === "admin" && (
        <div className="mt-8">
          <h2 className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-champagne">Latest orders</h2>
          {recent.length === 0 ? (
            <p className="border border-line p-6 text-sm text-ivory-dim">No orders yet.</p>
          ) : (
            <Table head={["Order", "Date", "Customer", "Status", "Payment", "Total"]}>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <Link className="link-luxe" href={`/admin/orders/${o.id}`}>
                      #{o.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ivory-dim">{dateFmt(o.createdAt, "en")}</td>
                  <td className="px-4 py-3">{o.shippingAddress.fullName}</td>
                  <td className="px-4 py-3">
                    <Badge tone={o.status === "pending" ? "warn" : o.status === "cancelled" ? "bad" : "gold"}>{o.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={o.paymentStatus === "paid" ? "ok" : "muted"}>{o.paymentStatus}</Badge>
                  </td>
                  <td className="px-4 py-3">{money(o.total, o.currency, "en")}</td>
                </tr>
              ))}
            </Table>
          )}
        </div>
      )}
    </>
  );
}
