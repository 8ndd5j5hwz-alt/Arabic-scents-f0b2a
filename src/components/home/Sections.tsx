"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useActionState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Camera as Instagram, Star } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductCardData } from "@/lib/data";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductImage } from "@/components/shop/ProductImage";
import { FadeIn, RevealText } from "@/components/ui/Reveal";
import { Pattern, StarDivider } from "@/components/ui/Pattern";
import { Mark } from "@/components/ui/Emblem";
import { ProceduralFilm } from "@/components/video/ProceduralFilm";
import { CinematicVideo } from "@/components/video/CinematicVideo";
import { useInView, useTier } from "@/components/three/tier";
import { subscribeNewsletter } from "@/lib/actions/public";

const SignatureScene = dynamic(() => import("@/components/three/SignatureScene"), { ssr: false });

type Media = { image?: string | null; videoMp4?: string | null; videoWebm?: string | null };

function MediaPanel({ media, variant, label, className = "" }: { media: Media; variant: "incense" | "oud" | "amber" | "musk" | "campaign"; label: string; className?: string }) {
  const { t } = useStore();
  if (media.videoMp4 || media.videoWebm)
    return <CinematicVideo mp4={media.videoMp4 ?? null} webm={media.videoWebm ?? null} poster={media.image ?? null} label={label} className={className} />;
  if (media.image)
    return (
      <div className={`relative ${className}`}>
        <Image src={media.image} alt={label} fill sizes="50vw" className="object-cover" />
      </div>
    );
  return <ProceduralFilm variant={variant} label={t.common.videoPlaceholder} className={className} />;
}

