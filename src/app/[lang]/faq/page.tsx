import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, L } from "@/lib/i18n";
import { getContent } from "@/lib/data";
import { PageHeader } from "@/components/layout/PageHeader";
import { Faq } from "@/components/editorial/ContentPage";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = (await getContent(["faq"])).faq;
  if (!c) notFound();
  return (
    <>
      <PageHeader eyebrow={t.footer.care} title={L(c, "title", lang)} />
      <section className="container-luxe max-w-3xl py-16 md:py-24">
        <Faq body={L(c, "body", lang)} />
      </section>
    </>
  );
}
