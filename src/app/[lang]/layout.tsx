import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import "../globals.css";
import { fontVars } from "@/lib/fonts";
import { dir, getDictionary, isLocale, L } from "@/lib/i18n";
import { getBanners, getBrands, getCollections, getSettings } from "@/lib/data";
import { isPreview } from "@/lib/db";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/shop/SearchOverlay";
import { QuickView } from "@/components/shop/QuickView";
import { Cursor } from "@/components/ui/Cursor";
import { SmoothScroll } from "@/components/ui/SmoothScroll";

export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l = isLocale(lang) ? lang : "en";
  const ar = l === "ar";
  const title = ar ? "العطور العربية — عطور شرقية وعود" : "ARABIC SCENTS — Oriental Perfumes & Oud";
  const description = ar
    ? "دار عطور عربية فاخرة: عود وعنبر ومسك وعطور شرقية مختارة من أرقى الدور."
    : "A luxury Arabian fragrance house: oud, amber, musk and oriental perfumes from the finest houses.";
  return {
    metadataBase: new URL(SITE),
    title: { default: title, template: ar ? "%s — العطور العربية" : "%s — ARABIC SCENTS" },
    description,
    alternates: { canonical: `/${l}`, languages: { en: "/en", ar: "/ar", "x-default": "/en" } },
    openGraph: {
      type: "website",
      siteName: "ARABIC SCENTS",
      title,
      description,
      locale: ar ? "ar_AE" : "en_US",
      images: [{ url: "/assets/brand/lockup-ivory.png", width: 1878, height: 1294, alt: "ARABIC SCENTS" }],
    },
    twitter: { card: "summary_large_image", title, description },
    icons: { icon: "/icon.png", apple: "/apple-icon.png" },
  };
}

export const viewport: Viewport = { themeColor: "#080808", width: "device-width", initialScale: 1 };

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [settings, collections, brands, announcement] = await Promise.all([getSettings(), getCollections(), getBrands(), getBanners("announcement")]);
  const cols = collections.map((c) => ({ slug: c.slug, name: L(c, "name", lang), tagline: L(c, "tagline", lang) }));
  const gtm = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang={lang} dir={dir(lang)} className={fontVars}>
      <body>
        {gtm && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm.replace(/[^A-Z0-9-]/gi, "")}');`}
          </Script>
        )}
        <StoreProvider locale={lang} t={t} currency={settings.currency}>
          {announcement[0] && (
            <div className="relative z-[60] bg-ink-2 py-2.5 text-center text-[0.62rem] uppercase tracking-[0.3em] text-champagne rtl:text-xs rtl:tracking-normal">
              <a href={`/${lang}${announcement[0].href}`} className="hover:text-ivory">
                {L(announcement[0], "title", lang)}
              </a>
            </div>
          )}
          {isPreview() && (
            <div className="relative z-[60] border-b border-gold/30 bg-ink py-1.5 text-center text-[0.68rem] text-ivory-dim">
              {lang === "ar"
                ? "نسخة معاينة: الطلبات والتعديلات لا تُحفظ بشكل دائم حتى ربط قاعدة البيانات."
                : "Preview version: orders and edits are not saved permanently until the database is connected."}
            </div>
          )}
          <Header collections={cols} brands={brands.map((b) => ({ slug: b.slug, name: L(b, "name", lang) }))} />
          <main id="main">{children}</main>
          <Footer t={t} locale={lang} settings={settings} collections={cols} />
          <CartDrawer />
          <SearchOverlay />
          <QuickView />
          <Cursor />
          <SmoothScroll />
        </StoreProvider>
      </body>
    </html>
  );
}
