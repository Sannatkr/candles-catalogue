# Sugandha Candles — project context

> Working context for whoever (human or AI) picks this up next.
> **Keep this file current. Update the Changelog at the bottom on every change, big or small.**

Last updated: 2026-08-31 · **LIVE in production** (see Status section below)

---

## The one big thing to understand

This started life as a **catalogue** — a link you send a client, showing the range with
photos, sizes and price slabs. No cart, no checkout, no accounts.

It is now a **full online shop**, live and taking real money: cart, checkout, Razorpay,
customer accounts, courier shipments, bulk slabs. All of it is **pushed and
deployed** at **sugandhacandles.com**.

`README.md` still describes the old catalogue and is **stale** — it has not been rewritten.
Trust this file and the code, not the README.

---

## Where the code stands right now (git)

- Branch `main`, pushed, in sync with `origin/main`. **Vercel auto-deploys every push**, so
  anything committed here is live within a couple of minutes.
- The working tree is normally clean. There is no "unpushed shop work" any more — that note
  described the pre-launch state and no longer applies.
- Content (products, collections, settings, the bulk ladder) lives in **Supabase**, not in the
  repo. Changing it does not need a deploy; changing `seed.ts` does nothing in production,
  because that is only the fallback for when Supabase is unconfigured.

---

## Tech stack

- **Next.js 16** (App Router, React 19) — note: this Next version has breaking changes vs
  older ones; see `AGENTS.md`. Read `node_modules/next/dist/docs/` before writing Next code.
- **TypeScript**, **Tailwind CSS v4**.
- **Supabase** — Postgres + Auth + Storage (product images). Publishable/anon key on the
  client; service-role key server-only.
- **Razorpay** — payments (two ways, see below).
- **PostHog** — optional analytics (no key = nothing loads).
- **Resend** — planned for order-confirmation emails (in `.env.example`, **not wired in
  code yet**). OTP login emails come from Supabase's own SMTP, not Resend.
- Hosting target: **Vercel**. DB: **Supabase**. Deploy-once model (content edits are live
  instantly via the admin; no redeploy needed for data).

---

## How the app is laid out

### Public site — `src/app/(site)/`
`page.tsx` (home), `products/`, `products/[slug]/`, `collections/`, `collections/[slug]/`,
`terms/`, and the new `cart/`, `checkout/`, `orders/[id]/` (receipt), `account/` +
`account/login/`.

### Admin — `src/app/admin/`
Behind login. `(dash)/` has: `orders/` (new), `bookings/` (now labelled **Enquiries**),
`revenue/`, `products/`, `collections/`, `settings/`. Guarded by `src/proxy.ts`
(middleware) which now checks **admin**, not just "logged in".

### Data layer — `src/lib/`
- `data.ts` — reads catalogue (collections, products, settings) from Supabase, falls back
  to `seed.ts` sample data when Supabase isn't configured, so the site never looks empty.
- `types.ts` — the domain types (`Product`, `Collection`, `SiteSettings`, `Booking`, …).
- `supabase/` — `client.ts`, `server.ts`, `config.ts` (`isSupabaseConfigured` gate).

---

## Two separate flows: Enquiries vs Orders

This is the core mental model. They are **two different tables** on purpose.

| | **Bookings / Enquiries** | **Orders** |
|---|---|---|
| Table | `bookings` | `orders` |
| Meaning | Someone *asked* — bulk quote, custom fragrance, waitlist. **No money committed.** | Someone *paid*. A real parcel to pack and ship. |
| Entry point | Enquiry form / `enquiry-dialog.tsx` | Cart → checkout → Razorpay |
| Admin screen | "Enquiries" | "Orders" |

An enquiry can sit open for a week and come to nothing; an order is a promise with money
behind it. Keeping them apart means no screen has to ask "which kind of row is this?".

---

## Pricing model (`src/lib/pricing.ts`)

Rewritten 2026-09-09. Bulk slabs are back, but nothing like the old per-candle price lists.

- **One ladder for the whole shop, as percentages.** `settings.bulkTiers` — **10+ / 25+ /
  50+ / 100+ / 200+ at 3 / 5 / 8 / 12 / 15% off**, edited in **Settings → Bulk pricing** (five
  rows), no migration needed to change them. `DEFAULT_BULK_TIERS` in `pricing.ts` is the
  fallback. The ladder opens at **ten** because ten is also where the big pieces stop being a
  checkout — so on a peacock urli every rung reads *On enquiry*, which is the intent.
- **Volume, not graduated.** Reaching a rung reprices the whole line: 50 pieces are all at
  the 50+ rate. It is the version a buyer can do in their head.
- **Rounded to the rupee, deliberately NOT charm-priced to a 9.** Snapping ₹75 down to ₹69
  on a ₹79 candle gives away 13% where 5% was promised, and it collapsed three rungs onto
  the same number. Bulk rates are quotation numbers, not shelf prices.
- **`bulk_pricing` per candle** (migration 024). True everywhere except the five mithai
  candles sold in sets of ten — they are already at a bulk price and stay fixed.
- **Every candle has its own ceiling**: `products.max_qty`, set in migration 024 in three
  groups. **Big or dear — a dish 13 cm (5 in) or wider, or anything over ₹399 — stops at 9**,
  so the button changes at ten (peacock urlis, the rangoli sets, the 6-inch bowls, the mogra
  bowl, the brass tin: nine of those, then we quote). **Everything else stops at 50**, except
  the rasmalai cup at 100. **The mithai sets have no ceiling at all** (100000) — any number
  can be bought straight off the site. Past the ceiling there is no checkout, only the bulk
  enquiry form. 0 in the column means "not set" and falls back to `MAX_ONLINE_QTY = 100`.
- The product page shows the **whole ladder including the rungs this candle cannot reach**,
  greyed and marked *On enquiry*. A peacock urli that stops at 7 in a parcel should still
  tell the buyer the rate keeps falling — that is what the enquiry form is for.
- **Sets** — `products.min_qty` (migration 023), `minQtyOf()`. 1 for nearly everything;
  **10 for the five mithai candles**. The product page starts at one set, the −/+ buttons
  step by a set, anything below a set is refused, but **any number above it can be typed**
  (35 is fine). The cart line carries `minQty`; stepping below the set removes the line.
- Helpers: `unitPriceAt()`, `slabsFor()`, `tierAt()`, `maxQtyOf()`, `freeShipQtyOf()`,
  `minQtyOf()`, `singlePrice()`, `clampQty(raw, minQty, maxQty)`, `normaliseTiers()`.

## Bulk enquiries (`src/lib/bulk.ts`, `src/components/bulk-enquiry-dialog.tsx`)

- **The bulk button is a form now, not an Instagram link** (2026-09-09). "DM for price"
  trained the inbox to fill with one-word messages; the form asks the two questions that
  make a quote possible — which candles, how many — where the buyer is already looking at
  the range.
- Two steps: a **picker** (photograph, name, price, tap to select, a quantity stepper on
  each, search box, running total) then **details** (name, phone *or* Instagram, pincode
  with lookup, fragrance at 50+, one free-text line). Saves to `bookings` with a multi-line
  `items` array (migration 011), then offers the Instagram paste as a *follow-up*.
- The catalogue is fetched on open (`bulkCatalogue()`), not shipped with every page.
- Reached from: the floating **Bulk enquiry** pill (site layout, not on `/cart` or
  `/checkout`), **"Buying in bulk? Get a quote"** under Add to bag, the over-ceiling **"Get
  a quote for N pieces"** button, and the home-page banner. `enquiry-dialog.tsx` (the old
  single-candle version) is gone.

## Shipping (`src/lib/shipping.ts`)

**Two ways to get free delivery, and they are deliberately different.**

1. **Retail rule (unchanged):** FLAT **₹89**, free over a subtotal (**₹2000**) — but only
   while the parcel stays under a weight cap (**2 kg**), so a heavy urli order never ships
   free. `ShippingConfig = { flatFee, freeOverSubtotal, freeUnderGrams }`, editable in
   **Settings → Delivery**.
2. **Bulk rule (built 2026-09-09, currently OFF):** one design reaching its own
   `free_ship_qty` ships the whole order free, **whatever it weighs**. Migration 024 sets it
   to **0 on every candle**, so nothing earns it today — the owner's call, taken after seeing
   that 50 lotus diyas is ~36 kg of freight given away. The machinery is in the code, in the
   server, and in the admin, so switching it on is a number in one box (**Products → the
   candle → Free delivery from**) with no migration and no deploy. Free delivery and the
   ceiling are **separate settings**: a candle can stop selling online at 9 and still ship
   free at 200 on a quote.
- `freeShipEarned(lines)` decides rule 2; `shippingCost(config, {grams, subtotal,
  freeByQty})` is the one calculator, used by cart-view, checkout-form and `startCheckout`
  (the server authority, which recomputes it from the catalogue).
- Each product still carries a **pack weight (g)** — the courier's chargeable weight once
  boxed (`products.pack_weight_grams`, migration 017; auto-estimated from size when 0 via
  `packGramsOf`/`estimatePackGrams`). Drives rule 1's weight guard AND the RapidShyp weight.

---

## Cart (`src/lib/cart.tsx`)

- Lives in **localStorage only** (`sugandha.cart.v1`), not the DB — no account needed to
  shop, survives closing the tab, syncs across tabs.
- Read via `useSyncExternalStore` (no empty-cart flash, no mount cascade).
- Enforces each line's **own** ceiling client-side (`maxQty` on the line), but every cap and
  every price is **re-enforced server-side** at checkout because a localStorage cart is "a
  wish, not a quote".
- A line stores `basePrice`, **not** the price paid. The slab rate is derived on every read
  from the live ladder (`ShopConfigProvider` → `useBulkTiers`), so a stale price cannot
  survive a change to the slabs in an open tab. Old v1 lines with `unitPrice` and no
  `basePrice` are read as base prices, so nobody's bag is emptied by the upgrade.

---

## Checkout & payments (`src/lib/orders.ts`, `src/lib/payments/razorpay.ts`)

There are **two payment paths** — don't confuse them:

1. **Retail checkout (new shop)** — `orders.ts`:
   - Browser sends only slugs + quantities. **Every price is re-looked-up server-side**
     from the catalogue. Never trust the cart's prices.
   - Flow: `startCheckout()` creates a Razorpay order + inserts an `orders` row
     (`status: 'pending'`) → Razorpay Checkout in browser → `confirmPayment()` verifies the
     `order_id|payment_id` HMAC signature and promotes the row to `paid` using the
     **service-role** key (a buyer must never mark their own order paid).
   - `abandonOrder()` marks walked-away attempts `failed` so the admin list isn't full of
     ghosts. Order reference format: `SC-XXXXXX` (unambiguous alphabet, sayable aloud).
   - Receipt page re-reads via `order_receipt(p_id, p_reference)` RPC — needs **both** id
     and reference; returns only what's already on the buyer's receipt.
   - On paid, `confirmPayment` also **auto-creates a RapidShyp shipment** (`src/lib/rapidshyp.ts`,
     `POST …/create_order`, header `rapidshyp-token`, PREPAID) — best-effort, idempotent,
     **live-mode only** (skipped while on `rzp_test_` keys), stores `orders.rapidshyp_order_id`.

