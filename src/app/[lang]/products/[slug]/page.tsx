import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Truck, Gift, ExternalLink, MessageCircle } from "lucide-react";
import { fmt, getDictionary, isLocale } from "@/lib/i18n";
import { getApprovedReviews, getProduct, getRelated, getSettings, productDetail } from "@/lib/data";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { AddToBag } from "@/components/shop/AddToBag";
import { Reviews } from "@/components/shop/Reviews";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { ViewItem } from "@/components/shop/ViewItem";
import { StarDivider } from "@/components/ui/Pattern";

type P = { params: Promise<{ lang: string; slug: string }> };
const SITE = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const p = await getProduct(slug);
  if (!p) return {};
  const d = productDetail(p, lang);
  return {
    title: `${d.name} — ${d.brand}`,
    description: d.description.slice(0, 160),
    alternates: { canonical: `/${lang}/products/${slug}`, languages: { en: `/en/products/${slug}`, ar: `/ar/products/${slug}` } },
    openGraph: { title: `${d.name} — ${d.brand}`, description: d.description.slice(0, 200), images: d.image ? [{ url: d.image.url }] : undefined },
  };
}

export default async function ProductPage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const raw = await getProduct(slug);
  if (!raw) notFound();
  const t = getDictionary(lang);
  const p = productDetail(raw, lang);
  const [related, reviews, settings] = await Promise.all([
    getRelated(raw.id, raw.brandId, raw.familyEn, lang, 4),
    getApprovedReviews(raw.id),
    getSettings(),
  ]);

  const hasPyramid = p.notes.top.length + p.notes.heart.length + p.notes.base.length > 0;
  const priced = p.variants.filter((v) => v.price);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    brand: { "@type": "Brand", name: p.brand },
    sku: raw.variants[0]?.sku,
    image: p.images.map((i) => new URL(i.url, SITE).toString()),
    category: p.family,
    ...(priced.length
      ? {
          offers: priced.map((v) => ({
            "@type": "Offer",
            price: (v.price! / 100).toFixed(2),
            priceCurrency: settings.currency,
            availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: `${SITE}/${lang}/products/${p.slug}`,
          })),
        }
      : {}),
    ...(reviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1),
            reviewCount: reviews.length,
          },
        }
      : {}),
  };

  // Ingredient imagery from the brand moodboard (visual direction, matched to the note names).
  const ING: [RegExp, string][] = [
    [/oud|agarwood|عود/i, "oud"],
    [/amber|عنبر|كهرمان/i, "amber"],
    [/saffron|زعفران/i, "saffron"],
    [/jasmine|ياسمين/i, "jasmine"],
    [/frankincense|incense|olibanum|لبان|بخور/i, "frankincense"],
  ];
  const ingOf = (notes: string[]) => ING.find(([re]) => notes.some((x) => re.test(x)))?.[1];
  const tier = (label: string, notes: string[], n: number) =>
    notes.length ? (
      <div className="grid grid-cols-[88px_1fr_auto] items-center gap-4 border-t border-line py-5">
        <span className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-gold rtl:text-xs rtl:tracking-normal">
          <span className="inline-block h-px w-4 bg-gold" style={{ width: 6 + n * 6 }} /> {label}
        </span>
        <p className="font-display text-xl leading-snug text-ivory">{notes.join(" · ")}</p>
        {ingOf(notes) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/assets/ingredients/${ingOf(notes)}.webp`} alt="" className="h-14 w-20 rounded-[3px] border border-line object-cover" loading="lazy" />
        ) : (
          <span />
        )}
      </div>
    ) : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ViewItem id={p.id} name={p.name} brand={p.brand} price={p.fromPrice} currency={settings.currency} />
      <nav className="container-luxe pt-8 text-xs text-ivory-dim" aria-label="Breadcrumb">
        <ol className="flex flex-wrap gap-2">
          <li><Link href={`/${lang}`} className="hover:text-ivory">{t.nav.home}</Link> /</li>
          <li><Link href={`/${lang}/shop`} className="hover:text-ivory">{t.nav.shop}</Link> /</li>
          <li><Link href={`/${lang}/houses/${p.brandSlug}`} className="hover:text-ivory">{p.brand}</Link> /</li>
          <li aria-current="page" className="text-ivory">{p.name}</li>
        </ol>
      </nav>

      <section className="container-luxe grid gap-12 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={p.images} bottle={p.bottle} modelUrl={p.modelUrl} videoMp4={p.videoMp4} videoWebm={p.videoWebm} name={p.name} brand={p.brand} />
        </div>
        <div>
          <Link href={`/${lang}/houses/${p.brandSlug}`} className="eyebrow hover:text-champagne">
            {p.brand}
          </Link>
          <h1 className="mt-4 font-display text-[length:var(--text-h2)] leading-[1.02]">{p.name}</h1>
          <p className="mt-2 text-sm text-ivory-dim" lang={lang === "ar" ? "en" : "ar"}>{p.nameAlt !== p.name ? p.nameAlt : ""}</p>
          <p className="mt-4 text-sm tracking-wide text-champagne">
            {[p.family, p.concentration, p.line].filter(Boolean).join("  ·  ")}
          </p>
          {p.isSample && <p className="mt-4 border border-gold/40 p-3 text-xs text-champagne">{t.product.sampleNotice}</p>}
          <div className="mt-8">
            <AddToBag p={p} />
          </div>
          {settings.whatsapp && settings.whatsapp.replace(/\D/g, "").length >= 8 && (
            <a
              href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                fmt(t.whatsapp.message, { name: p.name, url: `${SITE}/${lang}/products/${p.slug}` }),
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-luxe mt-5 inline-flex items-center gap-2 text-sm text-ivory-dim hover:text-ivory"
            >
              <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.4} />
              {t.whatsapp.ask}
            </a>
          )}

          <StarDivider className="my-12 justify-start" />
          <div className="prose-luxe max-w-xl">
            <p>{p.description}</p>
          </div>

          <div className="mt-12">
            <h2 className="eyebrow mb-2">{t.product.notes}</h2>
            {hasPyramid ? (
              <>
                {tier(t.product.topNotes, p.notes.top, 1)}
                {tier(t.product.heartNotes, p.notes.heart, 2)}
                {tier(t.product.baseNotes, p.notes.base, 3)}
                {tier(t.product.keyNotes, p.notes.key, 2)}
              </>
            ) : (
              tier(t.product.keyNotes, p.notes.key, 2)
            )}
          </div>

          <dl className="mt-12 grid gap-6 border-t border-line pt-8 text-sm sm:grid-cols-2">
            <div className="flex gap-4">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-gold" strokeWidth={1.2} />
              <div>
                <dt className="text-ivory">{t.product.delivery}</dt>
                <dd className="mt-1 text-ivory-dim">{t.product.deliveryInfo}</dd>
              </div>
            </div>
            <div className="flex gap-4">
              <Gift className="mt-0.5 h-5 w-5 shrink-0 text-gold" strokeWidth={1.2} />
              <div>
                <dt className="text-ivory">{t.home.giftEyebrow}</dt>
                <dd className="mt-1 text-ivory-dim">{t.product.giftWrap}</dd>
              </div>
            </div>
          </dl>
          {p.collections.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2">
              {p.collections.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${lang}/collections/${c.slug}`} className="inline-flex items-center gap-2 border border-line px-3 py-1.5 text-xs text-ivory-dim hover:border-gold hover:text-champagne">
                    {c.name}
                  </Link>
                </li>
              ))}
              {p.brandWebsite && (
                <li>
                  <a href={p.brandWebsite} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-ivory-dim hover:text-champagne">
                    {p.brand} <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              )}
            </ul>
          )}
        </div>
      </section>

      <Reviews
        productId={p.id}
        reviews={reviews.map((r) => ({ id: r.id, authorName: r.authorName, rating: r.rating, title: r.title, body: r.body, createdAt: r.createdAt.toISOString(), verifiedPurchase: r.verifiedPurchase }))}
      />

      {related.length > 0 && (
        <section className="container-luxe border-t border-line py-24" aria-labelledby="related-title">
          <h2 id="related-title" className="display-caps mb-14 text-center font-display text-[length:var(--text-h3)]">
            {t.product.related}
          </h2>
          <ProductGrid items={related} cols={4} listName="related" />
        </section>
      )}
    </>
  );
}
