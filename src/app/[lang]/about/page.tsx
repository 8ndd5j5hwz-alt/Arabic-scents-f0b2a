import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getBrands, getContent } from "@/lib/data";
import { ContentBody } from "@/components/editorial/ContentPage";
import { HeritageSplit, Pillars } from "@/components/home/Mockup";
import { MOCKUP } from "@/lib/editorial";
import Image from "next/image";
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
      <section className="relative overflow-hidden border-b border-line/60">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[360px] overflow-hidden lg:min-h-[560px]">
            <Image src={MOCKUP.aboutArches} alt="" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-ink rtl:bg-gradient-to-l max-lg:bg-gradient-to-b" />
          </div>
          <div className="relative flex items-center px-[clamp(1.5rem,5vw,5rem)] py-16">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(201,140,62,.18),transparent_60%)]" />
            <div className="relative max-w-xl">
              <Mark className="h-16" alt="" />
              <p className="eyebrow mt-8">{t.nav.about}</p>
              <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-tight text-[#f1dfb8]">{about ? L(about, "title", lang) : t.nav.about}</h1>
              <StarDivider className="my-8 justify-start" />
              {about && <ContentBody body={L(about, "body", lang)} />}
              <Link href={`/${lang}/shop`} className="btn btn-gold mt-4">{t.nav.shop}</Link>
            </div>
          </div>
        </div>
      </section>
      {story && <HeritageSplit title={L(story, "title", lang)} body={L(story, "body", lang)} image={story.imageUrl || MOCKUP.heritageArch} cta={t.home.storyCta} />}
      <Pillars />
      <section className="container-luxe pb-20 pt-6 text-center">
        <h2 className="title-rule justify-center font-display text-[clamp(1.8rem,3vw,2.6rem)] text-[#f1dfb8]"><span>{t.nav.brands}</span></h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <li key={b.slug}>
              <Link href={`/${lang}/houses/${b.slug}`} className="panel block px-8 py-12 font-display text-3xl text-ivory transition hover:border-gold/80 hover:text-champagne">
                {L(b, "name", lang)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