2. **Payment links (older, for bookings)** — `razorpay.ts` + `api/razorpay/webhook/route.ts`:
   - Admin generates a Razorpay **payment link** for a booking; the **webhook** marks that
     booking `paid` on `payment_link.paid`. Signature-verified.

Both paths verify Razorpay signatures with HMAC + `timingSafeEqual`. Never act on a
Razorpay callback body before it verifies.

---

## Customer accounts (`src/lib/account.ts`)

- **Passwordless.** One-time code (OTP) to the buyer's email via Supabase Auth. No
  passwords stored, no reset flow, nothing worth stealing.
- Sign-up and sign-in are the **same act** — `signInWithOtp({ shouldCreateUser: true })`.
- **`claim_my_orders()`** — the clever bit: an order already carries the email it was
  placed with. On first login with that address, all past guest orders attach to the new
  account automatically. Runs on every `/account` visit (cheap + idempotent).
- Customers can **read** their own orders/bookings; never update or delete (that stays a
  conversation with the owner).

---

## Admin vs "logged in" (`src/lib/admin/is-admin.ts`, `supabase/014`)

- Once customers can log in, "authenticated" no longer means "admin". `014-admin-lockdown.sql`
  introduces an `admins` table + `is_admin()` SQL function, and rewrites every RLS policy
  to require `is_admin()` for admin actions.
- **Fail-open quirk (intentional):** if `is_admin()` doesn't exist yet (migration 014 not
  run — PostgREST code `PGRST202`), `checkIsAdmin` returns `true`. Reason: before 014, the
  only people who could log in are hand-created admins, so failing closed would lock the
  owner out. After 014 runs, this branch is unreachable and everything fails closed.
  `isLockdownPending()` drives an admin warning so this is never silent.

---

---

## SEO — state, decisions, and what NOT to do

Added 2026-08-31. The domain went live 2026-08-30, so everything here is early-days.

### What is in place

- `src/app/robots.ts` — blocks `/admin`, `/cart`, `/checkout`, `/orders/`, `/account`; declares the sitemap. **A second rule allows `Storebot-Google` through the cart and checkout** — StoreBot walks the whole buying flow to confirm a listed product can really be bought, and blocking it makes Merchant Center disable the products it could not verify.
- `src/app/sitemap.ts` — generated from the live catalogue (32 URLs), so a candle added in the admin needs no code edit. **Deliberately no `priority`, `changeFrequency` or `lastModified`**: Google's docs say it ignores the first two, and uses `lastModified` only when "consistently and verifiably accurate" — stamping every URL with today's date on every rebuild teaches it to ignore ours. Put `lastModified` back if/when the catalogue carries a real `updated_at`.
- `src/lib/schema.ts` — `Product` + `Offer` + `BreadcrumbList` on product pages, `Organization` on home. **Two rules hold here:** everything marked up must be *visible on the page it describes*, and **nothing is invented** — there is deliberately no `aggregateRating` because there are no reviews yet, and fabricating stars is both a Google violation and a misleading advertisement under Indian consumer law.
- Per-route canonicals via `alternates.canonical` in each page's metadata.

### The canonical trap — do not repeat this

`alternates.canonical` set on the **root layout is inherited by every page**. It was briefly set to `"/"`, which made every product and collection page declare the home page as its canonical — an instruction to Google to index none of them. Fixed in `ba9b342`; the root layout now carries a comment saying why it must stay absent. **Never set a canonical on the root layout.**

### Strategy decided (research-backed, 2026-08-31)

**Do not build a conventional blog.** The best evidence (a randomised study, 1,065 users, AI Overviews hidden in real time) puts outbound click loss at **−38%** with an AI Overview present, and that loss is concentrated on **informational** queries — 99.2% of AIO-triggering keywords in one large sample were informational. "What is soy wax" content is now answered by Google without a click.

**Build occasion collection pages instead.** Semrush (600K keywords) found AIO presence on *commercial* queries up **+71%** while *transactional* queries fell **5%** — Google is retreating at the point of purchase. A collection page is the same writing effort but purchasable. Priority pages: **Diwali Gifting, Return Gifts & Bulk, Corporate Gifting, Wedding & Event Decor, Pooja Room, Under ₹200**. Only one collection (`festive-candles`) exists today, and **the bulk price tiers (10/25/50/100) — a real differentiator — are mentioned on no page at all.**

**Highest-ROI action is not SEO: Google Merchant Center free listings.** Free placement in Shopping, Images, Lens and now AI surfaces *including India*, and crucially **feed inclusion does not depend on domain authority** — a shortcut past the exact problem a new domain has. Blocked on two missing pages: **a return policy and a contact page**.

**Timeline, honestly:** branded queries only for months 1–3; long-tail product terms 3–6; gifting terms contestable 6–12. **SEO will not deliver Diwali 2026** — Instagram and Merchant Center will. Build the SEO base now because it compounds, but do not let it displace what works this season.

### Explicitly skip

- **FAQPage schema** — Google stopped showing FAQ rich results **7 May 2026**. **HowTo** likewise retired. Any advice recommending these is from a stale playbook.
- **Informational blog posts** — AI Overview fodder.
- `ItemList`/carousel markup on collections (unsupported for Product), meta keywords, directory submissions, paid links (an explicit spam violation), city-permutation landing pages (doorway pages), chasing a 100 Lighthouse score.

### Open, in rough priority order

1. **Verify the domain in Google Search Console — do this first.** 16-month retention and **no backfill**: it collects from the day you verify, so every day of delay is keyword data lost permanently. Use **DNS TXT at GoDaddy → Domain property**, then query as `sc-domain:sugandhacandles.com`.
2. **OG images.** `openGraph` is set with **no image**, so every WhatsApp and Instagram share renders a blank card. For an Instagram-led brand this is likely the single highest-value item on the list. `opengraph-image.tsx` at root, plus per-product from the product photo.
3. `/shipping-returns`, `/contact`, `/about` — Merchant Center prerequisites and trust signals; `/about` is where the "poured by hand in Greater Noida" story belongs.
4. Enrol in Merchant Center, enable free listings.
5. Enrich `Organization` with `logo`, `email`, `telephone`, `address`, and `hasMerchantReturnPolicy` once the policy page exists.
6. Build the 4–6 occasion collections.
7. Add `BreadcrumbList` to collection pages.
8. Month 2–3: read real Search Console queries and build the keyword map from impressions rather than guesswork.
9. A review mechanism — real reviews legitimately unlock `AggregateRating` on **Product** (the self-serving-review ban covers `Organization`/`LocalBusiness`, **not** first-party product reviews).

### If a content skill is built later

Guardrails that keep it the right side of Google's **scaled content abuse** policy (which is behaviour-based, not tool-based — AI-written content is explicitly allowed): a **finite** list of ~12 occasion pages then it stops; **refuses to draft** without a first-party input (a real photo, customer story, price or constraint); links to **≥3 real products** from the live catalogue; **mandatory owner review** adding at least one fact only she knows; a disclosure line; **one page per fortnight maximum**; measure at 90 days and stop writing what earns no impressions.

### Search Console API, when it is wired up

Free. **Use a service account**, not OAuth — an OAuth consent screen left in "Testing" expires refresh tokens after 7 days and silently breaks the job. Create the service account in Google Cloud, enable the Search Console API, download the JSON key (**keep it out of the repo**, `chmod 600`), then add its `client_email` as a user in Search Console → Settings → Users and permissions. Scope `webmasters.readonly`. Endpoint `POST https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query`. Data lags **2–3 days**; quotas are irrelevant at this size.

**The blind spot to design around:** Google **anonymises low-volume queries** — they are absent from query-dimension results but still counted in totals, and for a small site that can be **30–50%+ of clicks**. Never compute totals from a query-dimension pull, and never assume the visible queries are the whole picture. Clicks/impressions/queries live **only in Search Console**; GA4 has none of them (it covers what happens after the click).

---

## Supabase migrations

Run in `Supabase → SQL Editor`. All are idempotent (safe to run twice). `schema.sql` is the
base; then numbered updates in order. **013 → 014 → 015 order matters; 016–018 are independent.**

- `013-orders.sql` — the `orders` table, RLS, `order_receipt()` RPC.
- `014-admin-lockdown.sql` — `admins` table + `is_admin()`; **must run before any customer
  login is switched on**, or customers could read every order/address.
- `015-customer-accounts.sql` — `user_id` on orders/bookings, `claim_my_orders()`, per-user
  read policies. **Run 014 before 015.**
- `016-refunded-status.sql` — adds `'refunded'` to the orders status check. **Needed or the
  ⋯ "Refunded" action silently no-ops.**
- `017-shipping.sql` — adds `products.pack_weight_grams` + back-fills estimates. **Needed or
  saving a product in the admin errors on the missing column** (storefront falls back to
  live estimates meanwhile).
- `018-rapidshyp.sql` — adds `orders.rapidshyp_order_id`.
- `019-booking-shipping.sql` — adds `bookings.address` + `bookings.rapidshyp_order_id` (for
  hand-shipping enquiries).
- `020-scripts.sql` — the `reel_scripts` table (admin-only RLS) **plus the first five reel
  scripts seeded** with their posting slots.
- `021-free-gift.sql` — adds `products.gift_eligible`. **The free-candle offer it fed was
  retired on 2026-09-09**; the column is left in place (harmless, unread) rather than dropped.
- `023-one-price-and-sets.sql` — adds `products.min_qty` (default 1) **and inserts the five
  mithai candles** (laddoo, modak, jalebi, imriti, gujiya) with `min_qty = 10`. **Until it
  runs, saving a candle in the admin errors on the missing column, and the mithai are not on
  the site at all.** Re-running only re-asserts `min_qty`, so admin edits survive.
- `024-bulk-slabs-and-caps.sql` — adds `products.max_qty` (per-candle online ceiling, set by
  size), `products.free_ship_qty` (`least(50, max_qty)`) and `products.bulk_pricing` (false
  for the set-of-ten mithai). **Until it runs, every candle falls back to the site-wide
  ceiling of 100, no candle earns free delivery by quantity, and saving a candle in the admin
  errors on the missing columns.** Safe to re-run: 0 means "never set" and the backfill only
  touches rows still at 0, so admin edits survive.
- **`scratchpad/repricing.sql`** (not a migration, run once) — the gentle-tier + heavy-bump
  repricing of all 27 products.

**ALL migrations 013–019 confirmed applied** (2026-08-27, verified via REST column/RPC probes:
`pack_weight_grams` populated, `orders.rapidshyp_order_id`, `bookings.address` +
`bookings.rapidshyp_order_id`, `is_admin` RPC). Repricing v2 applied to all 27 products.

---

## Environment variables (`.env.example`)

