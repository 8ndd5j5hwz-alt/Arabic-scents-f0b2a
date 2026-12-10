import Link from "next/link";
import Image from "next/image";
import { requireRole } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireRole(["editor", "admin"]);
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="border-b border-line bg-ink-2 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 p-6">
          <Link href="/admin" aria-label="Dashboard">
            <Image src="/assets/brand/lockup-ivory.png" alt="ARABIC SCENTS" width={1878} height={1294} className="h-auto w-32" />
          </Link>
        </div>
        <AdminNav role={s.role} />
        <div className="space-y-3 border-t border-line p-6 text-xs text-ivory-dim">
          <p>
            {s.name}
            <br />
            <span className="uppercase tracking-[0.16em] text-champagne">{s.role}</span>
          </p>
          <div className="flex gap-4">
            <Link href="/en" className="link-luxe" target="_blank">View store ↗</Link>
            <form action={logout}>
              <input type="hidden" name="area" value="admin" />
              <button className="link-luxe">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-12">{children}</main>
    </div>
  );
}
