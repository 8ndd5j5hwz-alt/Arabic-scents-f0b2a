import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getContent } from "@/lib/data";
import { ContentPage } from "@/components/editorial/ContentPage";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const c = (await getContent(["shipping-returns"]))["shipping-returns"];
  return { title: c && isLocale(lang) ? L(c, "title", lang) : undefined, alternates: { canonical: `/${lang}/shipping-returns` } };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = (await getContent(["shipping-returns"]))["shipping-returns"];
  if (!c) notFound();
  return <ContentPage eyebrow={t.footer.care} title={L(c, "title", lang)} body={L(c, "body", lang)} />;
}
