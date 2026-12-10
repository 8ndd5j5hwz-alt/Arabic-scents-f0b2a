import Link from "next/link";
import Image from "next/image";
import { and, asc, eq, ilike, inArray, isNull, notInArray, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { money } from "@/lib/format";
import { Badge, Flash, PageTitle, Pager, Table, btn } from "@/components/admin/ui";

export const metadata = { title: "Products" };
const PER = 30;

const FILTERS: Record<string, string> = {
  "": "All products",
  unpriced: "Without a price",
  nophotos: "Without photos",
  nostock: "Out of stock",
  nosize: "Size not published",
  inactive: "Hidden from store",
  featured: "Featured",
};

type SP = Promise<{ q?: string; brand?: string; filter?: string; page?: string; ok?: string; err?: string }>;

export default async function Products({ searchParams }: { searchParams: SP }) {
  await requireRole(["editor", "admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const { currency } = await getSettings();
  const P = schema.products;
  const V = schema.variants;
  const page = Math.max(1, Number(sp.page) || 1);
  const brands = await db.select().from(schema.brands).orderBy(asc(schema.brands.sortOrder));

  const where: SQL[] = [];
  if (sp.q) {
    const q = `%${sp.q}%`;
    const num = Number(sp.q);
    where.push(or(ilike(P.nameEn, q), ilike(P.nameAr, q), ilike(P.slug, q), ...(Number.isInteger(num) ? [eq(P.catalogNumber, num)] : []))!);
  }
  if (sp.brand) where.push(eq(P.brandId, sp.brand));
  const priced = db.select({ id: V.productId }).from(V).where(sql`${V.price} is not null`);
  const stocked = db.select({ id: V.productId }).from(V).where(sql`${V.stock} > 0`);
  const sizeless = db.select({ id: V.productId }).from(V).where(isNull(V.sizeMl));
  switch (sp.filter) {
    case "unpriced": where.push(notInArray(P.id, priced)); break;
    case "nophotos": where.push(sql`jsonb_array_length(${P.images}) = 0`); break;
    case "nostock": where.push(notInArray(P.id, stocked)); break;
    case "nosize": where.push(inArray(P.id, sizeless)); break;
    case "inactive": where.push(eq(P.isActive, false)); break;
    case "featured": where.push(eq(P.isFeatured, true)); break;
  }
  const cond = where.length ? and(...where) : undefined;
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(P).where(cond);
  const rows = await db.query.products.findMany({
    where: cond,
    with: { brand: true, variants: { orderBy: asc(V.sortOrder) } },
    orderBy: [asc(P.catalogNumber), asc(P.nameEn)],
    limit: PER,
    offset: (page - 1) * PER,
  });

  const qs = new URLSearchParams(Object.entries({ q: sp.q ?? "", brand: sp.brand ?? "", filter: sp.filter ?? "" }).filter(([, v]) => v)).toString();

  return (
    <>
      <PageTitle
        title="Products & pricing"
        sub="Edit names, notes, photos, 3D models, videos, sizes, prices and stock. Prices are entered per size."
        action={<Link href="/admin/products/new" className={btn}>New product</Link>}
      />
      <Flash ok={sp.ok} err={sp.err} />
      <form className="mb-6 grid gap-3 md:grid-cols-[1fr_200px_220px_auto]">
        <input name="q" defaultValue={sp.q} placeholder="Search name, Arabic name or catalogue #" className="field-box text-sm" />
        <select name="brand" defaultValue={sp.brand ?? ""} className="field-box text-sm">
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.nameEn}</option>
          ))}
        </select>
        <select name="filter" defaultValue={sp.filter ?? ""} className="field-box text-sm">
          {Object.entries(FILTERS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button className={btn}>Filter</button>
      </form>
      <p className="mb-3 text-xs text-ivory-dim">{total} products</p>
      <Table head={["#", "", "Product", "Brand", "Sizes & prices", "Stock", "Status"]}>
        {rows.map((p) => {
          const stock = p.variants.reduce((a, v) => a + v.stock, 0);
          return (
            <tr key={p.id} className="align-top">
              <td className="px-4 py-3 text-ivory-dim">{p.catalogNumber ?? "—"}</td>
              <td className="px-2 py-2">
                {p.images[0] ? (
                  <Image src={p.images[0].url} alt="" width={48} height={60} className="h-14 w-11 object-cover" />
                ) : (
                  <div className="grid h-14 w-11 place-items-center border border-dashed border-line text-[0.55rem] text-ivory-dim/60">no photo</div>
                )}
              </td>
              <td className="px-4 py-3">
                <Link href={`/admin/products/${p.id}`} className="link-luxe">{p.nameEn}</Link>
                <div className="font-[family-name:var(--font-naskh)] text-ivory-dim" dir="rtl">{p.nameAr}</div>
              </td>
              <td className="px-4 py-3 text-ivory-dim">{p.brand?.nameEn ?? "—"}</td>
              <td className="px-4 py-3">
                {p.variants.map((v) => (
                  <div key={v.id} className="whitespace-nowrap">
                    {v.sizeMl ? `${v.sizeMl} ml` : "size ?"} ·{" "}
                    {v.price != null ? money(v.price, currency, "en") : <span className="text-amber-300">no price</span>}
                  </div>
                ))}
              </td>
              <td className={stock === 0 ? "px-4 py-3 text-danger" : "px-4 py-3"}>{stock}</td>
              <td className="space-x-1 px-4 py-3">
                {!p.isActive && <Badge tone="bad">hidden</Badge>}
                {p.isFeatured && <Badge tone="gold">featured</Badge>}
                {p.modelUrl && <Badge tone="ok">3D</Badge>}
              </td>
            </tr>
          );
        })}
      </Table>
      <Pager page={page} pages={Math.ceil(total / PER)} base={`/admin/products${qs ? `?${qs}` : ""}`} />
    </>
  );
}
