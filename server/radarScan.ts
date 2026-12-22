// Real-time chunked job radar scanner for /api/admin/circulars/radar-scan.
// Scans a bounded slice of shared/jobSources.json per Worker request to stay well within subrequest & CPU limits.

import jobSources from '../shared/jobSources.json';
import { VALID_ALERT_SECTORS } from '../shared/jobAlerts';
import type { D1Like } from './cf';
import { isGenericOrNonJobLead } from './circularAi';

export interface RadarSource {
  sector: string;
  name: string;
  url: string;
  freq?: string;
}

export interface SourceScanResult {
  name: string;
  sector: string;
  url: string;
  httpStatus: number | 'ERR';
  found: number;
  inserted: number;
  error?: string;
}

const JOB_HINT = /career|circular|recruit|vacanc|notice|job|apply|নিয়োগ|নিয়োগ|বিজ্ঞপ্তি|সার্কুলার/i;

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/gi, '&')
    .replace(/&#0*38;/g, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&nbsp;/gi, ' ');
}

function extractCandidateLinks(html: string, baseUrl: string): { link_url: string; link_title: string }[] {
  const found: { link_url: string; link_title: string }[] = [];
  const seen = new Set<string>();
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const rawHref = decodeEntities(m[1].trim());
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      continue;
    }
    const text = decodeEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (!JOB_HINT.test(rawHref) && !JOB_HINT.test(text)) continue;
    let abs: string;
    try {
      abs = new URL(rawHref, baseUrl).toString();
    } catch {
      continue;
    }
    if (abs.endsWith('#')) abs = abs.slice(0, -1);
    if (isGenericOrNonJobLead(text, abs)) continue;
    if (seen.has(abs)) continue;
    seen.add(abs);
    found.push({ link_url: abs.slice(0, 400), link_title: text.slice(0, 220) });
    if (found.length >= 8) break;
  }
  return found;
}

async function sha256Hex32(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

async function scanOneSource(
  src: RadarSource,
  fetchFn: typeof fetch,
): Promise<{ result: SourceScanResult; leads: { link_url: string; link_title: string; link_hash: string }[] }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const res = await fetchFn(src.url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'HereWeGrowJobRadar/1.0 (+https://herewegrow.pro/job-circular-bangladesh)' },
    });
    if (!res.ok) {
      return {
        result: { name: src.name, sector: src.sector, url: src.url, httpStatus: res.status, found: 0, inserted: 0 },
        leads: [],
      };
    }
    const html = await res.text();
    const rawLeads = extractCandidateLinks(html, res.url || src.url);
    const leads = await Promise.all(
      rawLeads.map(async (l) => ({
        ...l,
        link_hash: await sha256Hex32(`${l.link_url}|${l.link_title}`),
      })),
    );
    return {
      result: { name: src.name, sector: src.sector, url: src.url, httpStatus: res.status, found: leads.length, inserted: 0 },
      leads,
    };
  } catch (e) {
    return {
      result: {
        name: src.name,
        sector: src.sector,
        url: src.url,
        httpStatus: 'ERR',
        found: 0,
        inserted: 0,
        error: e instanceof Error ? e.name : 'FetchError',
      },
      leads: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function scanSourcesChunk(
  db: D1Like,
  offset: number,
  limit: number,
  fetchFn: typeof fetch = fetch,
): Promise<{ totalSources: number; offset: number; scanned: number; found: number; inserted: number; results: SourceScanResult[] }> {
  const sources = jobSources as RadarSource[];
  const safeOffset = Math.max(0, Math.min(offset, sources.length));
  const safeLimit = Math.max(1, Math.min(limit, 12));
  const slice = sources.slice(safeOffset, safeOffset + safeLimit);

  const scannedItems = await Promise.all(slice.map((src) => scanOneSource(src, fetchFn)));
  const now = Date.now();
  let totalFound = 0;
  let totalInserted = 0;
  const results: SourceScanResult[] = [];

  for (let i = 0; i < slice.length; i++) {
    const src = slice[i];
    const item = scannedItems[i];
    let insertedForSrc = 0;
    const sector = VALID_ALERT_SECTORS.has(src.sector) ? src.sector : 'all';

    for (const l of item.leads) {
      const r = await db
        .prepare(
          `INSERT INTO job_radar_leads (id, source_name, source_url, sector, link_url, link_title, link_hash, status, discovered_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)
           ON CONFLICT(link_hash) DO NOTHING`,
        )
        .bind(crypto.randomUUID(), src.name.slice(0, 120), src.url.slice(0, 300), sector, l.link_url, l.link_title, l.link_hash, now)
        .run();
      if ((r.meta?.changes ?? 0) > 0) insertedForSrc++;
    }

    totalFound += item.result.found;
    totalInserted += insertedForSrc;
    results.push({ ...item.result, inserted: insertedForSrc });
  }

  return {
    totalSources: sources.length,
    offset: safeOffset,
    scanned: slice.length,
    found: totalFound,
    inserted: totalInserted,
    results,
  };
}
