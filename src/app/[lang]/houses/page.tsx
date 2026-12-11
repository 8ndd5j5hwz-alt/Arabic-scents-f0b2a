import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmt, getDictionary, isLocale, L } from "@/lib/i18n";
import { getHouses, listProducts } from "@/lib/data";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductImage } from "@/components/shop/ProductImage";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.houses.title, description: t.houses.subtitle, alternates: { canonical: `/${lang}/houses`, languages: { en: "/en/houses", ar: "/ar/houses" } } };
}

export default async function Houses({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const houses = await getHouses();
  const picks = await Promise.all(houses.map((h) => listProducts({ brand: h.slug, sort: "featured", limit: 3 }, lang)));
  return (
    <>
      <PageHeader eyebrow={t.houses.eyebrow} title={t.houses.title} subtitle={t.houses.subtitle} />
      <section className="container-luxe py-16 md:py-24">
        <div className="grid gap-px border border-line bg-line md:grid-cols-2">
        {houses.map((h, i) => (
          <Link key={h.id} href={`/${lang}/houses/${h.slug}`} className="group relative flex flex-col bg-ink p-8 transition-colors hover:bg-ink-2 md:p-12">
            <p className="eyebrow">{fmt(t.houses.fragrances, { n: h.count })}</p>
            <h2 className="display-caps mt-4 text-[length:var(--text-h2)] leading-none transition-colors group-hover:text-champagne">{L(h, "name", lang)}</h2>
            <p className="mt-2 text-sm text-ivory-dim" lang={lang === "ar" ? "en" : "ar"}>
              {lang === "ar" ? h.nameEn : h.nameAr}
            </p>
            <div className="mt-10 grid grid-cols-3 gap-3">
              {picks[i].items.map((p, j) => (
                <ProductImage
                  key={p.id}
                  image={p.image}
                  bottle={p.bottle}
                  alt={p.name}
                  placeholderLabel={t.product.placeholderImage}
                  sizes="(min-width: 768px) 14vw, 30vw"
                  className="aspect-[4/5] transition-transform duration-700 group-hover:-translate-y-1"
                  seed={i * 10 + j}
                />
              ))}
            </div>
            <span className="link-luxe mt-10 self-start text-xs uppercase tracking-[0.22em] text-champagne rtl:tracking-normal">{t.houses.discover}</span>
          </Link>
        ))}
        </div>
      </section>
    </>
  );
}
