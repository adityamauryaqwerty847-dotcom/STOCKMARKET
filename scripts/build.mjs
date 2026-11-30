import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SITE_URL = "https://stockmarketindian.netlify.app";

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const writeOut = (rel, content) => {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content.trim() + "\n", "utf8");
};

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function minifyJs(js) {
  return js
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}();,:=<>!&|?+\-*/])\s*/g, "$1")
    .trim();
}

// 1. Minify CSS and JS
const rawCss = fs.readFileSync(path.join(ROOT, "css/styles.css"), "utf8");
writeOut("css/styles.v1.min.css", minifyCss(rawCss));

const rawJs = fs.readFileSync(path.join(ROOT, "js/ads.js"), "utf8");
writeOut("js/ads.v1.min.js", minifyJs(rawJs));

// 2. Load local content
const news = readJson("content/news.json");
const stocks = readJson("content/stocks.json");
const learn = readJson("content/learn.json");
const analysis = readJson("content/analysis.json");

const NAV_ITEMS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/news/", label: "Market News", key: "news" },
  { href: "/stocks/", label: "Stocks to Watch", key: "stocks" },
  { href: "/learn/", label: "Market Knowledge", key: "learn" },
  { href: "/articles/", label: "Market Analysis", key: "articles" },
  { href: "/about.html", label: "About", key: "about" },
  { href: "/contact.html", label: "Contact", key: "contact" }
];

const LOGO_SVG = `<svg class="brand-mark" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#111827" stroke="#1F2937"/><path d="M5 22 L11 16 L16 19 L25 9" fill="none" stroke="#00D68F" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="9" r="2.5" fill="#00D68F"/></svg>`;

function renderBreadcrumbs(crumbs) {
  if (!crumbs || !crumbs.length) return "";
  const items = crumbs
    .map((c, i) =>
      i === crumbs.length - 1
        ? `<span aria-current="page">${esc(c.label)}</span>`
        : `<a href="${c.href}">${esc(c.label)}</a> <span aria-hidden="true">/</span>`
    )
    .join(" ");
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${items}</nav>`;
}

function renderAdBanner() {
  return `<aside class="ad-slot ad-slot-banner" aria-label="Advertisement"><span class="ad-label">Sponsored</span><div class="ad-slot-banner-box"><script>
  atOptions = {
    'key' : 'b03af219068d04d67399beadd29f460f',
    'format' : 'iframe',
    'height' : 50,
    'width' : 320,
    'params' : {}
  };
</script><script data-cfasync="false" src="https://bicea.org/22/b03af219068d04d67399beadd29f460f"></script></div></aside>`;
}

function renderAdNative() {
  return `<aside class="ad-slot ad-slot-native" aria-label="Advertisement"><span class="ad-label">Sponsored</span><script async fetchpriority="high" data-cfasync="false" src="https://bicea.org/21/811891896454ab809c512ffac7810261"></script><div id="container-811891896454ab809c512ffac7810261"></div></aside>`;
}

function renderAdSmartlink() {
  return `<aside class="ad-smartlink-bar" aria-label="Sponsored Link"><span><span class="badge badge-muted">Sponsored</span> Partner Financial Resources &amp; Offers</span><a href="https://arwf.org/4/2e45e8d24a1131558bab4cc4b042c4cc" target="_blank" rel="noopener noreferrer sponsored nofollow">Visit Sponsored Resource &rarr;</a></aside>`;
}

function renderPage({
  title,
  description,
  canonicalPath,
  navKey,
  ogType = "website",
  breadcrumbs = [],
  schema = null,
  body
}) {
  const canonical = `${SITE_URL}${canonicalPath}`;
  const navHtml = NAV_ITEMS.map(
    (item) =>
      `<a href="${item.href}"${item.key === navKey ? ' aria-current="page"' : ""}>${esc(item.label)}</a>`
  ).join("");

  const jsonLd = schema
    ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
<meta property="og:site_name" content="MarketPulse India">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${canonical}">
<meta name="theme-color" content="#080D16">
<link rel="stylesheet" href="/css/styles.v1.min.css">
${jsonLd}
<script data-cfasync="false" async src="https://afders.org/1/a97b5c9e6099bce2324a66064d0f340e"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/">${LOGO_SVG}MarketPulse <span>India</span></a>
    <input type="checkbox" id="nav-toggle" class="nav-toggle" aria-label="Toggle navigation">
    <label for="nav-toggle" class="nav-toggle-btn">Menu</label>
    <nav class="site-nav" aria-label="Primary">${navHtml}</nav>
  </div>
</header>
<div class="edu-strip">
  <div class="container"><strong>Educational Platform:</strong> Static Indian stock market knowledge &amp; research. Not SEBI-registered investment advice or live market data.</div>
</div>
<main id="main">
  <div class="container">
    ${renderBreadcrumbs(breadcrumbs)}
    ${body}
    ${renderAdSmartlink()}
  </div>
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <h4>MarketPulse India</h4>
        <p>Lightweight, zero-bloat Indian stock market education, sector briefings, and fundamental company research guides.</p>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>
          <li><a href="/news/">Market News</a></li>
          <li><a href="/stocks/">Stocks to Watch</a></li>
          <li><a href="/learn/">Market Knowledge</a></li>
          <li><a href="/articles/">Market Analysis</a></li>
        </ul>
      </div>
      <div>
        <h4>Key Guides</h4>
        <ul>
          <li><a href="/learn/what-is-nifty-50.html">NIFTY 50 Explained</a></li>
          <li><a href="/learn/what-is-sensex.html">SENSEX Explained</a></li>
          <li><a href="/learn/what-is-fundamental-analysis.html">Fundamental Analysis</a></li>
          <li><a href="/learn/what-is-pe-ratio.html">P/E Ratio Guide</a></li>
        </ul>
      </div>
      <div>
        <h4>Information</h4>
        <ul>
          <li><a href="/about.html">About Us</a></li>
          <li><a href="/contact.html">Contact</a></li>
          <li><a href="/sitemap.xml">Sitemap</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; 2026 MarketPulse India. Educational content only — not a buy/sell recommendation.</span>
      <span>Static HTML &amp; CSS &bull; Zero live API tracking</span>
    </div>
  </div>
</footer>
<script data-cfasync="false" src="https://bicea.org/14/d99778b1ea607dd4a1a525450c4b4978"></script>
</body>
</html>`;
}

