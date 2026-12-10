import Image from "next/image";
import type { Brand, Collection, Product } from "@/lib/db/schema";
import { saveProduct } from "@/lib/actions/admin";
import { Area, Card, Check, Field, Select } from "./ui";
import { Submit } from "./client";

const j = (a?: string[]) => (a ?? []).join(", ");

export function ProductForm({
  p,
  brands,
  categories,
  collections,
  selected,
}: {
  p?: Product;
  brands: Brand[];
  categories: { id: string; nameEn: string }[];
  collections: Collection[];
  selected: string[];
}) {
  const bottle = p?.bottle ?? { shape: "octagon", cap: "star", liquid: "#b86a1c", glassTint: "#f4ead8", metal: "#c9a96a", fill: 0.75 };
  return (
    <form action={saveProduct} className="space-y-8">
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="imagesJson" value={JSON.stringify(p?.images ?? [])} />

      <Card title="Identity">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Name (English)" name="nameEn" defaultValue={p?.nameEn} required />
          <Field label="Name (Arabic)" name="nameAr" defaultValue={p?.nameAr} dir="rtl" />
          <Field label="Subtitle (English)" name="subtitleEn" defaultValue={p?.subtitleEn} />
          <Field label="Subtitle (Arabic)" name="subtitleAr" defaultValue={p?.subtitleAr} dir="rtl" />
          <Field label="Line / sub-collection (English)" name="lineEn" defaultValue={p?.lineEn} />
          <Field label="Line / sub-collection (Arabic)" name="lineAr" defaultValue={p?.lineAr} dir="rtl" />
          <Field label="URL slug" name="slug" defaultValue={p?.slug} hint="Leave empty to generate from the English name." />
          <Field label="Concentration" name="concentration" defaultValue={p?.concentration} placeholder="Eau de Parfum, Extrait…" />
          <Select
            label="Brand"
            name="brandId"
            defaultValue={p?.brandId ?? ""}
            options={[{ value: "", label: "—" }, ...brands.map((b) => ({ value: b.id, label: b.nameEn }))]}
          />
          <Select
            label="Category"
            name="categoryId"
            defaultValue={p?.categoryId ?? ""}
            options={[{ value: "", label: "—" }, ...categories.map((c) => ({ value: c.id, label: c.nameEn }))]}
          />
          <Field label="Olfactive family (English)" name="familyEn" defaultValue={p?.familyEn} />
          <Field label="Olfactive family (Arabic)" name="familyAr" defaultValue={p?.familyAr} dir="rtl" />
        </div>
      </Card>

      <Card title="Description">
        <div className="grid gap-5 md:grid-cols-2">
          <Area label="Description (English)" name="descriptionEn" defaultValue={p?.descriptionEn} rows={7} />
          <Area label="Description (Arabic)" name="descriptionAr" defaultValue={p?.descriptionAr} rows={7} dir="rtl" />
        </div>
      </Card>

      <Card title="Fragrance notes">
        <p className="mb-5 text-xs text-ivory-dim">Separate notes with commas. Use top / heart / base when the house publishes a pyramid, otherwise “key notes”.</p>
        <div className="grid gap-5 md:grid-cols-2">
          {(["top", "heart", "base", "key"] as const).map((tier) => (
            <div key={tier} className="contents">
              <Area label={`${tier} notes (English)`} name={`${tier}NotesEn`} defaultValue={j(p?.[`${tier}NotesEn`])} rows={2} />
              <Area label={`${tier} notes (Arabic)`} name={`${tier}NotesAr`} defaultValue={j(p?.[`${tier}NotesAr`])} rows={2} dir="rtl" />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Collections & visibility">
        <div className="flex flex-wrap gap-6">
          {collections.map((c) => (
            <Check key={c.id} name="collections" value={c.id} label={c.nameEn} defaultChecked={selected.includes(c.id)} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-6 border-t border-line pt-6">
          <Check name="isActive" label="Visible in store" defaultChecked={p?.isActive ?? true} />
          <Check name="isFeatured" label="Featured on homepage" defaultChecked={p?.isFeatured} />
          <Check name="isSample" label="Sample / demo entry (shows a “Sample” badge)" defaultChecked={p?.isSample} />
          <Field label="Sort order" name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 0} className="w-32" />
        </div>
      </Card>

      <Card title="Product photography">
        {p?.images.length ? (
          <ul className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {p.images.map((im, i) => (
              <li key={im.url + i} className="space-y-2 border border-line p-3">
                <div className="relative aspect-[4/5] bg-ink-3">
                  <Image src={im.url} alt={im.altEn} fill sizes="240px" className="object-contain" />
                  <span className="absolute left-2 top-2 bg-ink/80 px-1.5 text-xs">{i}</span>
                </div>
                <input name={`imgAltEn_${i}`} defaultValue={im.altEn} placeholder="Alt text (EN)" className="field-box text-xs" />
                <input name={`imgAltAr_${i}`} defaultValue={im.altAr} placeholder="النص البديل" dir="rtl" className="field-box text-xs" />
                <Check name="removeImage" value={String(i)} label="Remove" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-5 text-sm text-ivory-dim">No photos yet. The store shows a clearly-labelled illustration until real photos are uploaded.</p>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Upload photos (JPG, PNG, WebP, AVIF · max 8 MB each)" name="newImages" type="file" accept="image/*" multiple />
          {p && p.images.length > 1 && <Field label="Re-order (e.g. 2,0,1)" name="imageOrder" hint="Applied after removals and uploads." />}
        </div>
      </Card>

      <Card title="3D model & video">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <Field label="3D model URL (.glb)" name="modelUrl" defaultValue={p?.modelUrl ?? ""} />
            <Field label="…or upload a .glb (max 40 MB)" name="modelFile" type="file" accept=".glb,model/gltf-binary" />
            {p?.modelUrl && <Check name="removeModel" label="Remove 3D model (fall back to the illustrative bottle)" />}
          </div>
          <div className="space-y-3">
            <Field label="Micro-video MP4 URL" name="videoMp4" defaultValue={p?.videoMp4 ?? ""} />
            <Field label="…or upload MP4 (max 60 MB)" name="videoMp4File" type="file" accept="video/mp4" />
            <Field label="Micro-video WebM URL" name="videoWebm" defaultValue={p?.videoWebm ?? ""} />
            <Field label="…or upload WebM" name="videoWebmFile" type="file" accept="video/webm" />
          </div>
        </div>
      </Card>

      <Card title="Illustrative 3D bottle (used until a real .glb is uploaded)">
        <div className="grid gap-5 sm:grid-cols-3 xl:grid-cols-6">
          <Select
            label="Shape"
            name="bottleShape"
            defaultValue={bottle.shape}
            options={["house", "octagon", "round", "tall", "flask"].map((v) => ({ value: v, label: v }))}
          />
          <Select label="Cap" name="bottleCap" defaultValue={bottle.cap} options={["crown", "star", "dome", "faceted"].map((v) => ({ value: v, label: v }))} />
          <Field label="Liquid" name="bottleLiquid" type="color" defaultValue={bottle.liquid} />
          <Field label="Glass tint" name="bottleGlass" type="color" defaultValue={bottle.glassTint} />
          <Field label="Metal" name="bottleMetal" type="color" defaultValue={bottle.metal} />
          <Field label="Fill (0.1–1)" name="bottleFill" type="number" step="0.05" min="0.1" max="1" defaultValue={bottle.fill} />
        </div>
      </Card>

      <Card title="Internal">
        <Area label="Internal note (never shown to customers)" name="internalNote" defaultValue={p?.internalNote ?? ""} rows={2} />
        {p?.sourceUrl && (
          <p className="mt-3 text-xs text-ivory-dim">
            Catalogue source:{" "}
            <a className="link-luxe" href={p.sourceUrl} target="_blank" rel="noreferrer">
              {p.sourceUrl}
            </a>
            {p.dataStatus ? ` · ${p.dataStatus}` : ""}
          </p>
        )}
      </Card>

      <div className="sticky bottom-0 z-10 -mx-5 flex justify-end border-t border-line bg-ink/95 px-5 py-4 backdrop-blur md:-mx-10 md:px-10">
        <Submit>{p ? "Save product" : "Create product"}</Submit>
      </div>
    </form>
  );
}
