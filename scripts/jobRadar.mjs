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

const JOB_HINT = /career|circular|recruit|vacanc|notice|job|apply|নিয়োগ|নিয়োগ|বিজ্ঞপ্তি|সার্কুলার/i;

const GENERIC_NAV_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'for', 'to', 'in', 'on', 'at', 'by', 'with',
  'career', 'careers', 'circular', 'circulars', 'circuler', 'notice', 'notices', 'recruitment', 'recruitments',
  'vacancy', 'vacancies', 'job', 'jobs', 'apply', 'now', 'here', 'how', 'view', 'details',
  'more', 'read', 'learn', 'see', 'show', 'current', 'available', 'opening', 'openings',
  'opportunities', 'opportunity', 'archived', 'archive', 'office', 'order', 'posting', 'other',
  'all', 'find', 'search', 'explore', 'portal', 'external', 'internal', 'online', 'download',
  'pdf', 'ongoing', 'browse', 'home', 'page', 'login', 'admin', 'register', 'registration', 'new',
  'sign', 'up', 'forgot', 'password', 'username', 'verify', 'refund', 'payment', 'faq', 'faqs',
  'frequently', 'asked', 'questions', 'about', 'us', 'contact', 'privacy', 'policy', 'terms',
  'use', 'legal', 'tender', 'un', 'plan', 'your', 'profile', 'trends', 'skill', 'skills',
  'employment', 'reporting', 'appointment', 'guidance', 'application', 'erecruitment', 'status',
  'result', 'results', 'admit', 'card', 'applicants', 'copy', 'recover', 'reg', 'no', 'growth',
  'special', 'bank', 'sales',
  'সার্কুলার', 'বিজ্ঞপ্তি', 'নিয়োগ', 'নিয়োগের', 'বিধি', 'সংক্রান্ত', 'সচরাচর', 'জিজ্ঞাসা', 'বিস্তারিত', 'আবেদন', 'করুন', 'দেখুন', 'অন্যান্য', 'এসিআর', 'নোটিশ', 'বোর্ড',
]);

const NON_JOB_RE = /\b(election|ballot|voter|tender|rfq|eoi|privacy|terms|cookie|about us|contact us|login|sign in|sign up|forgot your password|forgot username|annual report|annual procurement|procurement plan|audit|procurement notice|deposit account|legal notice|capital market|press release|bill payment|agm|egm|general meeting|zero coupon bond|dividend|shareholders|credit card|apply for loans|loan application|important circulars of bangladesh bank|infectious disease surveillance|recover reg|uav\/?\s*drone|illegal forex|code of conduct|send a feedback|skill gap tool|united kingdom|united states|español|français|português)\b|নির্বাচন|খসড়া|খসড়া|মতামত|দরপত্র|টেন্ডার|বিধিমালা|আদালত আইন|সচরাচর জিজ্ঞাসা|সতর্কীকরণ|পুঁজিবাজার|বিনিয়োগকারী|বিনিয়োগকারী|এভসেক|এরোড্রাম/i;
const PRIVATE_HOST_RE = /^https?:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i;

function decodeEntities(s) {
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

function isGenericOrNoise(text, absUrl) {
  if (!text || text.length < 8) return true;
  if (/[{};]/.test(text) || text.startsWith('.')) return true;
  if (PRIVATE_HOST_RE.test(absUrl)) return true;
  const norm = text.normalize('NFC').toLowerCase().replace(/[\s|–—/\\,&+?:()[\]*"'’]+/g, ' ').trim();
  const words = norm.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return true;
  if (words.every((w) => GENERIC_NAV_WORDS.has(w))) return true;
  if (NON_JOB_RE.test(text) && !/\b(officer|engineer|manager|assistant|trainee|intern|specialist|analyst|coordinator|consultant)\b/i.test(text)) return true;
  if (/^(about |why join us|career advice|unicef careers home|europass |careers at |download .+ job application|bangladesh bank\s*bb|banker'?s selection committee)/i.test(norm)) return true;
  return false;
}

function extractLinks(html, baseUrl) {
  const found = [];
  const seen = new Set();
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const rawHref = decodeEntities(m[1].trim());
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) continue;
    const text = decodeEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (!JOB_HINT.test(rawHref) && !JOB_HINT.test(text)) continue;
    let abs;
    try {
      abs = new URL(rawHref, baseUrl).toString();
    } catch {
      continue;
    }
    if (abs.endsWith('#')) abs = abs.slice(0, -1);
    if (isGenericOrNoise(text, abs)) continue;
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
