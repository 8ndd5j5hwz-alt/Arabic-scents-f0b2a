"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Quote } from "@/lib/pricing";

export function useQuote(shipping: string | null = null, giftWrap = false) {
  const { cart, coupon, hydrated } = useStore();
  const [q, setQ] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify([cart.map((c) => [c.variantId, c.qty]), coupon, shipping, giftWrap]);
  useEffect(() => {
    if (!hydrated) return;
    const ctrl = new AbortController();
    setLoading(true);
    fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cart: cart.map((c) => ({ variantId: c.variantId, quantity: c.qty })), coupon, shipping, giftWrap }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setQ(d))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hydrated]);
  return { q, loading };
}