/* ───────────── Signature scents carousel ───────────── */
export function SignatureScents({ items, eyebrow, title }: { items: ProductCardData[]; eyebrow: string; title: string }) {
  const { t, locale } = useStore();
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const rtl = locale === "ar" ? -1 : 1;
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className="relative border-y border-line bg-ink-2 py-28 md:py-36" aria-labelledby="signature-title">
      <div className="container-luxe">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <RevealText as="h2" text={title} className="display-caps mt-4 text-[length:var(--text-h2)] leading-none" />
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => scroll(-1)} className="grid h-12 w-12 place-items-center border border-line hover:border-gold hover:text-gold" aria-label={t.common.previous}>
              <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.3} />
            </button>
            <button type="button" onClick={() => scroll(1)} className="grid h-12 w-12 place-items-center border border-line hover:border-gold hover:text-gold" aria-label={t.common.next}>
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.3} />
            </button>
            <Link href={`/${locale}/shop`} className="link-luxe ms-4 text-xs uppercase tracking-[0.2em] text-champagne rtl:tracking-normal">
              {t.home.viewAll}
            </Link>
          </div>
        </div>
      </div>
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-[max(1.25rem,calc((100vw-1520px)/2+4rem))] pb-4" id="signature-title">
        {items.map((p, i) => (
          <div key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[23vw] lg:max-w-[340px]">
            <ProductCard p={p} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────── Brand story ───────────── */
export function BrandStory({ title, body, media, cta }: { title: string; body: string; media: Media; cta: string }) {
  const { locale } = useStore();
  return (
    <section className="relative grid min-h-[90vh] lg:grid-cols-2" aria-labelledby="story-title">
      <div className="relative min-h-[60vh] overflow-hidden">
        <MediaPanel media={media} variant="incense" label={title} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="relative flex items-center overflow-hidden bg-oud/25 px-[clamp(1.5rem,6vw,7rem)] py-24">
        <Pattern opacity={0.035} size={110} id="story-msh" />
        <div className="relative max-w-xl">
          <FadeIn>
            <Mark className="mb-10 h-16" alt="" />
          </FadeIn>
          <RevealText as="h2" text={title} className="display-caps text-[length:var(--text-h2)] leading-[1.02]" />
          <StarDivider className="my-10 justify-start" />
          <FadeIn delay={0.15}>
            <div className="prose-luxe">
              {body.split("\n\n").map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link href={`/${locale}/about`} className="btn btn-ghost mt-6">
              {cta}
            </Link>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ───────────── The Art of Oud ───────────── */
export function ArtOfOudTeaser({
  eyebrow,
  title,
  intro,
  chapters,
  media,
  cta,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  chapters: { title: string; body: string }[];
  media: Media;
  cta: string;
}) {
  const { locale } = useStore();
  return (
    <section className="relative py-28 md:py-40" aria-labelledby="oud-title">
      <div className="container-luxe grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">{eyebrow}</p>
          <RevealText as="h2" text={title} className="display-caps mt-4 text-[length:var(--text-h2)] leading-none" />
          <FadeIn delay={0.1}>
            <p className="mt-8 text-base leading-relaxed text-ivory/75">{intro.split("\n\n")[0]}</p>
          </FadeIn>
          <ol className="mt-12 space-y-8">
            {chapters.map((c, i) => (
              <FadeIn key={c.title} delay={0.1 * i}>
                <li className="flex gap-6 border-t border-line pt-6">
                  <span className="font-display text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-2xl">{c.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ivory-dim">{c.body}</p>
                  </div>
                </li>
              </FadeIn>
            ))}
          </ol>
          <Link href={`/${locale}/art-of-oud`} className="btn btn-gold mt-12">
            {cta}
          </Link>
        </div>
        <div className="relative lg:col-span-7">
          <div className="sticky top-28 aspect-[4/5] overflow-hidden border border-line">
            <MediaPanel media={media} variant="oud" label={title} className="absolute inset-0 h-full w-full" />
            <div className="pointer-events-none absolute inset-6 border border-gold/20" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Signature experience: scroll-driven 3D ───────────── */
export function SignatureExperience({ eyebrow, title, body, steps, products }: { eyebrow: string; title: string; body: string; steps: string[]; products: ProductCardData[] }) {
  const { t, locale } = useStore();
  const { tier, reduced } = useTier();
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const inView = useInView(section, "100px");
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (s) => (progress.current = s.progress),
    });
    return () => st.kill();
  }, []);
  return (
    <section ref={section} className="relative overflow-hidden bg-ink-2 py-28 md:py-40" aria-labelledby="exp-title">
      <Pattern opacity={0.03} size={160} id="exp-msh" />
      <div className="container-luxe relative grid items-center gap-14 lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-4">
          <p className="eyebrow">{eyebrow}</p>
          <RevealText as="h2" text={title} className="display-caps mt-4 text-[length:var(--text-h3)] leading-tight" />
          <FadeIn>
            <p className="mt-6 text-sm leading-relaxed text-ivory/70">{body}</p>
          </FadeIn>
          <ul className="mt-10 space-y-5">
            {steps.map((s, i) => (
              <FadeIn key={s} delay={i * 0.12}>
                <li className="flex items-center gap-4 text-sm text-ivory">
                  <span className="h-px w-10 bg-gold" /> {s}
                </li>
              </FadeIn>
            ))}
          </ul>
        </div>
        <div className="relative order-1 aspect-square lg:order-2 lg:col-span-5">
          <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(201,140,62,.28),transparent_65%)]" />
          {tier && tier !== "none" ? (
            <SignatureScene progress={progress} quality={tier} reduced={reduced} active={inView} />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <Mark className="h-2/3" alt="" />
            </div>
          )}
        </div>
        <div className="order-3 grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-1">
          {products.slice(0, 2).map((p, i) => (
            <FadeIn key={p.id} delay={i * 0.15}>
              <Link href={`/${locale}/products/${p.slug}`} className="group block">
                <ProductImage image={p.image} bottle={p.bottle} alt={p.name} placeholderLabel={t.product.placeholderImage} className="aspect-[4/5]" sizes="20vw" seed={i + 20} />
                <p className="eyebrow mt-3 !text-[0.55rem]">{p.brand}</p>
                <p className="font-display text-lg group-hover:text-gold">{p.name}</p>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Full-screen campaign ───────────── */
export function Campaign({ eyebrow, title, body, cta, href, media }: { eyebrow: string; title: string; body: string; cta: string; href: string; media: Media }) {
  const { locale } = useStore();
  return (
    <section className="relative h-[100svh] min-h-[620px] overflow-hidden" aria-label={title}>
      <MediaPanel media={media} variant="campaign" label={title} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/50" />
      <div className="container-luxe relative flex h-full flex-col items-center justify-end pb-24 text-center">
        <p className="eyebrow">{eyebrow}</p>
        <RevealText as="h2" text={title} className="display-caps mt-5 text-[length:var(--text-display)] leading-[0.9]" />
        <FadeIn delay={0.2}>
          <p className="mx-auto mt-6 max-w-lg font-display text-xl italic text-champagne rtl:not-italic">{body}</p>
          <Link href={`/${locale}${href}`} className="btn btn-ghost mt-10">
            {cta}
          </Link>
        </FadeIn>
      </div>
    </section>
  );
}

/* ───────────── Gift experience ───────────── */
export function GiftExperience({ eyebrow, title, subtitle, body, cta, href, image }: { eyebrow: string; title: string; subtitle: string; body: string; cta: string; href: string; image: string | null }) {
  const { t, locale } = useStore();
  const features =
    locale === "ar"
      ? ["علبة سوداء مميزة", "شريط ذهبي عتيق", "رسالة إهداء شخصية", "حقيبة تسوق فاخرة"]
      : ["Signature black box", "Antique-gold ribbon", "Personal handwritten message", "Luxury shopping bag"];
  return (
    <section className="relative py-28 md:py-40" aria-labelledby="gift-title">
      <div className="container-luxe grid items-center gap-16 lg:grid-cols-2">
        <div className="relative aspect-[5/4] overflow-hidden border border-line bg-[radial-gradient(ellipse_at_50%_60%,#2a1f17,#0d0a08_70%)]">
          {image ? (
            <Image src={image} alt={title} fill sizes="50vw" className="object-cover" />
          ) : (
            <>
              <GiftIllustration />
              <span className="absolute bottom-3 start-3 border border-gold/25 bg-ink/60 px-2 py-1 text-[0.55rem] uppercase tracking-[0.16em] text-champagne/70 rtl:tracking-normal">
                {t.product.placeholderImage}
              </span>
            </>
          )}
        </div>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <RevealText as="h2" text={title} className="display-caps mt-4 text-[length:var(--text-h2)] leading-none" />
          <p className="mt-4 font-display text-2xl italic text-champagne rtl:not-italic">{subtitle}</p>
          <FadeIn>
            <p className="mt-6 max-w-lg leading-relaxed text-ivory/75">{body}</p>
            <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-3 border-b border-line pb-4">
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold" /> {f}
                </li>
              ))}
            </ul>
            <Link href={`/${locale}${href}`} className="btn btn-gold mt-12">
              {cta}
            </Link>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

function GiftIllustration() {
  return (
    <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full" role="img" aria-label="Gift box illustration">
      <defs>
        <linearGradient id="gb" x1="0" x2="1">
          <stop offset="0" stopColor="#0c0a09" />
          <stop offset=".5" stopColor="#1c1612" />
          <stop offset="1" stopColor="#0a0807" />
        </linearGradient>
        <linearGradient id="gr" x1="0" x2="1">
          <stop offset="0" stopColor="#7d6238" />
          <stop offset=".5" stopColor="#e8d5a8" />
          <stop offset="1" stopColor="#7d6238" />
        </linearGradient>
      </defs>
      <ellipse cx="250" cy="330" rx="190" ry="16" fill="#000" opacity=".6" />
      {/* shopping bag */}
      <path d="M330 140 h110 l10 190 h-130 z" fill="url(#gb)" stroke="#b89a62" strokeOpacity=".5" />
      <path d="M362 140 q23 -48 46 0" fill="none" stroke="url(#gr)" strokeWidth="3" />
      <g transform="translate(385 235)" fill="none" stroke="#b89a62" strokeWidth="1.2">
        <rect x="-14" y="-14" width="28" height="28" />
        <rect x="-14" y="-14" width="28" height="28" transform="rotate(45)" />
      </g>
      {/* gift box */}
      <path d="M70 190 h240 v140 h-240 z" fill="url(#gb)" stroke="#b89a62" strokeOpacity=".45" />
      <path d="M60 160 h260 v34 h-260 z" fill="#15110e" stroke="#b89a62" strokeOpacity=".6" />
      <rect x="178" y="160" width="24" height="170" fill="url(#gr)" />
      <rect x="60" y="170" width="260" height="10" fill="url(#gr)" opacity=".9" />
      <path d="M190 160 C150 110, 120 130, 150 156 Z M190 160 C230 110, 260 130, 230 156 Z" fill="none" stroke="url(#gr)" strokeWidth="6" />
    </svg>
  );
}

/* ───────────── Testimonials (genuine, approved reviews only) ───────────── */
export function Testimonials({ items, eyebrow, title, empty }: { items: { id: string; author: string; rating: number; body: string; product: string; slug: string }[]; eyebrow: string; title: string; empty: string }) {
  const { locale } = useStore();
  return (
    <section className="border-y border-line bg-ink-2 py-28" aria-labelledby="voices-title">
      <div className="container-luxe">
        <div className="text-center">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="voices-title" className="display-caps mt-4 text-[length:var(--text-h2)]">
            {title}
          </h2>
          <StarDivider className="mt-8" />
        </div>
        {items.length === 0 ? (
          <p className="mx-auto mt-12 max-w-lg text-center text-sm text-ivory-dim">{empty}</p>
        ) : (
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {items.map((r) => (
              <figure key={r.id} className="flex flex-col border border-line p-8">
                <div className="flex gap-1 text-gold" aria-label={`${r.rating}/5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-gold" : ""}`} strokeWidth={1} />
                  ))}
                </div>
                <blockquote className="mt-6 flex-1 font-display text-xl leading-snug text-ivory">“{r.body}”</blockquote>
                <figcaption className="mt-8 text-xs uppercase tracking-[0.16em] text-ivory-dim rtl:tracking-normal">
                  {r.author} ·{" "}
                  <Link className="link-luxe text-champagne" href={`/${locale}/products/${r.slug}`}>
                    {r.product}
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────── Instagram editorial gallery ───────────── */
export function InstagramGallery({ handle, items, eyebrow, title, follow }: { handle: string; items: ProductCardData[]; eyebrow: string; title: string; follow: string }) {
  const { t } = useStore();
  const url = handle ? `https://instagram.com/${handle.replace(/^@/, "")}` : null;
  const tiles = items.slice(0, 6);
  return (
    <section className="py-28" aria-labelledby="ig-title">
      <div className="container-luxe">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{handle ? `@${handle.replace(/^@/, "")}` : eyebrow}</p>
            <h2 id="ig-title" className="display-caps mt-4 text-[length:var(--text-h2)] leading-none">
              {title}
            </h2>
          </div>
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <Instagram className="h-4 w-4" /> {follow}
            </a>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-6 md:grid-rows-2">
          {tiles.map((p, i) => (
            <div key={p.id} className={`group relative overflow-hidden ${i === 0 ? "md:col-span-2 md:row-span-2" : i === 3 ? "md:col-span-2" : ""}`}>
              <ProductImage image={p.image} bottle={p.bottle} alt={p.name} placeholderLabel={t.product.placeholderImage} className={`h-full w-full ${i === 0 ? "aspect-square" : "aspect-square"}`} sizes="33vw" seed={i + 40} />
              <div className="absolute inset-0 grid place-items-center bg-ink/60 opacity-0 transition duration-500 group-hover:opacity-100">
                <Instagram className="h-6 w-6 text-champagne" strokeWidth={1.2} />
              </div>
            </div>
          ))}
        </div>
        {!handle && <p className="mt-4 text-xs text-ivory-dim">{t.footer.placeholderNotice}</p>}
      </div>
    </section>
  );
}

/* ───────────── Newsletter ───────────── */
export function Newsletter({ eyebrow, title }: { eyebrow: string; title: string }) {
  const { t, locale } = useStore();
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  return (
    <section className="relative overflow-hidden py-28" aria-labelledby="nl-title">
      <Pattern opacity={0.03} size={120} id="nl-msh" />
      <div className="container-luxe relative mx-auto max-w-3xl text-center">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id="nl-title" className="mt-5 font-display text-[length:var(--text-h3)] leading-tight">
          {title}
        </h2>
        {state?.ok ? (
          <p className="mt-10 font-display text-2xl text-champagne" role="status">
            {t.newsletter.success}
          </p>
        ) : (
          <form action={action} className="mx-auto mt-10 flex max-w-xl flex-col gap-4 sm:flex-row">
            <input type="hidden" name="locale" value={locale} />
            <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <label htmlFor="nl-email" className="sr-only">
              {t.newsletter.placeholder}
            </label>
            <input id="nl-email" type="email" name="email" required placeholder={t.newsletter.placeholder} className="field flex-1 text-center sm:text-start" />
            <button className="btn btn-gold" disabled={pending}>
              {t.newsletter.subscribe}
            </button>
          </form>
        )}
        {state && !state.ok && (
          <p className="mt-3 text-sm text-danger" role="alert">
            {t.errors[(state.error as keyof typeof t.errors) ?? "generic"] ?? t.errors.generic}
          </p>
        )}
        <p className="mx-auto mt-6 max-w-md text-xs text-ivory-dim">{t.newsletter.consent}</p>
      </div>
    </section>
  );
}
