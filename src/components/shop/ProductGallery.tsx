"use client";

import { useState } from "react";
import { Box } from "lucide-react";
import type { BottleStyle, MediaItem } from "@/lib/db/schema";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductArt } from "@/components/ui/ProductArt";
import { ProductImage } from "./ProductImage";
import { ProductViewer } from "@/components/three/ProductViewer";
import { CinematicVideo } from "@/components/video/CinematicVideo";

export function ProductGallery({
  images,
  bottle,
  modelUrl,
  videoMp4,
  videoWebm,
  name,
  brand,
}: {
  images: MediaItem[];
  bottle: BottleStyle | null;
  modelUrl: string | null;
  videoMp4: string | null;
  videoWebm: string | null;
  name: string;
  brand: string;
}) {
  const { t, locale } = useStore();
  type Slide = { kind: "image"; img: MediaItem } | { kind: "3d" } | { kind: "video" } | { kind: "art" };
  const slides: Slide[] = [
    ...(images.length ? images.map((img) => ({ kind: "image" as const, img })) : [{ kind: "art" as const }]),
    ...(videoMp4 || videoWebm ? [{ kind: "video" as const }] : []),
    // The 3D viewer is only offered for a real model of this bottle, or when no photography exists yet.
    ...(modelUrl || !images.length ? [{ kind: "3d" as const }] : []),
  ];
  const has3d = slides.some((x) => x.kind === "3d");
  const [i, setI] = useState(0);
  const s = slides[i];

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col" role="tablist" aria-label={t.product.gallery}>
        {slides.map((sl, k) => (
          <button
            key={k}
            role="tab"
            aria-selected={i === k}
            onClick={() => setI(k)}
            className={`relative aspect-square w-20 shrink-0 overflow-hidden border transition ${i === k ? "border-gold" : "border-line opacity-70 hover:opacity-100"}`}
          >
            {sl.kind === "image" ? (
              <ProductImage image={sl.img} bottle={bottle} alt="" placeholderLabel="" sizes="80px" className="h-full w-full" />
            ) : sl.kind === "art" ? (
              <ProductArt bottle={bottle} label="" showLabel={false} className="h-full w-full" />
            ) : (
              <span className="grid h-full w-full place-items-center bg-ink-2 text-[0.55rem] uppercase tracking-[0.15em] text-champagne">
                {sl.kind === "3d" ? (
                  <>
                    <Box className="mb-1 h-5 w-5" strokeWidth={1.2} />
                    3D
                  </>
                ) : (
                  "▶"
                )}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="relative flex-1">
        {s.kind === "image" && (
          <ProductImage
            image={s.img}
            bottle={bottle}
            alt={locale === "ar" ? s.img.altAr : s.img.altEn}
            placeholderLabel={t.product.placeholderImage}
            sizes="(min-width:1024px) 50vw, 100vw"
            priority
            className="aspect-[4/5] rounded-[4px] border border-line md:aspect-square"
          />
        )}
        {s.kind === "art" && <ProductArt bottle={bottle} label={t.product.placeholderImage} className="aspect-[4/5] md:aspect-square" />}
        {s.kind === "video" && (
          <div className="aspect-[4/5] md:aspect-square">
            <CinematicVideo mp4={videoMp4} webm={videoWebm} poster={images[0]?.url ?? null} label={name} />
          </div>
        )}
        {s.kind === "3d" && <ProductViewer bottle={bottle} modelUrl={modelUrl} name={name} brand={brand} />}
        {s.kind !== "3d" && has3d && (
          <button type="button" onClick={() => setI(slides.length - 1)} className="btn btn-ghost absolute bottom-4 end-4 min-h-10 bg-ink/60 px-4 backdrop-blur">
            <Box className="h-4 w-4" strokeWidth={1.3} /> {t.product.view3d}
          </button>
        )}
      </div>
    </div>
  );
}
