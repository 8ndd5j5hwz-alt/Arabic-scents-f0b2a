import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getBrands, getContent } from "@/lib/data";
import { ContentBody } from "@/components/editorial/ContentPage";
import { BrandStory } from "@/components/home/Sections";
import { Mark } from "@/components/ui/Emblem";
import { StarDivider } from "@/components/ui/Pattern";
import Link from "next/link";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(isLocale(lang) ? lang : "en").nav.about, alternates: { canonical: `/${lang}/about` } };
}

export default async function About({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = await getContent(["about", "brand-story"]);
  const brands = await getBrands();
  const about = c.about;
  const story = c["brand-story"];
  return (
    <>
      <section className="relative overflow-hidden py-28 text-center md:py-40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(201,140,62,.22),transparent_60%)]" />
        <div className="container-luxe relative">
          <Mark className="mx-auto h-40" alt="" />
          <p className="eyebrow mt-12">{t.nav.about}</p>
          <h1 className="display-caps mt-4 text-[length:var(--text-h1)] leading-none">{about ? L(about, "title", lang) : t.nav.about}</h1>
          <StarDivider className="mt-10" />
          <div className="mx-auto mt-10 max-w-2xl text-start">{about && <ContentBody body={L(about, "body", lang)} />}</div>
        </div>
      </section>
      {story && <BrandStory title={L(story, "title", lang)} body={L(story, "body", lang)} media={{ image: story.imageUrl, videoMp4: story.videoMp4 }} cta={t.nav.shop} />}
      <section className="container-luxe py-28 text-center">
        <p className="eyebrow">{t.nav.brands}</p>
        <ul className="mt-12 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <li key={b.slug} className="bg-ink">
              <Link href={`/${lang}/shop?brand=${b.slug}`} className="block px-8 py-14 font-display text-3xl transition hover:bg-ink-2 hover:text-champagne">
                {L(b, "name", lang)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
