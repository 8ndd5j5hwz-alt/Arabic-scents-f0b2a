/**
 * Analytics integration point. Events follow the GA4 e-commerce schema and are pushed to
 * `window.dataLayer` (Google Tag Manager) and `gtag` / `fbq` when those are installed.
 */
export type AnalyticsItem = { item_id: string; item_name: string; item_variant?: string; price?: number; quantity?: number };
type EventName =
  | "view_item"
  | "view_item_list"
  | "add_to_cart"
  | "remove_from_cart"
  | "add_to_wishlist"
  | "begin_checkout"
  | "purchase"
  | "search"
  | "sign_up"
  | "login"
  | "generate_lead";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function track(event: EventName, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ecommerce: params });
  window.gtag?.("event", event, params);
  if (process.env.NODE_ENV === "development") console.debug("[analytics]", event, params);
}
