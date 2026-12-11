import Image from "next/image";
import type { BottleStyle, MediaItem } from "@/lib/db/schema";
import { ProductArt } from "@/components/ui/ProductArt";
import { DARK_SHOTS } from "@/lib/editorial";

/** Warm lit alcove behind studio shots on white: multiply blends the white into the light. */
export const NICHE_BG =
  "bg-[radial-gradient(ellipse_at_50%_38%,#f6e6c6_0%,#e2c595_34%,#a77b4a_68%,#4a3020_100%)]";

export function ProductImage({
  image,
  bottle,
  alt,
  placeholderLabel,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  priority = false,
  seed,
}: {
  image: MediaItem | null;
  bottle: BottleStyle | null;
  alt: string;
  placeholderLabel: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  seed?: number;
}) {
  const dark = !!image && DARK_SHOTS.has(image.url);
  if (!image) return <ProductArt bottle={bottle} label={placeholderLabel} className={className} seed={seed} />;
  return (
    <div className={`relative overflow-hidden ${dark ? "bg-ink-2" : NICHE_BG} ${className}`}>
      <Image
        src={image.url}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={dark ? "object-cover" : "object-contain p-[7%] mix-blend-multiply"}
      />
      {!dark && <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_60px_rgba(30,18,10,.55)]" />}
      {image.placeholder && (
        <span className="absolute bottom-2 start-2 bg-ink/70 px-2 py-1 text-[0.55rem] uppercase tracking-[0.18em] text-champagne">
          {placeholderLabel}
        </span>
      )}
    </div>
  );
}
