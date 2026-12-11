import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/*/checkout", "/*/account", "/*/cart"] }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
