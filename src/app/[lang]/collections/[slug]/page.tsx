import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getCollection } from "@/lib/data";
import { parseFilters } from "@/lib/shop-query";
import { Listing } from "@/components/shop/Listing";
import { CollectionMotif } from "@/components/home/Collections";
import { ProceduralFilm } from "@/components/video/ProceduralFilm";
import { CinematicVideo } from "@/components/video/CinematicVideo";

type P = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const c = await getCollection(slug);
  if (!c || !isLocale(lang)) return {};
  return {
    title: L(c, "name", lang),
    description: L(c, "description", lang),
    alternates: { canonical: `/${lang}/collections/${slug}`, languages: { en: `/en/collections/${slug}`, ar: `/ar/collections/${slug}` } },
  };
}

export default async function CollectionPage({ params, searchParams }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const c = await getCollection(slug);
  if (!c) notFound();
  const sp = await searchParams;
  const t = getDictionary(lang);
  const filters = { ...parseFilters(sp), collection: slug };
  return (
    <>
      <header className="relative h-[72vh] min-h-[520px] overflow-hidden">
        <div className="absolute inset-0">
          {c.videoMp4 || c.videoWebm ? (
            <CinematicVideo mp4={c.videoMp4} webm={c.videoWebm} poster={c.image?.url ?? null} label={L(c, "name", lang)} background />
          ) : c.image ? (
            <Image src={c.image.url} alt="" fill priority sizes="100vw" className="object-cover" />
          ) : (
            <ProceduralFilm variant={c.theme === "special" ? "campaign" : c.theme} label={t.common.videoPlaceholder} />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
        <div className="container-luxe relative flex h-full flex-col items-center justify-end pb-20 text-center">
          <CollectionMotif theme={c.theme} className="h-16 w-16 text-gold" />
          <p className="eyebrow mt-6">{t.nav.collections}</p>
          <h1 className="display-caps mt-4 text-[length:var(--text-h1)] leading-none">{L(c, "name", lang)}</h1>
          <p className="mt-4 font-display text-2xl italic text-champagne rtl:not-italic">{L(c, "tagline", lang)}</p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory/75">{L(c, "description", lang)}</p>
        </div>
      </header>
      <Listing lang={lang} t={t} filters={filters} basePath={`/${lang}/collections/${slug}`} searchParams={sp} hideCollection listName={`collection:${slug}`} />
    </>
  );
}
