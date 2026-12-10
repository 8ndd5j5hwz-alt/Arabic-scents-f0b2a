/** Mashrabiya / khatam lattice used as an atmospheric layer. Pure SVG, no images. */
export function Pattern({ className = "", opacity = 0.14, size = 120, id = "msh" }: { className?: string; opacity?: number; size?: number; id?: string }) {
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#B89A62" strokeWidth="0.8" opacity={opacity * 6}>
            <g transform={`translate(${size / 2} ${size / 2}) scale(${size / 120})`}>
              <rect x="-26" y="-26" width="52" height="52" />
              <rect x="-26" y="-26" width="52" height="52" transform="rotate(45)" />
              <circle r="12" />
              <path d="M-60 -60 L-37 -37 M60 -60 L37 -37 M-60 60 L-37 37 M60 60 L37 37 M0 -60 V-37 M0 60 V37 M-60 0 H-37 M60 0 H37" />
            </g>
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} style={{ opacity: opacity * 6 > 1 ? 1 : undefined }} />
    </svg>
  );
}

/** A single ornamental star divider. */
export function StarDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-gold ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/60" />
      <svg viewBox="-12 -12 24 24" className="h-3.5 w-3.5">
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="-7" y="-7" width="14" height="14" />
          <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" />
        </g>
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/60" />
    </div>
  );
}
