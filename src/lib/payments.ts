import "server-only";

/**
 * Payment provider registry.
 * Cash on delivery works out of the box. Online card payment is an integration point:
 * add an adapter here (Stripe, Tap, Checkout.com, PayTabs, HyperPay, Paymob…) once the
 * merchant account and credentials are available — see README "Payments".
 */
export type PaymentMethod = { code: "cod" | "card"; enabled: boolean };

export function paymentMethods(): PaymentMethod[] {
  return [
    { code: "cod", enabled: process.env.PAYMENT_COD_ENABLED !== "false" },
    { code: "card", enabled: false /* set true once a gateway adapter is implemented */ },
  ];
}

/** Called after an order is created. Returns a redirect URL for hosted payment pages, or null. */
export async function startPayment(method: PaymentMethod["code"], _order: { id: string; number: number; total: number; currency: string; email: string }) {
  if (method === "cod") return null;
  throw new Error("Online card payment is not configured yet");
}
