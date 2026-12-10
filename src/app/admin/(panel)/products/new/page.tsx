import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Flash, PageTitle } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "New product" };

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const { err } = await searchParams;
  const db = await getDb();
  const [brands, categories, collections] = await Promise.all([
    db.select().from(schema.brands).orderBy(asc(schema.brands.sortOrder)),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select().from(schema.collections).orderBy(asc(schema.collections.sortOrder)),
  ]);
  return (
    <>
      <PageTitle title="New product" sub="After creating it you can add sizes, prices and stock." />
      <Flash err={err} />
      <ProductForm brands={brands} categories={categories} collections={collections} selected={[]} />
    </>
  );
}