function renderSections(sections) {
  return sections
    .map((sec) => {
      const ps = (sec.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("");
      const ul = sec.list
        ? `<ul>${sec.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`
        : "";
      return `<h2>${esc(sec.heading)}</h2>${ps}${ul}`;
    })
    .join("");
}

const sitemapUrls = [];
const addUrl = (p, priority = "0.7") => sitemapUrls.push({ loc: `${SITE_URL}${p}`, priority });

// ==========================================
// 3. HOME PAGE (index.html)
// ==========================================
const homeBody = `
<section class="hero">
  <div>
    <span class="hero-kicker">Indian Stock Market Education</span>
    <h1>Master Indian Equities Without Noise or Bloat</h1>
    <p>Clear, beginner-friendly guides on NSE, BSE, NIFTY 50, SENSEX, fundamental company research, and sector analysis — built to load instantaneously on any connection.</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="/learn/">Start Learning</a>
      <a class="btn" href="/stocks/">Explore Watchlist</a>
      <a class="btn" href="/articles/">Read Analysis</a>
    </div>
  </div>
  <aside class="hero-panel" aria-label="Platform Overview">
    <p class="hero-panel-title">Knowledge Library Snapshot</p>
    <div class="stat-list">
      <div class="stat-item"><span class="stat-label">Foundational Guides</span><span class="stat-val">${learn.length}</span></div>
      <div class="stat-item"><span class="stat-label">Company Profiles</span><span class="stat-val">${stocks.length}</span></div>
      <div class="stat-item"><span class="stat-label">Sector Briefings</span><span class="stat-val">${news.length}</span></div>
      <div class="stat-item"><span class="stat-label">Market Analysis</span><span class="stat-val">${analysis.length}</span></div>
    </div>
  </aside>
</section>

<section class="section">
  <div class="section-head">
    <h2>Stock Market Learning Categories</h2>
    <a href="/learn/">All ${learn.length} guides &rarr;</a>
  </div>
  <div class="grid">
    <article class="card">
      <div class="card-meta"><span class="badge">Foundations</span><span>Beginner</span></div>
      <h3><a href="/learn/what-is-stock-market.html">Stock Market &amp; Shares Basics</a></h3>
      <p>Understand primary vs. secondary markets, Demat accounts, and how NSE and BSE operate.</p>
    </article>
    <article class="card">
      <div class="card-meta"><span class="badge">Indices</span><span>Benchmarks</span></div>
      <h3><a href="/learn/what-is-nifty-50.html">NIFTY 50 &amp; SENSEX Explained</a></h3>
      <p>Learn free-float market capitalization weighting and how benchmark indices track India's largest firms.</p>
    </article>
    <article class="card">
      <div class="card-meta"><span class="badge">Valuation</span><span>Metrics</span></div>
      <h3><a href="/learn/what-is-pe-ratio.html">P/E Ratio, Market Cap &amp; Dividends</a></h3>
      <p>Evaluate valuation multiples, SEBI market-cap tiers, and corporate dividend distributions.</p>
    </article>
    <article class="card">
      <div class="card-meta"><span class="badge">Methods</span><span>Research</span></div>
      <h3><a href="/learn/what-is-fundamental-analysis.html">Fundamental vs. Technical Analysis</a></h3>
      <p>Compare financial-statement investing with price-and-volume chart analysis, plus ETFs and mutual funds.</p>
    </article>
  </div>
</section>

${renderAdBanner()}

<section class="section">
  <div class="section-head">
    <h2>Featured Educational Watchlist</h2>
    <a href="/stocks/">View all ${stocks.length} companies &rarr;</a>
  </div>
  <div class="notice notice-warn"><strong>Educational Watchlist — Not a Buy/Sell Recommendation.</strong> Company profiles below examine business models, revenue drivers, and risks without live prices or price targets.</div>
  <div class="grid">
    ${stocks
      .slice(0, 6)
      .map(
        (s) => `<article class="card">
      <div class="card-meta"><span class="badge">${esc(s.ticker)}</span><span>${esc(s.exchange)}</span></div>
      <h3><a href="/stocks/${s.slug}.html">${esc(s.name)}</a></h3>
      <p>${esc(s.industry)}</p>
      <div class="card-footer"><span>${s.strengths.length} strengths &bull; ${s.risks.length} risks</span><a href="/stocks/${s.slug}.html">Research &rarr;</a></div>
    </article>`
      )
      .join("")}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Latest Market News Briefings</h2>
    <a href="/news/">All ${news.length} briefings &rarr;</a>
  </div>
  <div class="grid">
    ${news
      .slice(0, 3)
      .map(
        (n) => `<article class="card">
      <div class="card-meta"><span class="badge badge-muted">${esc(n.category)}</span><time datetime="${n.date}">${n.date}</time></div>
      <h3><a href="/news/${n.slug}.html">${esc(n.title)}</a></h3>
      <p>${esc(n.description)}</p>
      <div class="card-footer"><span>${esc(n.readTime)}</span><a href="/news/${n.slug}.html">Read &rarr;</a></div>
    </article>`
      )
      .join("")}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Latest Educational Market Analysis</h2>
    <a href="/articles/">All ${analysis.length} articles &rarr;</a>
  </div>
  <div class="grid">
    ${analysis
      .slice(0, 3)
      .map(
        (a) => `<article class="card">
      <div class="card-meta"><span class="badge">${esc(a.category)}</span><span>${esc(a.readTime)}</span></div>
      <h3><a href="/articles/${a.slug}.html">${esc(a.title)}</a></h3>
      <p>${esc(a.description)}</p>
    </article>`
      )
      .join("")}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Trending Financial Topics</h2>
  </div>
  <div class="pill-list">
    <a class="pill" href="/learn/what-is-nifty-50.html">NIFTY 50 Explained</a>
    <a class="pill" href="/learn/what-is-sensex.html">SENSEX Explained</a>
    <a class="pill" href="/learn/what-is-ipo.html">How IPOs Work</a>
    <a class="pill" href="/learn/what-is-pe-ratio.html">P/E Ratio</a>
    <a class="pill" href="/learn/what-is-fundamental-analysis.html">Fundamental Analysis</a>
    <a class="pill" href="/learn/what-are-etfs.html">ETFs vs Mutual Funds</a>
    <a class="pill" href="/articles/understanding-market-corrections.html">Market Corrections</a>
    <a class="pill" href="/articles/understanding-market-volatility.html">India VIX &amp; Volatility</a>
    <a class="pill" href="/news/rbi-monetary-framework-and-liquidity-basics.html">RBI Repo Rate</a>
  </div>
</section>
${renderAdNative()}
`;

writeOut(
  "index.html",
  renderPage({
    title: "MarketPulse India — Indian Stock Market Knowledge & Education",
    description:
      "Lightweight Indian stock market education platform: NIFTY 50 & SENSEX explained, fundamental analysis guides, company research profiles, and sector briefings.",
    canonicalPath: "/",
    navKey: "home",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "MarketPulse India",
      url: SITE_URL,
      description:
        "Indian stock market knowledge, beginner financial guides, company research, and educational sector analysis."
    },
    body: homeBody
  })
);
addUrl("/", "1.0");

