# The Pangasinan Heritage Digital Showcase

| | |
|---|---|
| **Project title** | The Pangasinan Heritage Digital Showcase (Lakbay Pangasinan) |
| **Student name** | Ofiaza, Denmark |
| **Selected framework** | Next.js 14 (App Router), Static Site Generation |
| **Live website** | [https://itsd3m.github.io/lakbay-pangasinan/](https://itsd3m.github.io/lakbay-pangasinan/) |

The showcase website is in [`showcase/`](showcase/) and is deployed to GitHub Pages by
[`.github/workflows/deploy-showcase.yml`](.github/workflows/deploy-showcase.yml). Its component library follows Atomic Design
(atoms, molecules, organisms) and can be browsed on the live site at `/design-system/`.

The rest of this repository is the full Lakbay Pangasinan project: the Android app (Activity 3, `apps/mobile`), a web app with a
staff dashboard (`apps/web`) and the API they share (`apps/api`).

---

## Lakbay Pangasinan (full project)

*Heritage & travel guide.* A web app, an Android/iOS app and a shared API for discovering the heritage of Pangasinan — historic landmarks,
pilgrimage churches and natural wonders — with visitor guides, a trip planner and an inquiry inbox for staff.

| | |
|---|---|
| **Web** (`apps/web`) | React 19 · Vite 7 · TypeScript · Tailwind CSS 4 · React Router 7 · TanStack Query |
| **Mobile** (`apps/mobile`) | React Native 0.88 · Expo SDK 58 · Expo Router · TypeScript |
| **API** (`apps/api`) | Node.js · Express 5 · TypeScript · Drizzle ORM · Zod |
| **Database** | PostgreSQL 16 (one database shared by web and mobile) |
| **Shared** (`packages/shared`) | Types, Zod validation schemas, constants, design tokens, helpers |

## 1. What it does

**Visitors (web and mobile, no account needed)**
- Browse, search and filter heritage sites by category (Historical, Religious, Natural)
- Read each site's story and a visitor guide (directions, hours, fees, best time, tips)
- See every destination on a map (OpenStreetMap via Leaflet, no API key), filter it, and show your trip as a route
- Save favorites (kept on the device) and turn them into a trip: reorder stops, open the route in Google Maps
- Send an inquiry to the team about one or more places

**Staff (web dashboard at `/admin`)**
- Sign in with email and password (httpOnly session cookie)
- Add, edit, publish/unpublish, feature and delete sites; upload photos with credits
- Read and answer inquiries, track status and internal notes
- Administrators also manage staff accounts (Administrator or Editor role)

Everything staff change in the dashboard appears in the website and the mobile app immediately, because both read
the same API and database.

## 2. Project structure

```
pangasinan-heritage/
├── apps/
│   ├── api/            Express REST API, Drizzle schema + migrations, seed, tests
│   │   ├── drizzle/    SQL migrations (committed; applied with db:migrate)
│   │   ├── src/        app, routes, services, middleware, db, seed
│   │   └── test/       integration tests against a real PostgreSQL database
│   ├── web/            React + Vite website and staff dashboard
│   └── mobile/         Expo app (Expo Router file-based screens in app/)
├── packages/
│   └── shared/         Types, validation, constants, design tokens, helpers (used by all three apps)
├── docs/               Architecture, design system, deployment and testing notes
├── docker-compose.yml  Optional local PostgreSQL
└── render.yaml         One-click deployment blueprint (API + database + web)
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/DESIGN.md](docs/DESIGN.md) ·
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) · [docs/TESTING.md](docs/TESTING.md)

## 3. Requirements

- **Node.js 20.19 or newer** (22 LTS recommended) and npm
- **PostgreSQL 14+** — install it directly, or run `docker compose up -d` if you have Docker
- For the phone app: the **Expo Go** app from the Play Store / App Store (it must support SDK 58)

> **Windows + OneDrive tip:** `node_modules` folders contain tens of thousands of files and make OneDrive sync
> slowly. Either keep the project outside OneDrive (e.g. `C:\dev\pangasinan-heritage`) or pause syncing while you
> install.

## 4. Installation

```bash
npm install                     # installs every app and package (npm workspaces)
```

## 5. Environment variables

Copy each example file and adjust it:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env          # optional in development
cp apps/mobile/.env.example apps/mobile/.env    # optional in development
```
(On Windows PowerShell use `Copy-Item` instead of `cp`.)

| File | Key | Purpose |
|---|---|---|
| `apps/api/.env` | `DATABASE_URL` | PostgreSQL connection string |
| | `TEST_DATABASE_URL` | Separate database for automated tests (wiped by tests) |
| | `CORS_ORIGINS` | Browser origins allowed to call the API (comma-separated) |
| | `COOKIE_SECURE`, `COOKIE_SAMESITE`, `COOKIE_DOMAIN` | Staff session cookie settings (see deployment) |
| | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | First administrator created by the seed |
| | `UPLOAD_DIR` | Where uploaded photos are stored |
| `apps/web/.env` | `VITE_API_URL` | API URL for production builds (leave empty in development) |
| `apps/mobile/.env` | `EXPO_PUBLIC_API_URL` | API URL; leave empty in development (auto-detected) |

Secrets (database passwords, admin password) only ever live in `apps/api/.env` or your hosting provider's settings.
Nothing secret is bundled into the web or mobile apps. `.env` files are git-ignored.

## 6. Database setup

1. Create a database user and the two databases (skip if you use `docker compose up -d`, which creates
   `pangasinan_heritage` for you):
   ```sql
   CREATE ROLE heritage LOGIN PASSWORD 'heritage' CREATEDB;
   CREATE DATABASE pangasinan_heritage OWNER heritage;
   ```
   The test database is created automatically the first time you run the tests.
2. Apply migrations and add the starter content:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
   The seed adds the six launch sites and creates the first administrator. If `SEED_ADMIN_PASSWORD` is empty, it
   prints a generated password **once** — copy it. Photos are looked up on Wikimedia Commons (free licenses only) with
   their author and license credit; without internet the sites get a branded placeholder, and you can run
   `npm run db:seed -- --refresh-images` later. The seed never overwrites changes made in the dashboard.

## 7. Migrations

- Schema lives in `apps/api/src/db/schema.ts`.
- After changing it: `npm run db:generate` creates a new SQL file in `apps/api/drizzle/` — review it and commit it.
- `npm run db:migrate` applies pending migrations (safe to repeat; never drops data on its own).
- Destructive changes (dropping or renaming columns) should be reviewed and backed up first.

## 8. Running locally

```bash
npm run dev          # API on http://localhost:4000 + website on http://localhost:5173
npm run dev:mobile   # Expo dev server — scan the QR code with Expo Go
```

- Website: http://localhost:5173 · Staff dashboard: http://localhost:5173/admin
- API health check: http://localhost:4000/api/health
- **Phone on the same Wi-Fi:** the app finds the API on your PC automatically (it uses the address Expo Go
  connected to, port 4000). If Windows Firewall asks, allow Node.js on private networks. If it still can't connect,
  set `EXPO_PUBLIC_API_URL=http://<your-PC-IP>:4000` in `apps/mobile/.env` and restart Expo.
- Android emulator: works out of the box (uses `10.0.2.2`). Expo web preview: press `w` in the Expo terminal.

Run one app at a time if you prefer: `npm run dev:api`, `npm run dev:web`, `npm run dev:mobile`.
Lost the admin password? `npm run admin:create -- --email you@example.com` resets it (prints a new one).

## 9. Testing

```bash
npm test            # shared unit tests + API integration tests (real PostgreSQL) + web unit tests
npm run typecheck   # TypeScript checks for every app and package
```

What is covered, and what still needs a real device, is in [docs/TESTING.md](docs/TESTING.md).

## 10. Production builds

```bash
npm run build                       # builds the API (apps/api/dist) and the website (apps/web/dist)
npm run start -w @ph/api            # runs the built API
npm run db:migrate:prod -w @ph/api  # applies migrations using the built files
```

Mobile builds are made with Expo EAS (see below).

## 11. Deployment (summary)

Full step-by-step guide: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

Free setup (what this project is configured for):

- **Database:** Neon free PostgreSQL. Uploaded photos are stored in the database, so nothing is lost when the
  API restarts.
- **API:** Render free web service (`render.yaml`). It sleeps after 15 idle minutes; the first request after
  that takes up to a minute.
- **Website:** Vercel (`apps/web/vercel.json`). Vercel forwards `/api` and `/uploads` to Render, so the
  website and API share one address and `VITE_API_URL` stays empty.
- **Android:** an installable APK from Expo EAS (`npm run build:preview` in `apps/mobile`).

A Docker image (`apps/api/Dockerfile`) is still available for other hosts.

App identifiers: Android package and iOS bundle ID are both `ph.lakbaypangasinan.app` (change them in
`apps/mobile/app.config.ts` before your first store upload if you prefer another).
