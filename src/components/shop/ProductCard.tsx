"use client";

import Link from "next/link";
import { Heart, Plus, Eye } from "lucide-react";
import type { ProductCardData } from "@/lib/data";
import { money } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductImage } from "./ProductImage";

export function ProductCard({ p, index = 0, priority = false }: { p: ProductCardData; index?: number; priority?: boolean }) {
  const { t, locale, currency, wishlist, toggleWishlist, addToCart, setQuickView, toast } = useStore();
  const wished = wishlist.includes(p.id);
  const v = p.variants.find((x) => x.price && x.stock > 0) ?? p.variants[0];
  const href = `/${locale}/products/${p.slug}`;

  const quickAdd = () => {
    if (!v || !v.price || v.stock <= 0) return;
    addToCart({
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
    });
    toast(t.product.addedToBag);
  };

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Link href={href} aria-label={p.name} className="block h-full w-full">
          <ProductImage
            image={p.image}
            bottle={p.bottle}
            alt={p.image ? (locale === "ar" ? p.image.altAr : p.image.altEn) : p.name}
            placeholderLabel={t.product.placeholderImage}
            className="h-full w-full transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
            priority={priority}
            seed={index}
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(p.id, p.name)}
          aria-pressed={wished}
          aria-label={wished ? t.product.removeFromWishlist : t.product.addToWishlist}
          className="absolute end-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-ink/55 text-ivory backdrop-blur transition hover:bg-ink hover:text-gold"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-gold text-gold" : ""}`} strokeWidth={1.4} />
        </button>
        {p.isSample && (
          <span className="absolute start-3 top-3 bg-gold px-2 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-ink">{t.product.sample}</span>
        )}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-3 gap-2 opacity-0 transition duration-500 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 max-lg:pointer-events-auto max-lg:translate-y-0 max-lg:opacity-100">
          {p.purchasable ? (
            <button type="button" onClick={quickAdd} className="btn btn-gold min-h-10 flex-1 px-3 text-[0.6rem]">
              <Plus className="h-3.5 w-3.5" /> {t.product.quickAdd}
            </button>
          ) : (
            <Link href={href} className="btn btn-ivory min-h-10 flex-1 px-3 text-[0.6rem]">
              {t.product.explore}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setQuickView(p.slug)}
            className="btn btn-ghost min-h-10 bg-ink/60 px-3 backdrop-blur max-lg:hidden"
            aria-label={`${t.product.quickView}: ${p.name}`}
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        <p className="eyebrow !text-[0.6rem] text-gold/80">{p.brand}</p>
        <h3 className="mt-2 font-display text-[1.45rem] leading-tight text-ivory">
          <Link href={href} className="link-luxe">
            {p.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-ivory-dim">
          {[p.family, v?.sizeMl ? `${v.sizeMl} ${t.product.ml}` : null].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-3 text-sm tracking-wide text-champagne">
          {p.fromPrice != null ? (
            <>
              {p.variants.filter((x) => x.price).length > 1 && <span className="text-ivory-dim">{t.product.from} </span>}
              {money(p.fromPrice, currency, locale)}
            </>
          ) : (
            <span className="text-ivory-dim">{t.product.priceSoon}</span>
          )}
        </p>
      </div>
    </article>
  );
}
