"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

/**
 * Optimised background/editorial video: lazy-loaded when near the viewport, muted, looped,
 * paused off-screen, never autoplays with reduced motion or Save-Data (poster + play button instead).
 * Accepts MP4 (H.264) and WebM (VP9/AV1) sources uploaded from the admin.
 */
export function CinematicVideo({
  mp4,
  webm,
  poster,
  label,
  background = false,
  className = "",
}: {
  mp4: string | null;
  webm: string | null;
  poster: string | null;
  label: string;
  background?: boolean;
  className?: string;
}) {
  const { t } = useStore();
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [allowAuto, setAllowAuto] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setAllowAuto(!reduce && !save);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          if (!reduce && !save) el.play().catch(() => {});
        } else el.pause();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    setLoad(true);
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className={`relative h-full w-full ${className}`}>
      <video
        ref={ref}
        className="h-full w-full object-cover"
        muted={muted}
        loop
        playsInline
        autoPlay={allowAuto}
        preload="none"
        poster={poster ?? undefined}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {load && webm && <source src={webm} type="video/webm" />}
        {load && mp4 && <source src={mp4} type="video/mp4" />}
      </video>
      <div className={`absolute flex gap-2 ${background ? "bottom-24 end-6 z-20" : "bottom-4 end-4"}`}>
        <button type="button" onClick={toggle} className="grid h-10 w-10 place-items-center rounded-full border border-ivory/30 bg-ink/50 text-ivory backdrop-blur hover:border-gold" aria-label={playing ? t.common.pause : t.common.play}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        {!background && (
          <button type="button" onClick={() => setMuted((m) => !m)} className="grid h-10 w-10 place-items-center rounded-full border border-ivory/30 bg-ink/50 text-ivory backdrop-blur hover:border-gold" aria-label={muted ? t.common.unmute : t.common.mute}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
