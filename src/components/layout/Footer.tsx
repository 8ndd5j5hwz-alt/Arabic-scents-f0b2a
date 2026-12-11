import Link from "next/link";
import Image from "next/image";
import type { Dictionary, Locale } from "@/lib/i18n";
import { StarDivider } from "@/components/ui/Pattern";

export function Footer({
  t,
  locale,
  settings,
  collections,
}: {
  t: Dictionary;
  locale: Locale;
  settings: Record<string, string>;
  collections: { slug: string; name: string }[];
}) {
  const base = `/${locale}`;
  const other = locale === "en" ? "ar" : "en";
  const socials = [
    ["Instagram", settings.instagram && `https://instagram.com/${settings.instagram.replace(/^@/, "")}`],
    ["TikTok", settings.tiktok && `https://tiktok.com/@${settings.tiktok.replace(/^@/, "")}`],
    ["Snapchat", settings.snapchat && `https://snapchat.com/add/${settings.snapchat.replace(/^@/, "")}`],
    ["WhatsApp", settings.whatsapp && `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`],
  ].filter(([, u]) => u) as [string, string][];
  const placeholderContact = !settings.storeEmail || settings.storeEmail.endsWith("example.com");

  return (
    <footer className="relative border-t border-line bg-ink-2/60 pt-16" role="contentinfo">
      <div className="container-luxe">
        <div className="flex flex-col items-center text-center">
          <Image src="/assets/brand/lockup-ivory.webp" alt={t.brand.name} width={1878} height={1294} className="h-24 w-auto" />
          <StarDivider className="mt-10" />
        </div>
        <div className="mt-16 grid gap-12 border-b border-line pb-16 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="eyebrow mb-6">{t.footer.explore}</h2>
            <ul className="space-y-3 text-sm text-ivory-dim">
              <li><Link className="hover:text-ivory" href={`${base}/shop`}>{t.nav.shop}</Link></li>
              {collections.map((c) => (
                <li key={c.slug}><Link className="hover:text-ivory" href={`${base}/collections/${c.slug}`}>{c.name}</Link></li>
              ))}
              <li><Link className="hover:text-ivory" href={`${base}/wishlist`}>{t.nav.wishlist}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-6">{t.footer.house}</h2>
            <ul className="space-y-3 text-sm text-ivory-dim">
              <li><Link className="hover:text-ivory" href={`${base}/about`}>{t.nav.about}</Link></li>
              <li><Link className="hover:text-ivory" href={`${base}/art-of-oud`}>{t.nav.artOfOud}</Link></li>
              <li><Link className="hover:text-ivory" href={`${base}/account`}>{t.nav.account}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-6">{t.footer.care}</h2>
            <ul className="space-y-3 text-sm text-ivory-dim">
              <li><Link className="hover:text-ivory" href={`${base}/contact`}>{t.footer.contact}</Link></li>
              <li><Link className="hover:text-ivory" href={`${base}/faq`}>{t.footer.faq}</Link></li>
              <li><Link className="hover:text-ivory" href={`${base}/shipping-returns`}>{t.footer.shipping}</Link></li>
              <li><Link className="hover:text-ivory" href={`${base}/account/orders`}>{t.account.orders}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-6">{t.footer.follow}</h2>
            {!placeholderContact && (<address className="space-y-2 text-sm not-italic text-ivory-dim">
              <p><a className="hover:text-ivory" href={`mailto:${settings.storeEmail}`}>{settings.storeEmail}</a></p>
              <p dir="ltr" className="rtl:text-right"><a className="hover:text-ivory" href={`tel:${settings.storePhone?.replace(/\s/g, "")}`}>{settings.storePhone}</a></p>
              <p>{settings.storeAddress}</p>
            </address>)}
            {placeholderContact && (
              <ul className="space-y-3 text-sm text-ivory-dim">
                <li><Link className="hover:text-ivory" href={`${base}/contact`}>{t.footer.contact}</Link></li>
                {settings.whatsapp && <li><a className="hover:text-ivory" href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`}>WhatsApp</a></li>}
              </ul>
            )}
            {socials.length > 0 && (
              <>
                <h2 className="eyebrow mb-4 mt-8">{t.footer.follow}</h2>
                <ul className="flex flex-wrap gap-4 text-sm text-ivory-dim">
                  {socials.map(([n, u]) => (
                    <li key={n}><a href={u} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{n}</a></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-6 py-8 text-xs text-ivory-dim md:flex-row">
          <p>© {new Date().getFullYear()} {t.brand.name}. {t.footer.rights}</p>
          <ul className="flex flex-wrap items-center gap-5">
            <li><Link className="hover:text-ivory" href={`${base}/privacy`}>{t.footer.privacy}</Link></li>
            <li><Link className="hover:text-ivory" href={`${base}/terms`}>{t.footer.terms}</Link></li>
            <li><Link className="hover:text-gold" href={`/${other}`} hrefLang={other}>{t.nav.switchTo}</Link></li>
          </ul>
          <div className="flex items-center gap-2" aria-label={t.footer.payments}>
            {(settings.paymentBadges || "COD").split(",").map((p) => p.trim()).filter(Boolean).map((p) => (
              <span key={p} className="border border-line px-2 py-1 text-[0.55rem] tracking-[0.15em] text-ivory-dim">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
