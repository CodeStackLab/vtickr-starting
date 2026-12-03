# vTickr.com Changelog

## Phase 0 — Baseline Audit & Screenshots (2026-12-01)
- Crawled all 37 live HTML routes on `https://vtickr.com/` plus `/sitemap.xml`, `/robots.txt`, `/ads.txt`, and `/manifest.json`.
- Captured 74 full-page before screenshots (1440px desktop and 390px mobile) in `/screenshots/before/`.
- Ran Lighthouse mobile audits on 8 representative pages (`/`, `/blog`, `/blog-post-1`, `/blog-post-17`, `/about`, `/contact`, `/timer-guide`, `/privacy`).
- Documented all Critical, High, Medium, and Low findings in `/audit/AUDIT.md`.

## Phase 1 — Content Overhaul (2026-12-01)
- Replaced all 22 off-topic finance/crypto/cybersecurity posts and duplicate Pomodoro post with **20 original, on-topic articles** (`blog-post-1.html` through `blog-post-20.html`, 1,000+ words each) across 5 categories: Focus & Study, Time Management, Fitness & Intervals, Time Zones & Remote Work, and Sleep & Routines.
- Rewrote and expanded **6 comprehensive guides** (`/pomodoro-guide`, `/alarm-guide`, `/stopwatch-guide`, `/timezone-guide`, `/timer-guide`, `/time-management`) plus a `/guides` hub page.
- Expanded homepage (`/`) with an `<h1>`, detailed tool explanations, practical browser timing tips, and a 6-question FAQ.
- Rewrote `/about` with an honest, transparent story (removed vague/generic claims) and expanded `/contact` with a working Netlify contact form, `vtickr@yahoo.com`, and support guidance.

## Phase 2 — Redesign & Accessibility (2026-12-01)
- Built a unified, responsive, mobile-first design system (`/assets/styles.css`, `/assets/app.js`, `/assets/tools.js`) with Dark and Light modes persisted in `localStorage`.
- Replaced all emoji UI icons with crisp, accessible inline SVG icons (`aria-hidden="true"`).
- Added consistent header navigation (`Home`, `Tools`, `Guides`, `Blog`, `About`, `Contact`), skip-to-content link, `:focus-visible` outlines, and WCAG AA contrast.
- Added category filter pills on `/blog`, breadcrumbs, author byline, publish date, reading time, and related articles on all blog posts.
- Removed unused off-topic stock JPEGs (`finance*.jpg`, `security*.jpg`, `techno*.jpg`).

## Phase 3 — Technical SEO, CMP & Trust (2026-12-01)
- Pre-rendered all content in static HTML so every page renders without JavaScript.
- Added unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:*`), Twitter Card tags, and JSON-LD structured data (`WebApplication`, `FAQPage`, `Article`, `BreadcrumbList`).
- Fixed `/robots.txt` (removed stray Markdown syntax and explicitly allowed `Mediapartners-Google`), regenerated `/sitemap.xml` (34 canonical URLs), created `/manifest.json`, `/ads.txt` (`pub-6751598701936027`), `/_redirects` (301 redirects for `/blog-post-21`..`26`), `/_headers`, and `/404.html`.
- Removed broken `/cdn-cgi/l/email-protection` links.
- Rewrote `/privacy`, `/terms`, and `/disclaimer` with full Google AdSense & DoubleClick DART cookie disclosures, opt-out links, and Google Consent Mode v2 + interactive CMP banner/modal.

## Phase 4 — AdSense Readiness (2026-12-01)
- Placed the AdSense verification script (`ca-pub-6751598701936027`) once in `<head>` across all pages.
- Reserved commented ad slot placeholders (`<!-- ADSENSE_SLOT: ... -->`) only on content-rich pages (omitted from `/contact`, `/privacy`, `/terms`, `/disclaimer`, `/404`).
- Verified zero pop-ups, zero auto-refresh, zero forced clicks, and zero policy-violating content.

## Phase 5 — Verification, After Screenshots & Final Report (2026-12-01)
- Re-crawled all 34 canonical routes and special files (`/sitemap.xml`, `/robots.txt`, `/ads.txt`, `/manifest.json`): 0 broken links, 0 emojis, 0 mobile overflow, 100% meta/canonical/OG/JSON-LD/CMP coverage.
- Captured 68 full-page after screenshots (desktop 1440px and mobile 390px) in `/screenshots/after/`.
- Re-ran Lighthouse mobile audits across all 8 representative pages: Performance 99–100, Accessibility 96–100, SEO 100.
- Generated `REPORT.pdf` with side-by-side before/after screenshots, Lighthouse comparison, AdSense policy checklist, and remaining manual steps.

## Redesign & Unique Content Upgrade (2026-12-03)
- Redesigned UI with a crisp Light-first editorial palette (plus Dark Mode toggle), `Plus Jakarta Sans` + `JetBrains Mono` typography, recessed digital tool bezel, Featured Spotlight card on `/blog`, and sticky Table of Contents on guides and articles.
- Removed all shared/templated expansion sections across blog posts and replaced them with 100% unique, topic-specific deep-dive sections, comparison tables, and post-specific FAQs (`0` duplicate paragraphs across all 20 blog posts).
- Fixed mobile table overflow (`overflow=false` across all 34 pages) and improved WCAG AA contrast (Accessibility 96–100, SEO 100).
