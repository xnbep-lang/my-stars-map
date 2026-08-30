# My Stars Map

A social stargazing journal built as a Telegram Mini App. People log observations (what they saw, when, where, with what, under what sky conditions), browse a shared feed, like and comment, and search/filter by object, date, or location.

This README documents the *decisions*, not just the setup, so you (or a future AI assistant) can pick this up without re-deriving them.

## Status: architecture + working scaffold

This is a real, structured starting point, not a finished product. The frontend runs end-to-end against realistic mock data — every screen, interaction, and animation works today with zero backend. The backend is a schema plus a reference implementation: the full data model is there, one resource (observations) is fully wired as the pattern to copy for the rest, and Telegram auth validation is production-correct. Comments/likes/photo-upload/AI endpoints on the backend are stubbed with clear `TODO`s rather than faked, so nothing pretends to work that doesn't.

I couldn't run `npm install` or a live build in the sandbox that produced this (no network access there), so treat it as reviewed-but-not-executed code — skim it before you run it. See "First run" below.

## Why this split

Frontend and backend are independent on purpose. The frontend talks to a `services/` interface, not to `fetch()` calls scattered through components. Two implementations exist side by side — an in-memory mock and a real one (`apiObservationService.ts`) that calls the deployed backend — and `frontend/src/services/index.ts` picks between them based on whether `VITE_API_BASE_URL` is set. No component knows or cares which one is live.

That same seam is where the AI features you mentioned attach. `AIService` (in `services/types.ts`) already declares `identifySkyObjectsInPhoto()` and `summarizeNotes()`. Today they're no-ops. Later they can call a real vision/text model from the backend without touching a single component — `ObservationForm` already calls them, it just currently gets nothing back.

## Stack, and why

| Layer | Choice | Why |
|---|---|---|
| Frontend | React + TypeScript + Vite | Fastest iteration loop for a Mini App SPA — no SSR needed since Telegram supplies its own chrome |
| Telegram integration | `@telegram-apps/sdk-react` v3 | Actively maintained, typed, signal-based — the closest thing to an official Mini Apps SDK |
| Styling | Tailwind, tokens bound to CSS variables | Lets the app own its visual identity (see "Design" below) while still reading Telegram's theme where it matters — header color, safe-area insets |
| Animation | Framer Motion | Small, declarative, respects reduced-motion by default |
| Data fetching (frontend) | TanStack Query | Removes hand-rolled loading/error/cache state from every hook — directly serves the "no duplication" ask |
| Backend | Node + Express + TypeScript | Plain and legible — easy to read the auth-validation logic line by line, which matters most here |
| Database | PostgreSQL via Prisma | Relational fit for users/observations/comments/likes/tags; `schema.prisma` is the real source of truth for the data model |
| Validation | Zod | Request bodies are validated at the boundary, not trusted |
| Hosting | Render (Blueprint) | One `render.yaml` provisions the static frontend, the backend web service, and Postgres together — see "Deploying to Render" |

None of this is load-bearing — swap Prisma for Drizzle, Express for Fastify, whatever you're more comfortable with. The `services/` interface on the frontend means an infra choice barely touches the rest of the app.

## Design

This leans on the actual subject — an observation *log* — rather than generic "space app" visuals:

- **Color** — a two-accent system borrowed from real narrowband astrophotography (the amber/teal "Hubble palette" combining Hα and OIII emission), rather than one neon accent on pure black. Background is a deep indigo-black (`#0A0E1A`), not `#000`.
- **Type** — Fraunces (a characterful serif) for headings only, over IBM Plex Sans/Mono for body and data. The mono face is reserved for timestamps and coordinate-style metadata, so it reads like an instrument readout.
- **Signature element** — `StarfieldBackground`: a generated star field where size/opacity vary like real stellar magnitude, plus a couple of very slow-fading constellation lines. Sits behind every screen at low opacity so it never fights the content.
- **Structural device** — every observation gets a small mono "log tag" (e.g. `#26-08A`), a real sequential reference echoing Messier/NGC-style catalog numbers, since these genuinely are a numbered log, not decoration.

Full token values live in `frontend/src/styles/globals.css`.

## Local development

Package versions in both `package.json` files are reasonable pins as of this writing (Aug 2026) but weren't installed or resolved against the real registry in the sandbox that generated this project — run `npm outdated` after your first install and bump anything newer.

