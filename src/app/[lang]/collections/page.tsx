import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getCollections } from "@/lib/data";
import { PageHeader } from "@/components/layout/PageHeader";
import { CollectionsShowcase } from "@/components/home/Collections";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const t = getDictionary(isLocale(lang) ? lang : "en");
  return { title: t.nav.collections, alternates: { canonical: `/${lang}/collections` } };
}

export default async function Collections({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const cols = await getCollections();
  return (
    <>
      <PageHeader eyebrow={t.home.collectionsEyebrow} title={t.nav.collections} subtitle={t.home.collectionsTitle} />
      <CollectionsShowcase
        eyebrow={t.home.collectionsEyebrow}
        title={t.home.collectionsTitle}
        items={cols.map((c) => ({
          slug: c.slug,
          theme: c.theme,
          name: L(c, "name", lang),
          tagline: L(c, "tagline", lang),
          description: L(c, "description", lang),
          count: c.count,
          image: c.image?.url ?? null,
          videoMp4: c.videoMp4,
          videoWebm: c.videoWebm,
        }))}
      />
    </>
  );
}
