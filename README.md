# Vala Rent a Car (demo)

A full car-rental website built by Nisja Studio: live availability, booking with pay-at-pickup, a private link for
customers to view or cancel, and an admin panel for bookings, a fleet calendar, cars and photos, prices (seasons,
longer-rental discounts, extras, pickup places), every site text in Albanian, English and German, and settings.
Vala Rent a Car is a fictional company.

## How it works
- Next.js 16 (App Router, server actions) on Vercel, Postgres on Supabase.
- The database itself refuses two overlapping bookings for the same car (exclusion constraint in
  `db/migrations/001_init.sql`), so two people booking at the same moment can't both succeed.
- Prices are computed on the server (`src/lib/pricing.ts`) and saved on each booking.
- Supabase's public REST API is closed with row-level security; the site talks to Postgres directly.

## Environment
- `DATABASE_URL`: Supabase connection string, "Transaction pooler" (port 6543). Required.
- `SESSION_SECRET`: optional; if missing, admin sessions are signed with a key derived from `DATABASE_URL`.
- `RESEND_API_KEY`: optional, for confirmation emails (not wired yet).

## First run
Open `/admin`: the first visit shows a one-time page to create the owner account. Later staff accounts are added
in Settings.

## Local development
```
node scripts/localdb.mjs      # real Postgres on 127.0.0.1:5433 with schema and demo data
npm run dev
python3 tests/e2e.py          # full booking, race, admin and cancel test (run node tests/cleanup.mjs first)
```
