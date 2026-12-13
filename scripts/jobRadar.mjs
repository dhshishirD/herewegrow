// Automated 88-employer job radar.
// Usage:
//   node scripts/jobRadar.mjs                  (dry run: prints discovered career/circular links)
//   RADAR_SECRET=... node scripts/jobRadar.mjs --post  (pushes leads to /api/admin/circulars/radar-ingest)

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const SOURCES = JSON.parse(readFileSync(new URL('../shared/jobSources.json', import.meta.url), 'utf8'));
const POST_MODE = process.argv.includes('--post');
const ENDPOINT = process.env.RADAR_ENDPOINT || 'https://herewegrow.pro/api/admin/circulars/radar-ingest';
const SECRET = process.env.RADAR_SECRET || '';

const JOB_HINT = /career|circular|recruit|vacanc|notice|job|apply|নিয়োগ|বিজ্ঞপ্তি|সার্কুলার/i;

function extractLinks(html, baseUrl) {
  const found = [];
  const seen = new Set();
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const rawHref = m[1].trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) continue;
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text || text.length < 6) continue;
    if (!JOB_HINT.test(rawHref) && !JOB_HINT.test(text)) continue;
    let abs;
    try {
      abs = new URL(rawHref, baseUrl).toString();
    } catch {
      continue;
    }
    if (seen.has(abs)) continue;
    seen.add(abs);
    const hash = createHash('sha256').update(`${abs}|${text}`).digest('hex').slice(0, 32);
    found.push({ link_url: abs, link_title: text.slice(0, 200), link_hash: hash });
    if (found.length >= 8) break;
  }
  return found;
}

async function scanSource(src) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(src.url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'HereWeGrowJobRadar/1.0 (+https://herewegrow.pro/job-circular-bangladesh)' },
    });
    if (!res.ok) return [];
    const html = await res.text();
    return extractLinks(html, src.url).map((l) => ({
      source_name: src.name,
      source_url: src.url,
      sector: src.sector,
      ...l,
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const allLeads = [];
  for (let i = 0; i < SOURCES.length; i += 10) {
    const batch = SOURCES.slice(i, i + 10);
    const res = await Promise.all(batch.map(scanSource));
    for (const arr of res) allLeads.push(...arr);
  }
  console.log(`Scanned ${SOURCES.length} verified sources -> extracted ${allLeads.length} candidate job links.`);

  if (!POST_MODE) {
    for (const l of allLeads.slice(0, 15)) console.log(`  [${l.sector}] ${l.source_name}: ${l.link_title} -> ${l.link_url}`);
    return;
  }
  if (!SECRET) {
    console.error('Missing RADAR_SECRET env var for --post mode.');
    process.exit(1);
  }
  for (let i = 0; i < allLeads.length; i += 80) {
    const chunk = allLeads.slice(i, i + 80);
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${SECRET}` },
      body: JSON.stringify({ leads: chunk }),
    });
    console.log('Ingest batch:', r.status, await r.text());
  }
}

void main();
