import Link from "next/link";
import { Suspense } from "react";
import { fmt, L, type Dictionary, type Locale } from "@/lib/i18n";
import { getBrands, getCategories, getCollections, getFamilies, listProducts, type ProductFilters } from "@/lib/data";
import { Filters, SortSelect } from "./Filters";
import { ProductGrid } from "./ProductGrid";

export async function Listing({
  lang,
  t,
  filters,
  basePath,
  searchParams,
  hideCollection = false,
  hideBrand = false,
  listName,
}: {
  lang: Locale;
  t: Dictionary;
  filters: ProductFilters & { page: number };
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
  hideCollection?: boolean;
  hideBrand?: boolean;
  listName: string;
}) {
  const [{ items, total }, brands, collections, families, categories] = await Promise.all([
    listProducts(filters, lang),
    getBrands(),
    getCollections(),
    getFamilies(lang),
    getCategories(),
  ]);
  const next = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string" && k !== "page") next.set(k, v);
  next.set("page", String(filters.page + 1));

  return (
    <div className="container-luxe grid gap-10 py-14 lg:grid-cols-[240px_1fr] lg:gap-16">
      <Suspense>
        <Filters
          hideCollection={hideCollection}
          hideBrand={hideBrand}
          brands={brands.map((b) => ({ value: b.slug, label: L(b, "name", lang) }))}
          collections={collections.map((c) => ({ value: c.slug, label: L(c, "name", lang), count: c.count }))}
          families={families.map((f) => ({ value: f.en, label: f.label }))}
          categories={categories.map((c) => ({ value: c.slug, label: L(c, "name", lang) }))}
        />
      </Suspense>
      <div>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <p className="text-sm text-ivory-dim" aria-live="polite">
            {fmt(t.shop.results, { n: total })}
          </p>
          <Suspense>
            <SortSelect />
          </Suspense>
        </div>
        {items.length === 0 ? (
          <p className="py-24 text-center font-display text-2xl text-ivory-dim">{t.shop.noResults}</p>
        ) : (
          <ProductGrid items={items} listName={listName} />
        )}
        {items.length < total && (
          <div className="mt-20 text-center">
            <p className="mb-5 text-xs text-ivory-dim">
              {items.length} {t.common.of} {total}
            </p>
            <Link href={`${basePath}?${next.toString()}`} scroll={false} className="btn btn-ghost">
              {t.shop.loadMore}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
