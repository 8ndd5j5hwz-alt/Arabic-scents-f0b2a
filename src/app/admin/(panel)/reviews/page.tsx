import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { moderateReview } from "@/lib/actions/admin";
import { dateFmt, cx } from "@/lib/format";
import { Badge, Flash, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Reviews" };
const TABS = ["pending", "approved", "rejected"] as const;

export default async function Reviews({ searchParams }: { searchParams: Promise<{ status?: string; ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const sp = await searchParams;
  const tab = (TABS as readonly string[]).includes(sp.status ?? "") ? (sp.status as (typeof TABS)[number]) : "pending";
  const db = await getDb();
  const rows = await db
    .select({ r: schema.reviews, p: { id: schema.products.id, nameEn: schema.products.nameEn } })
    .from(schema.reviews)
    .innerJoin(schema.products, eq(schema.products.id, schema.reviews.productId))
    .where(eq(schema.reviews.status, tab))
    .orderBy(desc(schema.reviews.createdAt))
    .limit(200);
  const act = (id: string, status: string, label: string, cls = "") => (
    <form action={moderateReview}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="tab" value={tab} />
      <button className={cx("text-xs uppercase tracking-[0.16em] hover:text-ivory", cls)}>{label}</button>
    </form>
  );
  return (
    <>
      <PageTitle title="Reviews" sub="Customer reviews appear on the store only after approval. Never add reviews that customers did not write." />
      <Flash ok={sp.ok} err={sp.err} />
      <nav className="mb-6 flex gap-6 border-b border-line text-sm">
        {TABS.map((t) => (
          <Link key={t} href={`/admin/reviews?status=${t}`} className={cx("-mb-px border-b pb-3 capitalize", t === tab ? "border-gold text-ivory" : "border-transparent text-ivory-dim")}>
            {t}
          </Link>
        ))}
      </nav>
      {rows.length === 0 && <p className="text-sm text-ivory-dim">No {tab} reviews.</p>}
      <ul className="space-y-4">
        {rows.map(({ r, p }) => (
          <li key={r.id} className="border border-line p-5">
            <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
              <span className="text-champagne">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
              <strong className="font-normal">{r.authorName}</strong>
              {r.verifiedPurchase && <Badge tone="ok">verified purchase</Badge>}
              <span className="text-ivory-dim">on <Link className="link-luxe" href={`/admin/products/${p.id}`}>{p.nameEn}</Link> · {dateFmt(r.createdAt, "en")}</span>
            </div>
            {r.title && <p className="font-display text-lg">{r.title}</p>}
            <p className="text-sm text-ivory-dim" dir={r.locale === "ar" ? "rtl" : "ltr"}>{r.body}</p>
            <div className="mt-4 flex gap-6 text-champagne">
              {tab !== "approved" && act(r.id, "approved", "Approve")}
              {tab !== "rejected" && act(r.id, "rejected", "Reject")}
              {act(r.id, "delete", "Delete", "text-danger/80")}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
