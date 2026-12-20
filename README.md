# Christy's Imperium Inn — Anomabo, Ghana

A modern luxury boutique hotel booking platform and protected Admin Portal built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma + PostgreSQL (Supabase), and Paystack (Card, Mobile Money, Bank + Pay at Hotel).

**Copyright © KBTECHSOLUTIONS. All rights reserved.**

## Architecture Overview

1. **Public Guest Experience**
   - `/` — Full-screen coastal hero, sticky availability search bar, Featured Rooms & Suites carousel, Experiences & Amenities, Anomabo Neighborhood Guide, verified guest reviews, newsletter signup.
   - `/rooms` — Real-time date & occupancy availability filtering (excluding overlapping non-cancelled bookings, maintenance blocks, and inactive rooms) + category/vibe tag filters.
   - `/rooms/[slug]` — Photo gallery, editorial description, amenities, house rules, transparent dynamic pricing calculator, and interactive date-picker booking widget.
   - `/book` — Multi-step checkout: guest details, optional add-ons, promo code validation, transparent totals, and either **Paystack Checkout** (Card / Mobile Money / Bank) or **Pay at Hotel** confirmation with unique booking reference code (`CII-YYYY-XXXX`) and simulated email receipt preview.
   - `/dining`, `/contact`, `/lookup` — Coastal dining menu & reservations teaser, database-persisted contact form, and self-service booking lookup by reference code + email.

2. **Protected Admin Portal (`/admin`)**
   - Protected by Next.js `middleware.ts` + server-side `requireAdmin()` RBAC guard using signed HTTP-only JWT cookies (`jose`) and `bcryptjs` password hashing.
   - `/admin/login` — Secure admin sign-in.
   - `/admin` — Revenue KPI, occupancy rate, today's check-ins/check-outs, pending requests, 30-day revenue/bookings chart, and upcoming arrivals.
   - `/admin/bookings` — Searchable/filterable bookings table, status transitions, internal staff notes, printable/CSV export summary, and manual walk-in/phone booking creation.
   - `/admin/rooms` — Full room CRUD, active/maintenance toggles, photo URL or Supabase Storage upload, and room date-blocking for maintenance/offline reservations.
   - `/admin/offers` — Add-on & promo code CRUD with percentage/flat discounts and expiration dates.
   - `/admin/messages` & `/admin/settings` — Contact inbox (unread/read/replied + notes) and hotel-wide settings (tax %, flat service fee, check-in/out times, currency, contact details).

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

3. **Push schema & seed sample data:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
   *(Alternatively, run `prisma/supabase_migration.sql` in the Supabase SQL Editor, then run `npm run db:seed`.)*

4. **Start development server:**
   ```bash
   npm run dev
   ```

### Seeded Demo Admin Account
- **URL:** `/admin/login`
- **Email:** `admin@christysimperium.com`
- **Password:** `ImperiumAdmin2026!`

### Sample Promo Codes (Seeded)
- `ANOMABO15` — 15% off room subtotal
- `IMPERIUM50` — $50 off total stay

---

## Deploying to Vercel + Supabase + Paystack

1. **Create a Supabase Project**
   - Copy the **Transaction Pooler** URL (port `6543`, `?pgbouncer=true`) into `DATABASE_URL`.
   - Copy the **Direct Connection** URL (port `5432`) into `DIRECT_URL`.
   - *(Optional)* Add `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` for admin room image uploads to the `room-images` bucket.

2. **Configure Paystack (Test Mode)**
   - Copy `PAYSTACK_SECRET_KEY` (`sk_test_...`) and `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (`pk_test_...`) from your Paystack Dashboard (Settings → API Keys & Webhooks).
   - Set your Paystack Webhook URL to `https://your-domain.vercel.app/api/webhooks/paystack` (signed via `x-paystack-signature` HMAC SHA-512).

3. **Deploy to Vercel**
   - Import the repository into Vercel and paste all variables from `.env.example`.
   - Set `NEXT_PUBLIC_APP_URL` to your production `https://...vercel.app` URL.
   - Run `npx prisma db push && npm run db:seed` once against your Supabase `DIRECT_URL` from your local terminal.
