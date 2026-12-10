import type { ProductFilters } from "./data";

export const PAGE_SIZE = 12;
export function parseFilters(sp: Record<string, string | string[] | undefined>): ProductFilters & { page: number } {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).slice(0, 80) : undefined);
  const n = (k: string) => {
    const v = s(k);
    return v != null && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : undefined;
  };
  const sort = s("sort");
  const page = Math.max(1, Math.min(50, Math.floor(n("page") ?? 1)));
  return {
    q: s("q"),
    brand: s("brand"),
    collection: s("collection"),
    family: s("family"),
    category: s("category"),
    min: n("min"),
    max: n("max"),
    sort: (["featured", "newest", "price-asc", "price-desc", "name"].includes(sort ?? "") ? sort : "featured") as ProductFilters["sort"],
    page,
    limit: page * PAGE_SIZE,
  };
}
