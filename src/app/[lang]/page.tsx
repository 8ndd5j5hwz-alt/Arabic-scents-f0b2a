import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getBanners, getCollections, getContent, listProducts } from "@/lib/data";
import { Hero } from "@/components/home/Hero";
import { CollectionsShowcase } from "@/components/home/Collections";
import { HeritageSplit, OudBanner, Pillars, SignatureShelf } from "@/components/home/Mockup";
import { DARK_SHOTS, HERO_FILES, HERO_SHOTS, MOCKUP, numOf } from "@/lib/editorial";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [heroB, collections, all, content] = await Promise.all([
    getBanners("hero"),
    getCollections(),
    listProducts({ limit: 200 }, lang),
    getContent(["brand-story", "art-of-oud"]),
  ]);
  const hero = heroB[0];
  const story = content["brand-story"];
  const oud = content["art-of-oud"];

  // Real catalogue photography: hero slides and a shelf of the houses' cinematic shots.
  const bySlugNum = new Map(all.items.map((p) => [numOf(p.slug), p]));
  const slides = HERO_SHOTS.flatMap((n) => {
    const p = bySlugNum.get(n);
    return p ? [{ src: HERO_FILES[n], name: p.name, brand: p.brand, href: `/products/${p.slug}` }] : [];
  });
  const shelf = all.items
    .map((p) => ({ p, dark: p.images.find((im) => DARK_SHOTS.has(im.url)) }))
    .sort((a, b) => Number(!!b.dark) - Number(!!a.dark) || Number(!!b.p.image) - Number(!!a.p.image))
    .slice(0, 12)
    .map(({ p, dark }) => (dark ? { ...p, image: dark } : p));

  return (
    <>
      <Hero
        slides={slides}
        c={{
          title: hero ? L(hero, "title", lang) : t.brand.name,
          subtitle: hero ? L(hero, "subtitle", lang) : "",
          body: hero ? L(hero, "body", lang) : "",
          cta: hero ? L(hero, "cta", lang) : t.nav.shop,
          href: hero?.href || "/collections",
          videoMp4: hero?.videoMp4 ?? null,
          videoWebm: hero?.videoWebm ?? null,
          poster: hero?.posterUrl ?? null,
        }}
      />
      <CollectionsShowcase
        eyebrow={t.home.collectionsEyebrow}
        title={t.home.collectionsTitle}
        items={collections.map((c) => ({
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
      <SignatureShelf items={shelf} eyebrow={t.home.signatureEyebrow} title={t.home.signatureTitle} />
      {story && <HeritageSplit title={L(story, "title", lang)} body={L(story, "body", lang)} image={story.imageUrl || MOCKUP.heritageArch} cta={t.home.storyCta} />}
      <Pillars />
      {oud && <OudBanner title={L(oud, "title", lang)} body={L(oud, "body", lang)} image={oud.imageUrl || MOCKUP.oudBanner} cta={t.home.oudCta} />}
    </>
  );
}
