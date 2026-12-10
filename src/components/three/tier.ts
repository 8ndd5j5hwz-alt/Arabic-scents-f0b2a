"use client";

import { useEffect, useState } from "react";

export type Tier = "high" | "low" | "none";

/**
 * Chooses the rendering tier for WebGL scenes.
 * none → static fallback (no WebGL, Save-Data, very low-end); low → lighter materials; high → full quality.
 */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "none";
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "none";
  } catch {
    return "none";
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "none";
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (mem <= 2 || cores <= 2) return "none";
  const small = Math.min(window.screen.width, window.screen.height) < 560;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (small || coarse || mem <= 4 || cores <= 4) return "low";
  return "high";
}

export function useTier() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("gfx");
    setTier(forced === "high" || forced === "low" || forced === "none" ? forced : detectTier());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return { tier, reduced };
}

/** True while the element is (nearly) on screen — used to pause render loops off-screen. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
