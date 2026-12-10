"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductDetail } from "@/lib/data";
import { ProductImage } from "./ProductImage";
import { AddToBag } from "./AddToBag";

export function QuickView() {
  const { t, locale, quickView, setQuickView } = useStore();
  const [p, setP] = useState<ProductDetail | null>(null);

  useEffect(() => {
    if (!quickView) {
      setP(null);
      return;
    }
    fetch(`/api/products/${quickView}?lang=${locale}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setP(d?.product ?? null))
      .catch(() => setP(null));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setQuickView(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quickView, locale, setQuickView]);

  return (
    <AnimatePresence>
      {quickView && (
        <motion.div className="fixed inset-0 z-[87] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuickView(null)}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t.product.quickView}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-line bg-ink-2 md:grid-cols-2"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <button onClick={() => setQuickView(null)} className="absolute end-4 top-4 z-10 text-ivory hover:text-gold" aria-label={t.nav.close} autoFocus>
              <X className="h-5 w-5" />
            </button>
            {!p ? (
              <p className="col-span-2 p-16 text-center text-ivory-dim">{t.common.loading}</p>
            ) : (
              <>
                <ProductImage image={p.image} bottle={p.bottle} alt={p.name} placeholderLabel={t.product.placeholderImage} className="aspect-square md:aspect-auto md:min-h-[520px]" sizes="50vw" />
                <div className="flex flex-col p-8 md:p-12">
                  <p className="eyebrow">{p.brand}</p>
                  <h2 className="mt-3 font-display text-4xl">{p.name}</h2>
                  <p className="mt-2 text-sm text-ivory-dim">{[p.family, p.concentration, p.line].filter(Boolean).join(" · ")}</p>
                  <p className="mt-6 line-clamp-5 text-sm leading-relaxed text-ivory/75">{p.description}</p>
                  <div className="mt-8">
                    <AddToBag p={p} compact />
                  </div>
                  <Link href={`/${locale}/products/${p.slug}`} onClick={() => setQuickView(null)} className="link-luxe mt-8 self-start text-xs uppercase tracking-[0.2em] text-champagne">
                    {t.product.explore} →
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
