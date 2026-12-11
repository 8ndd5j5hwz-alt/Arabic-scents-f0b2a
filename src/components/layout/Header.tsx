"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, User, Heart, ShoppingBag, Menu, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { Logo } from "@/components/ui/Emblem";

type NavLink = { href: string; label: string; sub?: string };

export function Header({
  collections,
  brands,
}: {
  collections: { slug: string; name: string; tagline: string }[];
  brands: { slug: string; name: string }[];
}) {
  const { t, locale, cartCount, wishlist, setCartOpen, setSearchOpen, hydrated } = useStore();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<null | "shop" | "collections">(null);
  const [mobile, setMobile] = useState(false);
  const base = `/${locale}`;
  const isHome = pathname === base || pathname === `${base}/`;
  const otherLocale = locale === "en" ? "ar" : "en";
  const switchHref = pathname.replace(/^\/(en|ar)/, `/${otherLocale}`) || `/${otherLocale}`;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setMobile(false);
    setOpen(null);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const solid = true; // mockup: header is always a solid dark bar
  const shopLinks: NavLink[] = [
    { href: `${base}/shop`, label: t.nav.shopAll },
    { href: `${base}/shop?sort=featured`, label: t.nav.newArrivals },
    { href: `${base}/shop?category=gift-sets`, label: t.nav.giftSets },
  ];

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
        {t.nav.skip}
      </a>
      <header
        className={`sticky top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700 ${
          solid ? "border-b border-line bg-ink/92 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        }`}
        onMouseLeave={() => setOpen(null)}
      >
        <div className="container-luxe flex h-[88px] items-center justify-between gap-6">
          <button className="text-ivory lg:hidden" onClick={() => setMobile(true)} aria-label={t.nav.menu} aria-expanded={mobile}>
            <Menu className="h-6 w-6" strokeWidth={1.2} />
          </button>

          <Link href={base} className="shrink-0" aria-label={t.brand.name}>
            <Logo locale={locale} />
          </Link>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
            <Link href={base} className="nav-link">
              {t.nav.home}
            </Link>
            <button
              className="nav-link"
              aria-expanded={open === "shop"}
              aria-haspopup="true"
              onMouseEnter={() => setOpen("shop")}
              onFocus={() => setOpen("shop")}
              onClick={() => setOpen(open === "shop" ? null : "shop")}
            >
              {t.nav.shop}
            </button>
            <button
              className="nav-link"
              aria-expanded={open === "collections"}
              aria-haspopup="true"
              onMouseEnter={() => setOpen("collections")}
              onFocus={() => setOpen("collections")}
              onClick={() => setOpen(open === "collections" ? null : "collections")}
            >
              {t.nav.collections}
            </button>
            <Link href={`${base}/about`} className="nav-link" onMouseEnter={() => setOpen(null)}>
              {t.nav.about}
            </Link>
            <Link href={`${base}/art-of-oud`} className="nav-link" onMouseEnter={() => setOpen(null)}>
              {t.nav.artOfOud}
            </Link>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link href={switchHref} hrefLang={otherLocale} className="hidden px-2 text-xs tracking-[0.15em] text-ivory-dim transition hover:text-gold sm:block" aria-label={t.nav.language}>
              {t.nav.switchTo}
            </Link>
            <IconBtn label={t.nav.search} onClick={() => setSearchOpen(true)}>
              <Search className="h-[18px] w-[18px]" strokeWidth={1.3} />
            </IconBtn>
            {process.env.NEXT_PUBLIC_STATIC !== "1" && <Link href={`${base}/account`} className="hidden h-10 w-10 place-items-center text-ivory transition hover:text-gold sm:grid" aria-label={t.nav.account}>
              <User className="h-[18px] w-[18px]" strokeWidth={1.3} />
            </Link>}
            <Link href={`${base}/wishlist`} className="relative hidden h-10 w-10 place-items-center text-ivory transition hover:text-gold sm:grid" aria-label={t.nav.wishlist}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.3} />
              {hydrated && wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>
            <IconBtn label={`${t.nav.bag} (${cartCount})`} onClick={() => setCartOpen(true)}>
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.3} />
              {hydrated && cartCount > 0 && <Badge n={cartCount} />}
            </IconBtn>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              key={open}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-ink/96 backdrop-blur-xl lg:block"
            >
              <div className="container-luxe grid grid-cols-12 gap-10 py-12">
                {open === "shop" ? (
                  <>
                    <div className="col-span-3">
                      <p className="eyebrow mb-6">{t.nav.shop}</p>
                      <ul className="space-y-4">
                        {shopLinks.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} className="font-display text-2xl text-ivory transition hover:text-gold">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="col-span-4">
                      <Link href={`${base}/houses`} className="eyebrow mb-6 block hover:text-champagne">{t.nav.brands}</Link>
                      <ul className="grid grid-cols-1 gap-3">
                        {brands.map((b) => (
                          <li key={b.slug}>
                            <Link href={`${base}/houses/${b.slug}`} className="link-luxe text-sm tracking-wide text-ivory-dim hover:text-ivory">
                              {b.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="col-span-5">
                      <p className="eyebrow mb-6">{t.nav.collections}</p>
                      <ul className="grid grid-cols-2 gap-3">
                        {collections.map((c) => (
                          <li key={c.slug}>
                            <Link href={`${base}/collections/${c.slug}`} className="link-luxe text-sm tracking-wide text-ivory-dim hover:text-ivory">
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  collections.map((c, i) => (
                    <Link
                      key={c.slug}
                      href={`${base}/collections/${c.slug}`}
                      className="group col-span-3 border-s border-line ps-6 transition hover:border-gold"
                    >
                      <span className="eyebrow">0{i + 1}</span>
                      <span className="mt-4 block font-display text-3xl text-ivory transition group-hover:text-champagne">{c.name}</span>
                      <span className="mt-2 block text-sm text-ivory-dim">{c.tagline}</span>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobile && (
          <motion.div
            className="fixed inset-0 z-[80] flex flex-col bg-ink lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menu}
          >
            <div className="container-luxe flex h-[88px] items-center justify-between border-b border-line">
              <Logo locale={locale} />
              <button onClick={() => setMobile(false)} aria-label={t.nav.close} className="text-ivory">
                <X className="h-6 w-6" strokeWidth={1.2} />
              </button>
            </div>
            <nav className="container-luxe flex-1 overflow-y-auto py-10">
              <ul className="space-y-5">
                {[
                  { href: base, label: t.nav.home },
                  { href: `${base}/shop`, label: t.nav.shop },
                  { href: `${base}/collections`, label: t.nav.collections },
                  { href: `${base}/about`, label: t.nav.about },
                  { href: `${base}/art-of-oud`, label: t.nav.artOfOud },
                  { href: `${base}/wishlist`, label: t.nav.wishlist },
                  ...(process.env.NEXT_PUBLIC_STATIC === "1" ? [] : [{ href: `${base}/account`, label: t.nav.account }]),
                ].map((l, i) => (
                  <motion.li key={l.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                    <Link href={l.href} className="font-display text-4xl text-ivory">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link href={`${base}/houses`} className="eyebrow mb-4 mt-12 block">{t.nav.brands}</Link>
              <ul className="grid grid-cols-2 gap-3 text-sm text-ivory-dim">
                {brands.map((b) => (
                  <li key={b.slug}>
                    <Link href={`${base}/houses/${b.slug}`}>{b.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="container-luxe border-t border-line py-6">
              <Link href={switchHref} className="btn btn-ghost w-full">
                {t.nav.switchTo}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`.nav-link{position:relative;font-size:.7rem;letter-spacing:.22em;text-transform:uppercase;color:var(--color-ivory);transition:color .4s}
      :root[dir=rtl] .nav-link{letter-spacing:0;font-size:.92rem}
      .nav-link:hover,.nav-link[aria-expanded=true]{color:var(--color-champagne)}
      .nav-link::after{content:"";position:absolute;inset-inline:0;bottom:-8px;height:1px;background:var(--color-gold);transform:scaleX(0);transition:transform .5s var(--ease-luxe)}
      .nav-link:hover::after,.nav-link[aria-expanded=true]::after{transform:scaleX(1)}`}</style>
    </>
  );
}

function IconBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="relative grid h-10 w-10 place-items-center text-ivory transition hover:text-gold">
      {children}
    </button>
  );
}
function Badge({ n }: { n: number }) {
  return (
    <span className="absolute end-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.55rem] font-semibold text-ink">
      {n}
    </span>
  );
}
