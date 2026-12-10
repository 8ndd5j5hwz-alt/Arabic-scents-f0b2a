import type { BottleStyle } from "@/lib/db/schema";

/**
 * Art-directed PLACEHOLDER illustration of a flacon, tinted by fragrance family.
 * Displayed only while real product photography is missing, and always labelled as a placeholder.
 */
export function ProductArt({
  bottle,
  label,
  className = "",
  showLabel = true,
  seed = 0,
}: {
  bottle: BottleStyle | null;
  label: string;
  className?: string;
  showLabel?: boolean;
  seed?: number;
}) {
  const b = bottle ?? { shape: "octagon", liquid: "#b5762a", glassTint: "#f6efe2", cap: "star", metal: "#b89a62", fill: 0.78 };
  const id = `pa-${seed}-${b.shape}-${b.liquid.replace("#", "")}`;
  const body =
    b.shape === "round"
      ? "M60 92 C26 92 22 128 22 150 C22 182 40 198 60 198 L140 198 C160 198 178 182 178 150 C178 128 174 92 140 92 Z"
      : b.shape === "tall"
        ? "M66 70 L134 70 L146 84 L146 196 L134 208 L66 208 L54 196 L54 84 Z"
        : b.shape === "flask"
          ? "M78 92 L122 92 L160 140 L160 190 L146 204 L54 204 L40 190 L40 140 Z"
          : "M58 86 L142 86 L162 106 L162 186 L142 206 L58 206 L38 186 L38 106 Z";
  const top = b.shape === "tall" ? 70 : b.shape === "flask" || b.shape === "round" ? 92 : 86;
  const bottom = b.shape === "tall" ? 208 : 204;
  const liquidTop = bottom - (bottom - top) * b.fill;
  return (
    <div className={`relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#2a1f17_0%,#120e0b_55%,#080808_100%)] ${className}`}>
      <svg viewBox="0 0 200 260" className="absolute inset-0 h-full w-full" role="img" aria-label={label}>
        <defs>
          <linearGradient id={`${id}-l`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={b.liquid} stopOpacity=".95" />
            <stop offset="1" stopColor="#1a0d05" stopOpacity=".95" />
          </linearGradient>
          <linearGradient id={`${id}-g`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".22" />
            <stop offset=".35" stopColor="#fff" stopOpacity=".04" />
            <stop offset=".8" stopColor="#fff" stopOpacity=".1" />
            <stop offset="1" stopColor="#fff" stopOpacity=".26" />
          </linearGradient>
          <linearGradient id={`${id}-m`} x1="0" x2="1">
            <stop offset="0" stopColor="#6f5733" />
            <stop offset=".45" stopColor="#e8d5a8" />
            <stop offset="1" stopColor="#7d6238" />
          </linearGradient>
          <clipPath id={`${id}-c`}>
            <path d={body} />
          </clipPath>
          <radialGradient id={`${id}-glow`}>
            <stop offset="0" stopColor={b.liquid} stopOpacity=".45" />
            <stop offset="1" stopColor={b.liquid} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="226" rx="78" ry="10" fill="#000" opacity=".6" />
        <circle cx="100" cy="150" r="96" fill={`url(#${id}-glow)`} />
        <g clipPath={`url(#${id}-c)`}>
          <rect x="0" y={liquidTop} width="200" height="200" fill={`url(#${id}-l)`} />
          <rect x="0" y={liquidTop} width="200" height="1.4" fill="#fff" opacity=".35" />
        </g>
        <path d={body} fill={`url(#${id}-g)`} stroke="#e9dcc2" strokeOpacity=".5" strokeWidth="1.2" />
        <g transform="translate(100 150)" fill="none">
          <g stroke={b.metal} strokeWidth="1.1" opacity=".9">
            <rect x="-13" y="-13" width="26" height="26" />
            <rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" />
          </g>
        </g>
        <rect x="84" y={top - 12} width="32" height="12" fill={`url(#${id}-m)`} />
        {b.cap === "dome" && <path d={`M74 ${top - 12} Q100 ${top - 72} 126 ${top - 12} Z`} fill={`url(#${id}-m)`} />}
        {b.cap === "crown" && <path d={`M76 ${top - 12} L76 ${top - 44} L88 ${top - 34} L100 ${top - 56} L112 ${top - 34} L124 ${top - 44} L124 ${top - 12} Z`} fill={`url(#${id}-m)`} />}
        {b.cap === "faceted" && <path d={`M78 ${top - 12} L72 ${top - 40} L100 ${top - 62} L128 ${top - 40} L122 ${top - 12} Z`} fill={`url(#${id}-m)`} />}
        {b.cap === "star" && (
          <g transform={`translate(100 ${top - 36})`} fill={`url(#${id}-m)`}>
            <rect x="-20" y="-20" width="40" height="40" />
            <rect x="-20" y="-20" width="40" height="40" transform="rotate(45)" />
          </g>
        )}
      </svg>
      {showLabel && (
        <span className="absolute bottom-2 start-2 border border-gold/30 bg-ink/70 px-2 py-1 text-[0.55rem] uppercase tracking-[0.18em] text-champagne/80">
          {label}
        </span>
      )}
    </div>
  );
}
