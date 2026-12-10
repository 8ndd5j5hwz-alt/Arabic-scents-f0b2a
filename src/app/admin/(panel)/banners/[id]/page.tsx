import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getSession, requireRole } from "@/lib/auth";
import { deleteBanner, saveBanner } from "@/lib/actions/admin";
import { Area, Card, Check, Field, Flash, PageTitle, Select, btnGhost } from "@/components/admin/ui";
import { ConfirmSubmit, Submit } from "@/components/admin/client";

export const metadata = { title: "Banner" };

export default async function BannerEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const { id } = await params;
  const sp = await searchParams;
  const db = await getDb();
  let b: typeof schema.banners.$inferSelect | undefined;
  if (id !== "new") {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    [b] = await db.select().from(schema.banners).where(eq(schema.banners.id, id));
    if (!b) notFound();
  }
  const session = await getSession();
  return (
    <>
      <PageTitle title={b ? `Banner · ${b.placement}` : "New banner"} action={<Link href="/admin/banners" className={btnGhost}>All banners</Link>} />
      <Flash ok={sp.ok} err={sp.err} />
      <form action={saveBanner} className="space-y-8">
        {b && <input type="hidden" name="id" value={b.id} />}
        <Card title="Text">
          <div className="grid gap-5 md:grid-cols-2">
            <Select
              label="Placement"
              name="placement"
              defaultValue={b?.placement ?? "campaign"}
              options={["announcement", "hero", "campaign", "gift"].map((v) => ({ value: v, label: v }))}
            />
            <Field label="Link (e.g. /shop or /collections/oud)" name="href" defaultValue={b?.href} hint="Paths are opened in the visitor's language automatically." />
            <Field label="Title (English)" name="titleEn" defaultValue={b?.titleEn} />
            <Field label="Title (Arabic)" name="titleAr" defaultValue={b?.titleAr} dir="rtl" />
            <Field label="Subtitle (English)" name="subtitleEn" defaultValue={b?.subtitleEn} />
            <Field label="Subtitle (Arabic)" name="subtitleAr" defaultValue={b?.subtitleAr} dir="rtl" />
            <Area label="Body (English)" name="bodyEn" defaultValue={b?.bodyEn} />
            <Area label="Body (Arabic)" name="bodyAr" defaultValue={b?.bodyAr} dir="rtl" />
            <Field label="Button (English)" name="ctaEn" defaultValue={b?.ctaEn} />
            <Field label="Button (Arabic)" name="ctaAr" defaultValue={b?.ctaAr} dir="rtl" />
          </div>
        </Card>
        <Card title="Video (MP4 + WebM recommended, muted, under 60 MB, 1920×1080 or wider)">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="MP4 URL" name="videoMp4" defaultValue={b?.videoMp4 ?? ""} />
            <Field label="…or upload MP4" name="videoMp4File" type="file" accept="video/mp4" />
            <Field label="WebM URL" name="videoWebm" defaultValue={b?.videoWebm ?? ""} />
            <Field label="…or upload WebM" name="videoWebmFile" type="file" accept="video/webm" />
            <Field label="Poster image URL (first frame)" name="posterUrl" defaultValue={b?.posterUrl ?? ""} />
            <Field label="…or upload poster" name="posterFile" type="file" accept="image/*" />
          </div>
          {(b?.videoMp4 || b?.videoWebm) && <div className="mt-4"><Check name="removeVideo" label="Remove video (use procedural scene)" /></div>}
        </Card>
        <Card title="Image">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Image URL" name="imageUrl" defaultValue={b?.imageUrl ?? ""} />
            <Field label="…or upload image" name="imageFile" type="file" accept="image/*" />
          </div>
          {b?.imageUrl && <div className="mt-4"><Check name="removeImage" label="Remove image" /></div>}
        </Card>
        <div className="flex flex-wrap items-end gap-6">
          <Field label="Sort order" name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className="w-28" />
          <div className="pb-3"><Check name="isActive" label="Live" defaultChecked={b?.isActive ?? true} /></div>
          <Submit>{b ? "Save banner" : "Create banner"}</Submit>
        </div>
      </form>
      {b && session?.role === "admin" && (
        <form action={deleteBanner} className="mt-10">
          <input type="hidden" name="id" value={b.id} />
          <ConfirmSubmit message="Delete this banner?">Delete banner</ConfirmSubmit>
        </form>
      )}
    </>
  );
}
