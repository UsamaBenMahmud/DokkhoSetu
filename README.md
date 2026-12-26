# DokkhoSetu (দক্ষ সেতু)

AI School Workforce & Skills Alignment Platform — see which skills employers ask for, which ones a programme teaches, and what to do about the gap.

> **Important:** All pre-loaded data is deterministic synthetic demo data. No accounts, external databases, real job feeds, or verified pilot results are included.

## Setup and Run

```bash
npm install
npm run dev
```

The Express + Vite server listens on `process.env.PORT` (default `3000`).

## Test and Lint

```bash
npm test
npm run lint
```

You can also run the same pure-logic test suite live in the browser at `/testing`, plus check `/api/health` and run a single smoke check on the sample employer advert.

## Build and Production Start

```bash
npm run build
npm start
```

`npm run build` builds the React frontend into `dist/` and bundles `server.ts` into `server.js`. `npm start` runs `node server.js`, serving both the `/api/*` endpoints and the SPA with history fallback for unknown non-API paths.

## Publishing to Cloud Run (Google AI Studio)

1. Ensure `GEMINI_API_KEY` is configured via **Settings > Secrets** if you want live Gemini structured outputs (optional; rule-based fallbacks run automatically when unset).
2. Press **Publish** in Google AI Studio. No login, Firebase, or external database is required.

## Environment Variables

See `.env.example` for names only:
- `GEMINI_API_KEY` — optional server-side key for `@google/genai` (`gemini-helium`, `store: false`)
- `PORT` — server port (defaults to `3000`)
- `APP_URL` — runtime URL injected by the hosting platform

## Architecture

- `src/domain/` — types, 40-skill taxonomy, deterministic seed data (72 requirements, 40 graduates, 12 roles, 6 programmes), pure calculations, alias extractor, CSV escaper, revenue model, fallbacks, shared test suite
- `src/data/` — resilient `localStorage` delta persistence and shared React app state/router
- `src/ai/` — versioned prompts, server-side Gemini Interactions API wrapper (validation, caching, timeout, retry, hourly cap), and client API wrapper with offline fallback
- `src/components/` — accessible layout, error boundary, confirmation dialog, demo guide, SVG/CSS charts
- `src/pages/` — `/`, `/demand`, `/employer`, `/curriculum`, `/coach`, `/outcomes`, `/launch`, `/features`, `/testing`, `/about`, and 404
- `tests/` — `node:test` runner executing the shared domain suite
- `server.ts` — Express server with security headers, 20 KB body limit, rate limiting (~20/min/client), `/api/health`, `/api/extract`, `/api/module`, `/api/plan`

## Limitations

- Demo data only; additions, edits, and deletions are saved only in the current browser's `localStorage` and are not shared.
- No login, authentication, external job feeds, or university/HR integrations.
- AI results are drafts and suggestions that require human review before academic or hiring use.
