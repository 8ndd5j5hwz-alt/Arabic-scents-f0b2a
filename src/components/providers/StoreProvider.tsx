"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { BottleStyle } from "@/lib/db/schema";
import type { Dictionary, Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  brand: string;
  sizeMl: number | null;
  price: number;
  image: string | null;
  bottle: BottleStyle | null;
  qty: number;
};

type Toast = { id: number; text: string; tone?: "ok" | "error" };

type StoreCtx = {
  locale: Locale;
  t: Dictionary;
  currency: string;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  coupon: string | null;
  setCoupon: (c: string | null) => void;
  wishlist: string[];
  toggleWishlist: (productId: string, name?: string) => void;
  cartOpen: boolean;
  setCartOpen: (b: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (b: boolean) => void;
  quickView: string | null;
  setQuickView: (slug: string | null) => void;
  toast: (text: string, tone?: Toast["tone"]) => void;
  hydrated: boolean;
};

const Ctx = createContext<StoreCtx | null>(null);
const CART_KEY = "as_cart_v1";
const WISH_KEY = "as_wishlist_v1";
const COUPON_KEY = "as_coupon_v1";

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({
  children,
  locale,
  t,
  currency,
}: {
  children: ReactNode;
  locale: Locale;
  t: Dictionary;
  currency: string;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [coupon, setCouponState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickView, setQuickView] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    // Persistent cart/wishlist across visits (localStorage), synchronised across tabs.
    setCart(load(CART_KEY, []));
    setWishlist(load(WISH_KEY, []));
    setCouponState(load(COUPON_KEY, null));
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(load(CART_KEY, []));
      if (e.key === WISH_KEY) setWishlist(load(WISH_KEY, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
  }, [coupon, hydrated]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = ++toastId.current;
    setToasts((ts) => [...ts, { id, text, tone }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3200);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1) => {
      setCart((c) => {
        const ex = c.find((x) => x.variantId === item.variantId);
        if (ex) return c.map((x) => (x.variantId === item.variantId ? { ...x, ...item, qty: Math.min(20, x.qty + qty) } : x));
        return [...c, { ...item, qty }];
      });
      track("add_to_cart", {
        currency,
        value: (item.price * qty) / 100,
        items: [{ item_id: item.productId, item_name: item.nameEn, item_variant: `${item.sizeMl ?? ""}ml`, price: item.price / 100, quantity: qty }],
      });
      setCartOpen(true);
    },
    [currency],
  );
  const setQty = useCallback((variantId: string, qty: number) => {
    setCart((c) => c.map((x) => (x.variantId === variantId ? { ...x, qty: Math.max(1, Math.min(20, qty)) } : x)));
  }, []);
  const removeFromCart = useCallback((variantId: string) => {
    setCart((c) => {
      const it = c.find((x) => x.variantId === variantId);
      if (it) track("remove_from_cart", { items: [{ item_id: it.productId, item_name: it.nameEn, quantity: it.qty }] });
      return c.filter((x) => x.variantId !== variantId);
    });
  }, []);
  const clearCart = useCallback(() => {
    setCart([]);
    setCouponState(null);
  }, []);
  const toggleWishlist = useCallback(
    (productId: string, name?: string) => {
      setWishlist((w) => {
        const has = w.includes(productId);
        if (!has) track("add_to_wishlist", { items: [{ item_id: productId, item_name: name ?? "" }] });
        return has ? w.filter((x) => x !== productId) : [...w, productId];
      });
    },
    [],
  );

  const value = useMemo<StoreCtx>(
    () => ({
      locale,
      t,
      currency,
      cart,
      cartCount: cart.reduce((s, x) => s + x.qty, 0),
      cartSubtotal: cart.reduce((s, x) => s + x.qty * x.price, 0),
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      coupon,
      setCoupon: setCouponState,
      wishlist,
      toggleWishlist,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      quickView,
      setQuickView,
      toast,
      hydrated,
    }),
    [locale, t, currency, cart, addToCart, setQty, removeFromCart, clearCart, coupon, wishlist, toggleWishlist, cartOpen, searchOpen, quickView, toast, hydrated],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex flex-col items-center gap-2 px-4">
        {toasts.map((x) => (
          <div
            key={x.id}
            className={`pointer-events-auto border px-6 py-3 text-sm tracking-wide shadow-2xl backdrop-blur-md ${
              x.tone === "error" ? "border-danger/50 bg-ink-2/95 text-danger" : "border-gold/40 bg-ink-2/95 text-ivory"
            }`}
            style={{ animation: "toast-in .5s var(--ease-luxe)" }}
          >
            {x.text}
          </div>
        ))}
      </div>
      <style>{`@keyframes toast-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
    </Ctx.Provider>
  );
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}
