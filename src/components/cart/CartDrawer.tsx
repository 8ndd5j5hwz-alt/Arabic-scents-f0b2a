"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { useStore, type CartItem } from "@/components/providers/StoreProvider";
import { ProductArt } from "@/components/ui/ProductArt";
import { money } from "@/lib/format";
import { fmt } from "@/lib/i18n";

export function CartDrawer() {
  const { t, locale, currency, cart, cartOpen, setCartOpen, cartSubtotal, cartCount } = useStore();
  const base = `/${locale}`;

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            className="fixed inset-y-0 end-0 z-[86] flex w-full max-w-md flex-col border-s border-line bg-ink-2"
            initial={{ x: locale === "ar" ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: locale === "ar" ? "-100%" : "100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-7 py-6">
              <h2 className="font-display text-2xl">
                {t.cart.title} <span className="text-base text-ivory-dim">({cartCount})</span>
              </h2>
              <button onClick={() => setCartOpen(false)} aria-label={t.nav.close} autoFocus>
                <X className="h-5 w-5" strokeWidth={1.3} />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
                <p className="font-display text-2xl text-ivory-dim">{t.cart.empty}</p>
                <Link href={`${base}/shop`} onClick={() => setCartOpen(false)} className="btn btn-ghost">
                  {t.cart.emptyCta}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-7">
                  {cart.map((it) => (
                    <CartLine key={it.variantId} it={it} compact />
                  ))}
                </ul>
                <div className="space-y-4 border-t border-line px-7 py-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-ivory-dim">{t.cart.subtotal}</span>
                    <span>{money(cartSubtotal, currency, locale)}</span>
                  </div>
                  <p className="text-xs text-ivory-dim">{t.cart.shippingCalculated}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Link href={`${base}/cart`} onClick={() => setCartOpen(false)} className="btn btn-ghost px-2">
                      {t.cart.viewBag}
                    </Link>
                    <Link href={`${base}/checkout`} onClick={() => setCartOpen(false)} className="btn btn-gold px-2">
                      {t.cart.checkout}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function CartLine({ it, compact = false }: { it: CartItem; compact?: boolean }) {
  const { t, locale, currency, setQty, removeFromCart } = useStore();
  const name = locale === "ar" ? it.nameAr : it.nameEn;
  return (
    <li className="flex gap-5 py-6">
      <Link href={`/${locale}/products/${it.slug}`} className={`relative shrink-0 overflow-hidden ${compact ? "h-28 w-22" : "h-36 w-28"}`}>
        {it.image ? (
          <div className="relative h-full w-full bg-[#ece6db]">
            <Image src={it.image} alt={name} fill sizes="120px" className="object-contain p-2" />
          </div>
        ) : (
          <ProductArt bottle={it.bottle} label={t.product.placeholderImage} showLabel={false} className="h-full w-full" />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="eyebrow !text-[0.58rem]">{it.brand}</p>
        <p className="mt-1 truncate font-display text-xl">{name}</p>
        {it.sizeMl && (
          <p className="text-xs text-ivory-dim">
            {it.sizeMl} {t.product.ml}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center border border-line" role="group" aria-label={t.product.quantity}>
            <button className="grid h-8 w-8 place-items-center hover:text-gold" onClick={() => setQty(it.variantId, it.qty - 1)} aria-label="−" disabled={it.qty <= 1}>
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center text-sm" aria-live="polite">
              {it.qty}
            </span>
            <button className="grid h-8 w-8 place-items-center hover:text-gold" onClick={() => setQty(it.variantId, it.qty + 1)} aria-label="+">
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <div className="text-end">
            <p className="text-sm text-champagne">{money(it.price * it.qty, currency, locale)}</p>
            <button onClick={() => removeFromCart(it.variantId)} className="link-luxe text-[0.65rem] uppercase tracking-[0.15em] text-ivory-dim hover:text-ivory">
              {t.cart.remove}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartCount() {
  const { t, cartCount } = useStore();
  return <>{fmt(t.cart.items, { n: cartCount })}</>;
}
