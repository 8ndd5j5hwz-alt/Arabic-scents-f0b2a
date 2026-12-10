"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions/auth";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="area" value="admin" />
      {next && <input type="hidden" name="next" value={next} />}
      <label className="block">
        <span className="label">Email</span>
        <input type="email" name="email" required autoComplete="username" className="field-box" />
      </label>
      <label className="block">
        <span className="label">Password</span>
        <input type="password" name="password" required autoComplete="current-password" className="field-box" />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error === "rateLimit" ? "Too many attempts. Please wait a minute." : "Incorrect email or password, or this account has no admin access."}
        </p>
      )}
      <button disabled={pending} className="btn btn-gold w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
