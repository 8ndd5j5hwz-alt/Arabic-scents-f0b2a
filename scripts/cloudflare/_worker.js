// Cloudflare Pages worker for the static build of ARABIC SCENTS.
// Serves pre-rendered pages, answers the small JSON APIs from the exported catalogue,
// and maps query-string pages (filters, pagination) to their pre-rendered copies.
const LOCALES = ["ar", "en"];

/** Stable short key for a query string (shared with scripts/static-export.mjs). */
export function qKey(search) {
  const p = new URLSearchParams(search);
  p.delete("_rsc");
  const pairs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  if (!pairs.length) return "";
  const str = new URLSearchParams(pairs).toString();
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return "q" + h.toString(16);
}

async function catalog(env, origin, lang) {
  const r = await env.ASSETS.fetch(new Request(`${origin}/api/catalog-${lang === "en" ? "en" : "ar"}.json`));
  return r.ok ? (await r.json()).items : [];
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const lang = url.searchParams.get("lang");

    if (path === "/api/search") {
      const q = (url.searchParams.get("q") || "").trim().toLowerCase();
      if (q.length < 2) return json({ items: [] });
      const all = await catalog(env, url.origin, lang);
      const hit = all.filter((p) => [p.name, p.nameAlt, p.brand, p.family, p.subtitle].join(" ").toLowerCase().includes(q));
      return json({ items: hit.slice(0, 12), total: hit.length });
    }
    if (path === "/api/products") {
      const ids = (url.searchParams.get("ids") || "").split(",");
      const all = await catalog(env, url.origin, lang);
      return json({ items: all.filter((p) => ids.includes(p.id)) });
    }
    const m = path.match(/^\/api\/products\/([a-z0-9-]+)$/);
    if (m) {
      const r = await env.ASSETS.fetch(new Request(`${url.origin}/api/product/${m[1]}-${lang === "en" ? "en" : "ar"}.json`));
      return r.ok ? json(await r.json()) : json({ error: "not_found" }, 404);
    }
    if (path.startsWith("/api/") || path.startsWith("/admin")) return json({ error: "not_available_in_static_preview" }, 404);

    // Client-side navigation asks for React Server Component payloads; answering 404 makes the
    // router fall back to a normal page load of the pre-rendered HTML.
    if (request.headers.get("RSC") === "1") return new Response("", { status: 404 });

    if (path === "/" || !LOCALES.includes(path.split("/")[1]) && !path.includes(".") && !path.startsWith("/_next")) {
      const accept = request.headers.get("accept-language") || "";
      const saved = (request.headers.get("cookie") || "").match(/as_locale=(ar|en)/)?.[1];
      const loc = saved || (/^en\b/i.test(accept) ? "en" : "ar");
      return Response.redirect(`${url.origin}/${loc}${path === "/" ? "" : path}${url.search}`, 302);
    }

    const key = qKey(url.search);
    if (key) {
      const r = await env.ASSETS.fetch(new Request(`${url.origin}${path.replace(/\/$/, "")}/__q/${key}/`));
      if (r.ok) return new Response(r.body, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
    }
    // Serve directory pages without the trailing-slash redirect, so URLs stay exactly as the app links them.
    if (!path.endsWith("/") && !path.split("/").pop().includes(".") && !path.startsWith("/_next")) {
      const r = await env.ASSETS.fetch(new Request(`${url.origin}${path}/`, request));
      if (r.status === 200) return new Response(r.body, { status: 200, headers: r.headers });
    }
    return env.ASSETS.fetch(request);
  },
};
