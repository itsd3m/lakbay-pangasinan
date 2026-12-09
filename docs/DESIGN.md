# Design system — Lakbay Pangasinan

**Brand:** name *Lakbay Pangasinan* ("lakbay" = journey), tagline "Heritage & travel guide", lighthouse logo (Cape Bolinao)
with gold light rays over the gulf. Voice: a warm local guide ("Come for the islands, stay for the stories.",
"Masantos ya agew!"). All copy is original; none of the reference wording is used.

Derived from the 12 reference screenshots (5 web, 7 mobile) and treated as one system for both platforms.

## Tokens (`packages/shared/src/tokens.ts`, mirrored in `apps/web/src/styles/index.css`)

Palette: **Capitol Navy & Gold**, inspired by the Pangasinan Provincial Capitol.

| Token | Value | Use |
|---|---|---|
| primary (`brand`) | `#1E3A64` | Buttons, links, small text, mobile header — 11:1 on white |
| primaryBright (`brand-bright`) | `#C8962E` | Heritage gold for fills, icons, hearts, badge strips (decoration only on light backgrounds) |
| goldLight | `#E3B350` | Gold text over the dark photo hero |
| goldText | `#96690F` | Gold text on light backgrounds: eyebrows, accent words — 4.9:1 (AA) |
| primarySoft / primaryTint | `#E3E9F3` / `#F2F5FA` | Chips, icon tiles, page washes |
| ink | `#121C2E` | Headlines |
| body / muted | `#4A5568` / `#647086` | Paragraphs / secondary text (both AA) |
| border | `#DFE5EE` | Cards, inputs, dividers |

Gold `#C8962E` is only 2.7:1 on white, so it is never used for text on light backgrounds; the deeper
`#96690F` is used instead.

**Type:** Plus Jakarta Sans (heavy, tight tracking) for headlines and UI; Fraunces italic for the gold accent word
("love *Pangasinan.*", "Explore the *places.*") and the pull-quote. Eyebrows are tiny uppercase gold labels.

**Shape:** cards 16 px radius, buttons 10 px, chips and badges fully rounded; soft navy-tinted shadows.

**Home hero:** full-width photo of the first featured site under a navy gradient; white headline with a gold accent
line, gold primary button and a light outline button; a caption chip links to the pictured site.

**Inner pages:** Heritage Sites, Plan a Visit and About share a navy page header (`PageHero`) with a white panel
overlapping its bottom edge (category tabs with counts, plan tabs, the About statement). Site guide pages open with a
full-bleed photo and the title on the photo. These are original layouts, not copies of the references.

## Signature components
- Display heading with serif-italic accent word
- Site card: name and town on the photo over a navy fade, category chip and heart on top, summary and "Read story ↗" below
- Story dialog: photo panel beside the story (stacked on phones), quick facts, "Visitor guide" and save to My trip
- Category chips: outlined, filled navy when selected
- Mobile app: photo greeting ("Where to today?"), Featured carousel, "Browse by type" tiles with counts, compact place rows;
  tabs Explore / My trip / About

## How reference conflicts were resolved
| Topic | Resolution |
|---|---|
| Different site lists | Merged into 6 sites |
| Different categories | Filters: Historical / Religious / Natural; Landmark, Wellness, etc. become tags on badges |
| Plan a Visit (web) vs Favorites (mobile) | Both platforms get favorites; favorites become the trip planner; both can send inquiries |
| Material-default mobile look vs custom web look | Mobile keeps its layout (search → chips → cards, bottom tabs, hearts) with the web's brand identity |
| Mobile About text said "Flutter" | Rewritten for the Expo app |
| Home page cut off below the hero | Designed to match: featured destinations + a three-step "Plan a visit" band |
