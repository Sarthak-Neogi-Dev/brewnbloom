# Brew and Bloom — FC Road, Pune

A warm, neighbourhood cafe website built with Next.js 16 (App Router), React 19 and Tailwind CSS 4.

## Features

**Customers**
- Browse the full menu with category tabs, search and veg filter
- Flip through an interactive history timeline (autoplay, arrows, keyboard, swipe)
- See opening/closing hours with a live "Open now" status (IST)
- Book a table with live time slots, capacity checks and confirmation codes
- Browse coupons, copy codes and apply them when booking
- Sign up, sign in, log out and manage bookings from `/account`

**Admin (`/admin`)**
- Add, edit, delete and hide menu items with prices
- Set opening/closing hours and closed days
- See all table bookings, filter/search and update statuses
- Create, edit, pause and delete percentage or flat-₹ coupons with validity and usage caps

**Chatbot (OpenAI-powered)**
- A floating chat widget on every page (hidden on `/admin`) plus a full `/chat` page
- Answers are grounded in the live cafe data (menu, prices, hours, coupons, booking rules, story, address)
- Questions outside that knowledge get a referral to the cafe phone number (`+91 20 2555 1234`) — no invented answers
- When OpenAI is not configured or unreachable, a deterministic local answer is served instead

## Getting started

1. Copy `.env.example` to `.env.local` and set `MONGODB_URI` and `OPENAI_API_KEY`.
2. Start MongoDB (local or Atlas) and install dependencies:

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Migrating existing JSON data

If you have an existing `data/store.json` from a previous version, import its records into MongoDB with:

```bash
bun run db:migrate
```

The import is idempotent (keyed by record id) and leaves `data/store.json` untouched as a backup. On a fresh database with no data, demo seed data (admin user, menu, hours, coupons) is inserted automatically on first use.

### Demo admin login

| Field | Value |
| --- | --- |
| Email | `admin@brewnbloom.in` |
| Password | `Bloom@2026` |

Override these before the first seed with `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env.local`. To re-seed demo data, drop the database and restart.

## Environment variables

See `.env.example` for a full template. Environment variables are loaded with `dotenv` (and natively by Next.js).

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/brewnbloom` | MongoDB connection string |
| `MONGODB_DB` | from URI | Optional database name override |
| `OPENAI_API_KEY` | — | OpenAI API key (required for AI answers; otherwise fallback) |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI chat model |
| `OPENAI_BASE_URL` | OpenAI default | Optional OpenAI-compatible endpoint |
| `OPENAI_TIMEOUT_MS` | `30000` | OpenAI request timeout |
| `SESSION_SECRET` | dev default | Secret for HMAC-signed session cookies |
| `ADMIN_EMAIL` | `admin@brewnbloom.in` | Seeded admin email |
| `ADMIN_PASSWORD` | `Bloom@2026` | Seeded admin password |

## How it works

- **Data**: MongoDB via Mongoose (`lib/models.ts`, `lib/mongodb.ts`, `lib/repository.ts`), auto-seeded on first use. Cached reads in `lib/data.ts` use Cache Components (`use cache`, `cacheLife`, `cacheTag`), and Server Actions call `updateTag` so admin edits appear immediately.
- **Auth**: passwords are hashed with `scrypt` and sessions are HMAC-signed `httpOnly` cookies (`lib/crypto.ts`, `lib/auth.ts`). Every admin action re-verifies the admin role on the server.
- **Bookings & coupons**: slots are generated from the configured hours with a 45-minute last-seating buffer and a 3-table-per-slot capacity. Coupons are validated server-side for active state, dates, guest count and usage limits, and are recorded on the booking for redemption at the cafe.
- **Photos**: curated remote Unsplash URLs configured via `images.remotePatterns` in `next.config.ts`, with graceful CSS fallbacks if offline.

## OpenAI chatbot

The site includes an assistant (`/chat` page and a floating widget) that calls OpenAI's Chat Completions API (`lib/openai.ts`), grounded in the live cafe facts built by `lib/chat-context.ts`.

Behavior:
- `POST /api/chat` accepts `{ "message": "...", "history": [...] }` (history of up to 10 user/assistant messages is sent for context).
- Out-of-scope questions (parking, wifi, …) are answered immediately with a phone referral: "I'm not able to answer that here. Please call us at +91 20 2555 1234…"
- In-scope questions are answered by OpenAI when `OPENAI_API_KEY` is set; otherwise a deterministic local answer built from the cafe data is served.
- The response is streamed as plain text (`text/plain`), with an `X-Chat-Source: openai | fallback | referral` header.
