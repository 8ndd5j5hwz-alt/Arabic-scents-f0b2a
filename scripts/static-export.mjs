// Static export for Cloudflare Pages (free plan, no server).
// 1. Expects `next build` to have run with STATIC_EXPORT=1.
// 2. Starts the built app on the bundled preview database, crawls every page (including filter
//    and pagination links) and writes the HTML into ./out, plus the JSON the worker needs.
// 3. Copies /_next/static and /public, and the Pages worker (scripts/cloudflare/_worker.js).
import { spawn } from "node:child_process";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const PORT = Number(process.env.EXPORT_PORT || 4588);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUT = "out";
const MAX_PAGES = Number(process.env.EXPORT_MAX_PAGES || 4000);

function qKey(search) {
  const p = new URLSearchParams(search);
  p.delete("_rsc");
  const pairs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  if (!pairs.length) return "";
  const str = new URLSearchParams(pairs).toString();
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return "q" + h.toString(16);
}

async function waitUp() {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`${ORIGIN}/ar`, { redirect: "manual" });
      if (r.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("server did not start");
}

async function save(file, body) {
  await mkdir(join(file, ".."), { recursive: true });
  await writeFile(file, body);
}

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  env: { ...process.env, PREVIEW_DB: "1", DATABASE_URL: "", POSTGRES_URL: "", NETLIFY: "", VERCEL: "" },
  stdio: ["ignore", "inherit", "inherit"],
});

try {
  await waitUp();
  await rm(OUT, { recursive: true, force: true });

  const seen = new Set();
  const queue = ["/ar", "/en"];
  const sm = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
  for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    try {
      queue.push(new URL(m[1]).pathname);
    } catch {}
  }
  for (const l of ["ar", "en"]) for (const p of ["cart", "checkout", "wishlist", "search", "contact", "faq", "privacy", "terms", "shipping-returns", "art-of-oud", "about", "shop", "collections", "houses", "account"]) queue.push(`/${l}/${p}`);

  // Filter pages reached through the router (not plain links): seed every single-filter page.
  const cat0 = await (await fetch(`${ORIGIN}/api/catalog?lang=en`)).json();
  const sorts = ["featured", "newest", "price-asc", "price-desc", "name"];
  for (const l of ["ar", "en"]) {
    for (const [k, vals] of Object.entries(cat0.facets)) for (const v of vals) queue.push(`/${l}/shop?${new URLSearchParams({ [k]: v })}`);
    for (const s of sorts) queue.push(`/${l}/shop?sort=${s}`);
    for (const b of cat0.facets.brand) for (const v of cat0.facets.family) queue.push(`/${l}/houses/${b}?${new URLSearchParams({ family: v })}`);
    for (const c of cat0.facets.collection) for (const b of cat0.facets.brand) queue.push(`/${l}/collections/${c}?${new URLSearchParams({ brand: b })}`);
  }

  let pages = 0;
  while (queue.length && pages < MAX_PAGES) {
    const href = queue.shift();
    const u = new URL(href, ORIGIN);
    u.searchParams.delete("_rsc");
    const id = u.pathname + u.search;
    if (seen.has(id)) continue;
    seen.add(id);
    const r = await fetch(u, { redirect: "manual" });
    if (r.status !== 200 || !(r.headers.get("content-type") || "").includes("text/html")) continue;
    const html = await r.text();
    const dir = join(OUT, decodeURIComponent(u.pathname));
    const key = qKey(u.search);
    await save(key ? join(dir, "__q", key, "index.html") : join(dir, "index.html"), html);
    pages++;
    for (const m of html.matchAll(/href="(\/(?:ar|en)(?:\/[^"#]*)?)"/g)) {
      const next = new URL(m[1].replace(/&amp;/g, "&"), ORIGIN);
      // Follow plain pages and single-parameter query pages (filters, sort, pagination).
      if ([...next.searchParams.keys()].length > 2) continue;
      const nid = next.pathname + next.search;
      if (!seen.has(nid)) queue.push(nid);
    }
  }
  console.log(`✓ ${pages} pages`);

  // JSON for the Pages worker
  for (const l of ["ar", "en"]) {
    const cat = await (await fetch(`${ORIGIN}/api/catalog?lang=${l}`)).json();
    await save(join(OUT, "api", `catalog-${l}.json`), JSON.stringify(cat));
    for (const p of cat.items) {
      const d = await fetch(`${ORIGIN}/api/products/${p.slug}?lang=${l}`);
      if (d.ok) await save(join(OUT, "api", "product", `${p.slug}-${l}.json`), await d.text());
    }
  }
  for (const f of ["robots.txt", "sitemap.xml", "manifest.webmanifest"]) {
    const r = await fetch(`${ORIGIN}/${f}`);
    if (r.ok) await save(join(OUT, f), await r.text());
  }
  for (const f of ["icon", "apple-icon"]) {
    const r = await fetch(`${ORIGIN}/${f}`);
    if (r.ok) await save(join(OUT, f), Buffer.from(await r.arrayBuffer()));
  }

  await cp("public", OUT, { recursive: true });
  await cp(".next/static", join(OUT, "_next", "static"), { recursive: true });
  await cp("scripts/cloudflare/_worker.js", join(OUT, "_worker.js"));
  console.log("✓ static site written to ./out");
} finally {
  server.kill("SIGTERM");
}
