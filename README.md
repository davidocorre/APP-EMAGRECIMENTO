# Fat Burn Protocol

A full-stack **Next.js PWA** for fat loss — a Netflix-style members area with nutrition,
training, and medication programs, an in-app **AI coach** (Claude), VIP membership, and
groundwork for **Perfect Pay** payments.

- **Framework:** Next.js 15 (App Router) — frontend **and** backend (route handlers)
- **Database:** PostgreSQL via **Prisma** (one-click on Railway)
- **Auth:** email + password, JWT in an httpOnly cookie (`jose` + `bcryptjs`)
- **AI:** Anthropic Claude (`@anthropic-ai/sdk`), streaming, with prompt caching
- **PWA:** installable, offline app shell (manifest + service worker)
- **Branding:** palette + icons derived from the Fat Burn Protocol logo

---

## Features

- **Login / Register** with auto-granted "included" starter program.
- **Members area (Netflix-style):** horizontal rows of program cards by category.
  - One offer (`core-protocol`) is **included/unlocked** on signup.
  - Other programs are **locked upsells** with a `Buy / Unlock` button.
- **VIP membership** (monthly): weekly check-ins + unlimited AI coach.
- **Programs** for Nutrition, Training, and Medications (educational, with disclaimers).
- **AI Coach "Burn":** chat powered by Claude. Users paste their **own Anthropic API key**
  (stored AES-256-GCM encrypted) in Settings, or VIPs use the managed server key.
- **Perfect Pay ready:** checkout-redirect hooks + a signed webhook endpoint that grants
  access / activates VIP after payment.

---

## Local development

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env
#   - set APP_SECRET:  node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
#   - point DATABASE_URL at a Postgres instance

# 3. Create the schema + seed the catalog
npm run db:push
npm run db:seed

# 4. (Re)generate the logo + PWA icons from the source PNG (optional, already committed)
npm run logo -- "C:/path/to/your/logo.png"

# 5. Run
npm run dev      # http://localhost:3000
```

> No Postgres handy? Spin one up with Docker:
> `docker run -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16`

---

## Deploy to Railway

1. Push this repo to GitHub.
2. On [Railway](https://railway.app): **New Project → Deploy from GitHub repo**.
3. Add a **PostgreSQL** plugin (New → Database → PostgreSQL). Railway injects `DATABASE_URL`.
4. Add these service **Variables**:
   | Variable | Value |
   |---|---|
   | `APP_SECRET` | a long random string (see command above) |
   | `COACH_MODEL` | `claude-opus-4-8` (or another current model) |
   | `ANTHROPIC_API_KEY` | *(optional)* server key used as VIP fallback |
   | `PERFECTPAY_WEBHOOK_TOKEN` | *(optional, set when wiring Perfect Pay)* |
   | `NEXT_PUBLIC_APP_URL` | your Railway URL, e.g. `https://your-app.up.railway.app` |
5. Deploy. `railway.json` handles the rest:
   - **build:** `prisma generate && next build`
   - **release/start:** `prisma db push` + seed, then `next start`
   - **healthcheck:** `GET /api/health`

`prisma db push` is the easiest no-migration-files path; the seed is idempotent, so it's safe
on every deploy.

---

## Wiring Perfect Pay (later)

The groundwork is in place — payments are currently **simulated** so the flow works end-to-end.

1. In Perfect Pay, create a product/plan per offer and per the VIP subscription.
2. Set each `Product.perfectPayUrl` (checkout link) and `Product.perfectPayCode` (so the
   webhook can match the sale to the product). Do this in `prisma/seed.mjs` or via `db:studio`.
   - When `perfectPayUrl` is set, the **Unlock** / **Go VIP** buttons redirect to checkout
     instead of doing the simulated unlock (see `app/api/unlock/route.ts`,
     `app/api/vip/subscribe/route.ts`).
3. Point Perfect Pay's postback/webhook at:
   `https://YOUR_APP/api/webhooks/perfectpay?token=YOUR_PERFECTPAY_WEBHOOK_TOKEN`
4. Adjust the payload field mapping in `app/api/webhooks/perfectpay/route.ts` (search `TODO`)
   to match your account's real postback shape. On an approved sale it creates an
   `Entitlement` (or flips `isVip`) for the buyer's email.

---

## Project structure

```
app/
  (auth)/login, (auth)/register   # auth pages
  (app)/                          # authed shell + nav (middleware-protected)
    dashboard/                    # Netflix-style members area
    product/[slug]/               # program + lessons (gated)
    vip/  coach/  settings/
  api/                            # backend route handlers
    auth/{register,login,logout}  me-less cookie-session auth
    unlock/  vip/subscribe/       # purchase + VIP (simulated, Perfect-Pay-ready)
    coach/                        # streaming Claude chat
    settings/apikey/              # store/remove encrypted Anthropic key
    webhooks/perfectpay/          # payment webhook (stub, ready)
    health/                       # Railway healthcheck
lib/         prisma, auth, jwt (edge-safe), crypto, coach, markdown
components/  Logo, AppNav, cards, forms, CoachChat, …
prisma/      schema.prisma + idempotent seed.mjs
scripts/     process-logo.mjs (crops logo + builds PWA icons)
public/      manifest, sw.js, logo.png, icons/
```

> **Disclaimer:** All content (including medication info) is educational only and not medical
> advice. Users are told to consult a licensed physician.
