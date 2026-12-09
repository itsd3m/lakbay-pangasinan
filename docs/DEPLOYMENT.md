# Deploying Lakbay Pangasinan (free plan)

| Part | Host | Free-plan limits worth knowing |
| --- | --- | --- |
| Database | **Neon** (PostgreSQL) | 0.5 GB storage. Plenty for this app, including uploaded photos (max 5 MB each). |
| API | **Render** web service | Sleeps after 15 idle minutes; the next visit waits up to ~1 minute while it wakes. No shell. |
| Website | **Vercel** | Forwards `/api/*` and `/uploads/*` to Render, so staff sign-in works as a normal first-party cookie. |
| Android app | **Expo EAS** | Free builds wait in a queue (often 10–30 min). Produces an `.apk` you install directly. |

Do the steps in order — each one needs an address from the one before.
Commands are for **PowerShell on Windows**, run from `C:\dev\PangasinanHeritage` unless stated.

---

## 1. Put the code on GitHub

Render, Vercel and EAS all build from a Git repository.

1. Check Git is installed: `git --version`. If not, install **Git for Windows** (git-scm.com), then reopen PowerShell.
2. On github.com → **New repository** → name `lakbay-pangasinan`, **Private**, no README → **Create**.
3. In PowerShell:

   ```powershell
   cd C:\dev\PangasinanHeritage
   git init
   git add .
   git status            # make sure no .env file is listed
   git commit -m "Lakbay Pangasinan"
   git branch -M main
   git remote add origin https://github.com/<your-username>/lakbay-pangasinan.git
   git push -u origin main
   ```

`.env` files are excluded by `.gitignore`, so your local passwords are not uploaded. If `git status` shows any
`.env` file, stop and tell me before committing.

## 2. Create the database (Neon)

1. neon.com → sign up (you can use GitHub) → **Create project**.
   - Name: `lakbay-pangasinan` · Postgres version: latest · Region: **AWS Asia Pacific (Singapore)**.
2. On the project dashboard click **Connect**. Turn **Connection pooling off**, then copy the connection
   string. It looks like
   `postgresql://neondb_owner:xxxx@ep-something.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
3. Keep it private — it is the database password. You will paste it in two places: Render, and once in
   PowerShell for the seed.

## 3. Create the tables and load the sites (from your PC)

Render's free plan has no shell, so run this once from your computer against the Neon database. It creates the
tables, adds the 11 destinations with photos, and creates your first admin account.

```powershell
cd C:\dev\PangasinanHeritage
$env:DATABASE_URL = "<paste the Neon connection string>"
$env:SEED_ADMIN_EMAIL = "you@example.com"
$env:SEED_ADMIN_PASSWORD = "<a strong password, 12+ characters>"
npm run db:migrate
npm run db:seed
Remove-Item Env:DATABASE_URL, Env:SEED_ADMIN_EMAIL, Env:SEED_ADMIN_PASSWORD
```

Values set with `$env:` win over your local `apps/api/.env`, so this does not touch your local database.
The seed is safe to run again: it only adds what is missing.

## 4. Deploy the API (Render)

1. render.com → **New → Blueprint** → connect GitHub → pick `lakbay-pangasinan` → **Connect**.
   Render reads `render.yaml` and proposes one free web service, `lakbay-pangasinan-api`.
2. Fill in the two blank values:
   - `DATABASE_URL` — the Neon connection string.
   - `CORS_ORIGINS` — leave as `https://example.com` for now; you will change it in step 6.
3. **Apply**. The first build takes a few minutes. When it shows **Live**, open
   `https://<your-service>.onrender.com/api/health` — you should see `"status":"ok","database":"ok"`.
4. Copy that `https://….onrender.com` address (no trailing slash). This is your **API address**.

If Render's name was taken it adds a suffix (e.g. `lakbay-pangasinan-api-x7k2`) — always use the address Render shows.

## 5. Deploy the website (Vercel)

1. In `apps/web/vercel.json`, replace both `https://YOUR-API.onrender.com` with your API address. Commit and push:

   ```powershell
   git add apps/web/vercel.json
   git commit -m "Point website at the API"
   git push
   ```

2. vercel.com → **Add New → Project** → import `lakbay-pangasinan`.
   - **Root Directory:** `apps/web` (click Edit to choose it). Framework is detected as Vite.
   - Leave build settings and environment variables empty — `vercel.json` sets them, and `VITE_API_URL`
     must stay empty.
3. **Deploy**. Copy the address Vercel gives you, e.g. `https://lakbay-pangasinan.vercel.app`.

## 6. Connect the two

1. Render → your service → **Environment** → set `CORS_ORIGINS` to your Vercel address
   (exact, `https://`, no trailing slash). If you later add a custom domain, list both separated by a comma.
2. **Save, rebuild and deploy**.
3. Test on the live site:
   - Home, Destinations, Map and a destination page load with photos.
   - Send a test inquiry from **Plan a trip**.
   - Go to `/admin`, sign in with the admin email/password from step 3, check the inquiry arrived, and
     upload a photo to a destination.

## 7. Android APK (Expo EAS)

```powershell
cd C:\dev\PangasinanHeritage\apps\mobile
npx eas-cli login          # your Expo account
npx eas-cli init           # creates the project on expo.dev
```

`eas init` will say it cannot edit `app.config.ts` and print a project ID. Then:

1. In `apps/mobile/app.config.ts`, paste the ID into `const EAS_PROJECT_ID = '';` at the top.
2. In `apps/mobile/eas.json`, replace `https://YOUR-API.onrender.com` (in both `preview` and `production`)
   with your API address.
3. Commit, then build:

   ```powershell
   cd C:\dev\PangasinanHeritage
   git add apps/mobile/app.config.ts apps/mobile/eas.json
   git commit -m "Configure EAS"
   git push
   cd apps\mobile
   npm run build:preview
   ```

   Answer **Yes** when asked to generate a new Android keystore.
4. When the build finishes, EAS prints a link and QR code. Open it on the phone → download → install
   (allow "install unknown apps" for your browser when Android asks).

The API address is baked into the app at build time — if it changes, rebuild.

## Keeping it running

- **Updates:** `git push` to `main` redeploys Render and Vercel automatically. Database migrations run on each
  Render start. The Android app needs a new `npm run build:preview` for app changes.
- **Cold starts:** to keep the API awake during the day, a free monitor (e.g. UptimeRobot, every 10 minutes on
  `/api/health`) works. Render's free plan includes 750 hours a month — enough for one always-on service.
- **More staff accounts:** with `DATABASE_URL` set to Neon as in step 3, run `npm run admin:create`.
- **Backups:** Neon keeps a short restore window on the free plan. For a copy you control, run
  `pg_dump "<neon url>" > backup.sql` occasionally.

## Moving off the free plan later

- Custom domain: add it in Vercel (website) — nothing else changes, because the API stays behind Vercel.
- Paid Render plan removes the sleep. No code changes needed.
- `apps/api/Dockerfile` runs the API on any Docker host. Set the same environment variables as `render.yaml`.
