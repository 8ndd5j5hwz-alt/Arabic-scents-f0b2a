import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { saveShipping } from "@/lib/actions/admin";
import { Card, Check, Field, Flash, PageTitle } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";
import type { schema as S } from "@/lib/db";

export const metadata = { title: "Shipping" };
type M = typeof S.shippingMethods.$inferSelect;
const mj = (v: number | null | undefined) => (v == null ? "" : String(v / 100));

function ShipForm({ m, currency }: { m?: M; currency: string }) {
  return (
    <form action={saveShipping} className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {m && <input type="hidden" name="id" value={m.id} />}
      <Field label="Name (English)" name="nameEn" defaultValue={m?.nameEn} required />
      <Field label="Name (Arabic)" name="nameAr" defaultValue={m?.nameAr} dir="rtl" />
      <Field label="Delivery time (English)" name="etaEn" defaultValue={m?.etaEn} placeholder="2–4 business days" />
      <Field label="Delivery time (Arabic)" name="etaAr" defaultValue={m?.etaAr} dir="rtl" />
      <Field label="Code" name="code" defaultValue={m?.code} />
      <Field label={`Price (${currency})`} name="price" inputMode="decimal" defaultValue={mj(m?.price)} />
      <Field label={`Free over (${currency})`} name="freeOver" inputMode="decimal" defaultValue={mj(m?.freeOver)} hint="Leave empty for never free" />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={m?.sortOrder ?? 0} />
      <div className="pb-3"><Check name="isActive" label="Offered at checkout" defaultChecked={m?.isActive ?? true} /></div>
      <div><Submit>{m ? "Save" : "Add method"}</Submit></div>
    </form>
  );
}

export default async function Shipping({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const { currency } = await getSettings();
  const rows = await db.select().from(schema.shippingMethods).orderBy(asc(schema.shippingMethods.sortOrder));
  return (
    <>
      <PageTitle title="Shipping methods" sub="The starter prices are placeholders: set your real rates and delivery times before launch." />
      <Flash ok={sp.ok} err={sp.err} />
      <div className="space-y-6">
        {rows.map((m) => (
          <Card key={m.id} title={m.nameEn}><ShipForm m={m} currency={currency} /></Card>
        ))}
        <Card title="Add a method"><ShipForm currency={currency} /></Card>
      </div>
    </>
  );
}
