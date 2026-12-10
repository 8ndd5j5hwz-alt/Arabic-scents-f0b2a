"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { placeOrder } from "@/lib/actions/checkout";
import { money } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import type { PaymentMethod } from "@/lib/payments";
import { Summary } from "./Summary";
import { useQuote } from "./useQuote";

type Ship = { code: string; name: string; eta: string; price: number; freeOver: number | null };

export function CheckoutForm({
  shipping,
  payments,
  loggedIn,
  prefill,
}: {
  shipping: Ship[];
  payments: PaymentMethod[];
  loggedIn: boolean;
  prefill: { email: string; name: string; phone: string; address: Record<string, string> | null } | null;
}) {
  const { t, locale, currency, cart, coupon, clearCart, hydrated, toast } = useStore();
  const router = useRouter();
  const [ship, setShip] = useState(shipping[0]?.code ?? "");
  const [pay, setPay] = useState<"cod" | "card">(payments.find((p) => p.enabled)?.code ?? "cod");
  const [gift, setGift] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ msg: string; field?: string } | null>(null);
  const { q } = useQuote(ship, gift);
  const began = useRef(false);

  useEffect(() => {
    if (hydrated && cart.length && !began.current) {
      began.current = true;
      track("begin_checkout", { currency, value: cart.reduce((s, c) => s + c.price * c.qty, 0) / 100, items: cart.map((c) => ({ item_id: c.productId, item_name: c.nameEn, quantity: c.qty })) });
    }
  }, [hydrated, cart, currency]);

  if (hydrated && !cart.length && !busy)
    return (
      <section className="container-luxe py-32 text-center">
        <p className="font-display text-3xl text-ivory-dim">{t.checkout.emptyRedirect}</p>
        <Link href={`/${locale}/shop`} className="btn btn-ghost mt-8">
          {t.cart.emptyCta}
        </Link>
      </section>
    );

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    fd.set("cart", JSON.stringify(cart.map((c) => ({ variantId: c.variantId, quantity: c.qty }))));
    fd.set("coupon", coupon ?? "");
    fd.set("locale", locale);
    fd.set("shipping", ship);
    fd.set("payment", pay);
    const r = await placeOrder(fd);
    if (!r.ok) {
      setBusy(false);
      const map: Record<string, string> = {
        email: t.errors.email,
        phone: t.errors.phone,
        required: t.errors.required,
        coupon: t.errors.coupon,
        stock: fmt(t.errors.stock, { name: r.detail ?? "" }),
        rateLimit: t.errors.rateLimit,
        payment: t.checkout.cardUnavailable,
      };
      setErr({ msg: map[r.error] ?? t.errors.generic, field: r.field });
      if (r.field) document.querySelector<HTMLInputElement>(`[name="${r.field}"]`)?.focus();
      return;
    }
    track("purchase", { transaction_id: String(r.number), currency, value: (q?.total ?? 0) / 100, coupon: coupon ?? undefined, items: cart.map((c) => ({ item_id: c.productId, item_name: c.nameEn, price: c.price / 100, quantity: c.qty })) });
    if (r.redirectUrl) {
      toast(t.confirmation.redirecting);
      window.location.href = r.redirectUrl;
      return;
    }
    clearCart();
    router.push(`/${locale}/checkout/confirmation/${r.number}?token=${encodeURIComponent(r.token)}`);
  };

  const a = prefill?.address ?? {};
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, def = "") => (
    <label className="block">
      <span className="label">
        {label}
        {props.required && <span className="text-gold"> *</span>}
      </span>
      <input name={name} defaultValue={def} className={`field ${err?.field === name ? "border-danger" : ""}`} aria-invalid={err?.field === name} {...props} />
    </label>
  );

  return (
    <section className="container-luxe py-14 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-caps font-display text-[length:var(--text-h2)]">{t.checkout.title}</h1>
        {!loggedIn && (
          <p className="text-sm text-ivory-dim">
            {t.checkout.loginPrompt}{" "}
            <Link href={`/${locale}/account?next=/${locale}/checkout`} className="link-luxe text-champagne">
              {t.checkout.login}
            </Link>
          </p>
        )}
      </div>
      <form onSubmit={submit} className="mt-12 grid gap-14 lg:grid-cols-[1fr_420px]" noValidate={false}>
        <div className="space-y-14">
          <fieldset>
            <legend className="mb-6 font-display text-2xl">01 · {t.checkout.contact}</legend>
            <div className="grid gap-6 md:grid-cols-2">
              {field("email", t.checkout.email, { type: "email", required: true, autoComplete: "email" }, prefill?.email)}
              {field("phone", t.checkout.phone, { type: "tel", required: true, autoComplete: "tel", pattern: "[0-9+ \\(\\)\\-]{7,20}", dir: "ltr" }, prefill?.phone)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-6 font-display text-2xl">02 · {t.checkout.delivery}</legend>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="md:col-span-2">{field("fullName", t.checkout.fullName, { required: true, autoComplete: "name" }, a.fullName ?? prefill?.name)}</div>
              <div className="md:col-span-2">{field("line1", t.checkout.line1, { required: true, autoComplete: "address-line1" }, a.line1)}</div>
              <div className="md:col-span-2">{field("line2", t.checkout.line2, { autoComplete: "address-line2" }, a.line2)}</div>
              {field("city", t.checkout.city, { required: true, autoComplete: "address-level2" }, a.city)}
              {field("region", t.checkout.region, { autoComplete: "address-level1" }, a.region)}
              {field("country", t.checkout.country, { required: true, autoComplete: "country-name" }, a.country)}
              {field("postalCode", t.checkout.postalCode, { autoComplete: "postal-code" }, a.postalCode)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-6 font-display text-2xl">03 · {t.checkout.shippingMethod}</legend>
            <div className="space-y-3">
              {shipping.map((s) => (
                <label key={s.code} className={`flex cursor-pointer items-center justify-between border p-5 transition ${ship === s.code ? "border-gold bg-gold/5" : "border-line hover:border-gold/50"}`}>
                  <span className="flex items-center gap-4">
                    <input type="radio" name="shippingChoice" value={s.code} checked={ship === s.code} onChange={() => setShip(s.code)} className="accent-[#b89a62]" />
                    <span>
                      <span className="block">{s.name}</span>
                      <span className="text-xs text-ivory-dim">{s.eta}</span>
                    </span>
                  </span>
                  <span className="text-sm text-champagne">{s.price === 0 ? t.cart.free : money(s.price, currency, locale)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-6 font-display text-2xl">04 · {t.checkout.payment}</legend>
            <div className="space-y-3">
              {payments.map((p) => (
                <label
                  key={p.code}
                  className={`flex items-start gap-4 border p-5 transition ${!p.enabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${pay === p.code ? "border-gold bg-gold/5" : "border-line"}`}
                >
                  <input type="radio" name="paymentChoice" value={p.code} disabled={!p.enabled} checked={pay === p.code} onChange={() => setPay(p.code)} className="mt-1 accent-[#b89a62]" />
                  <span>
                    <span className="block">{p.code === "cod" ? t.checkout.cod : t.checkout.card}</span>
                    <span className="text-xs text-ivory-dim">{p.code === "cod" ? t.checkout.codDesc : p.enabled ? t.checkout.cardDesc : t.checkout.cardUnavailable}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-5">
            <label className="flex items-center gap-3">
              <input type="checkbox" name="giftWrap" checked={gift} onChange={(e) => setGift(e.target.checked)} className="h-4 w-4 accent-[#b89a62]" />
              <span>{t.checkout.giftWrap}</span>
            </label>
            {gift && (
              <label className="block">
                <span className="label">{t.checkout.giftMessage}</span>
                <textarea name="giftMessage" maxLength={300} rows={2} className="field resize-y" />
              </label>
            )}
            <label className="block">
              <span className="label">{t.checkout.notes}</span>
              <textarea name="notes" maxLength={1000} rows={2} className="field resize-y" />
            </label>
          </fieldset>
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Summary q={q}>
            <ul className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
              {cart.map((c) => (
                <li key={c.variantId} className="flex justify-between gap-4 text-ivory-dim">
                  <span className="truncate">
                    {c.qty} × {locale === "ar" ? c.nameAr : c.nameEn} {c.sizeMl ? `· ${c.sizeMl}${t.product.ml}` : ""}
                  </span>
                  <span>{money(c.price * c.qty, currency, locale)}</span>
                </li>
              ))}
            </ul>
            {err && (
              <p className="mt-6 border border-danger/40 p-3 text-sm text-danger" role="alert">
                {err.msg}
              </p>
            )}
            <button className="btn btn-gold mt-8 w-full" disabled={busy || !q || q.lines.length === 0}>
              <Lock className="h-3.5 w-3.5" /> {busy ? t.checkout.placing : t.checkout.placeOrder}
            </button>
            <p className="mt-4 text-center text-xs text-ivory-dim">{t.checkout.secure}</p>
            <p className="mt-2 text-center text-[0.7rem] text-ivory-dim">{t.checkout.agree}</p>
          </Summary>
        </div>
      </form>
    </section>
  );
}
