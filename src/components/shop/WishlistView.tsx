"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductCardData } from "@/lib/data";
import { ProductGrid } from "./ProductGrid";

export function WishlistView() {
  const { t, locale, wishlist, hydrated } = useStore();
  const [items, setItems] = useState<ProductCardData[] | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    if (!wishlist.length) {
      setItems([]);
      return;
    }
    fetch(`/api/products?lang=${locale}&ids=${wishlist.join(",")}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items))
      .catch(() => setItems([]));
  }, [wishlist, hydrated, locale]);
  return (
    <section className="container-luxe py-16 md:py-24">
      <h1 className="display-caps font-display text-[length:var(--text-h2)]">{t.wishlist.title}</h1>
      {items === null ? (
        <p className="mt-10 text-ivory-dim">{t.common.loading}</p>
      ) : items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl text-ivory-dim">{t.wishlist.empty}</p>
          <Link href={`/${locale}/collections`} className="btn btn-ghost mt-8">
            {t.wishlist.emptyCta}
          </Link>
        </div>
      ) : (
        <div className="mt-12">
          <ProductGrid items={items} cols={4} />
        </div>
      )}
    </section>
  );
}
