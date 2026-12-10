import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { deleteCategory, saveCategory } from "@/lib/actions/admin";
import { Card, Field, Flash, PageTitle } from "@/components/admin/ui";
import { ConfirmSubmit, Submit } from "@/components/admin/client";

export const metadata = { title: "Categories" };

export default async function Categories({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const me = await requireRole(["editor", "admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
  const form = (c?: (typeof rows)[number]) => (
    <form action={saveCategory} className="grid items-end gap-4 md:grid-cols-[1fr_1fr_1fr_100px_auto]">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Name (English)" name="nameEn" defaultValue={c?.nameEn} required />
      <Field label="Name (Arabic)" name="nameAr" defaultValue={c?.nameAr} dir="rtl" />
      <Field label="Slug" name="slug" defaultValue={c?.slug} />
      <Field label="Order" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} />
      <Submit>{c ? "Save" : "Add"}</Submit>
    </form>
  );
  return (
    <>
      <PageTitle title="Categories" sub="Product types used as a shop filter (e.g. Eau de Parfum, Extrait, Gift sets)." />
      <Flash ok={sp.ok} err={sp.err} />
      <div className="space-y-4">
        {rows.map((c) => (
          <Card key={c.id}>
            {form(c)}
            {me.role === "admin" && (
              <form action={deleteCategory} className="mt-3">
                <input type="hidden" name="id" value={c.id} />
                <ConfirmSubmit message={`Delete ${c.nameEn}? Products keep existing but lose this category.`}>Delete</ConfirmSubmit>
              </form>
            )}
          </Card>
        ))}
        <Card title="Add a category">{form()}</Card>
      </div>
    </>
  );
}