// ==========================================
// 4. MARKET NEWS (/news/)
// ==========================================
const newsIndexBody = `
<div class="page-header">
  <span class="badge">Curated Sector Briefings</span>
  <h1>Indian Stock Market News &amp; Briefings</h1>
  <p class="page-sub">Manually maintained educational briefings covering India's economy, banking, IT, automobiles, IPO regulations, and global macro developments. Compiled from public institutional and regulatory releases.</p>
</div>
<div class="notice"><strong>Editorial Note:</strong> These are static educational briefings explaining sector themes and regulatory frameworks — not real-time breaking news.</div>
<div class="grid">
  ${news
    .map(
      (n) => `<article class="card">
    <div class="card-meta"><span class="badge">${esc(n.category)}</span><time datetime="${n.date}">${n.date}</time></div>
    <h2><a href="/news/${n.slug}.html">${esc(n.title)}</a></h2>
    <p>${esc(n.description)}</p>
    <div class="card-footer"><span>${esc(n.source)}</span><a href="/news/${n.slug}.html">Read &rarr;</a></div>
  </article>`
    )
    .join("")}
</div>
${renderAdBanner()}
`;

writeOut(
  "news/index.html",
  renderPage({
    title: "Indian Stock Market News & Sector Briefings | MarketPulse India",
    description:
      "Educational Indian stock market news briefings covering the Indian economy, banking, IT, automobile sector, IPO norms, and global markets.",
    canonicalPath: "/news/",
    navKey: "news",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Market News" }],
    body: newsIndexBody
  })
);
addUrl("/news/", "0.9");

