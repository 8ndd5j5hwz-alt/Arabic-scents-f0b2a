import Link from "next/link";
import { cx } from "@/lib/format";

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="font-display text-4xl tracking-wide">{title}</h1>
        {sub && <p className="mt-2 max-w-3xl text-sm text-ivory-dim">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <p
      role={err ? "alert" : "status"}
      className={cx("mb-6 border px-4 py-3 text-sm", err ? "border-danger/60 text-danger" : "border-success/50 text-success")}
    >
      {err ?? ok}
    </p>
  );
}

export function Card({ title, children, className, id }: { title?: string; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cx("border border-line bg-ink-2/60 p-6", className)}>
      {title && <h2 className="mb-5 text-[0.7rem] uppercase tracking-[0.22em] text-champagne">{title}</h2>}
      {children}
    </section>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };
export function Field({ label, hint, className, ...p }: InputProps) {
  return (
    <label className={cx("block", className)}>
      <span className="label">{label}</span>
      <input {...p} className="field-box text-sm" />
      {hint && <span className="mt-1 block text-xs text-ivory-dim/70">{hint}</span>}
    </label>
  );
}

export function Area({
  label,
  hint,
  className,
  rows = 4,
  ...p
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="label">{label}</span>
      <textarea rows={rows} {...p} className="field-box text-sm leading-relaxed" />
      {hint && <span className="mt-1 block text-xs text-ivory-dim/70">{hint}</span>}
    </label>
  );
}

export function Select({
  label,
  options,
  className,
  ...p
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: { value: string; label: string }[] }) {
  return (
    <label className={cx("block", className)}>
      <span className="label">{label}</span>
      <select {...p} className="field-box text-sm">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Check({ label, name, defaultChecked, value }: { label: string; name: string; defaultChecked?: boolean; value?: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="h-4 w-4 accent-[#b89a62]" />
      <span>{label}</span>
    </label>
  );
}

export function Badge({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "gold" | "ok" | "warn" | "bad" }) {
  const tones = {
    muted: "border-line text-ivory-dim",
    gold: "border-gold/60 text-champagne",
    ok: "border-success/50 text-success",
    warn: "border-amber-500/50 text-amber-300",
    bad: "border-danger/50 text-danger",
  };
  return <span className={cx("inline-block border px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.14em]", tones[tone])}>{children}</span>;
}

export function Table({ head, children }: { head: React.ReactNode[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[640px] text-left text-sm rtl:text-right">
        <thead className="bg-ink-2 text-[0.65rem] uppercase tracking-[0.18em] text-ivory-dim">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Pager({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${base}${base.includes("?") ? "&" : "?"}page=${p}`;
  return (
    <nav className="mt-6 flex items-center gap-4 text-sm" aria-label="Pagination">
      {page > 1 && <Link className="link-luxe" href={href(page - 1)}>← Previous</Link>}
      <span className="text-ivory-dim">
        Page {page} of {pages}
      </span>
      {page < pages && <Link className="link-luxe" href={href(page + 1)}>Next →</Link>}
    </nav>
  );
}

export const btn = "btn btn-gold !min-h-10 !px-5 !text-[0.66rem]";
export const btnGhost = "btn btn-ghost !min-h-10 !px-5 !text-[0.66rem]";
