import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Classic request-time rendering: storefront data comes from the database on each request.
  cacheComponents: false,
  serverExternalPackages: ["@electric-sql/pglite"],
  // Ship the preview database snapshot and PGlite's runtime files with every server function.
  outputFileTracingIncludes: {
    "/**": ["./data/preview-db.tar.gz", "./node_modules/@electric-sql/pglite/dist/*.{wasm,data}"],
  },
  images: {
    // Static Cloudflare build: images are served as files, no optimisation server.
    unoptimized: process.env.STATIC_EXPORT === "1",
    formats: ["image/avif", "image/webp"],
    remotePatterns: process.env.NEXT_PUBLIC_MEDIA_HOST
      ? [{ protocol: "https", hostname: process.env.NEXT_PUBLIC_MEDIA_HOST }]
      : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: "60mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
