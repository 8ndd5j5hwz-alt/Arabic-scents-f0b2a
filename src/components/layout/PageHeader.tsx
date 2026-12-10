import { Pattern, StarDivider } from "@/components/ui/Pattern";

export function PageHeader({ eyebrow, title, subtitle, children }: { eyebrow?: string; title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-ink-2 pb-16 pt-20 md:pb-20 md:pt-28">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(184,154,98,.12),transparent_60%)]" />
      <Pattern opacity={0.025} size={120} id="ph-msh" />
      <div className="container-luxe relative text-center">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display-caps mt-4 text-[length:var(--text-h1)] leading-none">{title}</h1>
        {subtitle && <p className="mx-auto mt-5 max-w-2xl font-display text-xl italic text-champagne rtl:not-italic">{subtitle}</p>}
        <StarDivider className="mt-10" />
        {children}
      </div>
    </header>
  );
}
