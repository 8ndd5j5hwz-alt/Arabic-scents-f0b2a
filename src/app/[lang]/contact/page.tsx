import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactForm } from "@/components/editorial/ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default async function Contact({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const s = await getSettings();
  const placeholder = !s.storeEmail || s.storeEmail.endsWith("example.com");
  return (
    <>
      <PageHeader eyebrow={t.footer.care} title={t.contact.title} subtitle={t.contact.subtitle} />
      <section className="container-luxe grid gap-16 py-16 md:py-24 lg:grid-cols-[1fr_2fr]">
        <div className="space-y-4 text-sm text-ivory-dim">
          <p className="eyebrow mb-6">{t.contact.info}</p>
          <p><a className="hover:text-ivory" href={`mailto:${s.storeEmail}`}>{s.storeEmail}</a></p>
          <p dir="ltr" className="rtl:text-right">{s.storePhone}</p>
          <p>{s.storeAddress}</p>
          {s.whatsapp && <p><a className="text-champagne hover:text-ivory" href={`https://wa.me/${s.whatsapp.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>}
          {placeholder && <p className="text-xs text-gold/70">{t.footer.placeholderNotice}</p>}
        </div>
        <ContactForm />
      </section>
    </>
  );
}
