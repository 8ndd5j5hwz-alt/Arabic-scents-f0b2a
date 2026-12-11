import { NextResponse, type NextRequest } from "next/server";
import { getBrands, getCategories, getCollections, getFamilies, listProducts } from "@/lib/data";
import { isLocale } from "@/lib/i18n";

/** Whole catalogue as product cards, plus filter values. Used by the static Cloudflare build (search, wishlist, filter pages). */
export async function GET(req: NextRequest) {
  const l = req.nextUrl.searchParams.get("lang");
  const lang = isLocale(l) ? l : "en";
  const [{ items }, brands, collections, families, categories] = await Promise.all([
    listProducts({ limit: 500 }, lang),
    getBrands(),
    getCollections(),
    getFamilies(lang),
    getCategories(),
  ]);
  return NextResponse.json({
    items,
    facets: {
      brand: brands.map((b) => b.slug),
      collection: collections.map((c) => c.slug),
      family: families.map((f) => f.en),
      category: categories.map((c) => c.slug),
    },
  });
}
