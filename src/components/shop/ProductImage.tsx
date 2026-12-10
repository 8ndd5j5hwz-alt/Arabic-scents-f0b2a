import Image from "next/image";
import type { BottleStyle, MediaItem } from "@/lib/db/schema";
import { ProductArt } from "@/components/ui/ProductArt";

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
  if (!image) return <ProductArt bottle={bottle} label={placeholderLabel} className={className} seed={seed} />;
  return (
    <div className={`relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#f4efe6_0%,#e6dfd2_100%)] ${className}`}>
      <Image src={image.url} alt={alt} fill sizes={sizes} priority={priority} className="object-contain p-[6%]" />
      {image.placeholder && (
        <span className="absolute bottom-2 start-2 bg-ink/70 px-2 py-1 text-[0.55rem] uppercase tracking-[0.18em] text-champagne">
          {placeholderLabel}
        </span>
      )}
    </div>
  );
}