for (const n of news) {
  const body = `
<article class="prose">
  <header class="page-header">
    <span class="badge">${esc(n.category)}</span>
    <h1>${esc(n.title)}</h1>
    <p class="page-sub">${esc(n.description)}</p>
    <div class="meta-bar">
      <span>Published: <time datetime="${n.date}">${n.date}</time></span>
      <span>Source: ${esc(n.source)}</span>
      <span>${esc(n.readTime)}</span>
    </div>
  </header>
  ${renderSections(n.sections)}
  ${renderAdNative()}
  <p><a href="/news/">&larr; Back to all Market News briefings</a></p>
</article>`;

  writeOut(
    `news/${n.slug}.html`,
    renderPage({
      title: `${n.title} | MarketPulse India`,
      description: n.description,
      canonicalPath: `/news/${n.slug}.html`,
      navKey: "news",
      ogType: "article",
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Market News", href: "/news/" },
        { label: n.category }
      ],
      schema: {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: n.title,
        description: n.description,
        datePublished: n.date,
        publisher: { "@type": "Organization", name: "MarketPulse India" }
      },
      body
    })
  );
  addUrl(`/news/${n.slug}.html`, "0.8");
}

// ==========================================
// 5. STOCKS TO WATCH (/stocks/)
// ==========================================
const stocksIndexBody = `
<div class="page-header">
  <span class="badge badge-warn">Educational Watchlist — Not a Buy/Sell Recommendation</span>
  <h1>Indian Companies to Research</h1>
  <p class="page-sub">Fundamental educational profiles of 10 major NSE/BSE-listed Indian companies: business models, revenue drivers, strengths, risks, and key research metrics.</p>
</div>
<div class="notice notice-warn"><strong>Educational Watchlist — Not a Buy/Sell Recommendation.</strong> No live stock prices, price targets, or buy/sell ratings are displayed. Always consult primary annual reports and a SEBI-registered advisor before investing.</div>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>Company</th><th>Ticker</th><th>Industry</th><th>Profile</th></tr>
    </thead>
    <tbody>
      ${stocks
        .map(
          (s) => `<tr>
        <td><strong><a href="/stocks/${s.slug}.html">${esc(s.name)}</a></strong></td>
        <td><code>${esc(s.ticker)}</code></td>
        <td>${esc(s.industry)}</td>
        <td><a href="/stocks/${s.slug}.html">View Research &rarr;</a></td>
      </tr>`
        )
        .join("")}
    </tbody>
  </table>
</div>
<div class="grid">
  ${stocks
    .map(
      (s) => `<article class="card">
    <div class="card-meta"><span class="badge">${esc(s.ticker)}</span><span>${esc(s.exchange)}</span></div>
    <h3><a href="/stocks/${s.slug}.html">${esc(s.name)}</a></h3>
    <p>${esc(s.overview)}</p>
    <div class="card-footer"><span>${esc(s.industry)}</span><a href="/stocks/${s.slug}.html">Read profile &rarr;</a></div>
  </article>`
    )
    .join("")}
</div>
${renderAdBanner()}
`;

