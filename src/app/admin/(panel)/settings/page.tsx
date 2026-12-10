import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { saveSettings } from "@/lib/actions/admin";
import { Card, Field, Flash, PageTitle } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";

export const metadata = { title: "Settings" };

export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const st = await getSettings();
  return (
    <>
      <PageTitle title="Store settings" sub="Shown in the footer, contact page and checkout. Secrets (payment keys, database) live in environment variables, never here." />
      <Flash ok={sp.ok} err={sp.err} />
      <form action={saveSettings} className="space-y-8">
        <Card title="Commerce">
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Currency (ISO code)" name="currency" defaultValue={st.currency} hint="e.g. AED, SAR, KWD, EGP. Change before entering prices." />
            <Field label="Gift wrap price (0 = free)" name="giftWrapPrice" inputMode="decimal" defaultValue={st.giftWrapPrice ?? "0"} />
            <Field label="Payment badges in footer" name="paymentBadges" defaultValue={st.paymentBadges ?? ""} hint="Comma separated. Only list methods that are live (e.g. COD, VISA, MADA)." />
          </div>
        </Card>
        <Card title="Customer care">
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="E-mail" name="storeEmail" type="email" defaultValue={st.storeEmail ?? ""} />
            <Field label="Phone" name="storePhone" defaultValue={st.storePhone ?? ""} />
            <Field label="Address" name="storeAddress" defaultValue={st.storeAddress ?? ""} />
          </div>
        </Card>
        <Card title="Social">
          <div className="grid gap-5 md:grid-cols-4">
            <Field label="Instagram URL" name="instagram" defaultValue={st.instagram ?? ""} />
            <Field label="TikTok URL" name="tiktok" defaultValue={st.tiktok ?? ""} />
            <Field label="Snapchat URL" name="snapchat" defaultValue={st.snapchat ?? ""} />
            <Field label="WhatsApp number" name="whatsapp" defaultValue={st.whatsapp ?? ""} hint="International format, e.g. 9715…" />
          </div>
        </Card>
        <Submit>Save settings</Submit>
      </form>
    </>
  );
}
