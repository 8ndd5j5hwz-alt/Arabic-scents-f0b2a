"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { MOCKUP } from "@/lib/editorial";

export type HeroContent = {
  title: string;
  subtitle: string;
  body: string;
  cta: string;
  href: string;
  videoMp4: string | null;
  videoWebm: string | null;
  poster: string | null;
};

export type HeroSlide = { src: string; name: string; brand: string; href: string };

export function Hero({ c, slides }: { c: HeroContent; slides: HeroSlide[] }) {
  const { t, locale } = useStore();
  const base = `/${locale}`;
  const n = Math.min(slides.length, 3);

  return (
    <section className="relative overflow-hidden bg-ink" aria-label={c.title}>
      {/* Mockup scene: arches, mosque at dusk, flacon on oud and amber (end side), fading into the dark copy side */}
      <div className="absolute inset-y-0 end-0 w-full lg:w-[66%]">
        <Image src={MOCKUP.hero} alt="" fill priority sizes="(min-width:1024px) 66vw, 100vw" className="object-cover object-center" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#0e0906_0%,#0e0906_30%,rgba(14,9,6,.75)_45%,rgba(14,9,6,.15)_70%,transparent_100%)] rtl:bg-[linear-gradient(270deg,#0e0906_0%,#0e0906_30%,rgba(14,9,6,.75)_45%,rgba(14,9,6,.15)_70%,transparent_100%)] max-lg:bg-[linear-gradient(180deg,rgba(14,9,6,.2)_0%,rgba(14,9,6,.75)_55%,#0e0906_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />

      <div className="container-luxe relative flex min-h-[min(78svh,720px)] items-center py-16 max-lg:min-h-[86svh] max-lg:items-end">
        <div className="relative z-10 max-w-xl">
          <p className="text-[0.7rem] uppercase tracking-[0.5em] text-champagne/90 rtl:text-sm rtl:tracking-normal">{t.hero.eyebrow}</p>
          <h1 className="mt-6 font-display text-[clamp(2.8rem,6.2vw,5.6rem)] leading-[1.02] text-[#f1dfb8] [text-shadow:0_2px_30px_rgba(0,0,0,.6)]">{c.title}</h1>
          {c.subtitle && <p className="mt-5 font-display text-2xl text-champagne">{c.subtitle}</p>}
          {c.body && <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-ivory/85">{c.body}</p>}
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href={`${base}${c.href.startsWith("/") ? c.href : `/${c.href}`}`} className="btn btn-gold">
              {c.cta} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
            <Link href={`${base}/about`} className="btn btn-ghost">
              {t.hero.secondaryCta}
            </Link>
          </div>
          {n > 1 && (
            <div className="mt-12 flex items-center gap-2" aria-hidden="true">
              {slides.map((s, k) => (
                <span key={s.src} className={`h-[3px] rounded-full ${k === 0 ? "w-8 bg-champagne" : "w-4 bg-ivory/30"}`} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
