import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getSession, requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { deleteProduct, deleteVariant, saveVariant } from "@/lib/actions/admin";
import { Card, Flash, PageTitle, btnGhost } from "@/components/admin/ui";
import { ConfirmSubmit, Submit } from "@/components/admin/client";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Edit product" };

const major = (v: number | null) => (v == null ? "" : (v / 100).toFixed(2).replace(/\.00$/, ""));

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const p = await db.query.products.findFirst({ where: eq(schema.products.id, id), with: { variants: { orderBy: asc(schema.variants.sortOrder) }, collections: true } });
  if (!p) notFound();
  const [brands, categories, collections, { currency }, session] = await Promise.all([
    db.select().from(schema.brands).orderBy(asc(schema.brands.sortOrder)),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select().from(schema.collections).orderBy(asc(schema.collections.sortOrder)),
    getSettings(),
    getSession(),
  ]);

  return (
    <>
      <PageTitle
        title={p.nameEn}
        sub={`${p.catalogNumber ? `Catalogue #${p.catalogNumber} · ` : ""}${p.nameAr}`}
        action={
          <div className="flex gap-3">
            <Link href="/admin/products" className={btnGhost}>All products</Link>
            <Link href={`/en/products/${p.slug}`} target="_blank" className={btnGhost}>View in store ↗</Link>
          </div>
        }
      />
      <Flash ok={sp.ok} err={sp.err} />

      <Card title={`Sizes, prices & stock (${currency})`} id="variants" className="mb-8">
        <p className="mb-5 text-xs text-ivory-dim">
          Enter prices in {currency} (e.g. 395 or 395.50). A size without a price is shown as “Price coming soon” and cannot be bought. A size with 0 stock shows as sold out.
        </p>
        <div className="space-y-3">
          {[...p.variants, null].map((v, i) => (
            <div key={v?.id ?? "new"} className="flex flex-wrap items-end gap-3 border-b border-line pb-3">
              <form action={saveVariant} className="flex flex-1 flex-wrap items-end gap-3">
                <input type="hidden" name="productId" value={p.id} />
                {v && <input type="hidden" name="id" value={v.id} />}
                <label className="w-24">
                  <span className="label">Size ml</span>
                  <input name="sizeMl" type="number" min="1" defaultValue={v?.sizeMl ?? ""} className="field-box text-sm" />
                </label>
                <label className="w-40">
                  <span className="label">SKU</span>
                  <input name="sku" required defaultValue={v?.sku ?? `${p.variants[0]?.sku ?? "AS"}-${i + 1}`} className="field-box text-sm" />
                </label>
                <label className="w-32">
                  <span className="label">Price</span>
                  <input name="price" inputMode="decimal" defaultValue={major(v?.price ?? null)} placeholder="not set" className="field-box text-sm" />
                </label>
                <label className="w-32">
                  <span className="label">Was (optional)</span>
                  <input name="compareAtPrice" inputMode="decimal" defaultValue={major(v?.compareAtPrice ?? null)} className="field-box text-sm" />
                </label>
                <label className="w-24">
                  <span className="label">Stock</span>
                  <input name="stock" type="number" min="0" defaultValue={v?.stock ?? 0} className="field-box text-sm" />
                </label>
                <label className="w-20">
                  <span className="label">Order</span>
                  <input name="sortOrder" type="number" defaultValue={v?.sortOrder ?? i} className="field-box text-sm" />
                </label>
                <Submit>{v ? "Save" : "Add size"}</Submit>
              </form>
              {v && p.variants.length > 1 && (
                <form action={deleteVariant} className="pb-3">
                  <input type="hidden" name="productId" value={p.id} />
                  <input type="hidden" name="id" value={v.id} />
                  <ConfirmSubmit message="Remove this size?">Remove</ConfirmSubmit>
                </form>
              )}
            </div>
          ))}
        </div>
      </Card>

      <ProductForm p={p} brands={brands} categories={categories} collections={collections} selected={p.collections.map((c) => c.collectionId)} />

      {session?.role === "admin" && (
        <form action={deleteProduct} className="mt-10 border border-danger/30 p-6">
          <input type="hidden" name="id" value={p.id} />
          <p className="mb-3 text-sm text-ivory-dim">Deleting removes the product, its sizes and reviews. Past orders keep their line items. Prefer “hide from store” instead.</p>
          <ConfirmSubmit message={`Delete ${p.nameEn} permanently?`}>Delete product permanently</ConfirmSubmit>
        </form>
      )}
    </>
  );
}
