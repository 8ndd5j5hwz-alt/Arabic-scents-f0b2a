import { NextResponse, type NextRequest } from "next/server";
import { listProducts } from "@/lib/data";
import { isLocale } from "@/lib/i18n";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").slice(0, 80).trim();
  const lang = req.nextUrl.searchParams.get("lang");
  if (q.length < 2) return NextResponse.json({ items: [] });
  const { items, total } = await listProducts({ q, limit: 12 }, isLocale(lang) ? lang : "en");
  return NextResponse.json({ items, total }, { headers: { "Cache-Control": "public, max-age=30" } });
}
