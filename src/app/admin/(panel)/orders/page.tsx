import Link from "next/link";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { dateFmt, money } from "@/lib/format";
import { Badge, PageTitle, Pager, Table, btn } from "@/components/admin/ui";

export const metadata = { title: "Orders" };
const PER = 30;
const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"];

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const O = schema.orders;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: SQL[] = [];
  if (sp.status && STATUSES.includes(sp.status)) where.push(eq(O.status, sp.status as (typeof O.status.enumValues)[number]));
  if (sp.q) {
    const num = Number(sp.q.replace("#", ""));
    where.push(or(ilike(O.email, `%${sp.q}%`), ilike(O.phone, `%${sp.q}%`), ...(Number.isInteger(num) ? [eq(O.number, num)] : []))!);
  }
  const cond = where.length ? and(...where) : undefined;
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(O).where(cond);
  const rows = await db.select().from(O).where(cond).orderBy(desc(O.createdAt)).limit(PER).offset((page - 1) * PER);
  const qs = new URLSearchParams(Object.entries({ status: sp.status ?? "", q: sp.q ?? "" }).filter(([, v]) => v)).toString();

  return (
    <>
      <PageTitle title="Orders" sub="Confirm, fulfil and track every order. Cash-on-delivery orders are marked paid once collected." />
      <form className="mb-6 grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <input name="q" defaultValue={sp.q} placeholder="Order #, email or phone" className="field-box text-sm" />
        <select name="status" defaultValue={sp.status ?? ""} className="field-box text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className={btn}>Filter</button>
      </form>
      {rows.length === 0 ? (
        <p className="border border-line p-6 text-sm text-ivory-dim">No orders found.</p>
      ) : (
        <Table head={["Order", "Date", "Customer", "Shipping", "Payment", "Status", "Total"]}>
          {rows.map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3"><Link className="link-luxe" href={`/admin/orders/${o.id}`}>#{o.number}</Link></td>
              <td className="px-4 py-3 text-ivory-dim">{dateFmt(o.createdAt, "en")}</td>
              <td className="px-4 py-3">{o.shippingAddress.fullName}<div className="text-xs text-ivory-dim">{o.email}</div></td>
              <td className="px-4 py-3 text-ivory-dim">{o.shippingAddress.city}, {o.shippingAddress.country}</td>
              <td className="px-4 py-3"><Badge tone={o.paymentStatus === "paid" ? "ok" : "muted"}>{o.paymentMethod} · {o.paymentStatus}</Badge></td>
              <td className="px-4 py-3"><Badge tone={o.status === "pending" ? "warn" : o.status === "cancelled" || o.status === "refunded" ? "bad" : "gold"}>{o.status}</Badge></td>
              <td className="px-4 py-3">{money(o.total, o.currency, "en")}</td>
            </tr>
          ))}
        </Table>
      )}
      <Pager page={page} pages={Math.ceil(total / PER)} base={`/admin/orders${qs ? `?${qs}` : ""}`} />
    </>
  );
}
