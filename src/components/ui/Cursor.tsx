"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop-only decorative cursor halo. The native cursor stays visible, so pointer
 * accessibility is unaffected; disabled on touch devices and with reduced motion.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce || !ring.current) return;
    const el = ring.current;
    el.style.display = "block";
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, scale = 1, ts = 1;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as HTMLElement;
      ts = t.closest("a,button,[role=button],input,select,textarea,label,[data-cursor]") ? 2.2 : 1;
    };
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      scale += (ts - scale) * 0.15;
      el.style.transform = `translate3d(${x - 14}px, ${y - 14}px, 0) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-7 w-7 rounded-full border border-champagne/60 mix-blend-difference"
    />
  );
}
