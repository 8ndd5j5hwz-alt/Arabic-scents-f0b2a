import Link from "next/link";
import { Mark } from "@/components/ui/Emblem";

export default function NotFound() {
  return (
    <section className="container-luxe flex min-h-[70vh] flex-col items-center justify-center py-32 text-center">
      <Mark className="h-24 opacity-70" alt="" />
      <h1 className="display-caps mt-10 font-display text-5xl">404</h1>
      <p className="mt-4 text-ivory-dim">The page you are looking for has drifted away like smoke.</p>
      <p className="mt-1 text-ivory-dim" lang="ar" dir="rtl">الصفحة التي تبحث عنها تلاشت كالدخان.</p>
      <Link href="/" className="btn btn-ghost mt-10">ARABIC SCENTS · العطور العربية</Link>
    </section>
  );
}