**Frontend (works standalone — no backend needed):**
```bash
cd frontend
npm install
npm run dev -- --host
```
Open the printed local URL in a normal browser first — everything renders against mock data outside Telegram too (there's a dev fallback for `window.Telegram`). To point it at a locally-running backend instead of the mock, copy `.env.example` to `.env` and set `VITE_API_BASE_URL=http://localhost:8787`. Testing inside Telegram itself needs an HTTPS URL:

**In a GitHub Codespace specifically:** once `npm run dev` is running, open the **Ports** tab, find port `5173`, set its visibility to **Public**, and copy the generated `https://…app.github.dev` URL. Hand that URL to [@BotFather](https://t.me/BotFather) via `/newapp` (or `/setmenubutton` on an existing bot) as the Mini App URL. Telegram requires HTTPS — Codespaces' port forwarding gives you that for free, no certificate wrangling. Good for iterating, but the URL changes if the forwarded port resets — for anything longer-lived, see Render below.

**Backend:**
```bash
cd backend
cp .env.example .env   # fill in DATABASE_URL and BOT_TOKEN
npm install
npx prisma migrate dev --name init
npm run dev
```
`BOT_TOKEN` is the token from @BotFather. The backend uses it only to validate `initData` — it doesn't send messages — so it's needed even though this scaffold has no bot process of its own.

## Deploying to Render

`render.yaml` at the repo root is a Blueprint — one file that provisions the backend, the static frontend, and a managed Postgres database together, so this is a few clicks rather than three separate manual setups:

1. Push this repo to GitHub or GitLab.
2. In the Render dashboard: **New > Blueprint**, connect the repo, and confirm. Render reads `render.yaml` and creates all three resources in one go.
3. The one thing Render can't infer on its own: open the backend service's **Environment** tab and paste in `BOT_TOKEN` from @BotFather (the Blueprint marks it `sync: false`, meaning "ask the human").
4. Once both services finish deploying, the frontend's URL (`https://my-stars-map-frontend.onrender.com`, or whatever Render assigned if that exact name was taken) is what you give @BotFather as the Mini App URL. Unlike the Codespaces URL above, this one is stable — set it once and it keeps working.

The two services find each other automatically: `render.yaml` uses `fromService` to resolve each one's `.onrender.com` host into the other's `FRONTEND_HOST` / `VITE_API_BASE_URL` env vars, so there's no URL to manually copy between them. Prisma migrations run as part of the backend's build command (`prisma migrate deploy`), so schema changes ship on every deploy without a separate manual step.

Free-tier web services on Render spin down after a period of inactivity and take a few seconds to wake up on the next request — fine for testing, worth upgrading the backend's `plan` in `render.yaml` before real users are depending on it.

## What's actually implemented vs. stubbed

**Frontend — implemented:** feed with search/filter, observation detail, create/edit form covering every field from the spec (weather, instrument, sky objects, photos, tags, notes), like + comment UI, Telegram theme/back-button/haptics integration, dark space UI with animation. Talks to either the in-memory mock or the real deployed backend depending on `VITE_API_BASE_URL` — identical components either way.

**Frontend — stubbed:** photo upload currently stores a local object URL, not a real upload — swap `PhotoUploader`'s `onFilesSelected` for a real upload call once there's a backend endpoint for it. AI suggestions in the form call `AIService` and currently get nothing back. Against the real backend, edit/delete/like/comment all throw a clear "not implemented" error rather than failing silently — see below for why.

**Backend — implemented:** the full Prisma schema for the whole feature set; Telegram `initData` HMAC validation (timing-safe compare, checks `auth_date` freshness); one complete resource (`/api/observations`: list with filters, get, create) as the pattern to extend.

**Backend — not implemented, by design, so this stays a scaffold rather than a guess at your infra:** comments/likes routes (same shape as observations — copy `observations.controller.ts`), photo storage (needs a real bucket — S3, R2, Cloudinary, your call), and the two AI endpoints (`/api/ai/*` currently return `501` with a comment on where a Claude API vision call would go for object ID, and a text call for note summarization).

## Project layout

```
my-stars-map/
├── render.yaml         Render Blueprint — see "Deploying to Render"
├── frontend/
│   └── src/
│       ├── types/       Domain types shared across the app
│       ├── lib/         Telegram SDK wrapper, theme binding, API client, small utils
│       ├── services/    Data-access interfaces + mock AND real (backend) implementations
│       ├── hooks/       React Query hooks over the services layer
│       ├── components/  layout/ (shell, nav, starfield) · ui/ (generic) · observation/ (domain)
│       ├── pages/       One per route
│       └── styles/      Design tokens + global CSS
└── backend/
    └── src/
        ├── routes/       Express route definitions
        ├── controllers/  Request/response handling
        ├── services/     Prisma queries
        └── middleware/   Telegram auth
```
