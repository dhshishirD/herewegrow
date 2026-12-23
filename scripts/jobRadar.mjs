// Automated employer job radar.
// Usage:
//   node scripts/jobRadar.mjs                  (dry run: prints discovered career/circular links)
//   RADAR_SECRET=... node scripts/jobRadar.mjs --post  (pushes leads to /api/admin/circulars/radar-ingest)

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { scanSourceLeads } from '../shared/radarCore.mjs';

const SOURCES = JSON.parse(readFileSync(new URL('../shared/jobSources.json', import.meta.url), 'utf8'));
const POST_MODE = process.argv.includes('--post');
const ENDPOINT = process.env.RADAR_ENDPOINT || 'https://herewegrow.pro/api/admin/circulars/radar-ingest';
const SECRET = process.env.RADAR_SECRET || '';

async function scanSource(src) {
  const scanned = await scanSourceLeads(src, fetch);
  return scanned.leads.map((l) => ({
    source_name: src.name,
    source_url: src.url,
    sector: src.sector,
    link_url: l.link_url,
    link_title: l.link_title.slice(0, 200),
    link_hash: createHash('sha256').update(`${l.link_url}|${l.link_title}`).digest('hex').slice(0, 32),
  }));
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
