"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/ui/Emblem";

/**
 * Lightweight procedural motion scene (CSS + SVG, no video file) used wherever a campaign film
 * has not been supplied yet. It is labelled as such and replaced automatically once an MP4/WebM
 * is uploaded in the admin.
 */
export function ProceduralFilm({
  variant = "incense",
  label,
  showLabel = true,
  className = "",
}: {
  variant?: "incense" | "amber" | "musk" | "oud" | "campaign";
  label: string;
  showLabel?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "100px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const tones: Record<string, [string, string, string]> = {
    incense: ["rgba(214,160,90,.55)", "rgba(56,39,31,.9)", "#cdbba0"],
    oud: ["rgba(170,96,40,.5)", "rgba(40,24,14,.95)", "#bfa88a"],
    amber: ["rgba(230,150,50,.6)", "rgba(80,40,12,.9)", "#e9c78d"],
    musk: ["rgba(242,238,229,.35)", "rgba(60,52,44,.9)", "#efe7d8"],
    campaign: ["rgba(214,193,154,.45)", "rgba(21,17,14,.95)", "#d6c19a"],
  };
  const [glow, deep, smoke] = tones[variant];
  return (
    <div ref={ref} className={`relative isolate h-full w-full overflow-hidden bg-ink ${className}`} data-playing={on} aria-hidden={!showLabel}>
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 60% 30%, ${glow} 0%, ${deep} 45%, #080808 85%)` }} />
      {/* light passing through geometric screens */}
      <div className="pf-beams absolute -inset-[20%]">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="absolute top-0 h-[140%] w-[9%] origin-top bg-gradient-to-b from-[rgba(255,220,160,.28)] via-[rgba(255,200,130,.08)] to-transparent blur-md"
            style={{ left: `${22 + i * 13}%`, animation: `beam ${8 + i * 1.7}s ease-in-out ${i * -2}s infinite alternate`, animationPlayState: on ? "running" : "paused" }}
          />
        ))}
      </div>
      <svg className="absolute inset-0 h-full w-full opacity-[0.16] mix-blend-screen" aria-hidden="true">
        <defs>
          <pattern id={`pf-${variant}`} width="90" height="90" patternUnits="userSpaceOnUse">
            <g transform="translate(45 45)" fill="none" stroke="#d6c19a" strokeWidth="1">
              <rect x="-20" y="-20" width="40" height="40" />
              <rect x="-20" y="-20" width="40" height="40" transform="rotate(45)" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#pf-${variant})`} />
      </svg>
      {/* smoke plumes */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="absolute bottom-[-20%] h-[70%] w-[40%] rounded-full opacity-0 blur-3xl"
          style={{
            left: `${10 + i * 14}%`,
            background: `radial-gradient(closest-side, ${smoke}55, transparent)`,
            animation: `rise ${12 + i * 2.5}s linear ${i * -3.1}s infinite`,
            animationPlayState: on ? "running" : "paused",
          }}
        />
      ))}
      {variant === "campaign" && (
        <div className="absolute inset-0 grid place-items-center">
          <Mark className="h-[38%] opacity-80 drop-shadow-[0_0_50px_rgba(214,193,154,.35)]" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[url('/assets/patterns/grain.svg')] opacity-[0.07] mix-blend-overlay" />
      {showLabel && (
        <span className="absolute bottom-3 start-3 border border-gold/25 bg-ink/60 px-2 py-1 text-[0.55rem] uppercase tracking-[0.16em] text-champagne/70 rtl:tracking-normal">
          {label}
        </span>
      )}
    </div>
  );
}
