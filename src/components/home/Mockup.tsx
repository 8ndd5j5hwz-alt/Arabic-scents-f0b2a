"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Sparkles, FlaskConical, Gem, Gift } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductCardData } from "@/lib/data";
import { money } from "@/lib/format";
import { ProductImage } from "@/components/shop/ProductImage";
import { Pattern } from "@/components/ui/Pattern";
import { DARK_SHOTS, MOCKUP } from "@/lib/editorial";

/* ───────────── Signature scents shelf (mockup: "Our Signature Scents") ───────────── */
export function SignatureShelf({ items, eyebrow, title }: { items: ProductCardData[]; eyebrow: string; title: string }) {
  const { t, locale, currency, addToCart, toast } = useStore();
  const track = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * (locale === "ar" ? -1 : 1) * el.clientWidth * 0.75, behavior: "smooth" });
  };
  return (
    <section className="relative overflow-hidden py-16 md:py-20" aria-labelledby="shelf-title">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(150,90,40,.28),transparent_65%)]" />
      <div className="container-luxe relative">
        <p className="text-center text-[0.68rem] uppercase tracking-[0.45em] text-champagne/90 rtl:tracking-normal rtl:text-sm">{eyebrow}</p>
        <h2 id="shelf-title" className="title-rule mt-3 justify-center text-center font-display text-[clamp(2rem,3.6vw,3rem)] text-[#f1dfb8]">
          <span>{title}</span>
        </h2>

        <div className="relative mt-10">
          <button type="button" onClick={() => go(-1)} aria-label={t.common.previous} className="absolute -start-1 top-[38%] z-10 hidden h-11 w-11 place-items-center rounded-full border border-gold/60 bg-ink/70 text-champagne backdrop-blur hover:border-champagne md:grid">
            <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" strokeWidth={1.3} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t.common.next} className="absolute -end-1 top-[38%] z-10 hidden h-11 w-11 place-items-center rounded-full border border-gold/60 bg-ink/70 text-champagne backdrop-blur hover:border-champagne md:grid">
            <ChevronRight className="h-5 w-5 rtl:-scale-x-100" strokeWidth={1.3} />
          </button>

          <div ref={track} className="no-scrollbar relative flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth md:mx-14">
            {items.map((p, k) => {
              const v = p.variants.find((x) => x.price && x.stock > 0) ?? p.variants[0];
              const href = `/${locale}/products/${p.slug}`;
              const add = () => {
                if (!v?.price || v.stock <= 0) return;
                addToCart({ variantId: v.id, productId: p.id, slug: p.slug, nameEn: locale === "en" ? p.name : p.nameAlt, nameAr: locale === "ar" ? p.name : p.nameAlt, brand: p.brand, sizeMl: v.sizeMl, price: v.price, image: p.image?.url ?? null, bottle: p.bottle });
                toast(t.product.addedToBag);
              };
              return (
                <article key={p.id} className="group w-[62vw] shrink-0 snap-start sm:w-[38vw] md:w-[calc((100%-3.75rem)/4)]">
                  <Link href={href} className="relative block">
                    {/* Bottle standing in the lit scene: black studio backgrounds dissolve into the warm light */}
                    <div className="relative aspect-[3/4] w-full">
                      <div className="absolute inset-x-[8%] bottom-[6%] top-[18%] rounded-full bg-[radial-gradient(ellipse_at_50%_60%,rgba(214,150,70,.35),transparent_70%)] blur-xl transition-opacity duration-700 group-hover:opacity-100 opacity-70" />
                      {p.image && DARK_SHOTS.has(p.image.url) ? (
                        <Image
                          src={p.image.url}
                          alt={p.name}
                          fill
                          sizes="(min-width:1024px) 22vw, 60vw"
                          className="object-cover mix-blend-lighten transition-transform duration-[1.2s] [mask-image:radial-gradient(ellipse_50%_58%_at_50%_52%,#000_62%,transparent_100%)] group-hover:scale-[1.04]"
                        />
                      ) : (
                        <ProductImage image={p.image} bottle={p.bottle} alt={p.name} placeholderLabel={t.product.placeholderImage} sizes="(min-width:1024px) 22vw, 60vw" seed={k} className="arch absolute inset-[6%] border border-line" />
                      )}
                    </div>
                    {/* continuous marble ledge (cards are 1.25rem apart: -0.625rem each side joins them) */}
                    <div className="-mx-2.5 h-4 bg-[linear-gradient(180deg,#7a5b3e_0%,#3d2c1e_30%,#1c130c_100%)] shadow-[0_18px_26px_-8px_rgba(0,0,0,.95)]" />
                  </Link>
                  <div className="mt-4 text-center">
                    <h3 className="font-display text-[1.35rem] leading-tight text-ivory">
                      <Link href={href} className="hover:text-champagne">{p.name}</Link>
                    </h3>
                    <p className="mt-1 text-[0.62rem] uppercase tracking-[0.28em] text-ivory-dim rtl:tracking-normal rtl:text-xs">{p.brand}</p>
                    <div className="mt-3 flex items-center justify-center gap-3">
                      <span className="text-sm text-champagne">{p.fromPrice != null ? money(p.fromPrice, currency, locale) : t.product.priceSoon}</span>
                      {p.purchasable ? (
                        <button type="button" onClick={add} aria-label={`${t.product.addToBag}: ${p.name}`} className="grid h-8 w-8 place-items-center rounded-[3px] border border-gold/70 text-champagne transition hover:bg-gold hover:text-ink">
                          <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
                        </button>
                      ) : (
                        <Link href={href} aria-label={p.name} className="grid h-8 w-8 place-items-center rounded-[3px] border border-gold/70 text-champagne transition hover:bg-gold hover:text-ink">
                          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.4} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        <div className="mt-10 text-center">
          <Link href={`/${locale}/shop`} className="btn btn-ghost">
            {t.home.viewAll} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Heritage (mockup: incense burner · copy · arch at dusk) ───────────── */
export function HeritageSplit({ title, body, image, cta }: { title: string; body: string; image: string; cta: string }) {
  const { locale } = useStore();
  return (
    <section className="relative overflow-hidden border-y border-line/60 bg-ink" aria-labelledby="heritage-title">
      <div className="grid lg:grid-cols-[1fr_1.25fr_1fr]">
        <div className="relative hidden min-h-[380px] lg:block">
          <Image src={MOCKUP.heritageIncense} alt="" fill sizes="30vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ink rtl:bg-gradient-to-l" />
        </div>
        <div className="relative flex items-center px-[clamp(1.5rem,4vw,3.5rem)] py-14">
          <div className="relative max-w-lg">
            <h2 id="heritage-title" className="font-display text-[clamp(2rem,3.2vw,2.8rem)] leading-tight text-[#f1dfb8]">{title}</h2>
            <div className="mt-5 space-y-3 text-[0.95rem] leading-relaxed text-ivory/80">
              {body.split("\n\n").slice(0, 2).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link href={`/${locale}/about`} className="btn btn-ghost mt-8">
              {cta} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
        <div className="relative min-h-[300px] lg:min-h-[380px]">
          <Image src={image} alt="" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-ink rtl:bg-gradient-to-r max-lg:bg-gradient-to-b" />
        </div>
      </div>
    </section>
  );
}

/* ───────────── Four pillars (mockup icon row) ───────────── */
export function Pillars() {
  const { locale } = useStore();
  const items =
    locale === "ar"
      ? [
          [Sparkles, "تراث عربي أصيل"],
          [FlaskConical, "عطور استثنائية"],
          [Gem, "مكونات فاخرة"],
          [Gift, "تجربة هدايا راقية"],
        ]
      : [
          [Sparkles, "Authentic Arabian Heritage"],
          [FlaskConical, "Exceptional Fragrances"],
          [Gem, "Premium Ingredients"],
          [Gift, "Luxury Gift Experience"],
        ];
  return (
    <section className="relative py-12 md:py-14">
      <Pattern opacity={0.03} size={100} id="pillars-msh" />
      <ul className="container-luxe relative grid grid-cols-2 gap-y-10 md:grid-cols-4">
        {items.map(([Icon, label], i) => {
          const I = Icon as typeof Sparkles;
          return (
            <li key={i} className={`flex flex-col items-center gap-4 text-center ${i ? "md:border-s md:border-line/70" : ""}`}>
              <I className="h-9 w-9 text-gold" strokeWidth={1} />
              <span className="max-w-[12rem] font-display text-lg leading-snug text-ivory">{label as string}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────── The Art of Oud banner ───────────── */
export function OudBanner({ title, body, image, cta }: { title: string; body: string; image: string; cta: string }) {
  const { locale } = useStore();
  return (
    <section className="relative overflow-hidden border-y border-line/60" aria-labelledby="oud-title">
      <div className="absolute inset-y-0 end-0 w-full md:w-[70%]">
        <Image src={image} alt="" fill sizes="(min-width:768px) 70vw, 100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#0e0906_0%,rgba(14,9,6,.88)_38%,rgba(14,9,6,.25)_75%,rgba(14,9,6,.1)_100%)] rtl:bg-[linear-gradient(270deg,#0e0906_0%,rgba(14,9,6,.88)_38%,rgba(14,9,6,.25)_75%,rgba(14,9,6,.1)_100%)]" />
      <div className="container-luxe relative py-16 md:py-24">
        <div className="max-w-md">
          <h2 id="oud-title" className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-tight text-[#f1dfb8]">{title}</h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-ivory/80">{body.split("\n\n")[0]}</p>
          <Link href={`/${locale}/art-of-oud`} className="btn btn-ghost mt-8">
            {cta} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
