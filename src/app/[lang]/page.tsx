import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getBanners, getCollections, getContent, getLatestApprovedReviews, getSettings, listProducts } from "@/lib/data";
import { Hero } from "@/components/home/Hero";
import { CollectionsShowcase } from "@/components/home/Collections";
import {
  ArtOfOudTeaser,
  BrandStory,
  Campaign,
  GiftExperience,
  InstagramGallery,
  Newsletter,
  SignatureExperience,
  SignatureScents,
  Testimonials,
} from "@/components/home/Sections";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [heroB, campaignB, giftB, collections, featured, content, reviews, settings, gallery] = await Promise.all([
    getBanners("hero"),
    getBanners("campaign"),
    getBanners("gift"),
    getCollections(),
    listProducts({ featuredOnly: true, limit: 12 }, lang),
    getContent(["brand-story", "art-of-oud", "oud-origins", "oud-ritual", "oud-character"]),
    getLatestApprovedReviews(3),
    getSettings(),
    listProducts({ limit: 6, sort: "newest" }, lang),
  ]);
  const hero = heroB[0];
  const campaign = campaignB[0];
  const gift = giftB[0];
  const story = content["brand-story"];
  const oud = content["art-of-oud"];
  const exp =
    lang === "ar"
      ? ["زجاج متعدد الأوجه", "غطاء على شكل تاج", "نجمة ثمانية من قلب الهوية"]
      : ["Faceted octagonal glass", "Crown-shaped cap", "The eight-point star of the house"];

  return (
    <>
      <Hero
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
      <SignatureScents items={featured.items} eyebrow={t.home.signatureEyebrow} title={t.home.signatureTitle} />
      {story && (
        <BrandStory
          title={L(story, "title", lang)}
          body={L(story, "body", lang)}
          media={{ image: story.imageUrl, videoMp4: story.videoMp4 }}
          cta={t.home.storyCta}
        />
      )}
      {campaign && (
        <Campaign
          eyebrow={L(campaign, "subtitle", lang) || t.home.campaignEyebrow}
          title={L(campaign, "title", lang)}
          body={L(campaign, "body", lang)}
          cta={L(campaign, "cta", lang)}
          href={campaign.href}
          media={{ image: campaign.imageUrl, videoMp4: campaign.videoMp4, videoWebm: campaign.videoWebm }}
        />
      )}
      {oud && (
        <ArtOfOudTeaser
          eyebrow={t.home.oudEyebrow}
          title={L(oud, "title", lang)}
          intro={L(oud, "body", lang)}
          chapters={["oud-origins", "oud-ritual", "oud-character"].map((k) => ({ title: L(content[k]!, "title", lang), body: L(content[k]!, "body", lang) })).filter((c) => c.title)}
          media={{ image: oud.imageUrl, videoMp4: oud.videoMp4 }}
          cta={t.home.oudCta}
        />
      )}
      <SignatureExperience eyebrow={t.home.experienceEyebrow} title={t.home.experienceTitle} body={t.home.experienceBody} steps={exp} products={featured.items.slice(2)} />
      {gift && (
        <GiftExperience
          eyebrow={t.home.giftEyebrow}
          title={L(gift, "title", lang)}
          subtitle={L(gift, "subtitle", lang)}
          body={L(gift, "body", lang)}
          cta={L(gift, "cta", lang)}
          href={gift.href}
          image={gift.imageUrl}
        />
      )}
      <Testimonials
        eyebrow={t.home.testimonialsEyebrow}
        title={t.home.testimonialsTitle}
        empty={t.home.testimonialsEmpty}
        items={reviews.map(({ r, nameAr, nameEn, slug }) => ({ id: r.id, author: r.authorName, rating: r.rating, body: r.body, product: lang === "ar" ? nameAr : nameEn, slug }))}
      />
      <InstagramGallery handle={settings.instagram ?? ""} items={gallery.items} eyebrow={t.home.instagramEyebrow} title={t.home.instagramTitle} follow={t.home.instagramFollow} />
      <Newsletter eyebrow={t.home.newsletterEyebrow} title={t.home.newsletterTitle} />
    </>
  );
}
