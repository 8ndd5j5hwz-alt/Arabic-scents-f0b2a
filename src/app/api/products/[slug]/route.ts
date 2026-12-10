import { NextResponse, type NextRequest } from "next/server";
import { getProduct, productDetail } from "@/lib/data";
import { isLocale } from "@/lib/i18n";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = req.nextUrl.searchParams.get("lang");
  const p = await getProduct(slug);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ product: productDetail(p, isLocale(lang) ? lang : "en") });
}
