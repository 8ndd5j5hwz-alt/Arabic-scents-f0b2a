import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { saveBrand } from "@/lib/actions/admin";
import { Area, Card, Check, Field, Flash, PageTitle } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";
import type { Brand } from "@/lib/db/schema";

export const metadata = { title: "Brands" };

function BrandForm({ b }: { b?: Brand }) {
  return (
    <form action={saveBrand} className="space-y-5">
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="grid gap-5 md:grid-cols-3">
        <Field label="Name (English)" name="nameEn" defaultValue={b?.nameEn} required />
        <Field label="Name (Arabic)" name="nameAr" defaultValue={b?.nameAr} dir="rtl" />
        <Field label="Slug" name="slug" defaultValue={b?.slug} />
        <Area label="About (English)" name="descriptionEn" defaultValue={b?.descriptionEn} rows={3} />
        <Area label="About (Arabic)" name="descriptionAr" defaultValue={b?.descriptionAr} rows={3} dir="rtl" />
        <Field label="Official website" name="website" type="url" defaultValue={b?.website ?? ""} />
        <Field label="Logo URL" name="logoUrl" defaultValue={b?.logoUrl ?? ""} />
        <Field label="…or upload logo" name="logoFile" type="file" accept="image/*" />
        <Field label="Sort order" name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} />
      </div>
      <div className="flex items-center gap-6">
        <Check name="isActive" label="Visible" defaultChecked={b?.isActive ?? true} />
        <Submit>{b ? "Save" : "Add brand"}</Submit>
      </div>
    </form>
  );
}

export default async function Brands({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db
    .select({ b: schema.brands, n: sql<number>`count(${schema.products.id})::int` })
    .from(schema.brands)
    .leftJoin(schema.products, eq(schema.products.brandId, schema.brands.id))
    .groupBy(schema.brands.id)
    .orderBy(asc(schema.brands.sortOrder));
  return (
    <>
      <PageTitle title="Brands" sub="The perfume houses ARABIC SCENTS carries." />
      <Flash ok={sp.ok} err={sp.err} />
      <div className="space-y-6">
        {rows.map(({ b, n }) => (
          <Card key={b.id} title={`${b.nameEn} · ${n} products`}><BrandForm b={b} /></Card>
        ))}
        <Card title="Add a brand"><BrandForm /></Card>
      </div>
    </>
  );
}
