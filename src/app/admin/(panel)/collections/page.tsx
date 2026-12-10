import Image from "next/image";
import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { saveCollection } from "@/lib/actions/admin";
import { Area, Card, Check, Field, Flash, PageTitle } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";

export const metadata = { title: "Collections" };

export default async function Collections({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db
    .select({ c: schema.collections, n: sql<number>`count(${schema.productCollections.productId})::int` })
    .from(schema.collections)
    .leftJoin(schema.productCollections, eq(schema.productCollections.collectionId, schema.collections.id))
    .groupBy(schema.collections.id)
    .orderBy(asc(schema.collections.sortOrder));
  return (
    <>
      <PageTitle title="Collections" sub="Oud, Amber, Musk and Special Editions. Assign products to collections from each product's page." />
      <Flash ok={sp.ok} err={sp.err} />
      <div className="space-y-8">
        {rows.map(({ c, n }) => (
          <Card key={c.id} title={`${c.nameEn} · ${n} products`}>
            <form action={saveCollection} className="space-y-5">
              <input type="hidden" name="id" value={c.id} />
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Name (English)" name="nameEn" defaultValue={c.nameEn} />
                <Field label="Name (Arabic)" name="nameAr" defaultValue={c.nameAr} dir="rtl" />
                <Field label="Tagline (English)" name="taglineEn" defaultValue={c.taglineEn} />
                <Field label="Tagline (Arabic)" name="taglineAr" defaultValue={c.taglineAr} dir="rtl" />
                <Area label="Description (English)" name="descriptionEn" defaultValue={c.descriptionEn} />
                <Area label="Description (Arabic)" name="descriptionAr" defaultValue={c.descriptionAr} dir="rtl" />
              </div>
              <div className="grid items-end gap-5 md:grid-cols-[120px_1fr_1fr_1fr]">
                {c.image ? (
                  <div className="relative aspect-[3/4] w-28 border border-line">
                    <Image src={c.image.url} alt="" fill sizes="120px" className="object-cover" />
                  </div>
                ) : (
                  <p className="text-xs text-ivory-dim">Procedural artwork in use (no photo).</p>
                )}
                <div className="space-y-2">
                  <Field label="Campaign image" name="imageFile" type="file" accept="image/*" />
                  {c.image && <Check name="removeImage" label="Remove image" />}
                </div>
                <div className="space-y-2">
                  <Field label="Promo video MP4 URL" name="videoMp4" defaultValue={c.videoMp4 ?? ""} />
                  <Field label="…or upload MP4" name="videoMp4File" type="file" accept="video/mp4" />
                </div>
                <div className="space-y-2">
                  <Field label="Promo video WebM URL" name="videoWebm" defaultValue={c.videoWebm ?? ""} />
                  <Field label="…or upload WebM" name="videoWebmFile" type="file" accept="video/webm" />
                </div>
              </div>
              <div className="flex flex-wrap items-end gap-6">
                <Field label="Sort order" name="sortOrder" type="number" defaultValue={c.sortOrder} className="w-28" />
                <div className="pb-3"><Check name="isActive" label="Visible" defaultChecked={c.isActive} /></div>
                <Submit />
              </div>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
