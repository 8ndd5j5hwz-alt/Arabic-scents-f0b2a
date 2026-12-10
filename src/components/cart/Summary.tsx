"use client";

import { useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Quote } from "@/lib/pricing";
import { money } from "@/lib/format";
import { fmt } from "@/lib/i18n";

export function Summary({ q, children, showCoupon = true }: { q: Quote | null; children?: React.ReactNode; showCoupon?: boolean }) {
  const { t, locale, currency, coupon, setCoupon, cartSubtotal } = useStore();
  const [code, setCode] = useState("");
  const m = (n: number) => money(n, currency, locale);
  const couponErr =
    q?.coupon && !q.coupon.valid
      ? q.coupon.reason === "min"
        ? fmt(t.errors.couponMin, { amount: m(q.coupon.minSubtotal ?? 0) })
        : t.errors.coupon
      : null;

  return (
    <div className="border border-line bg-ink-2 p-7">
      <h2 className="font-display text-2xl">{t.cart.summary}</h2>
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ivory-dim">{t.cart.subtotal}</dt>
          <dd>{m(q?.subtotal ?? cartSubtotal)}</dd>
        </div>
        {!!q?.discount && (
          <div className="flex justify-between text-success">
            <dt>
              {t.cart.discount} ({q.coupon?.code})
            </dt>
            <dd>−{m(q.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ivory-dim">{t.cart.shipping}</dt>
          <dd>{q?.shippingMethod ? (q.shipping === 0 ? t.cart.free : m(q.shipping)) : t.cart.shippingCalculated}</dd>
        </div>
        {!!q?.giftWrap && (
          <div className="flex justify-between">
            <dt className="text-ivory-dim">{t.checkout.giftWrap}</dt>
            <dd>{m(q.giftWrap)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-line pt-4 font-display text-2xl">
          <dt>{t.cart.total}</dt>
          <dd className="text-champagne">{m(q?.total ?? cartSubtotal)}</dd>
        </div>
      </dl>
      {q?.shippingMethod?.freeOver != null && q.shipping > 0 && (
        <p className="mt-3 text-xs text-ivory-dim">{fmt(t.cart.freeShippingOver, { amount: m(q.shippingMethod.freeOver) })}</p>
      )}
      {showCoupon && (
        <div className="mt-6 border-t border-line pt-6">
          {coupon && q?.coupon?.valid ? (
            <p className="flex items-center justify-between text-sm text-success">
              {fmt(t.cart.couponApplied, { code: coupon })}
              <button type="button" onClick={() => setCoupon(null)} className="link-luxe text-xs text-ivory-dim">
                {t.cart.couponRemove}
              </button>
            </p>
          ) : (
            // Not a <form>: this summary is rendered inside the checkout form.
            <div className="flex gap-2">
              <label htmlFor="coupon" className="sr-only">
                {t.cart.coupon}
              </label>
              <input
                id="coupon"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (code.trim()) setCoupon(code.trim().toUpperCase());
                  }
                }}
                placeholder={t.cart.coupon}
                className="field-box flex-1 py-2.5 uppercase"
              />
              <button type="button" onClick={() => code.trim() && setCoupon(code.trim().toUpperCase())} className="btn btn-ghost min-h-0 px-4">
                {t.cart.applyCoupon}
              </button>
            </div>
          )}
          {couponErr && (
            <p className="mt-2 text-xs text-danger" role="alert">
              {couponErr}{" "}
              <button type="button" className="underline" onClick={() => setCoupon(null)}>
                {t.cart.couponRemove}
              </button>
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