Local: copy `.env.example` → `.env.local`. Vercel: set the same in project env.

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase API.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` — payments
  (secret server-only; the public key id is needed in the browser for Checkout).
- `RAZORPAY_WEBHOOK_SECRET` — verifies webhook callbacks.
- `SUPABASE_SERVICE_ROLE_KEY` — **server-only**, bypasses RLS. Used to mark orders/bookings
  paid after signature verification. Never expose to the browser.
- `RAPIDSHYP_API_KEY` — **set** (this session). Auto-creates a courier shipment on paid
  orders.
- `RAPIDSHYP_PICKUP_NAME` — the pickup location name from the RapidShyp portal. Should be
  **`Gaur City`** (their one verified pickup location, pincode 201301). **Set this in
  `.env.local`** — until it is, shipment creation is skipped. (Note: portal pincode 201301
  vs shop 201009 — unconfirmed which is right.)
- `RESEND_API_KEY` — order-confirmation emails (planned; not used in code yet).
- `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` — optional analytics.

Local `.env.local` this session: Supabase (URL + publishable + service-role), Razorpay
**TEST** keys (`rzp_test_`), `RAPIDSHYP_API_KEY`. Missing: `RAPIDSHYP_PICKUP_NAME`,
`RAZORPAY_WEBHOOK_SECRET`, PostHog.

---

## STATUS: LIVE IN PRODUCTION (as of 2026-08-28)

Deployed on Vercel at **candles-catalogue.vercel.app**, taking **real payments** (live
Razorpay keys in Vercel; local `.env.local` still has TEST keys). Repo:
`github.com/Sannatkr/candles-catalogue`, branch `main` (Vercel auto-deploys on push).

**Done & verified live:**
- All migrations **013–019 applied**; repricing v2 applied (gentle 10/25, ~25% at 50/100,
  charm-priced to ₹…9, MRPs above price).
- Razorpay **live keys** + **webhook** enabled (3 events; endpoint verified returning 401 on
  bad signature = configured correctly). Stuck-pending safety net active.
- **RapidShyp** configured (`RAPIDSHYP_PICKUP_NAME=Gaur City`); auto-shipment on paid orders.
- **Email/OTP working** via Brevo SMTP (login `b6f9f9001@smtp-brevo.com`; "Confirm email"
  turned OFF so OTP sends the code). Lands in inbox.
- A real **₹79 live test order** went through (SC-2NEJH6, Paid).

**Open / nice-to-have (not blocking):**
- **Order-confirmation email** to the buyer after paying — offered, not built (Brevo SMTP is
  ready for it). This is the main next feature the user was weighing.
- **Verify the live order created a RapidShyp shipment** — check its order-detail modal for a
  RapidShyp id (was the one un-run live path).
- **Delete the ₹79 test order** + refund it (Razorpay) + cancel its shipment (RapidShyp).
- **Custom domain** (`sugandhacandles.com`) → better email deliverability (DKIM) + branding.
- `README.md` still describes the old catalogue — rewrite eventually.
- Marketing: user is weighing Google Ads (advised against for low-AOV; Instagram/Meta Ads +
  Shopping feed + bundles instead). No conversion tag (Google/Meta pixel) on the site yet.

## Where to pick up (as of 2026-09-09)

The **Changelog** has the detail and the reasoning; the **SEO** section above is where the
next piece of work starts.

Recently shipped: the custom domain · **bulk slabs, per-candle ceilings, free delivery by
quantity and a real bulk enquiry form** (the free-candle offer was retired to make room) · a
**Scripts** section in the admin for reel writing · RapidShyp auto-approve · email required
at checkout · **SEO foundations** (canonicals, robots, sitemap, structured data).

**First:** run `supabase/024-bulk-slabs-and-caps.sql` in the SQL editor — nothing about the
ceilings works until it does, and saving a candle in the admin errors on the missing columns.
Then **check the ceilings it set** (admin → each candle): big-or-dear stops at 9, everything
else at 50, mithai unlimited. Free delivery by quantity is **off on every candle** and is a
separate box from the ceiling — put a number in it when you want to switch it on.

**Next, in order:** verify Search Console (urgent — no backfill), add OG images (every
WhatsApp share is a blank card today), write `/shipping-returns` + `/contact` + `/about`,
then Merchant Center. Reasoning for all of it is in the SEO section.

---

## Open questions / notes

- **Order confirmation emails**: `RESEND_API_KEY` is documented but **no Resend call exists
  in the code**. Either wire it up or remove the env line before launch.
- `README.md` describes the *old* catalogue ("No cart, no checkout"). Rewrite at launch.
- `CLAUDE.md` just points to `AGENTS.md` (Next.js 16 agent rules).

---

## Changelog

_Newest first. Add an entry for every change — one line is fine. Format: `YYYY-MM-DD — what changed`._

- 2026-12-17 — **First Christmas candles, and winter across the whole shop.** `supabase/037-christmas-candles.sql` adds 13 candles with home collection `winter-gifts` (keywords christmas / secret santa, so they sit in the Christmas tab): Snowy Tree Jar ₹449, Snow Reindeer Pair ₹349, Santa Trio ₹399, Christmas Bubble Set ₹449, Gnome Trio ₹399, Stocking & Gift Cup Duo ₹549, Reindeer Pair Gift Box ₹299, Red Santa ₹349, Snowman Trio ₹399, Frosted Tree Pair ₹349, Teal Tree ₹199, Santa Cup ₹299, Christmas Log Centrepiece ₹999. Prices are our placeholders (owner to adjust), MRP 0, bulk rungs −8/−13/−20/−27/−33% from 10 pcs, sizes and burn time 0 for the owner to fill, weights guessed for shipping. Photos: the owner's AirDrop (studio-style shots plus one real hand-held shot of the log tray), 1200×1500 WebP under `public/products/<slug>/`; wide shots are fitted on a blurred copy of themselves rather than cropped. `showcaseProducts` now puts a collection's own candles before `also_in` visitors, so the Winter Gifts banner shows Christmas candles. *Winter look:* `[data-season="winter"]` on the site layout (while `isWinter()`) swaps the cream tokens for a flat frost white (#f3f6f9; flat because a gradient showed a seam under the drifts and iOS ignores fixed backgrounds); `WinterSnow` (`winter-snow.tsx`) is one fixed 2D canvas of ice-blue flakes at three depths over every shop page (34 on phones, 70 on desktop, DPR ≤1.5, pauses when hidden, off under reduced motion, scroll lifts and the pointer pushes flakes); every dark banner gets CSS snow and a `SnowDrift` wave along its bottom edge. Not three.js: it would add a large bundle for the same effect.
- 2026-12-17 — **Christmas widened to a winter season (same branch, still NOT deployed; 036 rewritten, still not run).** *Collection:* `christmas` is now `winter-gifts` ("Winter Gifts", tagline "Christmas, New Year and Lohri"); `/collections/christmas` redirects there (`next.config.ts`, temporary, to `#christmas`). Its page has tabs (`season-sections.tsx`): All / Christmas & Secret Santa / New Year / Lohri & Sankranti, matched on product name + `keywords` (`inSection` in `occasions.ts`), each tab still grouped by budget; the hash (`#lohri`) makes a tab linkable, and an empty tab says what is coming and to DM "LOHRI". 036 tags the 16 picks `christmas gift`/`secret santa` and 8 of them `new year`; Lohri has none until those candles are listed (tag them `lohri` or `sankranti` and add `winter-gifts` to `also_in`). Bulk DM keyword is now GIFT. *Bar:* `winterMessage()` in `season.ts` switches by India date — order by 15 Dec → NCR until 22 Dec → "New Year and Lohri gifts" (order by 3 Jan, an assumed ten-day lead) → "Lohri and Sankranti gifts" to 14 Jan → generic winter to 20 Jan → gone. Midnight bar (#142033) with a gold snowflake. *Look:* while `isWinter()`, the home offer banner and the Winter Gifts banner get a cool blue wash, and the home banner a pure-CSS snowfall (`.snowfall` in globals.css: two tiled gradient layers, transform-only, faded out low, hidden under reduced motion); the banner's second button becomes "Winter gifts". Checkout, cart and admin untouched. Everything date-based is computed on the server, so it can lag a switch by the 1 h ISR window.
- 2026-12-09 — **Christmas & occasions (branch `christmas-occasions`, NOT deployed until Sannat says yes; SQL `036-christmas-and-occasions.sql` not run yet).** *Bar:* `SeasonBar` (`src/components/season-bar.tsx`, dates in `src/lib/season.ts`) sits above the header on every shop page: "order by 15 Dec" for pan-India until 15 Dec (India time), "Delhi NCR only, order by 22 Dec" from 16–22 Dec, gone from 23 Dec. Computed on the server, so it can lag a cut-off by the ISR window. Links to `/collections/christmas` once that collection exists, `/collections` until then. *Occasion collections:* `src/lib/occasions.ts` configures `christmas`, `wedding-return-gifts`, `wedding-decor`, `birthday` — a "Chat for bulk" strip (opens the bulk form, plus an Instagram DM button showing the reel keyword SANTA/SHAADI/DECOR/BDAY) and, for Christmas, budget groups (up to ₹299/₹499/₹999/₹1,000+, first band that fits). On those pages in-stock and home-collection candles sort first; `collageImages` now prefers a collection's own candles over `also_in` guests. 036 creates the four collections, fills them via `also_in` from in-stock candles (16/20/18/15), reorders tiles (Christmas 1 … Mithai 9), takes "Diwali" off the Festive and Mini Hampers tiles and the three-tier descriptions, and adds `bookings.arrived_via` + utm/fbclid/referrer/landing_path. *Tracking:* the bulk form now sends `getAttribution()` and `placeBulkEnquiry` stores it (falls back without the columns on PGRST204, like orders). Meta `Lead` now fires on a **sent** bulk enquiry (with its estimated value); opening any bulk form is a custom `BulkFormOpened`. Search chips "Christmas" and "Birthday" added. The Christmas candles themselves are not on the site — waiting on photos, prices, sizes, stock.

