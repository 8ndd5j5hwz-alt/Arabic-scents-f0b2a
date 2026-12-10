import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { deleteCoupon, saveCoupon } from "@/lib/actions/admin";
import { Card, Check, Field, Flash, PageTitle, Select } from "@/components/admin/ui";
import { ConfirmSubmit, Submit } from "@/components/admin/client";
import type { schema as S } from "@/lib/db";

export const metadata = { title: "Coupons" };
type Coupon = typeof S.coupons.$inferSelect;

function CouponForm({ c, currency }: { c?: Coupon; currency: string }) {
  return (
    <form action={saveCoupon} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_1.2fr_auto_auto]">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Code" name="code" defaultValue={c?.code} required />
      <Select label="Type" name="type" defaultValue={c?.type ?? "percent"} options={[{ value: "percent", label: "% off" }, { value: "fixed", label: `${currency} off` }]} />
      <Field label="Value" name="value" inputMode="decimal" defaultValue={c ? (c.type === "fixed" ? c.value / 100 : c.value) : ""} required />
      <Field label={`Min. subtotal (${currency})`} name="minSubtotal" inputMode="decimal" defaultValue={c ? c.minSubtotal / 100 : ""} />
      <Field label="Max uses" name="maxUses" type="number" defaultValue={c?.maxUses ?? ""} hint={c ? `used ${c.usedCount}` : undefined} />
      <Field label="Expires" name="expiresAt" type="date" defaultValue={c?.expiresAt ? c.expiresAt.toISOString().slice(0, 10) : ""} />
      <div className="pb-3"><Check name="isActive" label="Active" defaultChecked={c?.isActive ?? true} /></div>
      <Submit>{c ? "Save" : "Create"}</Submit>
    </form>
  );
}

export default async function Coupons({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const { currency } = await getSettings();
  const rows = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.isActive));
  return (
    <>
      <PageTitle title="Coupons" sub="Discount codes customers enter in the bag or at checkout. Totals are always re-checked on the server." />
      <Flash ok={sp.ok} err={sp.err} />
      <Card title="New coupon" className="mb-8"><CouponForm currency={currency} /></Card>
      <div className="space-y-4">
        {rows.length === 0 && <p className="text-sm text-ivory-dim">No coupons yet.</p>}
        {rows.map((c) => (
          <Card key={c.id}>
            <CouponForm c={c} currency={currency} />
            <form action={deleteCoupon} className="mt-3">
              <input type="hidden" name="id" value={c.id} />
              <ConfirmSubmit message={`Delete coupon ${c.code}?`}>Delete</ConfirmSubmit>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
