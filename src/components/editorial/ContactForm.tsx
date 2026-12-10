"use client";

import { useActionState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import { sendContact } from "@/lib/actions/public";

export function ContactForm() {
  const { t } = useStore();
  const [s, a, p] = useActionState(sendContact, null);
  if (s?.ok)
    return (
      <p className="font-display text-3xl text-champagne" role="status">
        {t.contact.sent}
      </p>
    );
  return (
    <form action={a} className="grid gap-8 md:grid-cols-2">
      <input type="text" name="company" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label><span className="label">{t.contact.name} *</span><input name="name" required className="field" autoComplete="name" /></label>
      <label><span className="label">{t.contact.email} *</span><input name="email" type="email" required className="field" autoComplete="email" /></label>
      <label><span className="label">{t.contact.phone}</span><input name="phone" type="tel" className="field" dir="ltr" /></label>
      <label><span className="label">{t.contact.subject} *</span><input name="subject" required className="field" /></label>
      <label className="md:col-span-2"><span className="label">{t.contact.message} *</span><textarea name="message" required minLength={5} rows={6} className="field resize-y" /></label>
      {s && !s.ok && <p className="text-sm text-danger md:col-span-2" role="alert">{t.errors[s.error as keyof typeof t.errors] ?? t.errors.generic}</p>}
      <button className="btn btn-gold md:col-span-2 md:justify-self-start" disabled={p}>{t.contact.send}</button>
    </form>
  );
}