- 2026-10-23 — **Orders now record where the buyer came from, and Revenue shows it.** The Meta Pixel only reports to Meta, so `src/lib/attribution.tsx` (mounted in the root layout) remembers the first page of a visit — `utm_source/medium/campaign`, Meta's `fbclid`, the referring site, the landing path — in localStorage for a week (first touch wins; a tagged link always overrides). The checkout passes it to `startCheckout`, which classifies it in `src/lib/order-source.ts` (`meta_ads` = fbclid or a Meta source with a paid medium; `social` = Instagram/Facebook without paid tags; `google`; `other` = any other referrer or UTM; `direct`) and stores it in the seven columns from `supabase/033-order-source.sql`. If 033 has not been run the insert retries without those columns (PGRST204), so a sale never fails over bookkeeping. Admin: Revenue has a "Where website orders came from" section (`SourceBreakdown` in charts.tsx, count + ₹ per source), order rows show "· Meta ad" after the reference, and the order detail has a "Came from" line with the campaign. Ads should link to the site with `?utm_source=instagram&utm_medium=paid&utm_campaign=<name>`; without it, `fbclid` alone is the (slightly looser) signal. Bookings/enquiries are not attributed.
- 2026-10-23 — **Product photos now come from the site itself, not Supabase Storage.** Supabase's free plan allows 5 GB of cached egress a month and October hit 7.5 GB (grace period to 22 Nov 2026, then 402s): 46 product photos and 4 collection covers were served straight from Storage at ~370 KB each. They are now 1200×1500 WebP (~120 KB) under `public/products/<slug>/<slug>-N.webp`, served by Vercel like the older candles' photos; `supabase/032-local-product-images.sql` repoints `products.images` and `collections.cover_image` (the Storage copies are left in place, unused). The admin uploader (`image-uploader.tsx`) now shrinks every photo in the browser first via `src/lib/shrink-image.ts` (1200×1500 WebP, q0.8), so new uploads to Storage stay ~100 KB. `images.unoptimized` stays on. The Diwali price rise (+20–25% on every candle, `031-diwali-price-rise.sql`) was run the same day.
- 2026-10-20 — **New Three-Tier Pink Ombre Urli Candle (`three-tier-pink-ombre-urli-candle`, Festive, sort 12 after Mint & Marigold; every product from 12 up shifted +1 to make room).** Owner's photo (`products/three-tier-pink-ombre-urli-candle-1.jpg`), 5 in tall × 4.5 in wide (12.7 × 11.43 cm), copied from the Rose & Ruby row otherwise (₹649/779, same slabs). Rose & Ruby itself was briefly overwritten with this photo and then restored — its description is a rewrite in the sibling template, not the original wording. The six older three-tiers are now 7.5 in tall × 5.5 in wide (19.05 × 13.97 cm), measured by the owner.
- 2026-10-20 — **Three bigger hampers added to Mini Hampers, placed first (sort 46–48, before the 13 small boxes at 59+), inserted over REST.** Diwali Basket Hamper ₹1,029 (wooden basket with handle; two photos — with handle first, top-down second), Mithai Urli Candle Hamper ₹629, Flower Urli Candle Hamper ₹699. All fixed price: `bulk_pricing` false, `tier_prices` {}, MRP 0, max 50 online. Sizes 0 and weights (1500/650/650 g) are guesses for shipping until the owner measures; fragrances are our picks. Photos centre-cropped to 1200×1500 and uploaded as `products/{diwali-basket-hamper-1,-2,mithai-urli-candle-hamper-1,flower-urli-candle-hamper-1}.jpg`. Because the home collage takes a collection's first three candles, it now shows these three; the collection cover is the basket, and its tagline/description now cover hampers from ₹189 to ₹1,029.
- 2026-10-18 — **Admin made fast, and eight owner fixes.** *Speed:* `proxy.ts` and `requireAdmin` now verify the session JWT locally with `getClaims()` (ES256 key, cached JWKS) instead of a ~300 ms `getUser()` round trip, and `is_admin` is remembered per user for 5 min on the instance (`is-admin.ts`); the lockdown notice streams in its own Suspense so the shell never waits; `listOrders`/`listBookings`/`getProducts`/`getCollections`/`getSettings` are wrapped in React `cache()`. Orders, Enquiries and Revenue are split into an instant heading + a Suspense body keyed on the filter, with **skeleton loaders** (`skeleton.tsx`) in place of the spinner, a **top progress bar** (`top-progress.tsx`) and a pending dot in the nav. *Rows:* `row-menu.tsx` (portal menu) + transition-based `booking-row-actions`/`order-row-actions` — a press closes the menu, dims the row (`.row-busy`) or slides it out (`.row-leave`) before the server answers; `booking-row.tsx` is the enquiry `<tr>` as a client component. **Duplicate** in the enquiry menu (`cloneBooking`: same buyer and lines, status new, no paid_at/link/shipment) then opens the copy in the editor via `?edit=<id>`. *Forms:* `date-picker.tsx` (calendar popover, Today/Clear, hidden input) replaces every `type=date`; Revenue got **Today/Yesterday** presets; `candle-picker.tsx` is a searchable picker with photos and prices plus a **Custom candle** option (`createBooking` accepts name-only lines, slugified like the editor); the Add-booking form has an **Address** box and the **pincode fills City/State** (`pincode-fill.tsx`, also in the editor). *Storefront:* offer banner's "Shop the range" → **Collections**; the collections grid now sits straight under the banner, each a **3-photo collage** of its own candles (`collection-card.tsx`, `lib/collage.ts`); the "No smoke" hero moved below it and its mosaic is the lead collection (Mini Hampers); collection pages open with `collection-banner.tsx` — dark engraved ground, slow-spinning rosette, floating product photos (CSS drift), and four fact tiles (designs, from-price, soy, bulk). *Data:* `supabase/029-mithai-candles-collection.sql` — **run it in the SQL editor**: new collection `mithai-candles` (sort 2; Festive 3, Sachets 4, Ocean 5), three laddoo gift boxes (12-cavity ₹299→₹199, 9-cavity ₹229→₹149 with two photos, 4-cavity ₹199→₹119, via tier_prices; MRP 0) and the seven existing sweets moved in. Box photos padded to 1200×1500 and uploaded to Storage as `products/laddoo-candle-box-{12,9,4}-*.jpg`. Note for the admin: the mithai "Set of 10" pieces still sit in the booking picker by their per-piece rate.
- 2026-10-12 — **New collection Mini Hampers (`mini-hampers`, sort 2; Wax Sachets → 3, Ocean Theme → 4) with 13 boxes, inserted over REST.** Each box: one 3.5-inch urli + two matching tealights in a white window box (two have laddoo tealights; the peacock one has a diya on a gold peacock tray instead of an urli). Priced ₹189–₹279 by how much work each is, MRP ~25% above, bulk rungs ≈ −8/−13/−20/−27/−33%, online up to 50. Size, weight and burn time copied from the 3.5 in Sunflower Urli — placeholders until the owner measures; fragrances are our picks. Photos: ChatGPT shots from `~/Desktop/mini hamper`, centre 4:5 crop to 1200×1500, named copies in `~/Desktop/Sugandha Candles/Mini Hampers/02-generated`. Filter chip "Mini hampers" added. Also: `images.unoptimized: true` — Vercel's free image-resize quota ran out and unmade sizes returned 402 (blank photos); collections page is now a card grid.
- 2026-10-03 — **Two new collections — Wax Sachets and Ocean Theme — a sliding product gallery, and sizes typed in inches.**
  **Data (inserted over REST, live now):** collections `wax-sachets` (sort 2) and `ocean-theme` (sort 3). Five sachets at **₹229 / MRP ₹299, online up to 50, enquiry past that**, rungs 219/209/199/179/165, 80 g, no wick: Rose Petal (Rose), Seashell (Mulberry), Blue Ocean Shell (Ocean Breeze), Orange (Lemongrass), Coffee (Coffee). Petals, shells, orange and beans are **real** — say so in copy. **Seashell Jar Candle** in Ocean Theme at **₹749 / ₹899, online up to 10**, rungs 699/649/599/549/499, fragrance *Ocean Breeze, Sandalwood base* (our pick — salty-fresh top, woody base), two photos (front, then top). Sizes and burn time blank until the owner measures. "Coffee" and "Ocean Breeze" added to the fragrance list. Photos from `~/Desktop/Sugandha Candles/51–56`, same 4:5 crop.
  **Code:** `ProductGallery` now slides — auto-advances every 4 s while nobody is touching it (stops for good on any tap/swipe, pauses on hover, off under reduced-motion), swipe on phones, arrows and dots, thumbnails kept. Admin **Specification** now asks **Width / Length / Height in inches**; stored in cm as before (`diameter_cm` = width, new `length_cm`), shown on the site as `W × L × H in`. **Migration 028** adds `length_cm` — until it is run a candle still saves, the length is just dropped. Filter chips "Wax sachets" and "Ocean" added.

- 2026-10-03 — **Five new candles, slotted mid-list (not at the end), inserted over REST:** Three-Tier Pink / Blue / Yellow Urli (₹649 / MRP ₹779, every other field and bulk rates copied from the ivory Three-Tier Pearl, positions 6–8), Mithai Single Candle (₹199 / ₹249, after Mithai Box; size, weight, burn and bulk rates copied from Hibiscus Sparkle — placeholders), Green 3.5 Inch Urli (`green-lotus-urli-candle`, ₹149 / ₹179, after Red Lotus Small; rest copied from it, diameter 8.8 cm). `sort_order` renumbered 1–44. Photos are the ChatGPT "product photography" shots from `~/Desktop/Sugandha Candles/46–50`, centre 4:5 crop to 1200×1500, in Supabase Storage (not `public/`).

- 2026-09-09 — **Bulk slabs back, a ceiling on every candle, free delivery by quantity, and a real bulk enquiry form. The free-candle offer is retired.** Five changes, one argument: this shop's money comes from gifting orders, so the site should answer a gifting buyer's questions instead of a retail shopper's.
  **(1) Slabs.** One ladder for the whole shop, held as percentages in `settings.bulkTiers` — **10+/25+/50+/100+/200+ at 3/5/8/12/15%**, edited in Settings → Bulk pricing, no migration to change them. Volume pricing, not graduated: reaching a rung reprices the line. **Rounded to the rupee, NOT charm-priced to a 9** — caught in testing: on a ₹79 candle, snapping ₹75 down to ₹69 gives away 13% where 5% was promised, and it collapsed 25+, 50+ and 100+ onto the same ₹69. Bulk rates are quotation numbers, not shelf prices. The five mithai sets carry `bulk_pricing = false` and stay at one fixed price — at ₹18–25 a piece they are already there.
  **(2) A ceiling per candle** (`products.max_qty`, migration 024), in three groups: **big or dear — 13 cm (5 in) across or over ₹399 — stops at 9**, so the button changes at ten; **everything else at 50** (rasmalai cup 100); **the mithai sets have none**, any number can be bought off the site. Past it the buy button becomes *Get a quote for N pieces*. The ladder's first rung and the big-piece ceiling deliberately meet at ten. The product page still shows **the rungs the candle cannot reach**, greyed and marked *On enquiry* — a peacock urli that stops at 7 in a parcel should still tell a buyer the rate keeps falling, because that buyer is the one worth having.
  **(3) Free delivery by quantity — built, then switched off before shipping** (`products.free_ship_qty`). One design reaching its number ships the whole order free whatever it weighs, per design and **not** the combined bag; confetti and a colour change on the product page the moment it is earned; the old subtotal rule (₹2,000, under 2 kg) untouched alongside it. Migration 024 sets it to **0 on every candle** — the owner's call once the numbers were on the table: 50 lotus diyas is ~36 kg of freight given away, 15 marigold urlis ~32 kg. Kept in the code rather than removed, because turning it on later is then one number in one admin box, no deploy. **The ceiling and the free-delivery number are separate settings and must stay separate** — a candle can stop selling online at 9 and still ship free at 200 on a quote.
  **(4) The bulk button is a form, not an Instagram link.** "DM for price" trained the inbox to fill with one-word messages. `bulk-enquiry-dialog.tsx` is a two-step sheet: pick candles from a photo grid with a quantity stepper on each (search, running total, mixed orders expected), then name + phone *or* Instagram + pincode. Saves to `bookings` as a multi-line `items` array, then offers the Instagram paste as a follow-up rather than the only door. Reached from the floating pill, the product page, the over-ceiling button and the home banner. The old single-candle `enquiry-dialog.tsx` is deleted.
  **(5) The free-candle offer is gone** — `gift.ts`, `gift-context.tsx`, the banner, bar, picker, ribbon, progress and surprise components, the cart's `sugandha.gift.v1` key, the ₹0 gift lines in `startCheckout`, and the Settings card. `products.gift_eligible` stays in Supabase, unread, rather than being dropped. The home banner it fed was **rebuilt, not deleted**: same dark ground and lotus engraving, now leading with "Gifting 25 to 500 people? The price is on the page" and printing the ladder.
  **Cart change worth knowing:** a line now stores `basePrice`, not the price paid, and the slab rate is derived on every read from the live ladder (`ShopConfigProvider` → `useBulkTiers`) — a stale price in localStorage can no longer outlive a change to the slabs. Old v1 lines with `unitPrice` and no `basePrice` are read as base prices, so no one's bag is emptied by the upgrade. Every cap and every price is still recomputed server-side in `startCheckout`.
  Verified: `tsc`, `eslint`, `next build` clean, plus a direct check of the helpers — peacock cap 7 with all four rungs on enquiry, 6 pcs → ₹89 and 7 pcs → free; lotus diya cap 50 with 25+/50+ live at ₹75/₹73 and 100+/200+ on enquiry; laddoo fixed at ₹20 at every quantity with a 3 → 10 clamp. The bulk form was driven end to end in a browser. **Testing note, again:** the in-app browser pane blocks React's inline `$RC` scripts, so the whole page body stays parked in `div#S:0` and nothing inside it can be clicked — the live site does the same thing in that pane, so it is the pane, not a regression. Drive the layout-level components (the floating pill opens the form fine) or verify by rendering.
  **Run migration `024-bulk-slabs-and-caps.sql`.**

