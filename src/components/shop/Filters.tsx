"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

type Opt = { value: string; label: string; count?: number };

export function Filters({
  brands,
  collections,
  families,
  categories,
  hideCollection = false,
  hideBrand = false,
}: {
  brands: Opt[];
  collections: Opt[];
  families: Opt[];
  categories: Opt[];
  hideCollection?: boolean;
  hideBrand?: boolean;
}) {
  const { t } = useStore();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const set = (key: string, value: string | null) => {
    const n = new URLSearchParams(sp.toString());
    if (value) n.set(key, value);
    else n.delete(key);
    n.delete("page");
    router.push(`${pathname}?${n.toString()}`, { scroll: false });
  };
  const active = ["brand", "collection", "family", "category", "min", "max", "q"].filter((k) => sp.get(k));

  const group = (k: string, title: string, opts: Opt[]) => (
    <fieldset key={k} className="border-b border-line py-6">
      <legend className="eyebrow mb-4">{title}</legend>
      <ul className="space-y-2.5">
        <li>
          <button type="button" onClick={() => set(k, null)} className={`text-sm ${!sp.get(k) ? "text-champagne" : "text-ivory-dim hover:text-ivory"}`}>
            {t.shop.all}
          </button>
        </li>
        {opts.map((o) => (
          <li key={o.value}>
            <button
              type="button"
              aria-pressed={sp.get(k) === o.value}
              onClick={() => set(k, sp.get(k) === o.value ? null : o.value)}
              className={`flex w-full items-center justify-between text-start text-sm ${sp.get(k) === o.value ? "text-champagne" : "text-ivory-dim hover:text-ivory"}`}
            >
              <span>{o.label}</span>
              {o.count != null && <span className="text-xs opacity-60">{o.count}</span>}
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );

  const panel = (
    <div>
      {!hideBrand && group("brand", t.shop.brand, brands)}
      {!hideCollection && group("collection", t.shop.collection, collections)}
      {group("family", t.shop.family, families)}
      {categories.length > 0 && group("category", t.shop.category, categories)}
      <form
        className="border-b border-line py-6"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const n = new URLSearchParams(sp.toString());
          for (const k of ["min", "max"]) {
            const v = String(f.get(k) ?? "").trim();
            if (v && !Number.isNaN(Number(v))) n.set(k, v);
            else n.delete(k);
          }
          router.push(`${pathname}?${n.toString()}`, { scroll: false });
        }}
      >
        <fieldset>
          <legend className="eyebrow mb-4">{t.shop.price}</legend>
          <div className="flex items-end gap-3">
            <label className="flex-1">
              <span className="label">{t.shop.min}</span>
              <input name="min" inputMode="numeric" defaultValue={sp.get("min") ?? ""} className="field-box" />
            </label>
            <label className="flex-1">
              <span className="label">{t.shop.max}</span>
              <input name="max" inputMode="numeric" defaultValue={sp.get("max") ?? ""} className="field-box" />
            </label>
          </div>
          <button className="btn btn-ghost mt-4 min-h-10 w-full">{t.shop.apply}</button>
        </fieldset>
      </form>
      {active.length > 0 && (
        <button type="button" onClick={() => router.push(pathname, { scroll: false })} className="link-luxe mt-6 text-xs uppercase tracking-[0.2em] text-champagne rtl:tracking-normal">
          {t.shop.clear}
        </button>
      )}
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost min-h-11 lg:hidden">
        <SlidersHorizontal className="h-4 w-4" /> {t.shop.filters} {active.length > 0 && `(${active.length})`}
      </button>
      <aside className="hidden lg:block" aria-label={t.shop.filters}>
        {panel}
      </aside>
      {open && (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-ink px-6 pb-10 lg:hidden" role="dialog" aria-modal="true" aria-label={t.shop.filters}>
          <div className="sticky top-0 flex items-center justify-between bg-ink py-5">
            <p className="font-display text-2xl">{t.shop.filters}</p>
            <button onClick={() => setOpen(false)} aria-label={t.nav.close}>
              <X className="h-6 w-6" />
            </button>
          </div>
          {panel}
          <button onClick={() => setOpen(false)} className="btn btn-gold mt-8 w-full">
            {t.shop.apply}
          </button>
        </div>
      )}
    </>
  );
}

export function SortSelect() {
  const { t } = useStore();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="text-ivory-dim">{t.shop.sort}</span>
      <select
        className="field-box w-auto py-2"
        value={sp.get("sort") ?? "featured"}
        onChange={(e) => {
          const n = new URLSearchParams(sp.toString());
          n.set("sort", e.target.value);
          router.push(`${pathname}?${n.toString()}`, { scroll: false });
        }}
      >
        <option value="featured">{t.shop.sortFeatured}</option>
        <option value="newest">{t.shop.sortNewest}</option>
        <option value="price-asc">{t.shop.sortPriceAsc}</option>
        <option value="price-desc">{t.shop.sortPriceDesc}</option>
        <option value="name">{t.shop.sortName}</option>
      </select>
    </label>
  );
}
