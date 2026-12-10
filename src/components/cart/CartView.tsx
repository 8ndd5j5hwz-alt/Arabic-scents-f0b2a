"use client";

import Link from "next/link";
import { useStore } from "@/components/providers/StoreProvider";
import { CartLine } from "./CartDrawer";
import { Summary } from "./Summary";
import { useQuote } from "./useQuote";
import { fmt } from "@/lib/i18n";

export function CartView() {
  const { t, locale, cart, cartCount, hydrated } = useStore();
  const { q } = useQuote();
  const stale = q && q.unavailable.length > 0;
  return (
    <section className="container-luxe py-16 md:py-24">
      <h1 className="display-caps font-display text-[length:var(--text-h2)]">{t.cart.title}</h1>
      <p className="mt-2 text-sm text-ivory-dim">{hydrated ? fmt(t.cart.items, { n: cartCount }) : t.common.loading}</p>
      {hydrated && cart.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl text-ivory-dim">{t.cart.empty}</p>
          <Link href={`/${locale}/shop`} className="btn btn-ghost mt-8">
            {t.cart.emptyCta}
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_400px]">
          <div>
            {stale && (
              <p className="mb-6 border border-danger/40 p-4 text-sm text-danger" role="alert">
                {t.product.unavailable}
              </p>
            )}
            <ul className="divide-y divide-line border-y border-line">
              {cart.map((it) => (
                <CartLine key={it.variantId} it={it} />
              ))}
            </ul>
            <Link href={`/${locale}/shop`} className="link-luxe mt-8 inline-block text-xs uppercase tracking-[0.2em] text-champagne rtl:tracking-normal">
              ← {t.cart.continue}
            </Link>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Summary q={q}>
              <Link href={`/${locale}/checkout`} className={`btn btn-gold mt-8 w-full ${!cart.length ? "pointer-events-none opacity-50" : ""}`}>
                {t.cart.checkout}
              </Link>
            </Summary>
          </div>
        </div>
      )}
    </section>
  );
}
