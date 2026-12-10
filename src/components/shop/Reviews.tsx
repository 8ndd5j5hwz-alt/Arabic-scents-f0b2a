"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { submitReview } from "@/lib/actions/public";
import { dateFmt } from "@/lib/format";

export function Reviews({ productId, reviews }: { productId: string; reviews: { id: string; authorName: string; rating: number; title: string; body: string; createdAt: string; verifiedPurchase: boolean }[] }) {
  const { t, locale } = useStore();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [state, action, pending] = useActionState(submitReview, null);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <section className="container-luxe border-t border-line py-24" aria-labelledby="reviews-title">
      <div className="grid gap-14 lg:grid-cols-[320px_1fr]">
        <div>
          <h2 id="reviews-title" className="font-display text-4xl">
            {t.product.reviews}
          </h2>
          {reviews.length > 0 && (
            <p className="mt-4 flex items-center gap-3 text-champagne">
              <span className="font-display text-3xl">{avg.toFixed(1)}</span>
              <span className="text-xs text-ivory-dim">/ 5 · {reviews.length}</span>
            </p>
          )}
          <button type="button" onClick={() => setOpen((o) => !o)} className="btn btn-ghost mt-8" aria-expanded={open}>
            {t.product.writeReview}
          </button>
        </div>
        <div>
          {open &&
            (state?.ok ? (
              <p className="mb-12 border border-gold/40 p-6 text-champagne" role="status">
                {t.product.reviewSubmitted}
              </p>
            ) : (
              <form action={action} className="mb-14 grid gap-6 border border-line p-6 md:grid-cols-2 md:p-8">
                <input type="hidden" name="productId" value={productId} />
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="rating" value={rating} />
                <input type="text" name="company" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <fieldset className="md:col-span-2">
                  <legend className="label">{t.product.rating}</legend>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}/5`} aria-pressed={rating === n} className="p-1 text-gold">
                        <Star className={`h-6 w-6 ${n <= rating ? "fill-gold" : ""}`} strokeWidth={1} />
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label>
                  <span className="label">{t.product.yourName}</span>
                  <input name="authorName" required maxLength={80} className="field" />
                </label>
                <label>
                  <span className="label">{t.product.reviewTitle}</span>
                  <input name="title" maxLength={120} className="field" />
                </label>
                <label className="md:col-span-2">
                  <span className="label">{t.product.reviewBody}</span>
                  <textarea name="body" required minLength={10} maxLength={3000} rows={4} className="field resize-y" />
                </label>
                {state && !state.ok && (
                  <p className="text-sm text-danger md:col-span-2" role="alert">
                    {t.errors[state.error as keyof typeof t.errors] ?? t.errors.generic}
                  </p>
                )}
                <button className="btn btn-gold md:col-span-2 md:justify-self-start" disabled={pending}>
                  {t.product.submit}
                </button>
              </form>
            ))}
          {reviews.length === 0 ? (
            <p className="text-ivory-dim">{t.product.noReviews}</p>
          ) : (
            <ul className="divide-y divide-line">
              {reviews.map((r) => (
                <li key={r.id} className="py-8">
                  <div className="flex items-center gap-1 text-gold" aria-label={`${r.rating}/5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-gold" : ""}`} strokeWidth={1} />
                    ))}
                  </div>
                  {r.title && <p className="mt-3 font-display text-xl">{r.title}</p>}
                  <p className="mt-2 leading-relaxed text-ivory/80">{r.body}</p>
                  <p className="mt-3 text-xs text-ivory-dim">
                    {r.authorName} · {dateFmt(r.createdAt, locale)}
                    {r.verifiedPurchase && <span className="ms-3 text-success">✓ {t.product.verified}</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
