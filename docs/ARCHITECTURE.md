# Architecture

## Overview

```
 Website (React, Vite)  ──┐                      ┌── PostgreSQL
 Staff dashboard (/admin) ├── HTTPS / JSON ── API (Express) ── Drizzle ORM ──┤
 Mobile app (Expo)  ──────┘                      └── uploads/ (photos)
            ▲                                     ▲
            └──────── packages/shared ────────────┘
     (types · Zod schemas · constants · design tokens · helpers)
```

- One API and one database serve both apps, so a change made in the dashboard shows up on web and mobile at once.
- Validation rules are written once (`packages/shared/src/schemas.ts`) and run in the browser, in the app and on the
  server. The server is the authority: it re-validates everything.
- Business logic lives only in the API (`apps/api/src/services`). Clients never compute permissions or data rules.

### Why Drizzle instead of Prisma
Both were acceptable for this project. Drizzle was chosen because it is pure TypeScript with no native engine
download: installs reliably on Windows, school networks and CI, and the migrations are plain SQL files you can read.

## Data model

| Table | Key columns | Notes |
|---|---|---|
| `users` | id, name, email (unique), password_hash, role (`ADMIN`/`EDITOR`), is_active, last_login_at | Staff only. Passwords hashed with bcrypt (12 rounds). |
| `sessions` | id, user_id → users, token_hash (unique), expires_at, user_agent, ip | Only a SHA-256 of the token is stored; the token lives in the cookie. |
| `sites` | id, slug (unique), name, town, category (`HISTORICAL`/`RELIGIOUS`/`NATURAL`), tags[], summary, story, image_url/alt/credit/credit_url, address, latitude, longitude, getting_there, opening_hours, entrance_fee, best_time_to_visit, tips[], is_published, is_featured, sort_order | Categories drive filters; tags are free labels shown on photo badges. |
| `inquiries` | id, name, email, phone, visit_date, group_size, message, status (`NEW`/`IN_PROGRESS`/`RESOLVED`), admin_notes, handled_by_id → users | Sent by visitors from web or mobile. |
| `inquiry_sites` | inquiry_id → inquiries, site_id → sites | Which places an inquiry is about (many-to-many). |

Favorites are deliberately **not** stored on the server: visitors have no accounts, so favorites (and the trip order)
live on each device as small snapshots that also work offline.

## API

Base path `/api`. All responses are JSON: `{ "data": ... }` on success, `{ "error": { code, message, fields? } }`
on failure. `fields` maps form fields to messages (status 422 for validation, 409 for conflicts).

### Public
| Method | Path | Description |
|---|---|---|
| GET | `/health` | API and database status |
| GET | `/sites?q=&category=&featured=&slugs=` | Published sites (search, filter, featured, list by slugs) |
| GET | `/sites/:slug` | One published site |
| POST | `/inquiries` | Send an inquiry (rate-limited: 5 per 10 min per IP; honeypot field) |

### Staff (signed in)
| Method | Path | Roles |
|---|---|---|
| POST | `/auth/login` · `/auth/logout` | — (login rate-limited: 10 failures per 15 min per IP) |
| GET | `/auth/me` | any |
| POST | `/auth/change-password` | any (signs out other devices) |
| GET | `/admin/stats` | any |
| GET/POST | `/admin/sites` | ADMIN, EDITOR |
| GET/PATCH/DELETE | `/admin/sites/:id` | ADMIN, EDITOR |
| POST | `/admin/uploads` (multipart `image`) | ADMIN, EDITOR — JPG/PNG/WebP ≤ 5 MB, file signature checked |
| GET | `/admin/inquiries?status=&q=` · `/admin/inquiries/:id` | ADMIN, EDITOR |
| PATCH | `/admin/inquiries/:id` | ADMIN, EDITOR |
| DELETE | `/admin/inquiries/:id` | ADMIN |
| GET/POST | `/admin/staff` · PATCH `/admin/staff/:id` | ADMIN |

## Security

- **Authentication:** opaque random session token (256-bit) in an `httpOnly` cookie; `Secure` in production.
  API clients may also send it as `Authorization: Bearer`. Sessions expire (default 7 days) and are revoked on
  logout, password change, password reset and deactivation.
- **Authorization:** enforced in the API (`requireAuth`, `requireRole`), not just by hiding buttons. Safeguards:
  you can't demote or deactivate yourself, and the last active administrator can't be removed.
- **CSRF:** SameSite cookie + CORS allowlist + an Origin check that rejects writes from other websites.
- **Input:** every body and query is validated with Zod; search terms are escaped; uploads are type-, size- and
  signature-checked and stored under random names.
- **Login:** same error and same timing for unknown email or wrong password; rate limiting.
- **Headers:** Helmet defaults; no secrets in client bundles; logs redact cookies and passwords.

## Clients

- **Web:** `src/router.tsx` defines routes; the staff dashboard is code-split and only checks the session inside
  `/admin`. Search, filters and the open story live in the URL (shareable, back-button friendly).
- **Map:** Leaflet with CARTO/OpenStreetMap tiles. The website uses react-leaflet (`/map`, loaded only when opened);
  the app renders the same Leaflet page in a WebView (`src/map`). Tiles are free for low traffic and need the
  attribution shown on the map; for heavy production use, switch `MAP.tileUrl` in `packages/shared` to a paid provider.
  Sites without coordinates are listed as "not on the map yet" until staff add them in the dashboard.
- **Mobile:** Expo Router screens in `app/`. React Query handles caching, retries, pull-to-refresh and pausing while
  offline (NetInfo). Images are cached by `expo-image`. The API address is auto-detected during development.
