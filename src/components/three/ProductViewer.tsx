"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut, Play, Pause } from "lucide-react";
import type { BottleStyle } from "@/lib/db/schema";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductArt } from "@/components/ui/ProductArt";
import { useInView, useTier } from "./tier";
import type { ViewerApi } from "./ProductViewerCanvas";

const Canvas3D = dynamic(() => import("./ProductViewerCanvas"), { ssr: false });

export function ProductViewer({
  bottle,
  modelUrl,
  name,
  brand,
}: {
  bottle: BottleStyle | null;
  modelUrl: string | null;
  name: string;
  brand: string;
}) {
  const { t } = useStore();
  const { tier, reduced } = useTier();
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, "100px");
  const [started, setStarted] = useState(false);
  const [full, setFull] = useState(false);
  const [rotating, setRotating] = useState(true);
  const api = useRef<ViewerApi | null>(null);
  const auto = useRef(true);
  const style = bottle ?? { shape: "octagon", liquid: "#b5762a", glassTint: "#f6efe2", cap: "star", metal: "#b89a62", fill: 0.78 };

  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);
  useEffect(() => {
    auto.current = rotating && !reduced;
  }, [rotating, reduced]);
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const toggleFull = async () => {
    if (!wrap.current) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await wrap.current.requestFullscreen?.().catch(() => {});
  };

  const btn = "grid h-10 w-10 place-items-center border border-line bg-ink/70 text-ivory backdrop-blur transition hover:border-gold hover:text-gold";

  return (
    <div ref={wrap} className={`relative overflow-hidden bg-ink-2 ${full ? "h-screen w-screen" : "aspect-[4/5] w-full md:aspect-square"}`}>
      {tier === "none" || tier === null ? (
        <div className="absolute inset-0">
          <ProductArt bottle={style} label={tier === "none" ? t.viewer.unsupported : t.viewer.loading} className="h-full w-full" />
        </div>
      ) : (
        started && (
          <div className="absolute inset-0 touch-none" aria-label={`${t.viewer.title}: ${name}`} role="img">
            <Canvas3D
              style={style}
              modelUrl={modelUrl}
              plaque={modelUrl ? null : { title: name, sub: brand }}
              quality={tier}
              apiRef={api}
              autoRotate={auto}
              active={inView}
            />
          </div>
        )
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
        <div>
          <p className="eyebrow">{t.viewer.title}</p>
          <p className="mt-1 hidden text-[0.7rem] text-ivory-dim sm:block">{t.viewer.hint}</p>
        </div>
      </div>

      {tier && tier !== "none" && (
        <>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.viewer.title}>
              {(["front", "side", "back", "cap"] as const).map((v) => (
                <button key={v} type="button" onClick={() => api.current?.setView(v)} className="border border-line bg-ink/70 px-3 py-2 text-[0.62rem] uppercase tracking-[0.15em] text-ivory backdrop-blur hover:border-gold hover:text-gold">
                  {t.viewer[v]}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button type="button" className={btn} onClick={() => api.current?.zoom(0.6)} aria-label={t.viewer.zoomIn}>
                <ZoomIn className="h-4 w-4" />
              </button>
              <button type="button" className={btn} onClick={() => api.current?.zoom(-0.6)} aria-label={t.viewer.zoomOut}>
                <ZoomOut className="h-4 w-4" />
              </button>
              <button type="button" className={btn} onClick={() => setRotating((r) => !r)} aria-pressed={rotating} aria-label={t.viewer.autoRotate}>
                {rotating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button type="button" className={btn} onClick={() => api.current?.reset()} aria-label={t.viewer.reset}>
                <RotateCcw className="h-4 w-4" />
              </button>
              <button type="button" className={btn} onClick={toggleFull} aria-label={full ? t.viewer.exitFullscreen : t.viewer.fullscreen}>
                {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {!modelUrl && (
            <p className="pointer-events-none absolute end-4 top-4 max-w-[46%] text-end text-[0.6rem] leading-snug text-champagne/70">{t.product.illustrative3d}</p>
          )}
        </>
      )}
    </div>
  );
}
