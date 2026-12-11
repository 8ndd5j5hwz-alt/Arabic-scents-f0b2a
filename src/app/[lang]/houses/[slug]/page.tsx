import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fmt, getDictionary, isLocale, L } from "@/lib/i18n";
import { getHouse } from "@/lib/data";
import { parseFilters } from "@/lib/shop-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Listing } from "@/components/shop/Listing";

type P = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const h = await getHouse(slug);
  if (!h || !isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: L(h, "name", lang),
    description: `${L(h, "name", lang)} — ${fmt(t.houses.fragrances, { n: h.count })}. ${t.houses.carriedBy}.`,
    alternates: { canonical: `/${lang}/houses/${slug}`, languages: { en: `/en/houses/${slug}`, ar: `/ar/houses/${slug}` } },
  };
}

export default async function House({ params, searchParams }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const h = await getHouse(slug);
  if (!h) notFound();
  const t = getDictionary(lang);
  const sp = await searchParams;
  const desc = L(h, "description", lang);
  return (
    <>
      <PageHeader eyebrow={t.houses.eyebrow} title={L(h, "name", lang)} subtitle={fmt(t.houses.fragrances, { n: h.count })}>
        {desc && <p className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-ivory/75">{desc}</p>}
        {h.website && (
          <a href={h.website} target="_blank" rel="noopener noreferrer" className="link-luxe mt-8 inline-block text-xs uppercase tracking-[0.22em] text-champagne rtl:tracking-normal">
            {t.houses.official} ↗
          </a>
        )}
      </PageHeader>
      <Listing lang={lang} t={t} filters={{ ...parseFilters(sp), brand: slug }} basePath={`/${lang}/houses/${slug}`} searchParams={sp} hideBrand listName={`house:${slug}`} />
    </>
  );
}
