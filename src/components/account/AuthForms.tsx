"use client";

import { useActionState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import { login, register, updateProfile } from "@/lib/actions/auth";

function Err({ e }: { e?: string }) {
  const { t } = useStore();
  if (!e) return null;
  return (
    <p className="text-sm text-danger" role="alert">
      {t.errors[e as keyof typeof t.errors] ?? t.errors.generic}
    </p>
  );
}

export function AuthForms({ next }: { next?: string }) {
  const { t, locale } = useStore();
  const [ls, la, lp] = useActionState(login, null);
  const [rs, ra, rp] = useActionState(register, null);
  return (
    <div className="grid gap-16 lg:grid-cols-2">
      <form action={la} className="space-y-6 border border-line p-8 md:p-12">
        <h2 className="font-display text-3xl">{t.account.signInTitle}</h2>
        <input type="hidden" name="locale" value={locale} />
        {next && <input type="hidden" name="next" value={next} />}
        <label className="block">
          <span className="label">{t.account.email}</span>
          <input type="email" name="email" required autoComplete="email" className="field" />
        </label>
        <label className="block">
          <span className="label">{t.account.password}</span>
          <input type="password" name="password" required autoComplete="current-password" className="field" />
        </label>
        <Err e={ls?.error} />
        <button className="btn btn-gold w-full" disabled={lp}>
          {t.account.signIn}
        </button>
      </form>
      <form action={ra} className="space-y-6 border border-line p-8 md:p-12">
        <h2 className="font-display text-3xl">{t.account.registerTitle}</h2>
        <p className="text-sm text-ivory-dim">{t.account.noAccount}</p>
        <input type="hidden" name="locale" value={locale} />
        {next && <input type="hidden" name="next" value={next} />}
        <label className="block">
          <span className="label">{t.account.name}</span>
          <input name="name" required autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="label">{t.account.email}</span>
          <input type="email" name="email" required autoComplete="email" className="field" />
        </label>
        <label className="block">
          <span className="label">{t.account.phone}</span>
          <input type="tel" name="phone" autoComplete="tel" className="field" dir="ltr" />
        </label>
        <label className="block">
          <span className="label">{t.account.password}</span>
          <input type="password" name="password" required minLength={8} autoComplete="new-password" className="field" aria-describedby="pw-hint" />
          <span id="pw-hint" className="mt-1 block text-xs text-ivory-dim">
            {t.account.passwordHint}
          </span>
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="marketing" className="h-4 w-4 accent-[#b89a62]" /> {t.account.marketing}
        </label>
        <Err e={rs?.error} />
        <button className="btn btn-ghost w-full" disabled={rp}>
          {t.account.register}
        </button>
      </form>
    </div>
  );
}

export function ProfileForm({ name, phone, marketing }: { name: string; phone: string; marketing: boolean }) {
  const { t } = useStore();
  const [s, a, p] = useActionState(updateProfile, null);
  return (
    <form action={a} className="space-y-6">
      <label className="block">
        <span className="label">{t.account.name}</span>
        <input name="name" defaultValue={name} required className="field" />
      </label>
      <label className="block">
        <span className="label">{t.account.phone}</span>
        <input name="phone" defaultValue={phone} className="field" dir="ltr" />
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="marketing" defaultChecked={marketing} className="h-4 w-4 accent-[#b89a62]" /> {t.account.marketing}
      </label>
      {s?.ok && <p className="text-sm text-success" role="status">{t.account.saved}</p>}
      <Err e={s?.error} />
      <button className="btn btn-ghost" disabled={p}>
        {t.account.save}
      </button>
    </form>
  );
}
