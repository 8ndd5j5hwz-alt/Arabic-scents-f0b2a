"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductCardData } from "@/lib/data";
import { ProductImage } from "./ProductImage";
import { fmt } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export function SearchOverlay() {
  const { t, locale, searchOpen, setSearchOpen } = useStore();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!searchOpen) return;
    setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch(`/api/search?lang=${locale}&q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (r.ok) setItems((await r.json()).items);
      } catch {}
      setLoading(false);
    }, 220);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [q, locale]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    track("search", { search_term: q.trim() });
    setSearchOpen(false);
    router.push(`/${locale}/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.search.title}
          className="fixed inset-0 z-[88] overflow-y-auto bg-ink/97 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="container-luxe py-8">
            <div className="flex justify-end">
              <button onClick={() => setSearchOpen(false)} aria-label={t.nav.close} className="p-2 text-ivory hover:text-gold">
                <X className="h-6 w-6" strokeWidth={1.2} />
              </button>
            </div>
            <form onSubmit={submit} className="mx-auto mt-10 max-w-3xl" role="search">
              <label htmlFor="site-search" className="eyebrow">
                {t.search.title}
              </label>
              <div className="mt-4 flex items-center gap-4 border-b border-gold/40 pb-4">
                <Search className="h-6 w-6 text-gold" strokeWidth={1.2} />
                <input
                  id="site-search"
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t.search.placeholder}
                  className="w-full bg-transparent font-display text-3xl text-ivory placeholder:text-ivory-dim/40 focus:outline-none md:text-5xl"
                  autoComplete="off"
                />
              </div>
              <p className="mt-4 text-xs text-ivory-dim">{t.search.suggestions}</p>
            </form>
            <div className="mx-auto mt-14 max-w-5xl" aria-live="polite">
              {loading && <p className="text-sm text-ivory-dim">{t.common.loading}</p>}
              {!loading && q.trim().length >= 2 && items.length === 0 && <p className="text-ivory-dim">{fmt(t.search.none, { q })}</p>}
              <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
                {items.slice(0, 8).map((p, i) => (
                  <li key={p.id}>
                    <Link href={`/${locale}/products/${p.slug}`} onClick={() => setSearchOpen(false)} className="group block">
                      <ProductImage image={p.image} bottle={p.bottle} alt={p.name} placeholderLabel={t.product.placeholderImage} className="aspect-square" sizes="200px" seed={i} />
                      <p className="eyebrow mt-3 !text-[0.55rem]">{p.brand}</p>
                      <p className="mt-1 font-display text-lg group-hover:text-gold">{p.name}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              {items.length > 8 && (
                <button onClick={submit} className="btn btn-ghost mt-10">
                  {fmt(t.search.resultsFor, { q })}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