writeOut(
  "stocks/index.html",
  renderPage({
    title: "Educational Stock Watchlist — Best Indian Companies to Research | MarketPulse India",
    description:
      "Educational company research profiles for Reliance Industries, HDFC Bank, ICICI Bank, Infosys, TCS, Tata Motors, L&T, ITC, Bharti Airtel, and SBI.",
    canonicalPath: "/stocks/",
    navKey: "stocks",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Stocks to Watch" }],
    body: stocksIndexBody
  })
);
addUrl("/stocks/", "0.9");

for (const s of stocks) {
  const body = `
<article>
  <header class="page-header">
    <span class="badge badge-warn">Educational Watchlist — Not a Buy/Sell Recommendation</span>
    <h1>${esc(s.name)} (${esc(s.ticker)})</h1>
    <p class="page-sub">${esc(s.overview)}</p>
    <div class="meta-bar">
      <span><strong>Exchange:</strong> ${esc(s.exchange)}</span>
      <span><strong>Industry:</strong> ${esc(s.industry)}</span>
    </div>
  </header>

  <div class="prose">
    <h2>Business Model</h2>
    <p>${esc(s.businessModel)}</p>

    <h2>Major Revenue Sources</h2>
    <ul>${s.revenueSources.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
  </div>

  <div class="split-box">
    <section class="box-pos">
      <h3>Key Strengths</h3>
      <ul>${s.strengths.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </section>
    <section class="box-neg">
      <h3>Key Risks</h3>
      <ul>${s.risks.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </section>
  </div>

  <div class="prose">
    <h2>Important Financial Terms to Understand</h2>
  </div>
  ${s.financialTerms
    .map(
      (t) => `<details open>
    <summary>${esc(t.term)}</summary>
    <p>${esc(t.explanation)}</p>
  </details>`
    )
    .join("")}

  <div class="prose">
    <h2>Factors Investors Should Research</h2>
    <ul>${s.researchFactors.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
  </div>

  ${renderAdNative()}
  <p><a href="/stocks/">&larr; Back to Educational Watchlist</a></p>
</article>`;

  writeOut(
    `stocks/${s.slug}.html`,
    renderPage({
      title: `${s.name} (${s.ticker}) Business Model & Research Profile | MarketPulse India`,
      description: `Educational research profile for ${s.name}: industry, business model, revenue sources, strengths, risks, and key metrics.`,
      canonicalPath: `/stocks/${s.slug}.html`,
      navKey: "stocks",
      ogType: "article",
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Stocks to Watch", href: "/stocks/" },
        { label: s.name }
      ],
      body
    })
  );
  addUrl(`/stocks/${s.slug}.html`, "0.8");
}

