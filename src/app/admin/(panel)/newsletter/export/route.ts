import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "admin") return new Response("Forbidden", { status: 403 });
  const db = await getDb();
  const rows = await db.select().from(schema.newsletterSubscribers).orderBy(desc(schema.newsletterSubscribers.createdAt));
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = ["email,locale,subscribed_at", ...rows.map((r) => [esc(r.email), r.locale, r.createdAt.toISOString()].join(","))].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="arabic-scents-newsletter-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
