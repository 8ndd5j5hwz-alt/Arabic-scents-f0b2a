import en, { type Dictionary } from "./en";
import ar from "./ar";

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "as_locale";

export function isLocale(v: unknown): v is Locale {
  return v === "en" || v === "ar";
}
export const dir = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

const dictionaries: Record<Locale, Dictionary> = { en, ar };
export function getDictionary(l: Locale): Dictionary {
  return dictionaries[l] ?? en;
}

/** Replace {tokens} in a translated string. */
export function fmt(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** Pick the localized variant of a bilingual DB field, e.g. L(product, "name", "ar") → product.nameAr. */
export function L<T extends object, K extends string>(obj: T, key: K, l: Locale): string {
  const o = obj as Record<string, unknown>;
  const v = o[`${key}${l === "ar" ? "Ar" : "En"}`] ?? o[`${key}En`];
  return typeof v === "string" ? v : "";
}
export function LA<T extends object>(obj: T, key: string, l: Locale): string[] {
  const o = obj as Record<string, unknown>;
  const v = o[`${key}${l === "ar" ? "Ar" : "En"}`];
  return Array.isArray(v) ? (v as string[]) : [];
}

export type { Dictionary };
