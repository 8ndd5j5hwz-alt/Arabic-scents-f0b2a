import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { listProducts } from "@/lib/data";
import { isLocale } from "@/lib/i18n";

export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "").split(",").filter((x) => z.string().uuid().safeParse(x).success).slice(0, 60);
  const lang = req.nextUrl.searchParams.get("lang");
  const { items } = await listProducts({ ids, limit: 60 }, isLocale(lang) ? lang : "en");
  return NextResponse.json({ items });
}
