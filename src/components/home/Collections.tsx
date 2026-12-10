"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProceduralFilm } from "@/components/video/ProceduralFilm";
import { CinematicVideo } from "@/components/video/CinematicVideo";
import { RevealText } from "@/components/ui/Reveal";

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
  const [active, setActive] = useState(0);
  return (
    <section className="relative py-28 md:py-40" aria-labelledby="collections-title">
      <div className="container-luxe">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <RevealText as="h2" text={title} className="display-caps mt-4 text-[length:var(--text-h2)] leading-none" />
          </div>
          <Link href={`/${locale}/collections`} className="link-luxe text-xs uppercase tracking-[0.2em] text-champagne rtl:tracking-normal">
            {t.home.viewAll}
          </Link>
        </div>
        <div className="flex h-auto flex-col gap-3 lg:h-[78vh] lg:flex-row" id="collections-title">
          {items.map((c, i) => {
            const open = active === i;
            const variant = c.theme === "special" ? "campaign" : c.theme;
            return (
              <Link
                key={c.slug}
                href={`/${locale}/collections/${c.slug}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`group relative isolate min-h-[340px] overflow-hidden border border-line transition-[flex-grow] duration-[1.1s] ease-[cubic-bezier(.22,1,.36,1)] lg:min-h-0 ${
                  open ? "lg:flex-[3.2]" : "lg:flex-1"
                }`}
              >
                <div className="absolute inset-0 -z-10 transition-transform duration-[1.6s] group-hover:scale-105">
                  {c.videoMp4 || c.videoWebm ? (
                    <CinematicVideo mp4={c.videoMp4} webm={c.videoWebm} poster={c.image} label={c.name} background />
                  ) : c.image ? (
                    <Image src={c.image} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                  ) : (
                    <ProceduralFilm variant={variant} label={t.common.videoPlaceholder} showLabel={false} />
                  )}
                </div>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
                <div className="flex h-full flex-col justify-between p-7 md:p-9">
                  <div className="flex items-start justify-between">
                    <span className="eyebrow">0{i + 1}</span>
                    <CollectionMotif theme={c.theme} className="h-14 w-14 text-gold/70 transition duration-700 group-hover:rotate-[22.5deg] group-hover:text-champagne" />
                  </div>
                  <div>
                    <h3 className={`font-display text-4xl leading-none text-ivory transition-all duration-700 md:text-5xl ${open ? "" : "lg:text-3xl"}`}>{c.name}</h3>
                    <div className={`grid transition-all duration-700 ${open ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[1fr] opacity-100 lg:grid-rows-[0fr] lg:opacity-0"}`}>
                      <div className="overflow-hidden">
                        <p className="font-display text-xl italic text-champagne rtl:not-italic">{c.tagline}</p>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory/70">{c.description}</p>
                        <span className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-ivory rtl:tracking-normal">
                          {t.home.explore} · {c.count} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
