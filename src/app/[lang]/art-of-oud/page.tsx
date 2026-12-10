import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getContent, listProducts } from "@/lib/data";
import { ContentBody } from "@/components/editorial/ContentPage";
import { ProceduralFilm } from "@/components/video/ProceduralFilm";
import { CinematicVideo } from "@/components/video/CinematicVideo";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { StarDivider } from "@/components/ui/Pattern";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(isLocale(lang) ? lang : "en").nav.artOfOud, alternates: { canonical: `/${lang}/art-of-oud` } };
}

export default async function ArtOfOud({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = await getContent(["art-of-oud", "oud-origins", "oud-ritual", "oud-character"]);
  const main = c["art-of-oud"];
  const { items } = await listProducts({ collection: "oud", limit: 4 }, lang);
  const chapters = (["oud-origins", "oud-ritual", "oud-character"] as const).map((k) => c[k]).filter(Boolean);
  const ingredients =
    lang === "ar"
      ? [["العود", "راتنج خشبي داكن، دخاني وبلسمي"], ["العنبر", "دفء راتنجي ذهبي"], ["المسك", "نعومة حميمة قريبة من البشرة"], ["الورد الطائفي", "زهرة عطرة من مرتفعات الحجاز"], ["الزعفران", "توابل جلدية دافئة"], ["البخور", "لبان ومر لطقوس المجلس"]]
      : [["Oud", "Dark, smoky, balsamic resinous wood"], ["Amber", "Golden, resinous warmth"], ["Musk", "Intimate softness close to the skin"], ["Taif rose", "A fragrant rose of the Hijaz highlands"], ["Saffron", "Warm, leathery spice"], ["Incense", "Frankincense and myrrh of the majlis"]];
  return (
    <>
      <section className="relative h-[86vh] min-h-[560px] overflow-hidden">
        {main?.videoMp4 ? (
          <CinematicVideo mp4={main.videoMp4} webm={null} poster={main.imageUrl} label={t.nav.artOfOud} background />
        ) : (
          <ProceduralFilm variant="oud" label={t.common.videoPlaceholder} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        <div className="container-luxe relative flex h-full flex-col items-center justify-end pb-20 text-center">
          <p className="eyebrow">{t.home.oudEyebrow}</p>
          <h1 className="display-caps mt-4 text-[length:var(--text-display)] leading-[0.9]">{main ? L(main, "title", lang) : t.nav.artOfOud}</h1>
        </div>
      </section>
      <section className="container-luxe max-w-3xl py-24">{main && <ContentBody body={L(main, "body", lang)} />}</section>
      <section className="container-luxe grid gap-px bg-line pb-px md:grid-cols-3">
        {chapters.map((ch, i) => (
          <article key={ch!.key} className="bg-ink p-10">
            <span className="font-display text-5xl text-gold/60">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="mt-6 font-display text-3xl">{L(ch!, "title", lang)}</h2>
            <p className="mt-4 leading-relaxed text-ivory/70">{L(ch!, "body", lang)}</p>
          </article>
        ))}
      </section>
      <section className="container-luxe py-28">
        <div className="text-center">
          <p className="eyebrow">{t.product.notes}</p>
          <StarDivider className="mt-6" />
        </div>
        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ingredients.map(([n, d]) => (
            <li key={n} className="group border border-line p-8 transition hover:border-gold/60">
              <p className="font-display text-3xl group-hover:text-champagne">{n}</p>
              <p className="mt-3 text-sm text-ivory-dim">{d}</p>
            </li>
          ))}
        </ul>
      </section>
      {items.length > 0 && (
        <section className="container-luxe border-t border-line py-24">
          <div className="mb-14 flex items-end justify-between">
            <h2 className="display-caps font-display text-[length:var(--text-h3)]">{t.home.signatureEyebrow}</h2>
            <Link href={`/${lang}/collections/oud`} className="link-luxe text-xs uppercase tracking-[0.2em] text-champagne rtl:tracking-normal">{t.home.viewAll}</Link>
          </div>
          <ProductGrid items={items} cols={4} />
        </section>
      )}
    </>
  );
}
