# The Pangasinan Heritage Digital Showcase

| | |
|---|---|
| **Project title** | The Pangasinan Heritage Digital Showcase |
| **Student name** | Ofiaza, Denmark |
| **Selected framework** | Next.js 14 (App Router) with Static Site Generation |
| **Live website** | [https://itsd3m.github.io/lakbay-pangasinan/](https://itsd3m.github.io/lakbay-pangasinan/) |

A fast, mobile-first and accessible guide to Pangasinan's heritage sites: the Hundred Islands, Cape Bolinao Lighthouse,
Balungao and more. Every page is generated as static HTML at build time and hosted on GitHub Pages.

## Run it

Requires Node.js 18.17 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in ./out
npm start            # preview ./out at http://localhost:3000
```

## How it is organised (Atomic Design)

```
src/
├── styles/tokens.css     design tokens (colours, fluid type, spacing)
├── components/
│   ├── atoms/            Button · Typography · ColorTokens · Icon · HeritageImage · Logo
│   ├── molecules/        HeritageCard · SearchForm · NavItem · CategoryFilter
│   └── organisms/        HeritageGrid · HeaderNavigation · SiteFooter · HeritageExplorer
├── lib/                  content layer (sites, categories, search, images)
├── data/                 sites.json · images.json
└── app/                  pages: /, /sites/, /sites/[slug]/, /about/, /design-system/
```

All components are documented in the Atomic Design System Manual and shown live at `/design-system/`.

## Content and photos

- Site content: `src/data/sites.json`.
- Photos: `public/images/sites/<slug>-480|800|1200.webp`, created with
  `node scripts/optimize-images.mjs <folder of originals>` (uses sharp). The script also writes sizes, placeholder colours and
  credits to `src/data/images.json`. Photos are from Wikimedia Commons under free licences; credits are on the About page.

## Deployment

`.github/workflows/deploy-showcase.yml` (at the repository root) builds the site on every push to `main` that changes
`showcase/`, with `NEXT_PUBLIC_BASE_PATH=/<repository name>`, and publishes `out/` to GitHub Pages.
One-time setup: **Settings → Pages → Source: GitHub Actions**.
