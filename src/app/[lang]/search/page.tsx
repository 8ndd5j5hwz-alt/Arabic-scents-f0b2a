import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fmt, getDictionary, isLocale } from "@/lib/i18n";
import { parseFilters } from "@/lib/shop-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Listing } from "@/components/shop/Listing";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(isLocale(lang) ? lang : "en").search.title, robots: { index: false } };
}

export default async function SearchPage({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const t = getDictionary(lang);
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  return (
    <>
      <PageHeader eyebrow={t.search.title} title={q ? fmt(t.search.resultsFor, { q }) : t.search.title}>
        <form action={`/${lang}/search`} className="mx-auto mt-10 flex max-w-xl gap-3" role="search">
          <label htmlFor="q" className="sr-only">
            {t.search.title}
          </label>
          <input id="q" name="q" defaultValue={q} placeholder={t.search.placeholder} className="field flex-1" />
          <button className="btn btn-ghost">{t.nav.search}</button>
        </form>
      </PageHeader>
      {q ? (
        <Listing lang={lang} t={t} filters={parseFilters(sp)} basePath={`/${lang}/search`} searchParams={sp} listName="search" />
      ) : (
        <p className="py-24 text-center text-ivory-dim">{t.search.empty}</p>
      )}
    </>
  );
}
