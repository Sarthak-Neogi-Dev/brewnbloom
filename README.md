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

**Chatbot (Ollama-powered)**
- A floating chat widget on every page (hidden on `/admin`) plus a full `/chat` page
- Answers are grounded in the live cafe data (menu, prices, hours, coupons, booking rules, story, address)
- Questions outside that knowledge get a referral to the cafe phone number (`+91 20 2555 1234`) — no invented answers
- When Ollama is not reachable, a deterministic local answer is served instead

## Getting started

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo admin login

| Field | Value |
| --- | --- |
| Email | `admin@brewnbloom.in` |
| Password | `Bloom@2026` |

Override these before the first run with `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env.local`. Data is auto-seeded into `data/store.json` on first run; delete that file to re-seed with new credentials or reset demo data.

## How it works

- **Data**: `data/store.json` is a local JSON store written atomically with serialized access (`lib/store.ts`). Cached reads in `lib/data.ts` use Cache Components (`use cache`, `cacheLife`, `cacheTag`), and Server Actions call `updateTag` so admin edits appear immediately.
- **Auth**: passwords are hashed with `scrypt` and sessions are HMAC-signed `httpOnly` cookies (`lib/crypto.ts`, `lib/auth.ts`). Every admin action re-verifies the admin role on the server.
- **Bookings & coupons**: slots are generated from the configured hours with a 45-minute last-seating buffer and a 3-table-per-slot capacity. Coupons are validated server-side for active state, dates, guest count and usage limits, and are recorded on the booking for redemption at the cafe.
- **Photos**: curated remote Unsplash URLs configured via `images.remotePatterns` in `next.config.ts`, with graceful CSS fallbacks if offline.

> This local JSON store is intended for a single-instance cafe deployment or demo. For multi-instance production hosting, swap `lib/store.ts` for a database.

## Ollama chatbot

The site includes an assistant (`/chat` page and a floating widget). It talks to a local Ollama server and is configured with environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server endpoint |
| `OLLAMA_MODEL` | `llama3.2` | Model name |
| `OLLAMA_TIMEOUT_MS` | `120000` | Request timeout |

Setup:

```bash
ollama pull llama3.2
ollama serve
```

Behavior:
- `POST /api/chat` accepts `{ "message": "...", "history": [...] }` (history of up to 10 user/assistant messages is sent for context).
- Out-of-scope questions (parking, wifi, …) are answered immediately with a phone referral: "I'm not able to answer that here. Please call us at +91 20 2555 1234…"
- In-scope questions are answered by Ollama when reachable; otherwise a deterministic local answer built from the cafe data is served.
- The response is streamed as plain text (`text/plain`), with an `X-Chat-Source: ollama | fallback | referral` header.
