import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { saveContent } from "@/lib/actions/admin";
import { Area, Card, Check, Field, Flash, PageTitle, btnGhost } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";

export const metadata = { title: "Edit content" };

export default async function ContentEdit({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const { key } = await params;
  const sp = await searchParams;
  const db = await getDb();
  const [c] = await db.select().from(schema.contentBlocks).where(eq(schema.contentBlocks.key, key));
  if (!c) notFound();
  return (
    <>
      <PageTitle title={c.titleEn || c.key} sub={`Block “${c.key}”`} action={<Link href="/admin/content" className={btnGhost}>All pages</Link>} />
      <Flash ok={sp.ok} err={sp.err} />
      <form action={saveContent} className="space-y-8">
        <input type="hidden" name="key" value={c.key} />
        <Card title="Text">
          <p className="mb-5 text-xs text-ivory-dim">
            Separate paragraphs with a blank line. A short first line without punctuation, followed by text, becomes a sub-heading. Text wrapped in [square brackets] shows as a notice. For the FAQ, write each question on a line starting with “Q: ” (Arabic “س: ”) and the answer on the next line starting with “A: ” (“ج: ”).
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Title (English)" name="titleEn" defaultValue={c.titleEn} />
            <Field label="Title (Arabic)" name="titleAr" defaultValue={c.titleAr} dir="rtl" />
            <Area label="Body (English)" name="bodyEn" defaultValue={c.bodyEn} rows={18} />
            <Area label="Body (Arabic)" name="bodyAr" defaultValue={c.bodyAr} rows={18} dir="rtl" />
          </div>
        </Card>
        <Card title="Media">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Image URL" name="imageUrl" defaultValue={c.imageUrl ?? ""} />
            <Field label="…or upload image" name="imageFile" type="file" accept="image/*" />
            <Field label="Video MP4 URL" name="videoMp4" defaultValue={c.videoMp4 ?? ""} />
            <Field label="…or upload MP4" name="videoMp4File" type="file" accept="video/mp4" />
          </div>
          {c.imageUrl && <div className="mt-4"><Check name="removeImage" label="Remove image" /></div>}
        </Card>
        <Submit>Save</Submit>
      </form>
    </>
  );
}
