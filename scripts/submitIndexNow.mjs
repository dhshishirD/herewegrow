// Submits all live sitemap URLs on herewegrow.pro to IndexNow (Bing, DuckDuckGo, Yahoo, Yandex).
// Usage: node scripts/submitIndexNow.mjs

import { submitIndexNow } from '../server/indexNow.ts';

const SITEMAPS = [
  'https://herewegrow.pro/sitemap.xml',
  'https://herewegrow.pro/sitemap-jobs.xml',
  'https://herewegrow.pro/sitemap-careers.xml',
  'https://herewegrow.pro/sitemap-blog.xml',
];

async function collectSitemapUrls() {
  const urls = [];
  for (const sm of SITEMAPS) {
    const res = await fetch(sm);
    if (!res.ok) {
      console.error(`Failed to fetch ${sm}: ${res.status}`);
      continue;
    }
    const xml = await res.text();
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      urls.push(m[1].trim());
    }
  }
  return [...new Set(urls)];
}

const urls = await collectSitemapUrls();
console.log(`Collected ${urls.length} unique URLs from ${SITEMAPS.length} sitemaps.`);
const result = await submitIndexNow(urls);
console.log('IndexNow submission result:', result);
if (!result.ok) process.exit(1);
