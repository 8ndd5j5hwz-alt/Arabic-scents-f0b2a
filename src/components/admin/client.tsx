"use client";

import { useFormStatus } from "react-dom";
import { cx } from "@/lib/format";

export function Submit({ children = "Save", className, danger }: { children?: React.ReactNode; className?: string; danger?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cx(
        "btn !min-h-10 !px-5 !text-[0.66rem]",
        danger ? "border border-danger/60 text-danger hover:bg-danger/10" : "btn-gold",
        className,
      )}
    >
      {pending ? "Saving…" : children}
    </button>
  );
}

/** A submit button that asks for confirmation first (for destructive actions). */
export function ConfirmSubmit({ children, message }: { children: React.ReactNode; message: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="text-xs uppercase tracking-[0.16em] text-danger/80 hover:text-danger disabled:opacity-50"
    >
      {pending ? "…" : children}
    </button>
  );
}
