import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { quote } from "@/lib/pricing";

const body = z.object({
  cart: z.array(z.object({ variantId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).max(50),
  coupon: z.string().max(40).nullable().optional(),
  shipping: z.string().max(40).nullable().optional(),
  giftWrap: z.boolean().optional(),
});

/** Authoritative server-side totals for the cart & checkout (coupon, shipping, stock). */
export async function POST(req: NextRequest) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const q = await quote(parsed.data.cart, { coupon: parsed.data.coupon, shipping: parsed.data.shipping, giftWrap: parsed.data.giftWrap });
  return NextResponse.json(q);
}
