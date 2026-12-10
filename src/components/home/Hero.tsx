"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { Mark } from "@/components/ui/Emblem";
import { Pattern } from "@/components/ui/Pattern";
import { Magnetic } from "@/components/ui/Magnetic";
import { useInView, useTier } from "@/components/three/tier";
import { CinematicVideo } from "@/components/video/CinematicVideo";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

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

export function Hero({ c }: { c: HeroContent }) {
  const { t, locale } = useStore();
  const { tier, reduced } = useTier();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const intro = useRef(0);
  const progress = useRef(0);
  const inView = useInView(section, "0px");
  const [ready, setReady] = useState(false);
  const hasVideo = !!(c.videoMp4 || c.videoWebm);
  const base = `/${locale}`;

  // Intro "film": darkness → light through the screens → smoke → oud & amber → flacon → emblem & title.
  useEffect(() => {
    if (tier === null) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const film = tier !== "none" && !reduced;
      if (film) {
        gsap.to(intro, { current: 1, duration: 5.2, ease: "power1.inOut", delay: 0.3 });
      } else intro.current = 1;
      const q = gsap.utils.selector(copy);
      gsap.fromTo(
        q("[data-reveal]"),
        { opacity: 0, y: reduced ? 0 : 26, filter: reduced ? "none" : "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4, ease: "power3.out", stagger: 0.14, delay: film ? 3.9 : 0.2 },
      );
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (s) => {
          progress.current = s.progress;
          if (copy.current) {
            copy.current.style.opacity = String(1 - Math.min(1, s.progress * 2.2));
            copy.current.style.transform = `translate3d(0, ${-s.progress * 80}px, 0)`;
          }
        },
      });
    }, section);
    setReady(true);
    return () => ctx.revert();
  }, [tier, reduced]);

  const showCanvas = tier === "high" || tier === "low";

  return (
    <section ref={section} className="relative h-[210vh]" aria-label={c.title}>
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
        {/* Static composition: shown without WebGL and while the 3D scene loads */}
        <div className={`absolute inset-0 transition-opacity duration-[2s] ${showCanvas && ready ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(201,140,62,.38)_0%,rgba(56,39,31,.55)_34%,#080808_72%)]" />
          <Pattern opacity={0.05} size={140} id="hero-msh" />
          <div className="absolute inset-0 grid place-items-center lg:ps-[44%]">
            <Mark className="h-[44vh] opacity-40 lg:opacity-90 drop-shadow-[0_0_60px_rgba(214,193,154,.35)]" />
          </div>
        </div>

        {hasVideo && (
          <div className="absolute inset-0">
            <CinematicVideo mp4={c.videoMp4} webm={c.videoWebm} poster={c.poster} label={c.title} background />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink" />
          </div>
        )}

        {showCanvas && (
          <div className="absolute inset-0">
            <HeroScene intro={intro} progress={progress} quality={tier} reduced={reduced} active={inView} withEnvironment={!hasVideo} />
          </div>
        )}

        {/* Legibility veil (guide §08: logo/text over imagery always on a dark layer) */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,8,.82)_0%,rgba(8,8,8,.35)_42%,transparent_65%)] rtl:bg-[linear-gradient(270deg,rgba(8,8,8,.82)_0%,rgba(8,8,8,.35)_42%,transparent_65%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

        <div ref={copy} className="container-luxe relative z-10 flex h-full flex-col justify-center pt-20">
          <div className="max-w-xl">
            <div data-reveal className="mb-8 opacity-0">
              <Mark className="h-20" alt="" />
            </div>
            <p data-reveal className="eyebrow opacity-0">
              {t.hero.eyebrow}
            </p>
            <h1 data-reveal className="display-caps mt-6 text-[length:var(--text-h1)] leading-[0.98] text-ivory opacity-0">
              {c.title}
            </h1>
            <p data-reveal className="mt-5 font-display text-2xl italic text-champagne opacity-0 rtl:not-italic">
              {c.subtitle}
            </p>
            <p data-reveal className="mt-6 max-w-md text-sm leading-relaxed text-ivory/75 opacity-0 md:text-base">
              {c.body}
            </p>
            <div data-reveal className="mt-10 flex flex-wrap gap-4 opacity-0">
              <Magnetic>
                <Link href={`${base}${c.href.startsWith("/") ? c.href : `/${c.href}`}`} className="btn btn-gold">
                  {c.cta}
                </Link>
              </Magnetic>
              <Link href={`${base}/about`} className="btn btn-ghost">
                {t.hero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-2 text-ivory-dim">
          <span className="text-[0.6rem] uppercase tracking-[0.3em] rtl:tracking-normal">{t.hero.scroll}</span>
          <ChevronDown className="h-4 w-4 animate-bounce" strokeWidth={1} />
        </div>
      </div>
    </section>
  );
}
