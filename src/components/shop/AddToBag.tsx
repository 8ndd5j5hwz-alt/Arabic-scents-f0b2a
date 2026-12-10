"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductCardData } from "@/lib/data";
import { money } from "@/lib/format";
import { fmt } from "@/lib/i18n";

export function AddToBag({ p, compact = false }: { p: ProductCardData; compact?: boolean }) {
  const { t, locale, currency, addToCart, toggleWishlist, wishlist, toast, setCartOpen } = useStore();
  const router = useRouter();
  const first = p.variants.find((v) => v.price && v.stock > 0) ?? p.variants[0];
  const [vid, setVid] = useState(first?.id);
  const [qty, setQty] = useState(1);
  const v = p.variants.find((x) => x.id === vid) ?? first;
  const priced = !!v?.price;
  const inStock = !!v && v.stock > 0;
  const wished = wishlist.includes(p.id);

  const add = (buyNow = false) => {
    if (!v || !v.price || !inStock) return;
    addToCart(
      {
        variantId: v.id,
        productId: p.id,
        slug: p.slug,
        nameEn: locale === "en" ? p.name : p.nameAlt,
        nameAr: locale === "ar" ? p.name : p.nameAlt,
        brand: p.brand,
        sizeMl: v.sizeMl,
        price: v.price,
        image: p.image?.url ?? null,
        bottle: p.bottle,
      },
      Math.min(qty, v.stock),
    );
    if (buyNow) {
      setCartOpen(false);
      router.push(`/${locale}/checkout`);
    } else toast(t.product.addedToBag);
  };

  return (
    <div className="space-y-6">
      <p className="font-display text-3xl text-champagne">{priced ? money(v!.price!, currency, locale) : <span className="text-xl text-ivory-dim">{t.product.priceSoon}</span>}</p>

      {p.variants.length > 1 || v?.sizeMl ? (
        <fieldset>
          <legend className="label">{t.product.size}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setVid(x.id)}
                aria-pressed={x.id === v?.id}
                className={`min-w-20 border px-4 py-2.5 text-sm transition ${
                  x.id === v?.id ? "border-gold bg-gold/10 text-champagne" : "border-line text-ivory-dim hover:border-gold/60"
                } ${x.stock <= 0 ? "line-through opacity-60" : ""}`}
              >
                {x.sizeMl ? `${x.sizeMl} ${t.product.ml}` : "—"}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {priced && (
        <p className={`text-xs tracking-wide ${inStock ? "text-success" : "text-danger"}`}>
          {!inStock ? t.product.outOfStock : v!.stock <= 3 ? fmt(t.product.lowStock, { n: v!.stock }) : t.product.inStock}
        </p>
      )}

      <div className={`flex flex-wrap gap-3 ${compact ? "" : "sm:flex-nowrap"}`}>
        {priced && inStock && (
          <div className="flex items-center border border-line" role="group" aria-label={t.product.quantity}>
            <button className="grid h-[3.25rem] w-11 place-items-center hover:text-gold" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="−">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center" aria-live="polite">
              {qty}
            </span>
            <button className="grid h-[3.25rem] w-11 place-items-center hover:text-gold" onClick={() => setQty((q) => Math.min(v!.stock, 20, q + 1))} aria-label="+">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <button type="button" className="btn btn-gold flex-1" onClick={() => add(false)} disabled={!priced || !inStock}>
          {!priced ? t.product.unavailable : inStock ? t.product.addToBag : t.product.outOfStock}
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(p.id, p.name)}
          aria-pressed={wished}
          aria-label={wished ? t.product.removeFromWishlist : t.product.addToWishlist}
          className="btn btn-ghost px-4"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-gold text-gold" : ""}`} strokeWidth={1.4} />
        </button>
      </div>
      {!compact && priced && inStock && (
        <button type="button" className="btn btn-ivory w-full" onClick={() => add(true)}>
          {t.product.buyNow}
        </button>
      )}
    </div>
  );
}
