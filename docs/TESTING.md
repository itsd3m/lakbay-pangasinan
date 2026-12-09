# Testing

## How to run

```bash
npm test            # all automated tests
npm run typecheck   # TypeScript for api, web, mobile, shared
npm run build       # production builds of API and website
```

API tests need `TEST_DATABASE_URL` in `apps/api/.env` (a separate database; it is created automatically and
wiped between tests).

## Results — 8 Dec 2026 (development environment, PostgreSQL 16, Node 22)

| Check | Result |
|---|---|
| Typecheck: api, web, mobile, shared | ✅ no errors |
| Shared unit tests (validation, slugs, maps links, image URLs) | ✅ 9 / 9 |
| API integration tests (real PostgreSQL) + seed-data checks | ✅ 31 / 31 |
| Web unit tests (favorites / trip store) | ✅ 4 / 4 |
| API production build + migrations on an empty database + seed | ✅ |
| Website production build | ✅ (staff dashboard split into separate chunks) |
| Mobile: Android JavaScript bundle (`expo export --platform android`, Hermes) | ✅ |
| Mobile: web export rendered at iPhone 13 size | ✅ no console errors |
| Map (web + app): pins, filters, trip route, popup → site page | ✅ (map tiles not reachable in the build environment; check on your PC) |
| Seed data: every starter destination passes validation; coordinates inside Pangasinan | ✅ |

### API integration tests cover
- Health check; public site list with search, category, featured and slug filters; drafts hidden from the public;
  literal handling of `%`/`_` in search; 404s
- Inquiries: create + link to published sites only, field errors, honeypot, malformed JSON
- Sign-in: identical errors for unknown email/wrong password, httpOnly + SameSite cookie, Bearer token, logout,
  deactivated accounts blocked and their sessions revoked
- Change password: requires current password, strength rules, signs out other devices
- Authorization: every admin endpoint requires sign-in; editors can't manage staff or delete inquiries
- Site CRUD, duplicate slug (409), invalid data (422), partial updates don't reset other fields
- Inquiry status/notes/handled-by, dashboard stats, admin-only delete
- Staff creation, duplicate email, self-demotion and last-admin protection
- Photo upload: real image stored and served; fake or non-image files rejected
- Origin check: writes from other websites are rejected
- Wikimedia credit parsing: only freely licensed photos accepted

### End-to-end flows checked in a real browser (Playwright, Chromium)
- Visitor: browse → filter → open story → save two places → trip page → reorder → "Ask about these places" →
  validation errors shown → inquiry sent
- Staff: sign in → dashboard shows the new inquiry → open it, see linked places → open a site in the editor
- Mobile (web render): home, category filter, favorites, site detail, inquiry sent from the app appears in the same
  database as the web inquiry
- Layouts checked at 1280 px desktop and 390 px phone width

## Not tested here (needs your devices or accounts)

| Item | Why | How to check |
|---|---|---|
| Expo Go on a real Android phone / iPhone | No physical devices in the build environment | `npm run dev:mobile`, scan the QR code; walk through Home → site → heart → Favorites → route → inquiry |
| Native date picker, haptics, Maps hand-off | Native modules only run on devices | Same as above |
| Safe areas on notched / gesture-bar phones | Device-specific | Check top of Home and site screens, and the tab bar |
| EAS Android/iOS builds | Needs your Expo (and Apple) accounts | See DEPLOYMENT.md §4 |
| Photo lookup from Wikimedia | Build environment had no access to Wikimedia | `npm run db:seed` on your PC prints which sites got photos |
| Docker image build | Base image download not available here | `docker build -f apps/api/Dockerfile .` |
| Safari / Firefox | Only Chromium available here | Open the site in each browser |
| Screen readers (TalkBack / VoiceOver / NVDA) | Manual test | Labels, roles and focus order are in place; verify by ear |
