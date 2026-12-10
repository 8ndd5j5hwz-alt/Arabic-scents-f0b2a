import Image from "next/image";

/** Official ARABIC SCENTS marks (from the Brand Identity guide, 2026). */
export function Logo({ locale, className = "", priority = true }: { locale: "en" | "ar"; className?: string; priority?: boolean }) {
  return (
    <Image
      src="/assets/brand/lockup-ivory.webp"
      alt={locale === "ar" ? "العطور العربية — ARABIC SCENTS" : "ARABIC SCENTS — Oriental Perfumes & Oud"}
      width={1878}
      height={1294}
      priority={priority}
      className={`h-[66px] w-auto ${className}`}
    />
  );
}

/** The mark alone — medium sizes. Below 40px use the compact emblem (guide §03). */
export function Mark({ className = "", alt = "" }: { className?: string; alt?: string }) {
  return <Image src="/assets/brand/mark-ivory.webp" alt={alt} width={706} height={966} className={`w-auto ${className}`} />;
}

export function CompactEmblem({ className = "", alt = "" }: { className?: string; alt?: string }) {
  return <Image src="/assets/brand/emblem-compact-ivory.webp" alt={alt} width={1050} height={1446} className={`w-auto ${className}`} />;
}