// ==========================================
// 6. MARKET KNOWLEDGE (/learn/)
// ==========================================
const learnIndexBody = `
<div class="page-header">
  <span class="badge">Stock Market for Beginners</span>
  <h1>Market Knowledge &amp; Investment Terminology</h1>
  <p class="page-sub">15 essential guides covering Indian exchanges (NSE, BSE), benchmark indices (NIFTY 50, SENSEX), valuation ratios, and investment vehicles.</p>
</div>
<div class="grid">
  ${learn
    .map(
      (l) => `<article class="card">
    <div class="card-meta"><span class="badge">${esc(l.category)}</span><span>${esc(l.readTime)}</span></div>
    <h2><a href="/learn/${l.slug}.html">${esc(l.title)}</a></h2>
    <p>${esc(l.description)}</p>
    <div class="card-footer"><span>Beginner Guide</span><a href="/learn/${l.slug}.html">Read &rarr;</a></div>
  </article>`
    )
    .join("")}
</div>
${renderAdBanner()}
`;

writeOut(
  "learn/index.html",
  renderPage({
    title: "Stock Market Knowledge & Beginner Guides | MarketPulse India",
    description:
      "Learn Indian stock market fundamentals: NSE, BSE, NIFTY 50, SENSEX, IPOs, market cap, P/E ratio, dividends, fundamental & technical analysis, ETFs, and mutual funds.",
    canonicalPath: "/learn/",
    navKey: "learn",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Market Knowledge" }],
    body: learnIndexBody
  })
);
addUrl("/learn/", "0.9");

for (const l of learn) {
  const body = `
<article class="prose">
  <header class="page-header">
    <span class="badge">${esc(l.category)}</span>
    <h1>${esc(l.title)}</h1>
    <p class="page-sub">${esc(l.description)}</p>
    <div class="meta-bar"><span>Reading time: ${esc(l.readTime)}</span></div>
  </header>
  ${renderSections(l.sections)}
  ${renderAdNative()}
  <p><a href="/learn/">&larr; Back to all Market Knowledge guides</a></p>
</article>`;

  writeOut(
    `learn/${l.slug}.html`,
    renderPage({
      title: `${l.title} | MarketPulse India`,
      description: l.description,
      canonicalPath: `/learn/${l.slug}.html`,
      navKey: "learn",
      ogType: "article",
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Market Knowledge", href: "/learn/" },
        { label: l.title }
      ],
      body
    })
  );
  addUrl(`/learn/${l.slug}.html`, "0.85");
}

// ==========================================
// 7. MARKET ANALYSIS (/articles/)
// ==========================================
const analysisIndexBody = `
<div class="page-header">
  <span class="badge">Educational Sector &amp; Cycle Research</span>
  <h1>Indian Market &amp; Sector Analysis</h1>
  <p class="page-sub">Deep-dive educational frameworks for analyzing India's macroeconomy, major industries, market corrections, and volatility.</p>
</div>
<div class="notice"><strong>Historical &amp; Structural Focus:</strong> Articles explain industry mechanics and historical patterns without presenting historical data as live market quotes.</div>
<div class="grid">
  ${analysis
    .map(
      (a) => `<article class="card">
    <div class="card-meta"><span class="badge">${esc(a.category)}</span><time datetime="${a.date}">${a.date}</time></div>
    <h2><a href="/articles/${a.slug}.html">${esc(a.title)}</a></h2>
    <p>${esc(a.description)}</p>
    <div class="card-footer"><span>${esc(a.readTime)}</span><a href="/articles/${a.slug}.html">Read &rarr;</a></div>
  </article>`
    )
    .join("")}
</div>
${renderAdBanner()}
`;

writeOut(
  "articles/index.html",
  renderPage({
    title: "Indian Stock Market & Sector Analysis | MarketPulse India",
    description:
      "Educational sector analysis covering the Indian economy, banking, IT, automobiles, energy, pharmaceuticals, market corrections, and volatility.",
    canonicalPath: "/articles/",
    navKey: "articles",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Market Analysis" }],
    body: analysisIndexBody
  })
);
addUrl("/articles/", "0.9");

