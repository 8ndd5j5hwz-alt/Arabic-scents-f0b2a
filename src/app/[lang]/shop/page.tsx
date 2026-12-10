import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { parseFilters } from "@/lib/shop-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Listing } from "@/components/shop/Listing";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const t = getDictionary(isLocale(lang) ? lang : "en");
  return { title: t.shop.title, description: t.shop.subtitle, alternates: { canonical: `/${lang}/shop`, languages: { en: "/en/shop", ar: "/ar/shop" } } };
}

export default async function Shop({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const t = getDictionary(lang);
  return (
    <>
      <PageHeader eyebrow={t.nav.shop} title={t.shop.title} subtitle={t.shop.subtitle} />
      <Listing lang={lang} t={t} filters={parseFilters(sp)} basePath={`/${lang}/shop`} searchParams={sp} listName="shop" />
    </>
  );
}
