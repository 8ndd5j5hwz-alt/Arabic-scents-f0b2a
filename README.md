# ARABIC SCENTS — العطور العربية

Bilingual (English / Arabic RTL) luxury perfume store with a real-time 3D hero, 3D product viewer, full e-commerce flow and an admin dashboard.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · three.js + React Three Fiber + drei · GSAP · Motion · Lenis · Drizzle ORM on PostgreSQL (PGlite locally) · jose + bcrypt auth.

---

## 1. Run locally

```bash
npm install
cp .env.example .env.local          # set ADMIN_EMAIL / ADMIN_PASSWORD at least
npm run db:setup                    # migrations + starter content + 100-product catalogue + admin user
npm run dev                         # http://localhost:3000  ·  admin: /admin
```

With no `DATABASE_URL` the app uses an embedded PGlite database in `./.data/` (one process at a time; stop `npm run dev` before running `db:setup`).

Useful scripts: `npm run build`, `npm run lint`, `npm run typecheck`, `npm run db:generate` (after editing `src/lib/db/schema.ts`).

Graphics tier can be forced for testing with `?gfx=high`, `?gfx=low` or `?gfx=none` (static fallback, as used without WebGL).

## 2. Deploy

### One-click on Render (sign in with GitHub)

Open https://render.com/deploy?repo=https://github.com/8ndd5j5hwz-alt/Arabic-scents , enter `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then Deploy Blueprint. `render.yaml` creates a free Postgres database and the web service; the database is prepared on start. (Render's free Postgres expires after 30 days — upgrade or move to Neon for production.)


### Quick preview on Vercel (about 5 minutes)

1. vercel.com → Add New → Project → import the `Arabic-scents` GitHub repo.
2. Before deploying, open Environment Variables and add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters).
3. Deploy once (it stops and asks for a database), then Storage → Create → Neon Postgres → connect to the project, and Redeploy.
   The `vercel-build` script creates the tables, the catalogue and the admin account automatically.

Uploads from the admin need Supabase Storage on Vercel (below); everything else works in the preview.

### Full production setup

Recommended: **Vercel + Neon (or Supabase) Postgres + Supabase Storage** for uploads.

1. Create a Postgres database and copy its connection string.
2. Create a Supabase Storage bucket called `media` (public read).
3. In the host, set the variables from `.env.example`: `DATABASE_URL`, `AUTH_SECRET` (`openssl rand -base64 48`), `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`, `NEXT_PUBLIC_MEDIA_HOST`, optionally `NEXT_PUBLIC_GTM_ID`.
4. Initialise the database once from your machine: `DATABASE_URL=… ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run db:setup`.
5. Deploy (`npm run build` / `npm start` on any Node 20+ host, or push to Vercel).
6. Sign in at `/admin`, set prices, stock, shipping rates, contact details and currency.

On a single VPS (no Supabase) uploads are written to `public/uploads/` — keep that folder on persistent disk.

## 3. Content & assets

| What | Where |
| --- | --- |
| Product photos (from the two archive zips) | copy to `public/assets/products/NNN/NNN_01.jpg` … then `npm run db:setup` (attaches them to products that have none) — or upload per product in Admin |
| 3D bottle models | Admin → product → upload `.glb` (≤ 40 MB, Draco/meshopt compressed recommended). Without one, an illustrative procedural bottle is shown and labelled as such |
| Hero / campaign / collection films | Admin → Banners & videos / Collections (MP4 + WebM + poster). Without a film, a labelled procedural scene is shown |
| Editorial pages, FAQ, policies | Admin → Editorial pages (EN + AR). Policy pages ship as DRAFT and must be reviewed |
| Brand marks | `public/assets/brand/` (from the Brand Identity PDF) |
| Catalogue source | `data/catalog/` (`scripts/catalog_to_json.py` converts the spreadsheet to `catalog.json`) |

Re-running `db:setup` never overwrites admin edits, prices or stock. `CATALOG_OVERWRITE=1` re-applies catalogue text deliberately.

## 4. Commerce rules

* Prices are stored per size in minor units; a size without a price shows “Price coming soon” and cannot be bought.
* Totals, coupons, shipping and stock are always recalculated on the server (`src/lib/pricing.ts`, `src/lib/actions/checkout.ts`); stock is decremented in a transaction and returned when an order is cancelled with “restock”.
* Payment: cash on delivery is live. The card gateway is a prepared integration point in `src/lib/payments.ts` (Stripe / Checkout.com / Tap / PayTabs / Paymob) — to be connected once merchant credentials exist.
* Reviews are only published after moderation; there is no seeded or invented review content.

## 5. Roles

* `admin` — everything (orders, customers, coupons, shipping, settings, deletes).
* `editor` — catalogue, collections, brands, banners, editorial content, review moderation.
* `customer` — storefront account and order history.

## 6. Structure

```
src/app/[lang]/…      storefront (en, ar)        src/app/admin/…        dashboard
src/app/api/…         search, quick view, quote   src/lib/actions/…      server actions
src/components/three  3D scenes                   src/lib/db             schema, client, seed data
src/lib/i18n          dictionaries                scripts/               db setup, catalogue import
```

## Netlify preview (no database, free, no card)

1. Open https://app.netlify.com/start/deploy?repository=https://github.com/8ndd5j5hwz-alt/Arabic-scents and sign in with GitHub, then tap Deploy.
2. With no `DATABASE_URL`, the site runs in **preview mode**: it loads the bundled snapshot `data/preview-db.tar.gz` into an in-memory PGlite. Orders and admin edits are NOT kept (they reset when the function restarts). A banner says so.
3. To go live, set `DATABASE_URL` (e.g. a free Neon Postgres), `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL` in Netlify env vars and redeploy; run `npm run db:setup` once against that database.
4. Rebuild the snapshot after catalogue changes: `ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:snapshot`.

## Cloudflare Pages (free, static)

Connect the repository in Cloudflare → Workers & Pages → Create → Pages → Connect to Git, then:
- Framework preset: **None**
- Build command: `npm run build:cf`
- Build output directory: `out`

`build:cf` builds Next.js, crawls every page against the bundled preview database into `./out`, and adds `_worker.js`
(search, wishlist, quick view and filter pages). The static site has no admin and no checkout; prices and orders need the
server version with a real Postgres.
