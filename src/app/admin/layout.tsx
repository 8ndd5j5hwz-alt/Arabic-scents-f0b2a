import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVars } from "@/lib/fonts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin — ARABIC SCENTS", template: "%s — Admin · ARABIC SCENTS" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.png" },
};
export const viewport: Viewport = { themeColor: "#080808" };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontVars}>
      <body className="min-h-screen bg-ink font-sans text-ivory antialiased">{children}</body>
    </html>
  );
}