- 2026-09-07 — **Product page reordered: price first, specs as chips, story last and short.** Order is now title → tagline → buy block → spec chips (Fragrance first, then Size / Wax / Wick) → description held to two lines by `ClampedText` with a "Read more". The clamp's "is there more?" compares against an invisible full-height twin, not scrollHeight — the standard `line-clamp` discards clipped lines so scroll metrics say nothing.

- 2026-09-07 — **Bulk button made loud, and a floating one added.** The outlined "Buying in bulk? Chat with us" was too quiet next to Add to bag; it is now the Instagram gradient and goes straight to the DM in a new tab, like the header's Enquire. New `BulkFab` — a floating "Bulk enquiry" pill bottom-right on every site page except the bag and checkout. Photos of the seven new candles re-cut as centre 4:5 crops (the blurred pad read as a size problem); Small Peacock Urli corrected to W 6.5 × H 2 in.

- 2026-09-06 — **Bulk slabs removed; one price per piece; candles can be sold in sets; seven new
  listings.** Owner's call: "remove the bulk prices options and simple button for chat for bulk".
  See the rewritten **Pricing model** section. Product page now: price per piece → quantity
  (−/+ step by the set, box accepts any number ≥ the set) → Add to bag → an outlined *Buying in
  bulk? Chat with us* under it; past 100 of a design the buy button becomes *Chat for N pieces*.
  Admin Pricing card is now Price per piece / MRP / Sold in sets of; `price-tiers.tsx` deleted.
  `Terms → Order size` rewritten in Supabase (it promised "rates step down at 10, 25, 50 and
  100"). Home-page and collections copy stopped saying "price slab". **New listings:** Yellow
  Pond Lotus Urli ₹249 (dimensions, weight and fragrance copied from Lotus Pond Urli, as asked)
  and Small Peacock Urli ₹399 (read as **W 6.5 in × H 2 in** — narrower than the 7.5 in Peacock
  Urli, same depth; first pass had 6.5 in as the height, which read wrong on the card. Pack
  weight *estimated* at 1400 g) inserted over REST; the five mithai (₹20 laddoo/modak, ₹18
  jalebi/imriti, ₹25 gujiya, all in sets of 10) ride in **migration 023** because `min_qty`
  needs the column first. Photos are a centre 4:5 **crop** of the 1254² shots (the blurred-pad version
  looked letterboxed next to the other cards, and nothing important sits at the edges here). **MRP = price + 30%, rounded up** on all seven (₹329, ₹519; ₹26/26/24/24/33) — owner's rule of thumb, to be tuned in the admin. Mithai
  fragrance blank, burn 5 h and pack weight 70–80 g/pc are placeholders to fill in the admin.

- 2026-09-06 — **Tab icons are the circular seal too** — overrides the "tab icons stay the bare swan" note in the entry below. Owner asked for one mark everywhere. The 16px face does go to mush, which is why it was not done this way first, but retina screens request the 32px face and that one holds up. `scripts/make-logo.py` now feeds `seal()` to every output, so there is a single mark to maintain.

- 2026-09-06 — **Site logo is the full circular seal, not the monogram — this supersedes the entry below it.** The seal as drawn is an *ellipse*, 5.3% taller than wide (fitted cx 623.2, cy 632.4, rx 591.7, ry 622.9), and the source frame clipped the bottom of the ring, so "just crop it" gives a lopsided oval with a flat spot. `scripts/make-logo.py` fits the ellipse, stretches x by ry/rx to make it a true circle, lays a perfect annulus underneath to fill the clipped arc, and masks to a circle — `public/logo.png`, 400px. Header 44px, footer 56px, admin 36px; `public/logo-mark.png` deleted. **The tab icons stay the bare swan monogram on purpose:** a 16px favicon carrying the ring *and* the wordmark is an unreadable smudge, and the ring costs the swan about a third of its width.

- 2026-09-06 — **The real brand logo is now on the site and in the browser tab.** The source was a JPEG of the purple swan seal on white, so the white was lifted to alpha (and edge pixels un-blended from white) to give `public/logo.png` — the full seal — and `public/logo-mark.png` — the crowned-swan monogram alone. **The header, footer and admin rail use the monogram, not the full seal:** the seal's own "SUGANDHA CANDLES" lettering turns to mush below ~120px and would have duplicated the wordmark sitting next to it. Tab icons follow Next's file conventions — `src/app/icon.png` (192px), `src/app/apple-icon.png` (180px, flattened onto cream because Apple composites transparency onto black) and a rebuilt `src/app/favicon.ico` (16/32/48) replacing the stock Next one Google had been showing. Also filled in the long-open `logo` field on the `Organization` JSON-LD, pointing at the full seal.

- 2026-08-31 — **SEO foundations built and audited; blog strategy decided against. See the new "SEO" section above — it carries the reasoning, and the next session should start there rather than re-researching.** Fixed a **serious self-inflicted bug**: `alternates.canonical: "/"` on the root layout is inherited by every route, so every product and collection page was declaring the home page as its canonical — telling Google to index none of them. Added the missing `robots.txt` and `sitemap.xml` (both were 404s, so nothing pointed a crawler at the catalogue), and `Product`/`Offer`/`BreadcrumbList`/`Organization` JSON-LD where there had been none. Then an audit caught four more defects: out-of-stock marked `PreOrder` instead of `OutOfStock` (factually wrong markup, hard Merchant Center failure), meta descriptions using taglines that contain no searchable words, `Storebot-Google` blocked from the cart (would make Merchant Center disable unverifiable products), and sitemap hints Google documents that it ignores. **Strategy:** occasion collection pages, not blog posts — AI Overviews have taken ~38% of clicks on *informational* queries while retreating from *transactional* ones; and **Merchant Center free listings** matter more than either, because feed inclusion does not depend on domain authority. **SEO will not deliver Diwali 2026.**
- 2026-08-31 — **Banner ground is now drawn, not photographed; hero is a four-piece mosaic that survives a phone.** (a) New **`lotus-motif.tsx`** — an engraved rosette in fine gold line (concentric rings, 16 outer + 8 interlocking inner petals, a 48-tick beaded rim), generated in JSX rather than hand-written path data. Replaces the darkened, blurred product photo behind `OfferBanner`: a hidden photo reads as a hidden photo, engraved linework reads as something **made**, which is the claim the shop rests on — and it is a few hundred bytes of vector instead of a hero JPEG, crisp at any width, no image request on a phone. Two instances (a large one bled off the right for `sm+`, a smaller corner one below), plus two radial gradients so the ground is lit rather than flat black. (b) **Home hero rebuilt as a mosaic**: it was one photograph with a second inset hidden below `sm` — so phones, i.e. nearly every visitor, saw a single shot. Now one wide 16/11 tile over a row of three squares, **the same grid at every width**. Sources de-duplicated across collection covers, featured products *and the full catalogue* — the first two overlap (the lead cover is usually also a featured photo), which initially left the row a tile short.
- 2026-08-30 — **`offer-banner.tsx` rebuilt as a dark hero banner, moved ABOVE the fold.** **Home page only**, as the first thing before the hero. **Not on the catalogue or collection pages** — those are where someone browses, and a full-width slab above the grid is a wall between them and the candles (collections also already open with their own cover + title card). The sticky `GiftBar` carries the offer on every other page. **Dark on an otherwise pale site** — the contrast is what lets it lead without a red SALE strip, so it reads as the brand rather than an advert bolted on. Backdrop is the shop's dearest candle at 38% under a gradient scrim; alongside it, the **three most expensive in-stock pieces** (`showcaseProducts()` in `lib/gift.ts` — sorts by price, deliberately NOT the giftable list). **Why the expensive candles and not the free ones:** the banner's job is to make the range look worth ₹1,499; the giftable candles are named at checkout. The line this walks: nothing labels the pictured candles as the gift, and the copy says "choose yours from a selection of our candles at checkout" — promoting one thing and supplying another is **bait and switch**, a notified dark pattern under the CCPA rules. Four states as before, progress along the base. Verified live: banner appears before the hero in source order, all four images load, three surfaces carry it.
- 2026-08-30 — **`offer-banner.tsx` — a real promotional banner on home, collections and all-products.** Replaces the thin `GiftProgress` card on those three pages (the card variant is now unused there; `compact` still runs under Add to Cart, and the cart/checkout keep `gift-banner.tsx`). Full-width gold card: eyebrow, display headline, body, CTA, and **three fanned photographs of the actual giftable candles**. Showing the real candles rather than a gift icon is deliberate — a shopper deciding whether ₹1,499 is worth stretching to needs to see what they get, and **Raghubir (JCP 2004)** found a gift presented without its own identity is valued *less* afterwards, which for a shop giving away its own candles quietly cheapens the range. Four states so it is never a stale promise: invitation → "₹X away" → "waiting" → "chosen", with progress as a 3px line across the base (`scaleX`). Names `line-clamp-2` rather than truncated — "Designer Lot…" defeats the point of showing them. **Current surface map:** sticky `GiftBar` (47px, in the header, all pages) · `OfferBanner` (home / collections / all-products) · `GiftProgress variant="compact"` (product page, under Add to bag) · `GiftBanner` (cart + checkout) · `GiftRibbon` (giftable product cards) · claim banner (giftable product pages).
- 2026-08-30 — **Sticky offer bar (`gift-bar.tsx`) — the announcement banner and the pinned progress are one element, not two.** Rendered **inside `SiteHeader`'s existing `sticky top-0 z-50` block**, so it pins with the header instead of guessing its height. Three states off one component: empty bag → "Free candle + a surprise gift on orders over ₹1,499"; shopping → "₹242 more for a free candle" with progress as a **hairline along the bottom edge** (costs no extra height, `scaleX` so it stays off the layout path); unlocked → "Free candle unlocked — Pick yours". Hides itself entirely once a candle is chosen, since it would only repeat what the bag already settled. **47px tall — inside the 44–48px budget NN/g's overlay research implies, and deliberately the only persistent element on the page** (no cookie banner, no newsletter pop-up, no sticky add-to-cart competing for a 375px screen). **No sheen on it**, unlike the card: a shimmer repeating forever on a strip that never leaves the screen reads as a flashing advert; the card earns that flourish because you scroll past it. **Dismissible, remembered per session** — re-showing something a shopper waved away is "nagging", a notified dark pattern in India. Dismissal state is read via `useSyncExternalStore` over sessionStorage (same approach as the cart) rather than set-state-in-an-effect, which eslint's `react-hooks/set-state-in-effect` correctly rejected. Server snapshot returns "dismissed", so the bar is absent from SSR HTML by design — **grepping the served HTML for it will always miss; verify in a browser**. Tested live: all three states, the 84% hairline at ₹1,257/₹1,499, and dismissal persisting across navigation.
- 2026-08-30 — **Free-candle card rebuilt as a designed, animated component; thresholds settled at gift ₹1,499 / delivery ₹2,000.** `GiftProgress` gained a `card` variant (home, all-products, collections) alongside the quiet `compact` line under Add to Cart — the compact one stays plain deliberately, since a decorated block beside the buy button competes with the thing the shopper came to press. **Built in CSS, no animation library:** `motion` v13 is ~683 kB unpacked and this is one banner on a shop whose buyers are mostly mid-range Android; everything used is either compositor-only (transform/opacity) or an `@property` custom property, Baseline since mid-2024. Progress fills with **`scaleX`, not `width`**, so it cannot trigger reflow mid-scroll. The sheen is slow (5.5s) and low-contrast with a long pause — a bright fast stripe reads as an advert, not as gold. Only the reward overshoots (`cubic-bezier(0.34,1.56,0.64,1)`); anticipation stops meaning anything if everything does it. **Bug caught in testing and worth remembering:** the entrance first used `animation … both`, which holds its opacity-0 first frame until the animation runs — so on a page where it never ran (element mounted inside a `display:none` subtree, throttled tab) the card painted its gold background with **nothing legible inside**. Rewritten as a transition out of `@starting-style`, where the resting state is the visible one; unsupported browsers just get no entrance. **Rule: never let content's visibility depend on an animation firing.** Thresholds: gift **₹1,499**, free delivery back to **₹2,000** — which restores the ladder (win the candle, then "add ₹501 more and delivery is free too"). Note the owner briefly set delivery free at ₹1,499; reverted because the **2 kg weight guard** means only a 3× Brass Tin basket could ever qualify — realistic ₹1,499 baskets weigh 5–8 kg. **Testing note:** the in-app browser pane paints unreliably on this site (React streams into a hidden `div#S:0` Suspense buffer and `Reveal` opacity-0 blocks can stay unpainted), so DOM queries must be scoped to `div.flex.min-h-dvh` and blank screenshots there are usually the pane, not the site — verify via `innerText` and computed styles instead.
- 2026-08-30 — **Free-gift offer rebuilt on CRO research; threshold ₹2,000 → ₹1,500; "imported" → "English fragrance".** Commissioned an evidence review (Baymard, NN/g, Kivetz JMR 2006, Chernev JCP 2015, Raghubir JCP 2004, India CCPA dark-pattern rules) and acted on it. **The threshold was structurally broken:** paid enquiries split into a retail cluster (₹299–₹1,700, all *below* ₹2,000) and a bulk cluster (₹4,323–₹33,000, all far above). So the offer nudged nobody — it was invisible to retail buyers, whose gap from a ~₹950 basket was ₹1,050, **more than the dearest candle in the shop (₹699)**, i.e. uncloseable with one add; while bulk buyers collected a free candle they never needed a nudge for. Threshold now **₹1,500** (gap from the median retail basket ≈ ₹550 = one mid-priced candle), written as a full `gift` object into `site_settings` — it had never been saved, so it was silently running on `DEFAULT_GIFT`. **Placement**: Baymard found up to **27% of shoppers never see a promotion that lives only in a site-wide banner**, and NN/g's banner-blindness work explains why, so the new `gift-progress.tsx` is styled as page content (no coloured full-bleed strip) and sits **under Add to Cart on the PDP** (highest-value placement — buyers must look there to proceed), plus above the grid on **collection and all-products pages**. **Post-reward reset** (Kivetz): purchasing collapses once a reward is collected, so the banner now offers the next real goal — free delivery — but *only* when the parcel is still under the weight cap, since dangling an unreachable goal is a false promise. **Choice overload** (Chernev — preference uncertainty is high for scent, and a dominant option raises purchase probability): the picker badges the `featured` candle **"Our pick"** — deliberately an editorial claim, **not** "Most loved", because a popularity claim must be provably true under the CCPA's false-urgency rule where **the burden of proof sits on the seller**. **Compliance**: audited against India's 13 notified dark patterns (CCPA 2023; enforcement live, ₹20 lakh penalties reported Aug 2026) — no countdowns, no fake scarcity, no confirm-shaming, threshold stated wherever the offer is stated (drip-pricing), and the free gift is a ₹0 line, which the guidelines explicitly exempt from basket sneaking. Note for later: **Raghubir's value-discounting effect** means giving away your own candles can lower their perceived worth — mitigated by always showing the gift at its true struck-through price, which the UI already does; never inflate it. Confetti kept as brand, not conversion — no credible evidence it moves commerce metrics. Copy: **"imported"** → **"English fragrance"** across code and live Supabase data, and the hero eyebrow "Wholesale Catalogue" → "Handmade soy candles".
- 2026-08-30 — **Email now required at checkout; gift banner moved above the bag on mobile.** (a) **Email was optional, which quietly created unreachable orders** — sign-in is email OTP, so a phone-only guest could never get back to their own receipt. Researched phone login for India properly first: **SMS OTP needs DLT registration with TRAI (~₹5,900 one-time + 3–7 days of paperwork + ~₹0.20/SMS)**, and **WhatsApp OTP avoids DLT but needs Meta business verification and a spare SIM** (the number is consumed by the WhatsApp Business API and can never be used on normal WhatsApp again) at ~₹0.17/login. Neither is worth it at this size, so the fix is to stop creating the problem: email is `required` in the form **and** rejected server-side in `startCheckout` (browser validation alone is not a control). Owner also considered a "sign in with just a phone number" button — **declined and explained**: with no OTP that is not a login, it is an open door, since Indian mobile numbers are sequentially guessable and each hit would expose a stranger's name and home address (cf. the Spree guest-order advisory; DPDP Act exposure). The safe equivalent, if ever wanted, is phone **+ the random order reference**. (b) On a phone the bag is one column, so the gift banner sat *below* the candle list — a buyer with six candles never scrolled to the one thing that makes them add a seventh. It is now its own grid child, first in DOM order, with explicit `lg:col-start-2 / row-start-1` putting it back at the top of the right-hand column on desktop (single instance — rendering it twice would double-fire the confetti effect). (c) Fixed **confetti firing on every cart visit**: the cart is read from localStorage after mount, so the first honest read looked like a threshold crossing; the banner now ignores that first observation. Added an aria-label to the surprise-gift card, which was a button with no accessible name. Verified on a real 375px viewport.
- 2026-08-30 — **Gift polish: real confetti, a surprise gift, and the checkout row that was missing.** (a) **Bug:** the free candle showed in the bag but not at checkout — `/cart` and `/checkout` were **statically prerendered**, so a page built before migration 021 had an empty `giftProducts` baked in and the gift silently vanished for up to the 60s revalidate window. Both are now `export const dynamic = "force-dynamic"`; they read the catalogue per request. (b) Replaced the hand-rolled CSS confetti with **`canvas-confetti` 1.9.4** (compared against react-confetti 220 kB, party-js 483 kB, tsparticles 1 MB — canvas-confetti is 92 kB unpacked with **zero dependencies**, and draws to one canvas rather than hundreds of DOM nodes, which is what keeps it smooth on the mid-range phones this shop's buyers use). It is **dynamically imported** in `lib/celebrate.ts`, so no one pays for the bundle on a page they never celebrate on; `celebrateUnlock` is a quick double burst, `celebrateGift` is two angled cannons plus a slow gold drift, both in the shop's palette (gold/ember, never rainbow) and both no-ops under `prefers-reduced-motion`. Deleted `components/confetti.tsx` and its keyframes. (c) **Surprise gift** added — `GiftConfig` gains `surpriseEnabled` + `surpriseLabel`, toggled in Settings → Free candle. It rides the same threshold, shows as its own FREE row in the bag, at checkout and inside the banner, and `startCheckout` writes it as a ₹0 line under the `surprise-gift` slug so it lands on the **admin packing list** (it is not a catalogue product — it is whatever gets packed that week). This is what makes the site match the reels' "ek free candle aur ek free gift". (d) Banner restyled off the flat pale green onto gold/ember gradients with a blurred gold bloom. **Confirmed the free candle already reaches the admin** — `toOrderItems` has no price filter, so ₹0 lines survive into Orders and into the RapidShyp shipment. 7 more logic tests (surprise on/off, offer off) all pass. tsc + eslint + build clean.
- 2026-08-30 — **Free candle offer: pick one free candle once the bag reaches ₹2,000.** Migration **`021-free-gift.sql`** adds `products.gift_eligible` (pre-ticked for everything ≤₹149). **Why a flag and not a price cap:** left open, every buyer picks the dearest candle — a ₹699 urli on a ₹2,000 bag is 35% off *plus* free delivery, i.e. a sale, not a gift; a flag also lets a candle leave the list the day it goes out of stock. New `lib/gift.ts` holds every rule (`giftUnlocked`, `amountToGift`, `resolveGift`, `eligibleGifts`) so the cart, checkout and server all answer identically. **Two exclusions are the crux:** the gift counts toward neither `subtotal` (or it would unlock itself) nor `weightGrams` (or a heavy gift would tip the parcel past the 2 kg guard and cancel the free delivery the buyer just earned) — it still ships, and fulfilment recomputes courier weight from the saved items. Cart stores the choice as a slug in its **own** localStorage key (`sugandha.gift.v1`), not as a ₹0 line, so no total/qty/weight sum has to remember to skip it and v1 carts stay readable. Server: `startCheckout` re-runs `resolveGift` against the catalogue and only then pushes a `unitPrice: 0` item — the browser's slug is never trusted. UI: `gift-banner.tsx` (four states — nudge with progress bar / just unlocked / chosen / about-to-be-lost) on both cart and checkout, `gift-picker.tsx` modal (giftable candles only + search — sending buyers to the full catalogue would read as bait), `gift-ribbon.tsx` shiny corner tag on eligible cards (client island; card stays a server component, config via `gift-context.tsx` set in the site layout to avoid drilling through every grid), a claim banner on the product page, and hand-rolled CSS confetti (`confetti.tsx`, ~30 divs, no dependency) that fires on unlock and on claim, disabled under `prefers-reduced-motion`. Admin: "Can be given free" toggle per product + a **Free candle** settings card (on/off + threshold). Verified with 12 logic tests against the real `gift.ts` — including the ₹699-urli grab, a ₹1,999 bag, unknown slugs and out-of-stock gifts, all refused. tsc + eslint + `next build` clean. **Run migration 021.**
- 2026-08-30 — **Reel Scripts admin section (`/admin/scripts`) + the first 5 scripts seeded.** New nav item (Clapperboard icon) between Customers and Products. Migration **`020-scripts.sql`** creates `reel_scripts` (admin-only RLS via `is_admin()`, `updated_at` trigger) and seeds the five Hinglish reel scripts with posting slots. **Design decision that matters for the future agent:** `hook` is its own column (never buried in `body`) and the engagement metrics (`views/reach/likes/comments/shares/saves/follows`) are **nullable, not 0-default** — blank means "not measured yet", and defaulting to zero would poison any later "which hook worked" analysis. That hook-plus-outcome pairing is the training set for the planned AI script writer; `source` ('manual'|'ai') marks who wrote each one. Files: `lib/admin/script-status.ts` (statuses, CTA options, `countWords`/`estimateDuration` at ~3.1 w/s), `listScripts`/`getScript` + `AdminScript` in `queries.ts` (returns **null** when 020 isn't run, so the page says "run the migration" — same trick as `listOrders`), `saveScript`/`markScriptPosted`/`deleteScript` in `actions.ts`, `components/admin/script-form.tsx`, and `admin/(dash)/scripts/{page,new,[id]}`. **Times are handled as IST explicitly** (`datetime-local` has no zone; parsed with a `+05:30` suffix and rendered back with an IST shift) or a 7:30 pm reel would land at 1 am on a UTC host. List splits into "Coming up" (soonest first) and "Already posted" (latest first) with a one-click **Mark posted** that stamps `posted_at`. Schedule chosen: Australia order Mon 31 Aug 7:30pm → 40 hampers Wed 2 Sep 1pm → 52 candles Thu 3 Sep 7:30pm → Annaprashan Sat 5 Sep 12:30pm → Free candle offer Sun 6 Sep 8pm (story reels first to build reach, the pure offer last onto a warmed audience; the two "Comment FREE" reels held 2 days apart). tsc + eslint + `next build` clean. **Migration 020 still needs running in Supabase** — until then the page shows the run-the-migration notice.

- 2026-08-29 — **RapidShyp shipments now auto-approve (fixes "not showing in portal").** Diagnosed via the read-only `get_orders_info` API that every shipment we create landed in **`APPROVAL_PENDING`** (no shipment line, no AWB, hidden from the main portal list) — RapidShyp needs a separate **approve** step after create. Added `approveRapidshypOrder()` in `rapidshyp.ts` (`POST …/approve_orders`, body `{order_id:[ref], store_name:"DEFAULT"}`, note its reply status is lowercase `success` unlike create's `SUCCESS`) and call it right after create inside `createRapidshypShipment`; also doubles as recovery — if create reports a duplicate, approving the already-created order still moves it to ready-to-ship. Now returns ok when create **or** approve succeeded. Added a **confirmation popup** (modal) to `booking-ship-button.tsx` on create ("Shipment created" / error), refreshing the list on success so the row flips to the "Shipment made" pill. Fixed the 2 stuck live orders: **Rajni** `ENQ-17A14343` approved via API (now PROCESSING, shipment `S2608728981`); **Nithya** `ENQ-23D04E40` left pending and its `bookings.rapidshyp_order_id` **cleared** so the owner can re-create it and see the new flow. (Retail auto-shipment is still live-mode only; this approve step rides inside the shared `createRapidshypShipment`, so paid orders get it too.) tsc + eslint clean. **Not yet pushed/deployed** — deploy for the fix to take effect on candles-catalogue.vercel.app.

- 2026-08-28 — **Customers = all buyers (incl. phone-only guests); nav loaders; 30s resend.** Rebuilt `/admin/customers` to aggregate paid buyers from **orders keyed by phone** (so guests with no email/account show up, e.g. Ram), merged with registered accounts (Account vs Guest badge, order count + spend). Added `loading.tsx` for `(site)` and `admin/(dash)` so navigation shows a spinner instead of freezing. OTP resend cooldown 60→30s (matches Supabase's per-user interval). Also: SMTP finally working via **Brevo** (login was `b6f9f9001@smtp-brevo.com`, not the Gmail) + turned OFF "Confirm email" in Supabase so OTP sends the code template, not a confirm-signup link. Deployed (commit 2fe80c3).
- 2026-08-27 — **Fixed privacy bug: `/account` showed the admin ALL orders.** `getMyOrders` relied on RLS to scope, but the owner is an admin and the "orders admin read" policy grants every row — so the owner saw guest orders (e.g. Ram's phone-only order) on their personal account page. Added an explicit `.eq("user_id", user.id)` filter. Not a leak to real customers (non-admins are scoped by RLS own-read), just the admin over-seeing. Deployed (commit ba390d5). Also clarified: guest checkout (no email/login) creates NO account, so such buyers appear in Admin→Orders but not Admin→Customers.
- 2026-08-27 — **Added Customers admin page** (`/admin/customers`, nav item). Lists `auth.users` via the service-role `auth.admin.listUsers()` — email, joined, last seen, paid-order count + total spent (matched by checkout email). Clarified for the owner that guest orders attach to an account by the **email used at checkout** (claim_my_orders + RLS `user_id = auth.uid()`), so it's private, not a leak — a customer only sees orders placed with their own email. Deployed (commit 5594550).
- 2026-08-27 — **DEPLOYED to production** (Vercel, `candles-catalogue.vercel.app`, live Razorpay keys, webhook enabled with 3 events). Then **fixed a product-pricing sync bug**: price came from a separately-clicked band, so 2 pieces could get the 10+ rate and clicking a band didn't set the quantity. Rewrote `product-purchase.tsx` so **quantity is the source of truth** — `unitPrice = priceAtQty(qty)`, bands are quantity shortcuts, active band derived from qty. (Server `startCheckout` already re-priced by qty, so the charge was always right; this fixed the display mismatch.) Pushed (commit 2332648).
- 2026-08-27 — **Webhook hardened for retail orders + shipment helper extracted.** `api/razorpay/webhook` now also handles `order.paid` / `payment.captured`: finds the order by `razorpay_order_id`, promotes it paid **only if still pending** (idempotent; confirmPayment usually wins the race), and books the shipment — the safety net for a browser dying mid-confirm. Extracted `shipOrderRow(service, orderId, liveMode)` into `src/lib/fulfillment.ts`, now shared by `confirmPayment` and the webhook (removed the duplicated block + now-unused imports from orders.ts). Razorpay webhook must subscribe to `payment_link.paid`, `order.paid`, `payment.captured`, with `RAZORPAY_WEBHOOK_SECRET` set. tsc + eslint clean.
- 2026-08-27 — **Revenue now includes paid orders, split three ways.** Added `listRevenueOrders(from,to)` (paid/packed/shipped/delivered by `paid_at`). Revenue page hero = **total** (orders + enquiries); stat row shows **Orders revenue / Enquiries revenue / Pieces sold**; timeline + best-sellers combine both sources; the old "Where orders came from" card is now **"Orders vs Enquiries"** (SourceSplit gained optional `labelA/labelB`).
- 2026-08-27 — **Order delete made discoverable.** `deleteOrder` already existed in the ⋯ menu; added a confirm-then-delete "Delete this order" button at the bottom of the order-detail modal (`order-detail.tsx`, imperative `deleteOrder` via `useTransition` → `onClose`).
- 2026-08-27 — **Repricing v2 applied + red discount styling.** Steeper bulk (10/25 gentle ~5/10%, **50/100 reach ~25% off single**) + **charm pricing** (all prices end in 9, e.g. 402→399) + all MRPs kept above selling price. Applied to live DB (verified: 27/27 products, 0 flagged). Product page discount restyled professional: **red struck-through MRP** (`#c0392b`) + bold green **"N% OFF"** pill (`product-purchase.tsx`). **ALL migrations 013–019 now confirmed applied** (pack_weight_grams populated, e.g. Marigold 2160 g; orders/bookings shipment columns present; is_admin RPC live). Env: Supabase + Razorpay TEST + service-role + RAPIDSHYP_API_KEY + RAPIDSHYP_PICKUP_NAME=Gaur City all set. tsc + eslint clean project-wide.
- 2026-08-27 — **Enquiry manual shipment + repricing.** (a) Enquiries can now be shipped by hand: added an **Address** field to the enquiry editor (`bookings.address`, migration 019) and a two-step **"Create shipment"** button (`booking-ship-button.tsx` → `createBookingShipment(id)` server action) that builds a RapidShyp shipment from the booking's address/pincode/phone/items (custom candles assumed 400 g/pc; box refined by hand on RapidShyp). Idempotent via `bookings.rapidshyp_order_id`. Orders stay **auto** on paid. (b) **Repricing computed** (`scratchpad/repricing.sql`, 27 UPDATEs): gentle ~15% bulk tiers for all + ₹50 on heavy (>1.5 kg) candles + fixed two backwards MRPs (Marigold, Poker Glass Jar). **User to run the repricing SQL + migration 019** in Supabase. tsc + eslint clean.
- 2026-08-26 — **RapidShyp auto-shipment on paid order.** New `src/lib/rapidshyp.ts` → `POST https://api.rapidshyp.com/rapidshyp/apis/v1/create_order`, auth header `rapidshyp-token`, `paymentMethod: PREPAID`. Called at the end of `confirmPayment` (retail checkout), **best-effort** in try/catch so a courier failure never fails a paid order; idempotent (skips if `rapidshyp_order_id` already set). Package weight = summed pack grams; box sent as a cube whose volumetric weight = pack weight (so the courier bills the weight we charged). **Guarded to live mode only** (`RAZORPAY_KEY_ID` not `rzp_test_`), so test checkouts never create real shipments. Needs env `RAPIDSHYP_API_KEY` (added) + **`RAPIDSHYP_PICKUP_NAME`** (the pickup location name created in the RapidShyp portal — NOT yet set, so nothing fires until it is) — both in `.env.example`. **Run migration `supabase/018-rapidshyp.sql`** (adds `orders.rapidshyp_order_id`). Shipment id shown in the admin order-detail modal. NOT tested against the live API (would create a real shipment) — will fire on the first real (live-mode) paid order. tsc + eslint clean.
- 2026-08-26 — **Fix:** invoice "Start from an enquiry" ignored the enquiry's discounted final price — it loaded line items (summing to the pre-discount total) but not the `total_price` override. `loadBooking` now sets the invoice **discount = lineSum − booking.totalPrice**, so the invoice total matches the agreed final price.
- 2026-08-26 — **Enquiry editor upgraded: edit line items, add custom/"unknown" candles, override final price (discounts).** The **Edit** button on an enquiry row (`booking-edit.tsx`) now edits the full order, not just buyer fields: add/remove/change lines with a free-text candle name (so non-catalogue items work) + qty + rate, plus an "Add from catalogue…" quick-picker (products now passed through bookings page → BookingRowTools → BookingEdit). A **"Final price charged"** field overrides the line sum for discounts ("= subtotal" reset + discount readout). `updateBooking` rebuilds items/quantity/unit_price/total_price; custom lines get a slug from `slugify(name)` because `parseItems` drops empty-slug items. `total_price` = the final override (flows to revenue + payment links). tsc + eslint clean. (Reminder: it's the **Edit** button that edits — the "Details" button is the read-only IG-message composer.)
- 2026-08-26 — **Admin invoice generator (`/admin/invoices`).** New nav item. Client form (`components/admin/invoice-generator.tsx`) → one-click **PDF download** via jsPDF + jspdf-autotable (added deps). Engine in `lib/admin/invoice.ts` (types, `invoiceTotals`, `amountInWords` Indian numbering, `generateInvoicePdf`). Per-invoice **GST toggle**: off = plain "INVOICE"; on = "TAX INVOICE" with GSTIN, HSN column, CGST+SGST (or IGST if inter-state). Seller prefilled from settings; **"Start from" an order or enquiry** prefills buyer + line items (all editable). Live totals preview. Stateless — not stored; invoice number is manual (defaults `SC/<FY>/001`). Note: PDF uses **"Rs."** not ₹ (jsPDF's built-in fonts have no ₹ glyph); on-screen still shows ₹. **Import gotcha fixed:** must be `import { jsPDF } from "jspdf"` (named) — the default import is not a constructor and would throw in the browser; verified via Node smoke test + amountInWords check. tsc + eslint clean. Couldn't click-test in-admin (login), so the PDF's visual layout is unverified on-screen.
- 2026-08-26 — **Shipping switched to FLAT ₹89 + free-over-₹2000 with a weight guard; cart cap removed; bulk at 20; Instagram bulk button; bold MRP; checkout T&C.** Reworked `shipping.ts` from zones/per-kg to flat: `ShippingConfig` is now `{ flatFee, freeOverSubtotal, freeUnderGrams }`, `shippingCost(config,{grams,subtotal})` = free when subtotal ≥ ₹2000 AND weight ≤ 2 kg, else ₹89. Pack weights kept (they drive the guard). Dropped zones/pincode logic from cart-view, checkout-form, orders.ts; settings Delivery card simplified to flat fee + free-over + free-under-kg. `RETAIL_MAX` 9→**20** (per-design bulk threshold); **`CART_MAX_PIECES` removed entirely** — bag is unbounded (cart.tsx, product-purchase, cart-view, orders.ts all updated; `cart.full` gone). Bulk button ("Chat for N pieces") now uses the **Instagram gradient** + InstagramIcon (routes to the enquiry/IG flow; WhatsApp later). MRP strikethrough made bold + shows "(N% off)". **Required Terms & Conditions checkbox added at checkout** (gates Pay, links to /terms). Verified live: 5 Peacock (9.3 kg, ₹3,245) = ₹89 not free; 3 Brass Tin (1.8 kg, ₹2,097) = Free; T&C shows. tsc+eslint clean. **STILL TODO (next):** (1) pricing script — gentle ~15% bulk tiers for all candles + ~₹50 bump on heavy (>1.5 kg) candles, run as dry-run→confirm→apply; (2) **RapidShyp** auto-create shipment on paid order — needs `RAPIDSHYP_API_KEY` in `.env.local` + reading https://docs.rapidshyp.com.
- 2026-08-26 — **Weight-based dynamic shipping.** Replaced flat ₹79/free-over-₹1500 with weight × zone. New `src/lib/shipping.ts` (estimatePackGrams, packGramsOf, zoneForPincode, shippingCost, DEFAULT_SHIPPING). Each product gets a **pack weight (g)** = the courier's chargeable weight once boxed (far above wax weight); auto-estimated from size (`max(wax, volumetric)×3`, 250 g floor) when 0, overridable in the admin product form. Two zones (local = UP/NCR by pincode prefix, rest = everywhere else), each with first-kg + per-extra-kg rates; free over a subtotal **only under a weight cap** (default 2 kg) so heavy orders never ship free. Config lives in `SiteSettings.shipping` (settings JSON) with a **Delivery** card in the settings form to tune. Wired through: cart line carries `packWeightGrams`, `useCart` exposes `weightGrams` (no more price-only `shipping`/`total` — cart-view & checkout compute from weight+zone), `startCheckout` recomputes server-side as the authority. **NEEDS MIGRATION: run `supabase/017-shipping.sql`** (adds `products.pack_weight_grams` + backfills estimates) — until then the product form's Save will error on the missing column, though the storefront falls back to live estimates. Verified live: 5 Peacock = 9.3 kg → ₹540 Rest / ₹330 local, not free despite ₹3,245 subtotal. tsc + eslint clean.
- 2026-08-26 — **Fixes:** Orders table header was stacking vertically — the dynamic `grid-cols-[…]` Tailwind class wasn't being generated; switched header + rows to an inline `gridTemplateColumns` style (`ORDER_GRID`), which always applies. Removed the "refund in Razorpay first" hint from the ⋯ Refunded item. Confirmed Enquiries rows carry Details / **Edit** / ⋯.
- 2026-08-26 — **Admin order detail modal (editable) + ⋯ actions; enquiry Edit; refunded status.** Orders: clicking a row now opens a **modal** (`components/admin/order-detail.tsx`, portal) showing the items/payment read-only and an **editable** buyer + delivery form (name, phone, email, address, city, state, pincode, note → `updateOrderDetails`) plus the tracking form; each row has a **⋯ menu** (`order-row-actions.tsx`) to mark Paid/Packed/Shipped/Delivered/Cancelled/**Refunded** or delete. Row is now `order-row.tsx` (client) replacing the inline `<details>`; `orders/page.tsx` maps it. Enquiries: added an **Edit** button (`booking-edit.tsx` modal → `updateBooking`) editing buyer/contact/phone/pincode/state/fragrance/note. Edits deliberately never touch items/prices/amount-paid. New status **refunded** = record only (you refund in Razorpay, then mark it; excluded from "collected"). **NEEDS MIGRATION: run `supabase/016-refunded-status.sql`** or marking Refunded silently no-ops (DB check constraint). tsc + eslint clean.
- 2026-08-26 — **Admin converted to a left-sidebar dashboard, full-width content.** Superseded the earlier left-filter-rail idea: the **main nav** (Orders, Enquiries, Revenue, Products, Collections, Settings + View site / Sign out) is now a **left sidebar** (`components/admin/admin-nav.tsx` → vertical `<aside>` on `lg`, horizontal scroll bar on mobile). Dashboard layout (`admin/(dash)/layout.tsx`) is now `flex lg:flex-row` with the content area `flex-1` and no narrow `max-w` — uses the full page width. The status **filters** (To ship/All/Paid/… on Orders; Source/Status on Enquiries) went back to **chips at the top of the content**, since the left is now the section nav. Orders keeps its column table; Enquiries keeps its `<table>`. tsc + eslint clean.
- 2026-08-26 — **Admin Orders + Enquiries redesigned: left filter rail + column tables.** Moved the filter chips out of the top strip into a **left sidebar** on both pages (`/admin/orders`, `/admin/bookings`), and rebuilt the Orders list from stacked accordion cards into an aligned **column table** (Order · Items · Destination · Placed · Total · Status) with expandable rows that keep the server-action forms (status, tracking, delete). Orders table uses a shared CSS-grid template (`COLS`) so header + rows line up; Enquiries keeps its real `<table>`. Both rails collapse to a horizontal scroll strip on mobile; both tables scroll horizontally under `min-w`. Files: `orders/page.tsx` (rewrite), `bookings/page.tsx` (two-col layout), `components/admin/booking-filters.tsx` (vertical rail). tsc + eslint clean.
- 2026-08-26 — **🔒 Admin-lockdown loophole checked — CLOSED.** Verified against the live DB (`migglvwewagtttqfhwvs`): `is_admin()` exists → migration **014 is run** (so `checkIsAdmin` no longer fails open); `claim_my_orders()` exists → migration **015 is run**. A customer who signs in via `/account` email-OTP is NOT an admin: `is_admin()` returns false, middleware `proxy.ts` redirects non-admins off `/admin` to `/`, and RLS blocks them from reading orders/bookings. All three migrations (013/014/015) confirmed applied. No loophole.
- 2026-08-26 — **✅ Full retail checkout verified end-to-end (local, test keys).** After regenerating Razorpay **test** keys (`rzp_test_TU…`) and updating `.env.local`, a real payment went through on the dev server: `startCheckout` created `order_TUT4dYeTjRV5yG`, `confirmPayment` verified the signature and marked the order **paid**, and the receipt page rendered (`/orders/…?ref=SC-GNXFWF`). Razorpay's own dashboard also flagged the test transaction (₹728) as successful and the integration as complete. So cart → checkout → Razorpay → confirm → paid → receipt all work. (Earlier a stale/mismatched secret caused a 401 "Authentication failed"; fixed by regenerating a matching key id + secret pair. Lesson: the Razorpay secret shows only once — copy id + secret together.) **Live keys intentionally NOT used** — held for launch day.
- 2026-08-26 — **Local checkout smoke-test (dev server).** Verified working: site loads real Supabase data (27 products), cart (localStorage, 9/design + 15/bag caps, free-shipping ≥₹1500), checkout form (validation + pincode→state lookup), and `startCheckout()` — it created a Razorpay order and inserted a `pending` order row (proves **migration 013 / orders table is live** and the TEST keys are valid). `checkout.js` loaded, `window.Razorpay` is a function, and the `.razorpay-container` + checkout iframe were injected — so the front-end integration is correct. **Could not finish the payment in the in-app preview browser**: Razorpay's hosted sheet renders as a 0×0 iframe there (sandbox limitation, not a code bug). Paying with the test card + the `confirmPayment()` → receipt → order-status flip still needs a real browser. Note: one leftover `pending`/`failed` test order now sits in the DB. Still unverified: migrations 014 (admin lockdown) and 015 (customer accounts) — they don't touch checkout.
- 2026-08-26 — Local `.env.local` confirmed configured: Razorpay **TEST** keys (`rzp_test_…`), Supabase URL + publishable key + service-role key all set. Missing (fine for now): `RAZORPAY_WEBHOOK_SECRET` (only the booking payment-link path needs it, not retail checkout), `RESEND_API_KEY` (not wired), PostHog (optional).
- 2026-08-26 — Created this context file after a full read-through of the codebase. No code changed. Captured the catalogue→shop transition, the two-flow (enquiries vs orders) model, pricing/cart/checkout/accounts/admin architecture, migrations 013–015, env vars, and the pre-launch checklist.
