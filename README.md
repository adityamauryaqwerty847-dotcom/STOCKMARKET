# MarketPulse India

A lightweight, static Indian stock market knowledge and educational website built with semantic HTML5, one minified CSS stylesheet, system fonts, and minimal optional vanilla JavaScript.

## Key Characteristics
- **Zero live APIs or backends:** 100% static HTML generated from local JSON content.
- **Zero external frameworks or fonts:** No React, Bootstrap, jQuery, Chart.js, or Google Fonts.
- **CSS-only interactivity:** Mobile navigation drawer uses a native `<input type="checkbox">` + CSS; expandable glossary/term blocks use native `<details>`/`<summary>`.
- **Educational focus:** Clearly labeled *"Educational Watchlist — Not a Buy/Sell Recommendation"*, with no fabricated live prices.

## Directory Structure
- `/index.html` — Home page
- `/news/` — Market News briefings (7 sector/macro briefings)
- `/stocks/` — Educational Company Research Profiles (10 Indian companies)
- `/learn/` — Market Knowledge guides (15 foundational topics)
- `/articles/` — Market & Sector Analysis (8 educational analysis articles)
- `/about.html`, `/contact.html` — Mission and static contact placeholders
- `/content/*.json` — Local JSON content sources
- `/scripts/build.mjs` — Zero-dependency Node.js static site generator & minifier
- `/css/` — `styles.css` (source) and `styles.v1.min.css` (production)
- `/js/` — `ads-config.js` (Adsterra settings) and `ads.v1.min.js` (optional lazy loader)
- `/images/` — `favicon.svg`
- `/robots.txt`, `/sitemap.xml`, `/netlify.toml` — SEO & Netlify caching config

## Adding New Articles or Company Profiles
1. Edit the corresponding JSON file in `/content/` (`news.json`, `stocks.json`, `learn.json`, or `analysis.json`).
2. Run `node scripts/build.mjs` to regenerate the static HTML pages, `sitemap.xml`, and minified assets.
3. (Alternatively, you can copy and edit any `.html` file directly.)

## Adsterra Integration
Open `/js/ads-config.js`:
1. Set `enabled: true`.
2. Enable only the formats you want (`socialBar`, `popunder`, `displayBanner`, `nativeBanner`, `smartlink`) and paste your official Adsterra URLs/keys.
3. Disabled formats are never loaded. Banner placements are lazy-loaded via `IntersectionObserver`, and each script loads at most once per page.

## Deploying to Netlify
1. Push the repository to GitHub/GitLab or drag-and-drop the folder into Netlify Drop.
2. Publish directory: `.` (no build command required on Netlify since pre-built HTML is committed, or set `node scripts/build.mjs`).
3. `netlify.toml` configures Brotli/Gzip compression and `max-age=31536000, immutable` caching for versioned `/css/*.min.css`, `/js/*.min.js`, and `/images/*`.