for (const a of analysis) {
  const body = `
<article class="prose">
  <header class="page-header">
    <span class="badge">${esc(a.category)}</span>
    <h1>${esc(a.title)}</h1>
    <p class="page-sub">${esc(a.description)}</p>
    <div class="meta-bar">
      <span>Published: <time datetime="${a.date}">${a.date}</time></span>
      <span>${esc(a.readTime)}</span>
    </div>
  </header>
  ${renderSections(a.sections)}
  ${renderAdNative()}
  <p><a href="/articles/">&larr; Back to all Market Analysis articles</a></p>
</article>`;

  writeOut(
    `articles/${a.slug}.html`,
    renderPage({
      title: `${a.title} | MarketPulse India`,
      description: a.description,
      canonicalPath: `/articles/${a.slug}.html`,
      navKey: "articles",
      ogType: "article",
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Market Analysis", href: "/articles/" },
        { label: a.title }
      ],
      body
    })
  );
  addUrl(`/articles/${a.slug}.html`, "0.8");
}

// ==========================================
// 8. ABOUT & CONTACT
// ==========================================
writeOut(
  "about.html",
  renderPage({
    title: "About MarketPulse India — Our Educational Mission",
    description:
      "Learn about MarketPulse India's mission to provide accessible, lightweight, and unbiased Indian stock market education.",
    canonicalPath: "/about.html",
    navKey: "about",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "About" }],
    body: `<article class="prose">
  <header class="page-header">
    <span class="badge">Mission</span>
    <h1>About MarketPulse India</h1>
    <p class="page-sub">Making Indian stock market knowledge accessible, structured, and ultra-fast on every device.</p>
  </header>
  <h2>Our Purpose</h2>
  <p>MarketPulse India is a static financial education platform created to help beginners and intermediate learners understand how Indian equity markets work — without noisy tickers, speculative tips, or heavy web scripts.</p>
  <h2>Editorial Principles</h2>
  <ul>
    <li><strong>Education First:</strong> Every company profile and sector guide focuses on business models, financial terminology, and risk awareness.</li>
    <li><strong>No Investment Advice:</strong> MarketPulse India is not a SEBI-registered investment advisor or research analyst. Nothing on this website constitutes a buy, sell, or hold recommendation.</li>
    <li><strong>Extreme Lightweight Performance:</strong> Built with semantic HTML5, minimal CSS, system fonts, and zero unnecessary JavaScript so pages load rapidly even on low-bandwidth mobile connections.</li>
  </ul>
</article>`
  })
);
addUrl("/about.html", "0.5");

writeOut(
  "contact.html",
  renderPage({
    title: "Contact MarketPulse India",
    description: "Static contact information and editorial feedback channels for MarketPulse India.",
    canonicalPath: "/contact.html",
    navKey: "contact",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Contact" }],
    body: `<article class="prose">
  <header class="page-header">
    <span class="badge">Get in Touch</span>
    <h1>Contact MarketPulse India</h1>
    <p class="page-sub">Questions, educational topic requests, or factual corrections? Reach out using the static contact details below.</p>
  </header>
  <div class="grid-2">
    <section class="card">
      <h3>Editorial &amp; Corrections</h3>
      <p>For factual updates, terminology suggestions, or broken-link reports:</p>
      <p><code>editorial@marketpulseindia.example</code></p>
    </section>
    <section class="card">
      <h3>General Inquiries</h3>
      <p>For educational partnerships or general website feedback:</p>
      <p><code>hello@marketpulseindia.example</code></p>
    </section>
  </div>
  <div class="notice"><strong>Note:</strong> Replace the placeholder <code>.example</code> addresses above with your live domain email before publishing. This page intentionally avoids JavaScript contact forms or backend scripts.</div>
</article>`
  })
);
addUrl("/contact.html", "0.4");

// ==========================================
// 9. SEO: robots.txt & sitemap.xml
// ==========================================
writeOut(
  "robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml`
);

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map((u) => `  <url><loc>${u.loc}</loc><priority>${u.priority}</priority></url>`)
  .join("\n")}
</urlset>`;
writeOut("sitemap.xml", sitemapXml);

console.log(`Built ${sitemapUrls.length} pages + CSS/JS minified + sitemap.xml + robots.txt`);
