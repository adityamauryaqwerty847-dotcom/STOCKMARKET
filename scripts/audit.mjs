import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = path.resolve(import.meta.dirname, "..");

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "scripts" || entry.name === "content") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

function measure(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  return {
    raw: buf.length,
    gzip: zlib.gzipSync(buf, { level: 9 }).length,
    brotli: zlib.brotliCompressSync(buf).length
  };
}

const htmlFiles = walkHtml(ROOT);
let brokenLinks = 0;
let seoMissing = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file);

  // Check SEO tags
  if (
    !html.includes("<title>") ||
    !html.includes('name="description"') ||
    !html.includes('rel="canonical"') ||
    !html.includes('property="og:title"')
  ) {
    console.error(`SEO tag missing in ${rel}`);
    seoMissing++;
  }

  // Check internal hrefs
  const hrefMatches = html.matchAll(/href="([^"]+)"/g);
  for (const m of hrefMatches) {
    const href = m[1];
    if (href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) continue;
    const clean = href.split("#")[0];
    let target = path.join(ROOT, clean.replace(/^\//, ""));
    if (clean.endsWith("/")) target = path.join(target, "index.html");
    if (!fs.existsSync(target)) {
      console.error(`Broken link in ${rel}: ${href} -> ${target}`);
      brokenLinks++;
    }
  }
}

const css = measure("css/styles.v1.min.css");
const jsCfg = measure("js/ads-config.js");
const jsLoader = measure("js/ads.v1.min.js");
const svg = measure("images/favicon.svg");

const keyPages = [
  "index.html",
  "news/index.html",
  "stocks/index.html",
  "stocks/reliance-industries.html",
  "learn/index.html",
  "learn/what-is-nifty-50.html",
  "articles/index.html",
  "about.html",
  "contact.html"
];

console.log(`=== INTEGRITY CHECK ===`);
console.log(`HTML pages checked: ${htmlFiles.length}`);
console.log(`Broken internal links: ${brokenLinks}`);
console.log(`SEO metadata issues: ${seoMissing}`);

console.log(`\n=== SHARED STATIC ASSETS (Bytes) ===`);
console.log(`CSS (styles.v1.min.css): raw=${css.raw} B, gzip=${css.gzip} B, brotli=${css.brotli} B`);
console.log(`JS Config (ads-config.js): raw=${jsCfg.raw} B, gzip=${jsCfg.gzip} B, brotli=${jsCfg.brotli} B`);
console.log(`JS Loader (ads.v1.min.js): raw=${jsLoader.raw} B, gzip=${jsLoader.gzip} B, brotli=${jsLoader.brotli} B`);
console.log(`Favicon (favicon.svg): raw=${svg.raw} B, gzip=${svg.gzip} B, brotli=${svg.brotli} B`);

const sharedBrotli = css.brotli + jsCfg.brotli + jsLoader.brotli + svg.brotli;
const sharedGzip = css.gzip + jsCfg.gzip + jsLoader.gzip + svg.gzip;
console.log(`Total Shared Assets: gzip=${(sharedGzip / 1024).toFixed(2)} KB, brotli=${(sharedBrotli / 1024).toFixed(2)} KB`);

console.log(`\n=== PAGE-BY-PAGE FIRST-VISIT TRANSFER (HTML + Shared Assets, 5 requests) ===`);
for (const p of keyPages) {
  const m = measure(p);
  const totalGzipKB = ((m.gzip + sharedGzip) / 1024).toFixed(2);
  const totalBrotliKB = ((m.brotli + sharedBrotli) / 1024).toFixed(2);
  console.log(`${p.padEnd(34)} HTML(br)=${(m.brotli / 1024).toFixed(2)} KB | Total(gzip)=${totalGzipKB} KB | Total(br)=${totalBrotliKB} KB`);
}

if (brokenLinks > 0 || seoMissing > 0) {
  process.exit(1);
}
