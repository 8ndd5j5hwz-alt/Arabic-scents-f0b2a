"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProceduralFilm } from "@/components/video/ProceduralFilm";
import { COLLECTION_COVER } from "@/lib/editorial";

export type CollectionCard = {
  slug: string;
  theme: "oud" | "amber" | "musk" | "special";
  name: string;
  tagline: string;
  description: string;
  count: number;
  image: string | null;
  videoMp4: string | null;
  videoWebm: string | null;
};

/** Collection-specific line motifs drawn from the brand geometry. */
export function CollectionMotif({ theme, className = "" }: { theme: CollectionCard["theme"]; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1 } as const;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {theme === "oud" && (
        <g {...common}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M10 ${20 + i * 13} C 40 ${10 + i * 13}, 80 ${32 + i * 13}, 110 ${18 + i * 13}`} opacity={1 - i * 0.1} />
          ))}
        </g>
      )}
      {theme === "amber" && (
        <g {...common}>
          <path d="M60 8 L98 40 L84 104 L36 104 L22 40 Z" />
          <path d="M60 8 L60 104 M22 40 L98 40 M60 40 L36 104 M60 40 L84 104" opacity=".6" />
        </g>
      )}
      {theme === "musk" && (
        <g {...common}>
          {[14, 26, 38, 50].map((r) => (
            <circle key={r} cx="60" cy="60" r={r} opacity={1.1 - r / 60} />
          ))}
        </g>
      )}
      {theme === "special" && (
        <g {...common}>
          <path d="M30 86 L90 86 L98 46 L60 20 L22 46 Z" />
          <g transform="translate(60 56)">
            <rect x="-14" y="-14" width="28" height="28" />
            <rect x="-14" y="-14" width="28" height="28" transform="rotate(45)" />
          </g>
        </g>
      )}
    </svg>
  );
}

export function CollectionsShowcase({ items, eyebrow, title }: { items: CollectionCard[]; eyebrow: string; title: string }) {
  const { t, locale } = useStore();
  return (
    <section className="relative border-y border-line/60 bg-ink-2/60 py-10 md:py-14" aria-label={title}>
      <div className="container-luxe">
        <h2 className="sr-only">{title}</h2>
        <p className="sr-only">{eyebrow}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {items.map((c) => {
            const cover = c.image ?? COLLECTION_COVER[c.theme] ?? null;
            return (
              <Link
                key={c.slug}
                href={`/${locale}/collections/${c.slug}`}
                className="panel group relative flex h-32 items-stretch overflow-hidden transition duration-500 hover:border-gold/70 hover:shadow-[0_0_40px_-12px_rgba(214,150,70,.55)] md:h-36"
              >
                <div className="relative w-[48%] shrink-0 overflow-hidden">
                  {cover ? (
                    <Image src={cover} alt="" fill sizes="(min-width:1024px) 12vw, 45vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                  ) : (
                    <ProceduralFilm variant={c.theme === "special" ? "campaign" : c.theme} label={t.common.videoPlaceholder} showLabel={false} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#1d140c] rtl:bg-gradient-to-l" />
                </div>
                <div className="flex flex-1 flex-col justify-center gap-1 px-4">
                  <h3 className="font-display text-[1.35rem] leading-tight text-ivory md:text-2xl">{c.name}</h3>
                  <span className="inline-flex items-center gap-1.5 text-xs text-champagne/90">
                    {t.home.explore} <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                  </span>
                  <span className="text-[0.7rem] text-ivory-dim">{t.houses.fragrances.replace("{n}", String(c.count))}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
