// Pure, unit-tested HTML & JSON-LD renderer for /jobs and /jobs/<slug>.
// Supports the "Closed, Never Deleted" SEO lifecycle:
//   - Active (status='active' and deadline >= today): 200 OK + JobPosting JSON-LD + Apply CTA
//   - Closed (status='closed' or deadline < today): 200 OK + NO JobPosting JSON-LD + Closed banner + Active Related Jobs

import { SUPPORT_WHATSAPP, SUPPORT_WHATSAPP_DISPLAY } from './catalog';
import { EMPLOYER_HUBS, findEmployerHubForCircular, type EmployerHub } from './employerHubs';
import { JOB_ALERT_SECTORS } from './jobAlerts';
import { esc } from './pageHtml';

const SITE = 'https://herewegrow.pro';

export interface CircularRow {
  id: string;
  slug: string;
  title_bn: string;
  title_en: string;
  employer: string;
  sector: string;
  vacancies: string;
  salary_text: string;
  education: string;
  experience: string;
  age_cutoff: string;
  deadline: string; // YYYY-MM-DD
  location: string;
  official_url: string;
  apply_url: string;
  how_to_apply: string;
  skills_json: string;
  documents_json: string;
  cv_preset: string;
  logo_url?: string;
  overview?: string;
  selection_process?: string;
  cv_tips?: string;
  faqs_json?: string;
  status: 'active' | 'closed' | 'draft';
  created_at: number;
  updated_at: number;
  closed_at: number | null;
}

export type CircularSummary = Pick<
  CircularRow,
  'slug' | 'title_bn' | 'title_en' | 'employer' | 'sector' | 'deadline' | 'vacancies' | 'status' | 'updated_at' | 'logo_url' | 'official_url'
> & { location?: string; experience?: string };

export const JOB_FILTER_PILLS = [
  { id: 'all', label: 'All Jobs', bn: 'সব চাকরি' },
  { id: 'govt', label: 'Govt & Teletalk', bn: 'সরকারি ও টেলিটক' },
  { id: 'bank', label: 'Bank', bn: 'ব্যাংক' },
  { id: 'ngo', label: 'NGO & UN', bn: 'এনজিও ও UN' },
  { id: 'private', label: 'Private & Pharma', bn: 'প্রাইভেট ও ফার্মা' },
  { id: 'it', label: 'IT & Remote', bn: 'আইটি ও রিমোট' },
  { id: 'freshers', label: 'Freshers', bn: 'ফ্রেশার' },
  { id: 'dhaka', label: 'Dhaka', bn: 'ঢাকা' },
] as const;

export function matchesJobFilter(c: CircularSummary, filterKey: string): boolean {
  const f = filterKey.toLowerCase();
  if (!f || f === 'all') return true;
  if (f === 'govt') return c.sector === 'govt' || c.sector === 'bcs' || c.sector === 'defense';
  if (f === 'bank') return c.sector === 'bank-govt' || c.sector === 'bank-private';
  if (f === 'ngo') return c.sector === 'ngo';
  if (f === 'private') return c.sector === 'private' || c.sector === 'tech-corp' || c.sector === 'healthcare' || c.sector === 'pharma' || /square|pharma|hospital|group|ltd|plc/i.test(c.employer);
  if (f === 'it') return c.sector === 'tech-corp' || /\b(remote|software|developer|engineer|it|tech|data|devops|qa)\b/i.test(c.title_en);
  if (f === 'freshers') return /\b(fresher|intern|trainee|entry|mto|assistant|graduate)\b/i.test(`${c.title_en} ${c.experience ?? ''}`);
  if (f === 'dhaka') return /dhaka|ঢাকা/i.test(`${c.location ?? ''} ${c.title_en} ${c.title_bn}`);
  return c.sector === f;
}

function sectorTemplateLink(sector: string): { href: string; label: string } {
  if (sector === 'bank-govt' || sector === 'bank-private') {
    return { href: '/templates/category/bank-job-cv', label: 'ব্যাংক জব সিভি টেমপ্লেট' };
  }
  if (sector === 'tech-corp') {
    return { href: '/templates/category/it-engineering-cv', label: 'আইটি ও ইঞ্জিনিয়ারিং সিভি টেমপ্লেট' };
  }
  if (sector === 'pharma' || sector === 'healthcare') {
    return { href: '/templates/category/nursing-doctor-cv', label: 'হেলথকেয়ার ও ফার্মা সিভি টেমপ্লেট' };
  }
  if (sector === 'rmg') {
    return { href: '/templates/category/sales-marketing-cv', label: 'সেলস ও কর্পোরেট সিভি টেমপ্লেট' };
  }
  return { href: '/templates/category/fresher-cv', label: 'ফ্রেশার ও স্ট্যান্ডার্ড সিভি টেমপ্লেট' };
}

const KNOWN_EMPLOYER_LOGOS: Array<[RegExp, string]> = [
  [/square\s*pharma|squarepharma\.com\.bd/i, '/logos/square-pharma.png'],
  [/bangladesh\s*air\s*force|baf\.mil\.bd/i, '/logos/bangladesh-air-force.png'],
  [/unicef/i, '/logos/unicef.png'],
  // Banks, NBFIs & MFS (more specific patterns + Bangla names first)
  [/bangladesh\s*bank|বাংলাদেশ\s*ব্যাংক|erecruitment\.bb\.org\.bd|bb\.org\.bd/i, '/logos/banks/bangladesh-bank.svg'],
  [/brac\s*bank|ব্র্যাক\s*ব্যাংক|bracbank\.com/i, '/logos/banks/brac-bank.png'],
  [/dutch[\s-]*bangla|ডাচ[\s-]*বাংলা|dbbl|dutchbanglabank\.com/i, '/logos/banks/dutch-bangla-bank.svg'],
  [/mutual\s*trust\s*bank|মিউচুয়াল\s*ট্রাস্ট|mutualtrustbank\.com|mtb\s*plc/i, '/logos/banks/mutual-trust-bank.png'],
  [/trust\s*bank|ট্রাস্ট\s*ব্যাংক|tblbd\.com/i, '/logos/banks/trust-bank.png'],
  [/united\s*commercial\s*bank|ইউনাইটেড\s*কমার্শিয়াল|ucb\.com\.bd|\bucbl?\b/i, '/logos/banks/ucb.jpg'],
  [/prime\s*bank|প্রাইম\s*ব্যাংক|primebank\.com\.bd/i, '/logos/banks/prime-bank.png'],
  [/premier\s*bank|প্রিমিয়ার\s*ব্যাংক|premierbankltd\.com/i, '/logos/banks/premier-bank.png'],
  [/the\s*city\s*bank|city\s*bank|সিটি\s*ব্যাংক|citybankplc\.com/i, '/logos/banks/city-bank.png'],
  [/eastern\s*bank|ইস্টার্ন\s*ব্যাংক|ebl\.com\.bd|ebl\.bdjobs\.com/i, '/logos/banks/ebl.png'],
  [/bank\s*asia|ব্যাংক\s*এশিয়া|bankasia-bd\.com/i, '/logos/banks/bank-asia.png'],
  [/dhaka\s*bank|ঢাকা\s*ব্যাংক|dhakabankltd\.com/i, '/logos/banks/dhaka-bank.png'],
  [/southeast\s*bank|সাউথইস্ট\s*ব্যাংক|southeastbank\.com\.bd/i, '/logos/banks/southeast-bank.png'],
  [/ncc\s*bank|national\s*credit\s*and\s*commerce|এনসিসি\s*ব্যাংক|nccbank\.com\.bd/i, '/logos/banks/ncc-bank.png'],
  [/al[\s-]*arafah|আল[\s-]*আরাফাহ|aibl\.com\.bd/i, '/logos/banks/al-arafah-islami-bank.png'],
  [/shahjalal\s*islami|শাহ্?জালাল\s*ইসলামী|sjibl/i, '/logos/banks/shahjalal-islami-bank.png'],
  [/social\s*islami|সোশ্যাল\s*ইসলামী|siblbd\.com|\bsibl\b/i, '/logos/banks/social-islami-bank.png'],
  [/islami\s*bank\s*bangladesh|ইসলামী\s*ব্যাংক|islamibankbd\.com|\bibbl\b/i, '/logos/banks/islami-bank.png'],
  [/sonali\s*bank|সোনালী\s*ব্যাংক|sonalibank\.com\.bd/i, '/logos/banks/sonali-bank.svg'],
  [/janata\s*bank|জনতা\s*ব্যাংক|jb\.com\.bd/i, '/logos/banks/janata-bank.svg'],
  [/agrani\s*bank|অগ্রণী\s*ব্যাংক|agranibank\.org/i, '/logos/banks/agrani-bank.png'],
  [/rupali\s*bank|রূপালী\s*ব্যাংক|rupalibank\.org/i, '/logos/banks/rupali-bank.svg'],
  [/pubali\s*bank|পূবালী\s*ব্যাংক|pubalibangla\.com/i, '/logos/banks/pubali-bank.png'],
  [/ific\s*bank|আইএফআইসি\s*ব্যাংক|ificbank\.com\.bd/i, '/logos/banks/ific-bank.png'],
  [/uttara\s*bank|উত্তরা\s*ব্যাংক|uttarabank-bd\.com/i, '/logos/banks/uttara-bank.svg'],
  [/jamuna\s*bank|যমুনা\s*ব্যাংক|jamunabank/i, '/logos/banks/jamuna-bank.png'],
  [/modhumoti\s*bank|মধুমতি\s*ব্যাংক|modhumotibank\.net/i, '/logos/banks/modhumoti-bank.svg'],
  [/nrbc\s*bank|nrb\s*commercial|এনআরবিসি\s*ব্যাংক|nrbcommercialbank\.com/i, '/logos/banks/nrbc-bank.png'],
  [/nrb\s*bank|এনআরবি\s*ব্যাংক|nrbbankbd\.com/i, '/logos/banks/nrb-bank.png'],
  [/shimanto\s*bank|সীমান্ত\s*ব্যাংক|shimantobank\.com/i, '/logos/banks/shimanto-bank.png'],
  [/one\s*bank|ওয়ান\s*ব্যাংক|onebank\.com\.bd/i, '/logos/banks/one-bank.svg'],
  [/midland\s*bank|মিডল্যান্ড\s*ব্যাংক|midlandbankbd\.net/i, '/logos/banks/midland-bank.svg'],
  [/standard\s*bank|স্ট্যান্ডার্ড\s*ব্যাংক|standardbankbd\.com/i, '/logos/banks/standard-bank.svg'],
  [/\bidlc\b|আইডিএলসি|idlc\.com/i, '/logos/banks/idlc-finance.svg'],
  [/\bipdc\b|আইপিডিসি|ipdcbd\.com/i, '/logos/banks/ipdc-finance.png'],
  [/\bdbh\b|delta\s*brac\s*housing|ডিবিএইচ|dbhfinance\.com/i, '/logos/banks/dbh-finance.png'],
  [/lankabangla|lanka\s*bangla|লঙ্কাবাংলা/i, '/logos/banks/lankabangla-finance.png'],
  [/\bbkash\b|বিকাশ|bkash\.com/i, '/logos/banks/bkash.png'],
  [/\bnagad\b|নগদ|nagad\.com\.bd/i, '/logos/banks/nagad.png'],
  [/first\s*national\s*credit\s*bureau|\bfncbl\b/i, '/logos/banks/fncbl.png'],
  [/js\s*credit\s*agency/i, '/logos/banks/js-credit.jpg'],
  [/cvc\s*finance/i, '/logos/banks/cvc-finance.png'],
  [/guardian\s*life/i, '/logos/banks/guardian-life.png'],
  [/first\s*capital\s*securities/i, '/logos/banks/first-capital.png'],
  [/cwt\s*asset\s*management/i, '/logos/banks/cwt-asset.png'],
];

const AGGREGATOR_LOGO_HOSTS_RE = /(?:^|\.)(bdjobs\.com|teletalk\.com\.bd|smartrecruiters\.com|oraclecloud\.com|workable\.com|bamboohr\.com)$/i;
const AGGREGATOR_FAVICON_URL_RE = /favicons\?domain=[^&]*(bdjobs\.com|teletalk\.com\.bd|smartrecruiters\.com|oraclecloud\.com)/i;

export function resolveEmployerLogo(logoUrl?: string, officialUrl?: string, employer?: string): string {
  const hay = `${employer ?? ''} ${officialUrl ?? ''}`;
  for (const [pattern, path] of KNOWN_EMPLOYER_LOGOS) {
    if (pattern.test(hay)) return path;
  }
  const hub = findEmployerHubForCircular(employer ?? '', officialUrl ?? '');
  if (hub?.logoDomain) {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hub.logoDomain)}&sz=128`;
  }
  const custom = (logoUrl ?? '').trim();
  if ((/^https?:\/\//i.test(custom) || custom.startsWith('/')) && !AGGREGATOR_FAVICON_URL_RE.test(custom)) {
    return custom;
  }
  try {
    if (officialUrl) {
      const host = new URL(officialUrl).hostname.replace(/^www\./, '');
      if (host && !AGGREGATOR_LOGO_HOSTS_RE.test(host)) {
        return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
      }
    }
  } catch {
    // ignore malformed URL
  }
  return '';
}

function logoBadgeHtml(employer: string, logoUrl?: string, officialUrl?: string, size: 'sm' | 'lg' = 'sm'): string {
  const initials = employer
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'BD';
  const resolved = resolveEmployerLogo(logoUrl, officialUrl, employer);
  const cls = size === 'lg' ? 'co-logo co-logo-lg' : 'co-logo';
  const monoCls = size === 'lg' ? 'co-mono co-mono-lg' : 'co-mono';
  if (!resolved) return `<span class="${monoCls}" aria-hidden="true">${esc(initials)}</span>`;
  return `<img class="${cls}" src="${esc(resolved)}" alt="${esc(employer)} logo" loading="lazy" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex'" /><span class="${monoCls}" style="display:none" aria-hidden="true">${esc(initials)}</span>`;
}

function renderParagraphs(text?: string): string {
  const lines = (text ?? '')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.map((l) => `<p>${esc(l)}</p>`).join('');
}

const ldJson = (data: unknown) =>
  JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const parseList = (raw: string): string[] => {
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [];
  } catch {
    return [];
  }
};

export const sectorLabel = (id: string) => JOB_ALERT_SECTORS.find((s) => s.id === id) ?? { id, en: id, bn: id };

export const isCircularClosed = (c: Pick<CircularRow, 'status' | 'deadline'>, todayIso: string): boolean =>
  c.status === 'closed' || (Boolean(c.deadline) && c.deadline < todayIso);

const PLACEHOLDER_VALUE_RE = /^(?:not stated(?: in circular)?|see(?: official)? circular|fresher\s*\/\s*experienced\s*\(see circular\)|n\/a|none|-)$/i;
const NON_BD_LOCATION_RE =
  /\b(kenya|nairobi|nigeria|ethiopia|addis ababa|uganda|tanzania|india|new delhi|pakistan|nepal|sri lanka|philippines|indonesia|sudan|yemen|aden|somalia|afghanistan|ukraine|kyiv|geneva|switzerland|new york|rome|vienna|tokyo|japan|lao(?:\s+people's|\s+nationals)?|vientiane|viet\s*nam|vietnamese\s+nationals|ha noi|hanoi|port moresby|pap\.?\s*new\s*guinea|tunis|tunisia|brussels|belgium|phnom penh|cambodia|n'?djamena|chad|guinea-bissau|conakry|bangkok|thailand|dubai|abu dhabi|uae|myanmar|yangon|iraq|baghdad|syria|gaza|palestine|brazil|colombia|peru|bolivia|ecuador|venezuela|honduras|haiti|guatemala|mexico|panama|morocco|egypt|jordan|lebanon|turkey|turkiye|madagascar|mali|niger|burkina faso|malawi|zambia|zimbabwe|mozambique|angola|congo|drc|cameroon|senegal|ghana|liberia|sierra leone|rwanda|burundi|south sudan|latin[- ]america)\b/i;
const GENERIC_LISTING_URL_RE =
  /^https?:\/\/(?:www\.)?(?:airastra\.com\/career|ollyo\.com\/careers\/roles|careers\.pathao\.com\/blog\/jobs\/[a-z-]+-department)\/?$/i;
const BD_CITY_RE =
  /\b(bangladesh|dhaka|chattogram|chittagong|sylhet|rajshahi|khulna|barishal|barisal|rangpur|mymensingh|cox'?s?\s*bazaa?r|gazipur|narayanganj)\b/i;
const ANON_OR_PORTAL_EMPLOYER_RE =
  /^(?:a\s+(?:well[\s-]?)?reputed\b|a\s+leading\b|confidential\b|bdjobs\s*[—-]|teletalk\s+alljobs\s+portal$)/i;
const NON_JOB_CHROME_TITLE_RE =
  /^(?:show\s+(?:less|more)|powered\s+by\s+trakstar.*|jobs?\s+rss\s+feed|available\s+jobs?\(?s?\)?|career\s*[\u2460-\u24FF]*)$/i;
const AI_FALLBACK_OVERVIEW_RE = /সম্প্রতি\s+[“"].+[”"]\s+সংক্রান্ত বিজ্ঞপ্তি প্রকাশ করেছে/;

/** Strips scraped street addresses, work-mode suffixes, salary noise, and CTA words from titles. */
export function cleanJobTitleForSchema(raw: string): string {
  return raw
    .replace(/\s+(?:Arogga\s+(?:Limited|Lab)\b.*|6th\s+floor.*Mirpur.*)$/i, '')
    .replace(/\s+(?:Marketing|Telesales|Technology|Arogga\s+Lab)\s+(?:Full[\s-]?Time|Part[\s-]?Time|Contract(?:ual)?|Contactual)\b.*$/i, '')
    .replace(/\s+(?:Onsite|Hybrid|Remote)\s*\/\s*(?:Full[\s-]?Time|Part[\s-]?Time).*$/i, '')
    .replace(/,?\s*(?:Dhaka|Bangladesh)(?:,\s*Bangladesh)?\s+(?:Full[\s-]?Time|Part[\s-]?Time|Contract(?:ual)?)$/i, '')
    .replace(/\s+\d[\d,]*\s*-\s*\d[\d,]*\s*BDT\/Month.*$/i, '')
    .replace(/\s+Apply$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Allows only non-closed, named-employer, Bangladesh-relevant circulars (excludes UI chrome, category listings, and foreign postings). */
export function isPublicCircularAllowed(
  c: Pick<CircularRow, 'status' | 'deadline' | 'location'> &
    Partial<Pick<CircularRow, 'title_en' | 'employer' | 'official_url' | 'apply_url'>>,
  todayIso: string,
): boolean {
  if (isCircularClosed(c, todayIso)) return false;
  const employer = (c.employer ?? '').trim();
  const titleEn = (c.title_en ?? '').trim();
  const offUrl = (c.official_url ?? '').trim();
  const appUrl = (c.apply_url ?? '').trim();
  if (employer && ANON_OR_PORTAL_EMPLOYER_RE.test(employer)) return false;
  if (titleEn && NON_JOB_CHROME_TITLE_RE.test(titleEn)) return false;
  if (GENERIC_LISTING_URL_RE.test(offUrl) || GENERIC_LISTING_URL_RE.test(appUrl)) return false;
  const loc = (c.location ?? '').trim();
  const geoHay = `${loc} ${titleEn} ${offUrl.replace(/[-/_]+/g, ' ')}`.trim();
  if (geoHay && NON_BD_LOCATION_RE.test(geoHay) && !BD_CITY_RE.test(titleEn || loc)) {
    return false;
  }
  return true;
}

/** Index only active, Bangladesh-relevant circulars from named employers that carry real circular details beyond fallback stubs. */
export function isIndexableCircular(
  c: Pick<CircularRow, 'status' | 'deadline' | 'overview' | 'education' | 'salary_text' | 'location'> &
    Partial<Pick<CircularRow, 'title_en' | 'employer' | 'official_url' | 'apply_url' | 'updated_at'>>,
  todayIso: string,
): boolean {
  if (!isPublicCircularAllowed(c, todayIso)) return false;

  const overview = (c.overview ?? '').trim();
  const isAiFallbackOnly = AI_FALLBACK_OVERVIEW_RE.test(overview);
  const edu = (c.education ?? '').trim();
  const hasEducation = Boolean(edu) && !PLACEHOLDER_VALUE_RE.test(edu);
  const sal = (c.salary_text ?? '').trim();
  const hasSalary = Boolean(sal) && !PLACEHOLDER_VALUE_RE.test(sal);
  const hasDeadline = /^\d{4}-\d{2}-\d{2}$/.test((c.deadline ?? '').trim());
  if (isAiFallbackOnly && !hasDeadline && !hasSalary) return false;

  const hasOverview = overview.length >= 80 && !isAiFallbackOnly;
  return hasOverview || hasEducation || hasSalary;
}

const CSS = `
:root{--ink:#0b1a33;--muted:#51607a;--line:#e2e8f2;--mist:#f2f5fa;--blue:#1d5bd8;--navy:#0b1f3f;--teal:#0f766e;--teal-bg:#d5f5ee;--alert:#b3402a;--alert-bg:#fef2f2}
*{box-sizing:border-box}body{margin:0;font:16px/1.65 system-ui,-apple-system,"Segoe UI","Noto Sans Bengali","Hind Siliguri",sans-serif;color:var(--ink);background:#fbfcfe}
header{background:var(--navy);color:#fff;padding:14px 20px}header .in{max-width:1120px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
header a{color:#fff;text-decoration:none;font-weight:700}header nav a{font-weight:500;font-size:.92rem;margin-left:14px;color:rgba(255,255,255,.85)}
main{max-width:1120px;margin:0 auto;padding:28px 20px 64px}
h1{font-size:1.9rem;line-height:1.22;margin:.35em 0}h2{font-size:1.35rem;margin:1.8em 0 .5em}
.crumbs{font-size:.875rem;color:var(--muted)}.crumbs a{color:var(--blue)}
.badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;font-size:.76rem;font-weight:700;line-height:1.3}
.badge-open{background:var(--teal-bg);color:var(--teal)}.badge-urgent{background:#fef3c7;color:#92400e}.badge-new{background:#e0e7ff;color:#1e40af}.badge-closed{background:var(--alert-bg);color:var(--alert)}
.ic{width:14px;height:14px;flex-shrink:0;display:inline-block;vertical-align:middle}
.ic-sm{width:12px;height:12px;flex-shrink:0;display:inline-block;vertical-align:middle}
.toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;margin:14px 0 12px;box-shadow:0 2px 10px rgba(11,26,51,.04)}
.search-box{flex:1 1 240px;display:flex;align-items:center;gap:8px;background:var(--mist);border:1px solid var(--line);border-radius:10px;padding:0 12px;min-height:40px}
.search-box:focus-within{border-color:var(--blue);background:#fff}
.search-box input{border:0;background:transparent;width:100%;font:inherit;font-size:.93rem;color:var(--ink);outline:none;min-width:0}
.sort-sel{border:1px solid var(--line);background:var(--mist);color:var(--ink);border-radius:10px;padding:8px 12px;font:inherit;font-size:.88rem;font-weight:600;min-height:40px;cursor:pointer}
.btn-find{display:inline-flex;align-items:center;gap:6px;background:var(--navy);color:#fff;border:0;border-radius:10px;padding:9px 16px;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer;min-height:40px}
.btn-find:hover{background:var(--blue)}
.btn-saved{display:inline-flex;align-items:center;gap:6px;background:#fff;color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:8px 13px;font:inherit;font-size:.86rem;font-weight:600;cursor:pointer;min-height:40px}
.btn-saved[aria-pressed="true"]{background:var(--navy);color:#fff;border-color:var(--navy)}
.jobs-meta-bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font-size:.88rem;color:var(--muted);margin:8px 0 12px}
.pill-cnt{display:inline-block;margin-left:5px;padding:1px 7px;border-radius:999px;font-size:.74rem;font-weight:700;background:var(--mist);color:var(--muted)}
.pill-on .pill-cnt{background:rgba(255,255,255,.18);color:#fff}
.job-card{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:10px;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;text-decoration:none;color:var(--ink);transition:border-color .15s,box-shadow .15s}
.job-card:hover{border-color:var(--blue);box-shadow:0 6px 18px rgba(29,91,216,.08)}
.job-badges{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-right:30px}
.job-title{display:block;font-size:1rem;line-height:1.35;font-weight:700;color:var(--ink);margin-top:6px}
.job-emp{display:block;font-size:.85rem;color:var(--muted);margin-top:2px;font-weight:500}
.job-chips{display:flex;flex-wrap:wrap;gap:8px;font-size:.78rem;color:var(--muted);padding-top:8px;border-top:1px solid var(--mist)}
.job-chip{display:inline-flex;align-items:center;gap:4px}
.save-btn{position:absolute;top:12px;right:12px;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:#fff;color:var(--muted);cursor:pointer;padding:0}
.save-btn:hover{border-color:var(--blue);color:var(--blue)}
.save-btn.saved{background:#eff6ff;border-color:var(--blue);color:var(--blue)}
.save-btn.saved svg{fill:currentColor}
.pager{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:22px 0 8px}
.pg{display:inline-flex;align-items:center;gap:4px;min-width:36px;height:36px;padding:0 11px;border-radius:9px;border:1.5px solid var(--line);background:#fff;color:var(--ink);text-decoration:none;font-size:.86rem;font-weight:600;justify-content:center}
.pg:hover{border-color:var(--blue);color:var(--blue)}
.pg-on{background:var(--navy);border-color:var(--navy);color:#fff}
.pg-on:hover{color:#fff}
.pg-dis{opacity:.42;pointer-events:none}
.cta-inline{display:inline-flex;align-items:center;gap:6px}
.banner-closed{background:var(--alert-bg);border:1px solid #fecaca;border-radius:12px;padding:16px 18px;margin:16px 0}
.card{background:var(--mist);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:14px 0}
table{border-collapse:collapse;width:100%;background:#fff;border-radius:10px;overflow:hidden}th,td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}th{width:34%;color:var(--muted);font-weight:600}
.cta-row{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}
.cta{display:inline-block;background:var(--blue);color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600}
.cta-quiet{display:inline-block;background:#fff;color:var(--ink);border:1.5px solid var(--line);text-decoration:none;padding:9px 16px;border-radius:8px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px;margin:12px 0}
.rel{display:block;background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px;text-decoration:none;color:var(--ink)}.rel:hover{border-color:var(--blue)}
.rel strong{display:block;font-size:.98rem}.rel span{font-size:.84rem;color:var(--muted)}
.co-head{display:flex;align-items:center;gap:16px;margin:10px 0 6px}
.co-row{display:flex;align-items:flex-start;gap:12px}
.co-logo{width:46px;height:46px;border-radius:10px;object-fit:contain;background:#fff;border:1px solid var(--line);padding:4px;flex-shrink:0;box-shadow:0 1px 2px rgba(11,26,51,.05)}
.co-logo-lg{width:64px;height:64px;border-radius:14px;padding:6px}
.co-mono{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:10px;background:var(--navy);color:#fff;font-weight:700;font-size:.9rem;flex-shrink:0}
.co-mono-lg{width:64px;height:64px;border-radius:14px;font-size:1.15rem}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 18px}
.pill{display:inline-block;padding:6px 14px;border-radius:999px;font-size:.86rem;font-weight:600;text-decoration:none;background:#fff;color:var(--ink);border:1.5px solid var(--line)}
.pill:hover{border-color:var(--blue);color:var(--blue)}
.pill-on{background:var(--navy);color:#fff;border-color:var(--navy)}
.pill-on:hover{color:#fff}
.ctr-card{background:linear-gradient(135deg,#0b1f3f 0%,#123769 100%);color:#fff;border-radius:14px;padding:20px 22px;margin:20px 0}
.ctr-card h2,.ctr-card h3{color:#fff;margin-top:0}
.ctr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:12px}
.ctr-box{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:14px 16px}
.ctr-box strong{display:block;font-size:1rem;color:#fcd34d;margin-bottom:4px}
.ctr-box p{margin:0 0 10px;font-size:.9rem;color:rgba(255,255,255,.9)}
.ctr-wa{display:inline-block;background:#22c55e;color:#052e16;font-weight:700;text-decoration:none;padding:9px 15px;border-radius:8px;font-size:.9rem}
.ctr-sub{display:inline-block;background:#fff;color:#0b1f3f;font-weight:700;text-decoration:none;padding:9px 15px;border-radius:8px;font-size:.9rem}
.hero-thumb{display:block;width:100%;max-width:760px;height:auto;aspect-ratio:1200/630;object-fit:cover;margin:22px auto;border-radius:16px;box-shadow:0 12px 30px rgba(11,26,51,.10);border:1px solid var(--line)}
.hero-card{max-width:760px;margin:22px auto;border-radius:18px;padding:28px 24px;text-align:center;color:#0b1a33;border:1.5px solid #e2e8f0;box-shadow:0 14px 34px rgba(11,26,51,.08)}
.hero-card-logo{width:68px;height:68px;border-radius:16px;background:#fff;padding:8px;object-fit:contain;margin:0 auto 12px;display:block;border:1px solid #e2e8f0;box-shadow:0 6px 16px rgba(15,23,42,.08)}
.hero-card-pill{display:inline-block;background:#dcfce7;border:1px solid #bbf7d0;color:#166534;padding:4px 14px;border-radius:999px;font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:10px}
.hero-card h2{color:#0b1a33;margin:4px 0 8px;font-size:1.45rem;line-height:1.25}
.hero-card p{margin:0 auto 14px;max-width:580px;color:#475569;font-size:.94rem}
.hero-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.hero-chip{background:#fff;border:1px solid #cbd5e1;color:#0b1f3f;padding:5px 13px;border-radius:999px;font-size:.8rem;font-weight:700}
footer{border-top:1px solid var(--line);padding:24px 20px;color:var(--muted);font-size:.875rem;max-width:1120px;margin:0 auto}
`;

function bdAddressFromLocation(loc: string) {
  const cleanedRaw = (loc || 'Dhaka, Bangladesh').trim();
  const raw =
    /^(?:not stated|anywhere in bangladesh|all over bangladesh|across bangladesh|bangladesh)$/i.test(cleanedRaw) ||
    /^not stated/i.test(cleanedRaw)
      ? 'Dhaka, Bangladesh'
      : cleanedRaw;
  const low = raw.toLowerCase();
  const DISTRICTS: [RegExp, string, string, string][] = [
    [/chittagong|chattogram/i, 'Chattogram', 'Chattogram Division', '4000'],
    [/cox'?s?\s*bazaa?r/i, "Cox's Bazar", 'Chattogram Division', '4700'],
    [/cumilla|comilla/i, 'Cumilla', 'Chattogram Division', '3500'],
    [/feni/i, 'Feni', 'Chattogram Division', '3900'],
    [/noakhali/i, 'Noakhali', 'Chattogram Division', '3800'],
    [/brahmanbaria/i, 'Brahmanbaria', 'Chattogram Division', '3400'],
    [/chandpur|matlab/i, 'Chandpur', 'Chattogram Division', '3600'],
    [/rajshahi/i, 'Rajshahi', 'Rajshahi Division', '6000'],
    [/bogura|bogra/i, 'Bogura', 'Rajshahi Division', '5800'],
    [/joypurhat/i, 'Joypurhat', 'Rajshahi Division', '5900'],
    [/naogaon/i, 'Naogaon', 'Rajshahi Division', '6500'],
    [/pabna/i, 'Pabna', 'Rajshahi Division', '6600'],
    [/sirajganj/i, 'Sirajganj', 'Rajshahi Division', '6700'],
    [/natore/i, 'Natore', 'Rajshahi Division', '6400'],
    [/chapai/i, 'Chapainawabganj', 'Rajshahi Division', '6300'],
    [/khulna/i, 'Khulna', 'Khulna Division', '9000'],
    [/jashore|jessore/i, 'Jashore', 'Khulna Division', '7400'],
    [/kushtia/i, 'Kushtia', 'Khulna Division', '7000'],
    [/satkhira/i, 'Satkhira', 'Khulna Division', '9400'],
    [/sylhet/i, 'Sylhet', 'Sylhet Division', '3100'],
    [/habiganj/i, 'Habiganj', 'Sylhet Division', '3300'],
    [/moulvibazar/i, 'Moulvibazar', 'Sylhet Division', '3200'],
    [/sunamganj/i, 'Sunamganj', 'Sylhet Division', '3000'],
    [/rangpur/i, 'Rangpur', 'Rangpur Division', '5400'],
    [/dinajpur/i, 'Dinajpur', 'Rangpur Division', '5200'],
    [/kurigram/i, 'Kurigram', 'Rangpur Division', '5600'],
    [/barishal|barisal/i, 'Barishal', 'Barishal Division', '8200'],
    [/patuakhali/i, 'Patuakhali', 'Barishal Division', '8600'],
    [/bhola/i, 'Bhola', 'Barishal Division', '8300'],
    [/mymensingh/i, 'Mymensingh', 'Mymensingh Division', '2200'],
    [/jamalpur/i, 'Jamalpur', 'Mymensingh Division', '2000'],
    [/sherpur/i, 'Sherpur', 'Mymensingh Division', '2100'],
    [/netrokona/i, 'Netrokona', 'Mymensingh Division', '2400'],
    [/gazipur/i, 'Gazipur', 'Dhaka Division', '1700'],
    [/narayanganj/i, 'Narayanganj', 'Dhaka Division', '1400'],
    [/savar/i, 'Savar, Dhaka', 'Dhaka Division', '1340'],
    [/narsingdi/i, 'Narsingdi', 'Dhaka Division', '1600'],
    [/tangail/i, 'Tangail', 'Dhaka Division', '1900'],
    [/faridpur/i, 'Faridpur', 'Dhaka Division', '7800'],
    [/kishoreganj/i, 'Kishoreganj', 'Dhaka Division', '2300'],
  ];
  for (const [re, city, region, zip] of DISTRICTS) {
    if (re.test(low)) {
      return { '@type': 'PostalAddress', streetAddress: raw.slice(0, 120), addressLocality: city, addressRegion: region, postalCode: /\b(\d{4})\b/.exec(raw)?.[1] ?? zip, addressCountry: 'BD' };
    }
  }
  const zipMatch = /\b(\d{4})\b/.exec(raw);
  const dhakaSubArea = /mohakhali|gulshan|banani|mirpur|motijheel|uttara|dhanmondi|badda|baridhara|farmgate|karwan\s*bazar|head\s*office/i.test(low);
  return {
    '@type': 'PostalAddress',
    streetAddress: raw.slice(0, 120),
    addressLocality: /dhaka|ঢাকা/i.test(low) ? 'Dhaka' : dhakaSubArea ? 'Dhaka' : raw.slice(0, 60),
    addressRegion: 'Dhaka Division',
    postalCode: zipMatch ? zipMatch[1] : '1000',
    addressCountry: 'BD',
  };
}

function employmentTypeFromRow(c: CircularRow): string {
  const text = `${c.title_en} ${c.overview ?? ''}`.toLowerCase();
  if (/\bintern(ship)?\b/.test(text)) return 'INTERN';
  if (/\bpart[\s-]?time\b/.test(text)) return 'PART_TIME';
  if (/\bcontract(ual|or)?\b|\btemporary\b/.test(text)) return 'CONTRACTOR';
  return 'FULL_TIME';
}

function parseBaseSalary(salaryText: string) {
  if (!salaryText || /not stated|negotiable|est\.|approx/i.test(salaryText)) return null;
  const nums = (salaryText.replace(/,/g, '').match(/\d{4,7}/g) ?? []).map(Number).filter((n) => n >= 3000 && n <= 2000000);
  if (!nums.length) return null;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  return {
    '@type': 'MonetaryAmount',
    currency: 'BDT',
    value: {
      '@type': 'QuantitativeValue',
      ...(min === max ? { value: min } : { minValue: min, maxValue: max }),
      unitText: 'MONTH',
    },
  };
}

const SHELL_HEAD = `<header><div class="in"><a href="/">HereWeGrow</a><nav><a href="/job-circular-bangladesh">Circular Hub</a><a href="/jobs">All Jobs</a><a href="/builder">CV Builder</a><a href="/tools/photo-signature-resizer">300×300 Photo</a><a href="/interview-questions-bangladesh">Interview Q&amp;A</a></nav></div></header>`;

export function renderCircularPage(c: CircularRow, related: CircularSummary[], todayIso: string): string {
  const url = `${SITE}/jobs/${c.slug}`;
  const closed = isCircularClosed(c, todayIso);
  const indexable = isIndexableCircular(c, todayIso);
  const cleanTitleEn = cleanJobTitleForSchema(c.title_en) || c.title_en;
  const empHub = findEmployerHubForCircular(c.employer, c.official_url);
  const sec = sectorLabel(c.sector);
  const skills = parseList(c.skills_json);
  const docs = parseList(c.documents_json);
  const fullTitle = `${c.employer} — ${cleanTitleEn} Circular | HereWeGrow`;
  const title = fullTitle.length <= 70 ? fullTitle : `${cleanTitleEn.slice(0, 44).trim()} (${c.employer.slice(0, 18).trim()}) | HereWeGrow`;
  const deadlineLabel = c.deadline ? esc(c.deadline) : 'চলমান (Ongoing)';
  const shortLocation = (c.location || 'Bangladesh').length > 60 ? `${c.location.slice(0, 57).trim()}...` : (c.location || 'Bangladesh');
  const rawDesc = `${c.employer}: ${cleanTitleEn} (${c.deadline ? `Deadline ${c.deadline}` : 'Ongoing'}). Check qualification (${c.education}), how to apply & ATS CV guide.`;
  const description = rawDesc.length <= 158 ? rawDesc : `${rawDesc.slice(0, 154).trim()}...`;

  const customFaqs: { q: string; a: string }[] = (() => {
    try {
      const parsed = JSON.parse(c.faqs_json || '[]');
      return Array.isArray(parsed)
        ? parsed.filter((f): f is { q: string; a: string } => Boolean(f && typeof f.q === 'string' && typeof f.a === 'string' && f.q.trim() && f.a.trim()))
        : [];
    } catch {
      return [];
    }
  })();

  const faqs = [
    ...customFaqs,
    {
      q: `${c.employer}-এ ${c.title_en} পদে আবেদনের শেষ তারিখ কবে?`,
      a: closed
        ? `এই সার্কুলারটির আবেদনের শেষ তারিখ (${c.deadline || 'Closed'}) ইতিমধ্যে শেষ হয়েছে। নিচে একই সেক্টরের চলমান সার্কুলার দেখুন।`
        : c.deadline
          ? `অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী আবেদনের শেষ তারিখ ${c.deadline}। সময়ের আগেই আবেদন সম্পন্ন করুন।`
          : `অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী এই নিয়োগটি বর্তমানে চলমান (Ongoing)। নির্দিষ্ট তারিখ বা বিস্তারিত জানতে মূল বিজ্ঞপ্তি দেখুন।`,
    },
    {
      q: `${c.title_en} পদে আবেদনের জন্য কী ধরনের সিভি ও কাগজপত্র লাগবে?`,
      a: `এই পদের জন্য পরিষ্কার ATS-ফ্রেন্ডলি সিভি, শিক্ষাগত যোগ্যতার সনদ এবং অনলাইন ফর্ম হলে নির্ধারিত মাপের ছবি ও স্বাক্ষর প্রয়োজন। HereWeGrow CV Builder ও Photo Resizer দিয়ে সহজেই প্রস্তুত করতে পারবেন।`,
    },
    {
      q: `আবেদন করতে কি কোনো ফি বা বিকাশ/নগদ নম্বর দেওয়া যাবে?`,
      a: `শুধুমাত্র প্রতিষ্ঠানের অফিসিয়াল পোর্টাল বা Teletalk-এ নির্ধারিত সরকারি ফি ছাড়া কোনো ব্যক্তিগত বিকাশ/নগদ নম্বরে টাকা পাঠাবেন না।`,
    },
  ];

  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      datePublished: new Date(c.created_at).toISOString(),
      dateModified: new Date(c.updated_at).toISOString(),
      mainEntityOfPage: url,
      image: { '@type': 'ImageObject', url: `${SITE}${sectorThumbPath(c.sector)}`, width: 1200, height: 630 },
      author: { '@type': 'Person', name: 'Daloyar Hassan Shishir', url: `${SITE}/about` },
      publisher: { '@id': `${SITE}/#org` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'HereWeGrow', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SITE}/jobs` },
        { '@type': 'ListItem', position: 3, name: `${c.employer} — ${c.title_en}`, item: url },
      ],
    },
  ];

  const resolvedLogo = resolveEmployerLogo(c.logo_url, c.official_url, c.employer);
  const schemaLogo = resolvedLogo.startsWith('/') ? `${SITE}${resolvedLogo}` : resolvedLogo && !resolvedLogo.includes('google.com/s2/favicons') ? resolvedLogo : '';
  const orgSameAs =
    empHub && /(?:bdjobs\.com|teletalk\.com\.bd)/i.test(c.official_url) ? empHub.officialUrl : c.official_url;
  const applySteps = c.how_to_apply
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Google requires JobPosting markup only on active, valid, non-spam circular pages.
  if (!closed && indexable) {
    const baseSalary = parseBaseSalary(c.salary_text);
    const descParts: string[] = [];
    if ((c.overview ?? '').trim()) descParts.push(`<p>${esc(c.overview!.trim())}</p>`);
    descParts.push(
      `<ul><li><strong>Employer:</strong> ${esc(c.employer)}</li><li><strong>Position:</strong> ${esc(cleanTitleEn)} (${esc(c.title_bn)})</li><li><strong>Education:</strong> ${esc(c.education)}</li>${c.experience && !PLACEHOLDER_VALUE_RE.test(c.experience.trim()) ? `<li><strong>Experience:</strong> ${esc(c.experience)}</li>` : ''}${c.vacancies && !PLACEHOLDER_VALUE_RE.test(c.vacancies.trim()) ? `<li><strong>Vacancies:</strong> ${esc(c.vacancies)}</li>` : ''}<li><strong>Location:</strong> ${esc(shortLocation)}</li></ul>`,
    );
    if (skills.length) descParts.push(`<p><strong>Required Skills:</strong> ${skills.map(esc).join(', ')}</p>`);
    if (applySteps.length) descParts.push(`<p><strong>How to Apply:</strong></p><ol>${applySteps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`);

    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: cleanTitleEn,
      description: descParts.join(''),
      identifier: { '@type': 'PropertyValue', name: c.employer, value: c.slug },
      datePosted: new Date(c.created_at).toISOString().slice(0, 10),
      employmentType: employmentTypeFromRow(c),
      directApply: false,
      ...(c.deadline ? { validThrough: `${c.deadline}T23:59:59+06:00` } : {}),
      hiringOrganization: {
        '@type': 'Organization',
        name: c.employer,
        sameAs: orgSameAs,
        ...(schemaLogo ? { logo: schemaLogo } : {}),
      },
      jobLocation: { '@type': 'Place', address: bdAddressFromLocation(c.location) },
      ...(baseSalary ? { baseSalary } : {}),
    });
  }

  const relatedHtml = related.length
    ? `<section id="related"><h2>${closed ? 'বর্তমানে চলমান চাকরি (Currently Open Jobs)' : 'সম্পর্কিত ও চলমান চাকরি (Related Open Jobs)'}</h2><div class="grid">${related
        .map(
          (r) =>
            `<a class="rel" href="/jobs/${esc(r.slug)}"><div class="co-row">${logoBadgeHtml(r.employer, r.logo_url, r.official_url, 'sm')}<div><strong>${esc(r.title_bn)}</strong><span>${esc(r.employer)} · ${esc(sectorLabel(r.sector).bn)} · ${r.deadline ? `শেষ তারিখ: ${esc(r.deadline)}` : 'চলমান (Ongoing)'}</span></div></div></a>`,
        )
        .join('')}</div></section>`
    : `<section id="related"><h2>চলমান চাকরির খবর</h2><p><a class="cta-quiet" href="/jobs">সব চলমান চাকরি দেখুন →</a></p></section>`;

  const closedBanner = closed
    ? `<div class="banner-closed"><strong>🔒 এই সার্কুলারটির আবেদনের সময় শেষ হয়েছে (Closed: ${esc(c.deadline)})</strong><p>পুরোনো তথ্য ও সিভি প্রস্তুতির জন্য পেজটি রাখা হয়েছে। নতুন চাকরি পেতে <a href="/job-circular-bangladesh#job-alerts">ফ্রি সেক্টর অ্যালার্ট চালু করুন</a> অথবা নিচের চলমান চাকরিগুলো দেখুন।</p></div>`
    : '';

  const applyCta = closed
    ? `<div class="cta-row"><a class="cta" href="/job-circular-bangladesh#job-alerts">নতুন সার্কুলারের ফ্রি অ্যালার্ট নিন</a><a class="cta-quiet" href="/builder">আপডেটেড সিভি বানান</a></div>`
    : `<div class="cta-row"><a class="cta" href="${esc(c.apply_url)}" target="_blank" rel="nofollow noopener">অফিসিয়াল পোর্টালে আবেদন করুন ↗</a><a class="cta-quiet" href="/builder">এই পদের জন্য সিভি বানান (ফ্রি)</a><a class="cta-quiet" href="/tools/photo-signature-resizer">৩০০×৩০০ ছবি ও স্বাক্ষর</a></div>`;

  const skillsHtml = skills.length
    ? `<h2>প্রয়োজনীয় দক্ষতা (Required Skills)</h2><ul>${skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
    : '';

  const docsHtml = docs.length
    ? `<h2>আবেদনের জন্য প্রয়োজনীয় কাগজপত্র (Documents Checklist)</h2><ul>${docs.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`
    : `<h2>আবেদনের জন্য প্রয়োজনীয় কাগজপত্র</h2><ul><li>আপডেটেড ATS-ফ্রেন্ডলি সিভি (PDF/Word)</li><li>পাসপোর্ট সাইজ ছবি ও স্বাক্ষর (অনলাইন ফর্মে ৩০০×৩০০ ও ৩০০×৮০ পিক্সেল)</li><li>জাতীয় পরিচয়পত্র (NID) ও শিক্ষাগত সনদের কপি</li></ul>`;

  const overviewHtml = (c.overview ?? '').trim()
    ? `<h2>চাকরির বিস্তারিত ও প্রতিষ্ঠানের পরিচিতি (Job Overview)</h2>${renderParagraphs(c.overview)}`
    : '';
  const selectionHtml = (c.selection_process ?? '').trim()
    ? `<h2>নির্বাচন ও পরীক্ষা পদ্ধতি (Selection Process &amp; Exam Prep)</h2>${renderParagraphs(c.selection_process)}`
    : '';
  const cvTipsHtml = (c.cv_tips ?? '').trim()
    ? `<h2>এই পদের জন্য সিভি ও ইন্টারভিউ টিপস (CV &amp; Interview Guide)</h2>${renderParagraphs(c.cv_tips)}`
    : '';

  const empLinkHtml = empHub ? `<a href="/jobs/company/${esc(empHub.slug)}">${esc(c.employer)}</a>` : esc(c.employer);
  const sectorHubCategory =
    c.sector === 'bank-govt' || c.sector === 'bank-private'
      ? '/jobs/bank'
      : c.sector === 'govt' || c.sector === 'bcs' || c.sector === 'defense'
        ? '/jobs/govt'
        : c.sector === 'ngo'
          ? '/jobs/ngo'
          : '/jobs/private';
  const sectorPeers = EMPLOYER_HUBS.filter((h) => h.categoryHub === sectorHubCategory && h.slug !== empHub?.slug).slice(0, 12);
  const sectorPeersHtml = sectorPeers.length
    ? `<section class="card"><h2>এই সেক্টরের আরও প্রতিষ্ঠান ও ক্যারিয়ার হাব (Related Employers)</h2><div class="pills">${sectorPeers.map((h) => `<a class="pill" href="/jobs/company/${esc(h.slug)}">${esc(h.name)}</a>`).join('')}</div></section>`
    : '';

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="${indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow'}" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}${sectorThumbPath(c.sector)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${SITE}${sectorThumbPath(c.sector)}" />
<style>${CSS}</style>
${jsonLd.map((d) => `<script type="application/ld+json">${ldJson(d)}</script>`).join('\n')}
</head>
<body>
${SHELL_HEAD}
<main>
<nav class="crumbs"><a href="/">Home</a> / <a href="/jobs">Jobs</a> / ${empLinkHtml}</nav>
<p style="margin-top:12px"><span class="badge ${closed ? 'badge-closed' : 'badge-open'}">${closed ? `Closed (${esc(c.deadline || 'Closed')})` : `Open · শেষ তারিখ: ${deadlineLabel}`}</span> <span class="crumbs"> · ${esc(sec.bn)}</span></p>
<div class="co-head">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'lg')}<div><div class="crumbs">${esc(c.employer)} · ${esc(shortLocation)}</div><h1 style="margin:2px 0 0">${esc(c.title_bn)} — ${esc(c.employer)} নিয়োগ বিজ্ঞপ্তি (${esc(c.title_en)})</h1></div></div>
<p>${esc(c.employer)} Job Circular (${esc(c.title_en)} · ${esc(shortLocation)}). নিচে অফিসিয়াল নিয়োগ বিজ্ঞপ্তির বিস্তারিত, শিক্ষাগত যোগ্যতা, আবেদন পদ্ধতি, সিভি গাইড ও প্রয়োজনীয় কাগজপত্র দেওয়া হলো।</p>
${closedBanner}
${applyCta}
${renderCenteredHeroCard({
  sector: c.sector,
  pill: `${sec.en} · ${closed ? 'Closed Archive' : 'Verified Open Circular'}`,
  title: `${c.employer} — ${c.title_en}`,
  subtitle: `${c.title_bn} · ${shortLocation}`,
  logoUrl: resolvedLogo,
  employer: c.employer,
  chips: [
    c.deadline ? `Deadline: ${c.deadline}` : 'Ongoing Recruitment',
    c.vacancies && !/not stated/i.test(c.vacancies) ? `Vacancies: ${c.vacancies}` : 'Official Portal Verified',
    'ATS CV & Guide Ready',
  ],
})}
${closed ? relatedHtml : ''}
${overviewHtml}

<h2>এক নজরে নিয়োগ বিজ্ঞপ্তি</h2>
<table>
<tr><th>প্রতিষ্ঠান (Employer)</th><td>${esc(c.employer)}</td></tr>
<tr><th>পদের নাম (Post)</th><td>${esc(c.title_en)} (${esc(c.title_bn)})</td></tr>
<tr><th>সেক্টর (Sector)</th><td>${esc(sec.bn)} (${esc(sec.en)})</td></tr>
${c.vacancies && !PLACEHOLDER_VALUE_RE.test(c.vacancies.trim()) ? `<tr><th>পদসংখ্যা (Vacancies)</th><td>${esc(c.vacancies)}</td></tr>` : ''}
${c.salary_text && !PLACEHOLDER_VALUE_RE.test(c.salary_text.trim()) ? `<tr><th>বেতন / গ্রেড (Salary)</th><td>${esc(c.salary_text)}</td></tr>` : ''}
<tr><th>শিক্ষাগত যোগ্যতা</th><td>${esc(c.education)}</td></tr>
${c.experience && !PLACEHOLDER_VALUE_RE.test(c.experience.trim()) ? `<tr><th>অভিজ্ঞতা</th><td>${esc(c.experience)}</td></tr>` : ''}
${c.age_cutoff && !PLACEHOLDER_VALUE_RE.test(c.age_cutoff.trim()) ? `<tr><th>বয়সসীমা</th><td>${esc(c.age_cutoff)}</td></tr>` : ''}
<tr><th>আবেদনের শেষ তারিখ</th><td><strong>${deadlineLabel}</strong></td></tr>
<tr><th>অফিসিয়াল ওয়েবসাইট</th><td><a href="${esc(c.official_url)}" target="_blank" rel="nofollow noopener">${esc(c.official_url)}</a></td></tr>
</table>
${!c.salary_text || /not stated/i.test(c.salary_text) ? `<div class="card"><strong>বেতন ও ক্যারিয়ার ধারণা (Market Salary Context)</strong><p>এই সার্কুলারে নির্দিষ্ট বেতন উল্লেখ করা হয়নি; প্রতিষ্ঠানের গ্রেড ও নীতিমালা অনুযায়ী বেতন নির্ধারিত হয়। বাংলাদেশের শীর্ষ ব্যাংক ও কর্পোরেট প্রতিষ্ঠানের ভেরিফায়েড বেতন ধারণা দেখতে আমাদের <a href="/top-companies-salary-bangladesh">Top Companies Salary Guide (2026)</a> দেখুন।</p></div>` : ''}

<h2>আবেদন করার নিয়ম (Step-by-Step How to Apply)</h2>
<ol>${applySteps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>আবেদনের আগে আপনার বয়স সীমা যাচাই করতে ব্যবহার করুন <a href="/job-circular-bangladesh#age-check">Govt &amp; BCS Age Calculator</a>।</p>

${skillsHtml}
${docsHtml}
${selectionHtml}
${cvTipsHtml}

<div class="card">
<strong>এই পদের জন্য পেশাদার সিভি, কভার লেটার ও প্রোফাইল প্রস্তুতি</strong>
<p>রিক্রুটার বা ATS সফটওয়্যারে সিভি যেন বাদ না পড়ে, সেজন্য পদের সাথে মানানসই টেমপ্লেটে সিভি বানান এবং আপনার BDJobs/LinkedIn প্রোফাইল আপডেট করুন।</p>
<div class="cta-row">
<a class="cta" href="/builder">ফ্রি ATS CV তৈরি করুন</a>
<a class="cta-quiet" href="${esc(sectorTemplateLink(c.sector).href)}">${esc(sectorTemplateLink(c.sector).label)}</a>
<a class="cta-quiet" href="/cover-letter">কভার লেটার নমুনা</a>
<a class="cta-quiet" href="/application-letter-bangla">বাংলা আবেদনপত্র</a>
<a class="cta-quiet" href="/bdjobs-profile-optimization">BDJobs প্রোফাইল অপটিমাইজেশন</a>
<a class="cta-quiet" href="/linkedin-profile-optimization">LinkedIn অপটিমাইজেশন</a>
<a class="cta-quiet" href="/tools/photo-signature-resizer">৩০০×৩০০ ছবি ও স্বাক্ষর</a>
<a class="cta-quiet" href="/tools/cv-checker">ফ্রি CV চেকার</a>
<a class="cta-quiet" href="/interview-questions-bangladesh">ইন্টারভিউ প্রশ্ন ও উত্তর</a>
<a class="cta-quiet" href="/pro">প্রফেশনাল CV সার্ভিস (Pro)</a>
</div>
<p style="margin:12px 0 0;font-size:.92rem">🔔 <strong>নতুন চাকরির খবর ও সম্পর্কিত নিয়োগ বিজ্ঞপ্তি পেতে চান?</strong> <a href="/account">HereWeGrow প্রোফাইলে সাইন ইন করুন</a> বা <a href="/job-circular-bangladesh#job-alerts">সেক্টর অ্যালার্ট চালু করুন</a> — নতুন সার্কুলার প্রকাশ হলেই আপনার প্রোফাইলে আপডেট পাবেন।</p>
</div>

${renderCareerCtaCard(`${c.employer} — ${c.title_en}`)}

${renderJobShareAndMetrics(c.title_bn, `/jobs/${c.slug}`)}

<h2>সাধারণ প্রশ্নোত্তর (FAQ)</h2>
${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}

${!closed ? relatedHtml : ''}
${sectorPeersHtml}
</main>
<footer>
<p>সর্বশেষ হালনাগাদ: ${esc(new Date(c.updated_at).toISOString().slice(0, 10))} · HereWeGrow সরকারি বা বেসরকারি নিয়োগকারী সংস্থা নয়; আবেদনের আগে মূল অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন। কোনো ব্যক্তিগত নম্বরে টাকা পাঠাবেন না।</p>
</footer>
</body>
</html>`;
}

const JOB_CATEGORY_SEO: Record<string, { title: string; description: string; h1: string; intro: string }> = {
  all: {
    title: 'BD Jobs Today & Verified Job Circular 2026 | HereWeGrow',
    description: 'আজকের চাকরির খবর (BD Jobs Today 2026): যাচাইকৃত সরকারি (Teletalk), ব্যাংক, এনজিও (BRAC, UN), ফার্মা ও প্রাইভেট চাকরির বিজ্ঞপ্তি, আবেদন লিংক ও ফ্রি সিভি টেমপ্লেট।',
    h1: 'BD Jobs Today: Verified Bangladesh Job Circulars (2026)',
    intro: 'প্রতিটি চাকরির বিজ্ঞপ্তি অফিসিয়াল ওয়েবসাইট থেকে যাচাইকৃত—সাথে আবেদন পদ্ধতি, বেতন, প্রয়োজনীয় দক্ষতা ও সিভি গাইড।',
  },
  govt: {
    title: 'সরকারি চাকরির খবর ২০২৬ | Govt Job Circular 2026 (Teletalk) | HereWeGrow',
    description: 'সরকারি চাকরির খবর ২০২৬ (Govt Job Circular 2026): বিসিএস, প্রাইমারি শিক্ষক, NTRCA, BPDB, BOESL ও টেলিটক (alljobs.teletalk.com.bd) যাচাইকৃত নিয়োগ বিজ্ঞপ্তি ও আবেদন নিয়ম।',
    h1: 'সরকারি চাকরির খবর ২০২৬ — Govt Job Circular (Teletalk)',
    intro: 'বিসিএস, মন্ত্রণালয়, অধিদপ্তর ও টেলিটক পোর্টালের যাচাইকৃত সরকারি চাকরির বিজ্ঞপ্তি, বয়স গণনা ও ৩০০×৩০০ ছবি রিসাইজার।',
  },
  ngo: {
    title: 'NGO Job Circular 2026 & BRAC / icddr,b / UN Careers BD | HereWeGrow',
    description: 'NGO Job Circular 2026 in Bangladesh: BRAC Careers, icddr,b, BURO Bangladesh, TMSS, JAAGO, UNICEF ও শীর্ষ এনজিও চাকরির বিজ্ঞপ্তি ও NGO CV ফরম্যাট।',
    h1: 'NGO Job Circular 2026 (BRAC, icddr,b, BURO & UN Careers)',
    intro: 'BRAC, icddr,b, TMSS, BURO Bangladesh ও বাংলাদেশের শীর্ষ এনজিওগুলোর যাচাইকৃত চাকরির বিজ্ঞপ্তি ও আবেদন গাইড।',
  },
  bank: {
    title: 'ব্যাংক জব সার্কুলার ২০২৬ | Bank Job Circular 2026 Bangladesh | HereWeGrow',
    description: 'ব্যাংক জব সার্কুলার ২০২৬ (Bank Job Circular 2026): বাংলাদেশ ব্যাংক (AD/BSCS), BRAC Bank, Eastern Bank (EBL), সোনালী-অগ্রণী ও প্রাইভেট ব্যাংকের নিয়োগ বিজ্ঞপ্তি ও Bank CV।',
    h1: 'ব্যাংক জব সার্কুলার ২০২৬ — Bank Job Circular (Govt & Private)',
    intro: 'বাংলাদেশ ব্যাংক, সরকারি ও বেসরকারি ব্যাংকের চলমান নিয়োগ বিজ্ঞপ্তি, MTO বেতন স্কেল ও ব্যাংক জবের উপযোগী CV টেমপ্লেট।',
  },
  private: {
    title: 'Private & Pharma Job Circular 2026 (Square, Dhaka) | HereWeGrow',
    description: 'Private Job Circular 2026: Square Pharmaceuticals, বহুজাতিক কোম্পানি, কর্পোরেট ও ঢাকা-ভিত্তিক প্রাইভেট চাকরির যাচাইকৃত বিজ্ঞপ্তি ও আবেদন গাইড।',
    h1: 'Private & Corporate Job Circular 2026 (ফার্মা ও কর্পোরেট চাকরি)',
    intro: 'স্কয়ার ফার্মা, কর্পোরেট ও প্রাইভেট খাতের যাচাইকৃত চাকরির বিজ্ঞপ্তি এবং ATS-ফ্রেন্ডলি সিভি গাইড।',
  },
  it: {
    title: 'IT, Software & Remote Jobs in Bangladesh 2026 | HereWeGrow',
    description: 'IT, Software Engineer, QA, Data & Telecom Job Circulars 2026 in Dhaka & Remote Bangladesh with ATS Tech CV Templates.',
    h1: 'IT, Software & Remote Job Circulars in Bangladesh (2026)',
    intro: 'বাংলাদেশের শীর্ষ সফটওয়্যার, টেলিকম, ফিনটেক ও টেক কোম্পানির চলমান চাকরির বিজ্ঞপ্তি ও ইঞ্জিনিয়ারিং সিভি গাইড।',
  },
  freshers: {
    title: 'Freshers, Intern & Graduate Jobs Bangladesh 2026 | HereWeGrow',
    description: 'Freshers, Trainee, MTO & Internship Job Circulars 2026 in Bangladesh: স্নাতক ও অভিজ্ঞতা ছাড়া চাকরির বিজ্ঞপ্তি ও ফ্রেশার সিভি।',
    h1: 'Freshers, Intern & Trainee Job Circulars Bangladesh (2026)',
    intro: 'স্নাতক পাস ফ্রেশার, ইন্টার্ন, MTO ও এন্ট্রি-লেভেল চাকরির যাচাইকৃত বিজ্ঞপ্তি এবং অভিজ্ঞতা ছাড়া সিভি গাইড।',
  },
  dhaka: {
    title: 'Dhaka Job Circulars 2026 (ঢাকার চাকরির খবর) | HereWeGrow',
    description: 'Dhaka Job Circulars 2026: ঢাকা ভিত্তিক সরকারি, ব্যাংক, এনজিও ও কর্পোরেট অফিসের চলমান চাকরির বিজ্ঞপ্তি ও আবেদন গাইড।',
    h1: 'Latest Dhaka Job Circulars 2026 (ঢাকা ভিত্তিক চাকরির খবর)',
    intro: 'ঢাকা শহরের ব্যাংক, কর্পোরেট, এনজিও ও সরকারি প্রতিষ্ঠানের যাচাইকৃত চাকরির বিজ্ঞপ্তি ও আবেদন নিয়ম।',
  },
};

const CLEAN_JOB_CATEGORY_SLUGS = ['govt', 'ngo', 'bank', 'private', 'it', 'freshers', 'dhaka'] as const;

export interface JobsIndexOptions {
  query?: string;
  sort?: 'latest' | 'deadline';
  page?: number;
  pageSize?: number;
  today?: string;
}

const SVG_ICONS = {
  search: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  mapPin: `<svg class="ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`,
  users: `<svg class="ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  briefcase: `<svg class="ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`,
  clock: `<svg class="ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  sparkles: `<svg class="ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>`,
  bookmark: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  bell: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  fileText: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`,
  image: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
  chevronLeft: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  chevronRight: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
} as const;

function deadlineDaysLeft(deadline: string, todayIso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !/^\d{4}-\d{2}-\d{2}$/.test(todayIso)) return null;
  const d1 = Date.parse(`${todayIso}T00:00:00Z`);
  const d2 = Date.parse(`${deadline}T00:00:00Z`);
  if (Number.isNaN(d1) || Number.isNaN(d2)) return null;
  return Math.round((d2 - d1) / 86_400_000);
}

function buildJobsUrl(
  basePath: string,
  normFilter: string,
  isCategoryRoute: boolean,
  params: { q?: string; sort?: string; page?: number },
): string {
  const qs = new URLSearchParams();
  if (!isCategoryRoute && normFilter !== 'all' && !(CLEAN_JOB_CATEGORY_SLUGS as readonly string[]).includes(normFilter)) {
    qs.set('filter', normFilter);
  }
  if (params.q) qs.set('q', params.q);
  if (params.sort && params.sort !== 'latest') qs.set('sort', params.sort);
  if (params.page && params.page > 1) qs.set('page', String(params.page));
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}

export function renderJobsIndex(
  active: CircularSummary[],
  closed: CircularSummary[],
  activeFilter = 'all',
  isCategoryRoute = false,
  options: JobsIndexOptions = {},
): string {
  const normFilter = JOB_FILTER_PILLS.some((p) => p.id === activeFilter) ? activeFilter : 'all';
  const query = (options.query ?? '').trim();
  const sort = options.sort === 'deadline' ? 'deadline' : 'latest';
  const pageSize = Math.max(1, Math.min(options.pageSize ?? 24, 60));
  const todayIso = options.today ?? new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
  const recentCutoff = Date.now() - 48 * 3600_000;

  const pillCounts = Object.fromEntries(
    JOB_FILTER_PILLS.map((p) => [p.id, p.id === 'all' ? active.length : active.filter((c) => matchesJobFilter(c, p.id)).length]),
  );

  let filteredActive = normFilter === 'all' ? [...active] : active.filter((c) => matchesJobFilter(c, normFilter));
  if (query) {
    const qLow = query.toLowerCase();
    filteredActive = filteredActive.filter((c) =>
      `${c.title_bn} ${c.title_en} ${c.employer} ${c.location ?? ''} ${c.sector}`.toLowerCase().includes(qLow),
    );
  }
  if (sort === 'deadline') {
    filteredActive.sort((a, b) => {
      if (!a.deadline && !b.deadline) return b.updated_at - a.updated_at;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline) || b.updated_at - a.updated_at;
    });
  } else {
    // Prioritize verified dated circulars ahead of undated ongoing notices while keeping newest-first within each group.
    filteredActive.sort((a, b) => {
      const aDated = Boolean(a.deadline);
      const bDated = Boolean(b.deadline);
      if (aDated !== bDated) return aDated ? -1 : 1;
      return b.updated_at - a.updated_at;
    });
  }

  const totalMatches = filteredActive.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / pageSize));
  const currentPage = Math.max(1, Math.min(options.page ?? 1, totalPages));
  const startIdx = (currentPage - 1) * pageSize;
  const pagedActive = filteredActive.slice(startIdx, startIdx + pageSize);

  const seo = (isCategoryRoute && JOB_CATEGORY_SEO[normFilter]) || JOB_CATEGORY_SEO.all;
  const canonicalPath = isCategoryRoute && normFilter !== 'all' ? `/jobs/${normFilter}` : '/jobs';
  const baseRoute =
    normFilter === 'all' ? '/jobs' : (CLEAN_JOB_CATEGORY_SLUGS as readonly string[]).includes(normFilter) ? `/jobs/${normFilter}` : '/jobs';
  const isQueryOrNonCanonicalFilter = Boolean(query) || sort !== 'latest' || (!isCategoryRoute && normFilter !== 'all');
  const indexRobots = isQueryOrNonCanonicalFilter ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const canonicalUrl = !isQueryOrNonCanonicalFilter && currentPage > 1 ? `${SITE}${canonicalPath}?page=${currentPage}` : `${SITE}${canonicalPath}`;
  const pageTitle = currentPage > 1 && !isQueryOrNonCanonicalFilter ? `${seo.title} — Page ${currentPage}` : seo.title;

  const pillsHtml = `<nav class="pills" aria-label="Job sector and location filters">${JOB_FILTER_PILLS.map((p) => {
    const pBase = p.id === 'all' ? '/jobs' : (CLEAN_JOB_CATEGORY_SLUGS as readonly string[]).includes(p.id) ? `/jobs/${p.id}` : '/jobs';
    const qs = new URLSearchParams();
    if (pBase === '/jobs' && p.id !== 'all') qs.set('filter', p.id);
    if (query) qs.set('q', query);
    if (sort !== 'latest') qs.set('sort', sort);
    const href = qs.toString() ? `${pBase}?${qs.toString()}` : pBase;
    const cls = p.id === normFilter ? 'pill pill-on' : 'pill';
    return `<a class="${cls}" href="${href}">${esc(p.label)} (${esc(p.bn)})<span class="pill-cnt">${pillCounts[p.id] ?? 0}</span></a>`;
  }).join('')}</nav>`;

  const toolbarHtml = `<form class="toolbar" method="get" action="${esc(baseRoute)}" role="search" aria-label="Search and sort job circulars">
${!isCategoryRoute && normFilter !== 'all' && !(CLEAN_JOB_CATEGORY_SLUGS as readonly string[]).includes(normFilter) ? `<input type="hidden" name="filter" value="${esc(normFilter)}" />` : ''}
<label class="search-box">${SVG_ICONS.search}<input type="search" name="q" value="${esc(query)}" placeholder="Search job title, bank, NGO, Dhaka..." aria-label="Search job circulars" /></label>
<select class="sort-sel" name="sort" aria-label="Sort job circulars" onchange="this.form.submit()">
<option value="latest"${sort === 'latest' ? ' selected' : ''}>Latest First</option>
<option value="deadline"${sort === 'deadline' ? ' selected' : ''}>Closing Soon</option>
</select>
<button class="btn-find" type="submit">${SVG_ICONS.search}<span>Search</span></button>
<button class="btn-saved" type="button" id="hwg-saved-toggle" aria-pressed="false">${SVG_ICONS.bookmark}<span>Saved (<span id="hwg-saved-cnt">0</span>)</span></button>
</form>`;

  const metaBarHtml = `<div class="jobs-meta-bar">
<span>${
    totalMatches > 0
      ? `Showing <strong>${startIdx + 1}–${Math.min(startIdx + pagedActive.length, totalMatches)}</strong> of <strong>${totalMatches}</strong> active circulars`
      : '0 matching active circulars'
  }${query ? ` for “<strong>${esc(query)}</strong>” · <a href="${esc(buildJobsUrl(baseRoute, normFilter, isCategoryRoute, { sort }))}">Clear</a>` : ''}</span>
<span>Page ${currentPage} of ${totalPages}</span>
</div>`;

  const activeHtml = pagedActive.length
    ? `<div class="grid" id="hwg-jobs-grid">${pagedActive
        .map((c) => {
          const daysLeft = deadlineDaysLeft(c.deadline, todayIso);
          const isNew = c.updated_at >= recentCutoff;
          let deadlineBadge = `${SVG_ICONS.clock}<span>${c.deadline ? `Open · ${esc(c.deadline)}` : 'Ongoing'}</span>`;
          let badgeCls = 'badge badge-open';
          if (daysLeft === 0) {
            badgeCls = 'badge badge-urgent';
            deadlineBadge = `${SVG_ICONS.clock}<span>Closing Today</span>`;
          } else if (daysLeft !== null && daysLeft > 0 && daysLeft <= 5) {
            badgeCls = 'badge badge-urgent';
            deadlineBadge = `${SVG_ICONS.clock}<span>${daysLeft}d left · ${esc(c.deadline)}</span>`;
          }
          const newBadge = isNew ? `<span class="badge badge-new">${SVG_ICONS.sparkles}<span>New</span></span>` : '';
          const locChip = c.location ? `<span class="job-chip">${SVG_ICONS.mapPin}<span>${esc(c.location)}</span></span>` : '';
          const vacChip = c.vacancies ? `<span class="job-chip">${SVG_ICONS.users}<span>${esc(c.vacancies)}</span></span>` : '';
          const secChip = `<span class="job-chip">${SVG_ICONS.briefcase}<span>${esc(sectorLabel(c.sector).bn)}</span></span>`;

          return `<a class="job-card" data-slug="${esc(c.slug)}" href="/jobs/${esc(c.slug)}">
<button type="button" class="save-btn" data-save-slug="${esc(c.slug)}" aria-label="Save ${esc(c.title_en || c.title_bn)}" aria-pressed="false" title="Save job">${SVG_ICONS.bookmark}</button>
<div class="co-row">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'sm')}<div style="min-width:0;flex:1">
<div class="job-badges"><span class="${badgeCls}">${deadlineBadge}</span>${newBadge}</div>
<strong class="job-title">${esc(c.title_bn)}</strong>
<span class="job-emp">${esc(c.employer)}</span>
</div></div>
<div class="job-chips">${locChip}${vacChip}${secChip}</div>
</a>`;
        })
        .join('')}</div>`
    : `<p class="card">${normFilter === 'all' && !query ? 'নতুন ভেরিফায়েড সার্কুলার শীঘ্রই যুক্ত হচ্ছে।' : 'এই ফিল্টার বা সার্চে কোনো চলমান সার্কুলার পাওয়া যায়নি —'} <a href="/jobs">সব চলমান চাকরি দেখুন</a> অথবা <a href="/job-circular-bangladesh#job-alerts">ফ্রি সেক্টর অ্যালার্ট চালু করুন</a>।</p>`;

  const pageWindowStart = Math.max(1, currentPage - 2);
  const pageWindowEnd = Math.min(totalPages, currentPage + 2);
  const pageNums = Array.from({ length: pageWindowEnd - pageWindowStart + 1 }, (_, i) => pageWindowStart + i);
  const pagerHtml =
    totalPages > 1
      ? `<nav class="pager" aria-label="Pagination">
<a class="pg${currentPage <= 1 ? ' pg-dis' : ''}" href="${esc(buildJobsUrl(baseRoute, normFilter, isCategoryRoute, { q: query, sort, page: currentPage - 1 }))}" aria-label="Previous page">${SVG_ICONS.chevronLeft}<span>Prev</span></a>
${pageWindowStart > 1 ? `<a class="pg" href="${esc(buildJobsUrl(baseRoute, normFilter, isCategoryRoute, { q: query, sort, page: 1 }))}">1</a>${pageWindowStart > 2 ? '<span class="pg pg-dis">…</span>' : ''}` : ''}
${pageNums.map((n) => `<a class="pg${n === currentPage ? ' pg-on' : ''}" href="${esc(buildJobsUrl(baseRoute, normFilter, isCategoryRoute, { q: query, sort, page: n }))}"${n === currentPage ? ' aria-current="page"' : ''}>${n}</a>`).join('')}
${pageWindowEnd < totalPages ? `${pageWindowEnd < totalPages - 1 ? '<span class="pg pg-dis">…</span>' : ''}<a class="pg" href="${esc(buildJobsUrl(baseRoute, normFilter, isCategoryRoute, { q: query, sort, page: totalPages }))}">${totalPages}</a>` : ''}
<a class="pg${currentPage >= totalPages ? ' pg-dis' : ''}" href="${esc(buildJobsUrl(baseRoute, normFilter, isCategoryRoute, { q: query, sort, page: currentPage + 1 }))}" aria-label="Next page"><span>Next</span>${SVG_ICONS.chevronRight}</a>
</nav>`
      : '';

  const closedHtml = closed.length
    ? `<h2>সাম্প্রতিক শেষ হওয়া সার্কুলার (Archive &amp; CV Guides)</h2><div class="grid">${closed
        .map(
          (c) =>
            `<a class="rel" href="/jobs/${esc(c.slug)}"><div class="co-row">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'sm')}<div><span class="badge badge-closed">${SVG_ICONS.clock}<span>Closed · ${esc(c.deadline)}</span></span><strong style="margin-top:4px">${esc(c.title_bn)}</strong><span>${esc(c.employer)}</span></div></div></a>`,
        )
        .join('')}</div>`
    : '';

  const seoGuidesHtml = `<section class="card">
<h2>সেক্টর অনুযায়ী চাকরির খবর ও ক্যারিয়ার গাইড (Related Jobs &amp; Guides)</h2>
<p>আপনার পছন্দের সেক্টর ও পদের ধরন অনুযায়ী বাছাইকৃত সার্কুলার এবং আবেদন প্রস্তুতির গাইড:</p>
<ul>
<li><a href="/jobs/govt">Govt &amp; Teletalk Job Circulars in Bangladesh (সরকারি ও টেলিটক নিয়োগ)</a></li>
<li><a href="/jobs/bank">Bank Job Circulars in Bangladesh (সরকারি ও প্রাইভেট ব্যাংক চাকরি)</a> · <a href="/templates/category/bank-job-cv">Bank Job CV Templates</a></li>
<li><a href="/jobs/ngo">NGO &amp; UN Development Jobs in Bangladesh (BRAC, UNICEF, UNDP)</a> · <a href="/blog/ngo-job-cv">NGO Job CV</a></li>
<li><a href="/jobs/private">Private, Pharma &amp; Corporate Jobs (Square, Corporate BD)</a> · <a href="/free-cv-template">Free CV Templates</a></li>
<li><a href="/jobs/it">IT, Telecom &amp; Remote Jobs in Dhaka (আইটি, টেলিকম ও রিমোট চাকরি)</a> · <a href="/templates/category/it-engineering-cv">IT &amp; Engineering CV Templates</a></li>
<li><a href="/jobs/freshers">Freshers, Intern &amp; Trainee Job Circulars (ফ্রেশার ও স্নাতক চাকরি)</a> · <a href="/templates/category/fresher-cv">Fresher CV Format</a></li>
<li><a href="/jobs/dhaka">Latest Dhaka Job Circulars (ঢাকা ভিত্তিক চাকরির বিজ্ঞপ্তি)</a></li>
<li><a href="/cover-letter">Cover Letter &amp; Job Application Email Samples</a> · <a href="/bdjobs-profile-optimization">BDJobs Profile Optimization</a> · <a href="/linkedin-profile-optimization">LinkedIn Profile Optimization</a></li>
</ul>
</section>`;

  const topEmployersHtml = `<section class="card">
<h2>শীর্ষ প্রতিষ্ঠান অনুযায়ী চাকরির খবর (Top Employers Hiring in 2026)</h2>
<p>বাংলাদেশের সবচেয়ে বেশি খোঁজা সরকারি, ব্যাংক, এনজিও, ফার্মা ও টেক প্রতিষ্ঠানের অফিসিয়াল ক্যারিয়ার হাব:</p>
<div class="pills">${EMPLOYER_HUBS.map((h) => `<a class="pill" href="/jobs/company/${esc(h.slug)}">${esc(h.name)}</a>`).join('')}</div>
</section>`;

  const indexJsonLd: unknown[] = isQueryOrNonCanonicalFilter
    ? []
    : [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: seo.h1,
          description: seo.description,
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'HereWeGrow', url: SITE },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'HereWeGrow', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SITE}/jobs` },
            ...(isCategoryRoute && normFilter !== 'all'
              ? [{ '@type': 'ListItem', position: 3, name: seo.h1, item: `${SITE}${canonicalPath}` }]
              : []),
          ],
        },
        ...(pagedActive.length
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'ItemList',
                numberOfItems: pagedActive.length,
                itemListElement: pagedActive.map((c, idx) => ({
                  '@type': 'ListItem',
                  position: startIdx + idx + 1,
                  name: `${c.employer} — ${c.title_en}`,
                  url: `${SITE}/jobs/${c.slug}`,
                })),
              },
            ]
          : []),
      ];

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="${indexRobots}" />
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(seo.description)}" />
<link rel="canonical" href="${esc(canonicalUrl)}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(pageTitle)}" />
<meta property="og:description" content="${esc(seo.description)}" />
<meta property="og:url" content="${esc(canonicalUrl)}" />
<meta property="og:image" content="${SITE}${sectorThumbPath(normFilter)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${SITE}${sectorThumbPath(normFilter)}" />
<style>${CSS}</style>
${indexJsonLd.map((d) => `<script type="application/ld+json">${ldJson(d)}</script>`).join('\n')}
</head>
<body>
${SHELL_HEAD}
<main>
<nav class="crumbs"><a href="/">Home</a> / <a href="/jobs">Jobs</a>${isCategoryRoute && normFilter !== 'all' ? ` / ${esc(normFilter.toUpperCase())}` : ''}</nav>
<h1>${esc(seo.h1)}</h1>
<p>${esc(seo.intro)}</p>
<div class="cta-row">
<a class="cta cta-inline" href="/account">${SVG_ICONS.bell}<span>প্রোফাইলে জব অ্যালার্ট পান</span></a>
<a class="cta-quiet cta-inline" href="/free-cv-template">${SVG_ICONS.fileText}<span>১৬টি ফ্রি চাকরির CV</span></a>
<a class="cta-quiet cta-inline" href="/tools/photo-signature-resizer">${SVG_ICONS.image}<span>টেলিটক ৩০০×৩০০ ছবি</span></a>
</div>
${renderJobShareAndMetrics(seo.title, canonicalPath)}
<h2>চলমান চাকরির বিজ্ঞপ্তি (Active Circulars)</h2>
${toolbarHtml}
${pillsHtml}
${metaBarHtml}
${activeHtml}
${pagerHtml}
${closedHtml}
<img class="hero-thumb" src="${esc(sectorThumbPath(normFilter))}" alt="${esc(seo.h1)}" width="1200" height="630" loading="lazy" />
${renderCareerCtaCard(seo.h1)}
${topEmployersHtml}
${seoGuidesHtml}
</main>
<footer><p>HereWeGrow — Bangladesh Career &amp; CV Platform (<a href="/">herewegrow.pro</a>)</p></footer>
<script>
(function(){
  var KEY='hwg_saved_jobs';
  var load=function(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
  var save=function(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
  var toggleBtn=document.getElementById('hwg-saved-toggle');
  var cntEl=document.getElementById('hwg-saved-cnt');
  var grid=document.getElementById('hwg-jobs-grid');
  var onlySaved=false;
  var sync=function(){
    var s=load();
    if(cntEl)cntEl.textContent=String(s.length);
    document.querySelectorAll('[data-save-slug]').forEach(function(b){
      var on=s.indexOf(b.getAttribute('data-save-slug'))!==-1;
      b.classList.toggle('saved',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
    if(grid){
      grid.querySelectorAll('[data-slug]').forEach(function(card){
        card.style.display=(!onlySaved||s.indexOf(card.getAttribute('data-slug'))!==-1)?'':'none';
      });
    }
  };
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('[data-save-slug]'):null;
    if(!b)return;
    e.preventDefault();e.stopPropagation();
    var slug=b.getAttribute('data-save-slug');
    var s=load();var idx=s.indexOf(slug);
    if(idx===-1)s.push(slug);else s.splice(idx,1);
    save(s);sync();
  });
  if(toggleBtn){
    toggleBtn.addEventListener('click',function(){
      onlySaved=!onlySaved;
      toggleBtn.setAttribute('aria-pressed',onlySaved?'true':'false');
      sync();
    });
  }
  sync();
})();
</script>
</body>
</html>`;
}

export function renderEmployerHubPage(
  hub: EmployerHub,
  activeCirculars: CircularSummary[],
  closedCirculars: CircularSummary[],
  relatedActive: CircularSummary[],
): string {
  const path = `/jobs/company/${hub.slug}`;
  const url = `${SITE}${path}`;
  const hasActiveJobs = activeCirculars.length > 0;
  const peerHubs = EMPLOYER_HUBS.filter((h) => h.categoryHub === hub.categoryHub && h.slug !== hub.slug).slice(0, 24);

  const hubLogo = resolveEmployerLogo('', hub.officialUrl, hub.name);
  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: hub.h1,
      description: hub.seoDescription,
      url,
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}${sectorThumbPath(hub.sector)}`, width: 1200, height: 630 },
      isPartOf: { '@type': 'WebSite', name: 'HereWeGrow', url: SITE },
      about: {
        '@type': 'Organization',
        name: hub.name,
        url: hub.officialUrl,
        ...(hubLogo ? { logo: hubLogo } : {}),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'HereWeGrow', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SITE}/jobs` },
        { '@type': 'ListItem', position: 3, name: hub.categoryLabel, item: `${SITE}${hub.categoryHub}` },
        { '@type': 'ListItem', position: 4, name: hub.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: hub.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  const cardHtml = (c: CircularSummary, isClosed: boolean) =>
    `<a class="rel" href="/jobs/${esc(c.slug)}"><div class="co-row">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'sm')}<div><span class="badge ${isClosed ? 'badge-closed' : 'badge-open'}">${isClosed ? `Closed · ${esc(c.deadline || 'Closed')}` : `Open · ${c.deadline ? esc(c.deadline) : 'Ongoing'}`}</span><strong style="margin-top:4px">${esc(c.title_bn)}</strong><span>${esc(c.employer)} · ${esc(sectorLabel(c.sector).bn)}</span></div></div></a>`;

  const openHtml = activeCirculars.length
    ? `<div class="grid">${activeCirculars.map((c) => cardHtml(c, false)).join('')}</div>`
    : `<div class="card"><p>এই মুহূর্তে HereWeGrow-তে <strong>${esc(hub.name)}</strong>-এর নতুন কোনো সক্রিয় সার্কুলার যোগ হয়নি। সরাসরি অফিসিয়াল ক্যারিয়ার পোর্টাল দেখুন অথবা ফ্রি জব অ্যালার্ট চালু রাখুন:</p><div class="cta-row"><a class="cta" href="${esc(hub.officialUrl)}" target="_blank" rel="nofollow noopener">${esc(hub.name)} Official Career Portal ↗</a><a class="cta-quiet" href="/job-circular-bangladesh#job-alerts">ফ্রি জব অ্যালার্ট চালু করুন</a></div></div>`;

  const archiveHtml = closedCirculars.length
    ? `<h2>পূর্ববর্তী নিয়োগ বিজ্ঞপ্তি (Past Circulars Archive)</h2><div class="grid">${closedCirculars.map((c) => cardHtml(c, true)).join('')}</div>`
    : '';

  const relatedHtml = relatedActive.length
    ? `<h2>একই খাতের চলমান চাকরি (${esc(hub.categoryLabel)})</h2><div class="grid">${relatedActive.map((c) => cardHtml(c, false)).join('')}</div>`
    : '';

  const peersHtml = peerHubs.length
    ? `<section class="card"><h2>এই সেক্টরের আরও শীর্ষ প্রতিষ্ঠান</h2><div class="pills">${peerHubs.map((p) => `<a class="pill" href="/jobs/company/${esc(p.slug)}">${esc(p.name)}</a>`).join('')}</div></section>`
    : '';

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="${hasActiveJobs ? 'index, follow, max-image-preview:large' : 'noindex, follow'}" />
<title>${esc(hub.seoTitle)}</title>
<meta name="description" content="${esc(hub.seoDescription)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(hub.seoTitle)}" />
<meta property="og:description" content="${esc(hub.seoDescription)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}${sectorThumbPath(hub.sector)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${SITE}${sectorThumbPath(hub.sector)}" />
<style>${CSS}</style>
${jsonLd.map((d) => `<script type="application/ld+json">${ldJson(d)}</script>`).join('\n')}
</head>
<body>
${SHELL_HEAD}
<main>
<nav class="crumbs"><a href="/">Home</a> / <a href="/jobs">Jobs</a> / <a href="${esc(hub.categoryHub)}">${esc(hub.categoryLabel)}</a> / ${esc(hub.name)}</nav>
<div class="co-head">${logoBadgeHtml(hub.name, '', hub.officialUrl, 'lg')}<div><div class="crumbs">${esc(hub.nameBn)} · ${esc(hub.categoryLabel)}</div><h1 style="margin:2px 0 0">${esc(hub.h1)}</h1></div></div>
<p>${esc(hub.overviewBn)}</p>
<div class="cta-row">
<a class="cta" href="${esc(hub.officialUrl)}" target="_blank" rel="nofollow noopener">অফিসিয়াল ক্যারিয়ার পোর্টাল ↗</a>
<a class="cta-quiet" href="/builder">এই প্রতিষ্ঠানের জন্য ATS CV বানান</a>
<a class="cta-quiet" href="${esc(hub.cvTemplateHref)}">${esc(hub.cvTemplateLabel)}</a>
<a class="cta-quiet" href="/job-circular-bangladesh#job-alerts">ফ্রি সেক্টর অ্যালার্ট</a>
</div>
${renderJobShareAndMetrics(hub.seoTitle, path)}
${renderCenteredHeroCard({
  sector: hub.sector,
  pill: `${hub.categoryLabel} · Official Career Hub`,
  title: `${hub.name} — Careers & Job Circular 2026–27`,
  subtitle: `${hub.nameBn} · ${activeCirculars.length > 0 ? `${activeCirculars.length} Open Circular(s)` : 'Direct Official Portal & CV Guide'}`,
  logoUrl: hubLogo,
  employer: hub.name,
  chips: ['Verified Official Portal', 'Position-Wise CV Guide', 'Free Sector Alerts'],
})}

<h2>${esc(hub.name)} চলমান নিয়োগ বিজ্ঞপ্তি (Open Circulars)</h2>
${openHtml}
${archiveHtml}

<section class="card">
<h2>${esc(hub.name)}-এ সাধারণত কোন পদে নিয়োগ হয় ও প্রস্তুতি টিপস</h2>
${hub.roleTracks?.length ? `<table><tr><th>পদ (Position)</th><th>ট্র্যাক (Level)</th><th>কেন আকর্ষণীয় (Career Value)</th><th>সিভি ফোকাস (CV Focus)</th></tr>${hub.roleTracks.map((rt) => `<tr><td><strong>${esc(rt.role)}</strong></td><td>${esc(rt.track)}</td><td>${esc(rt.whyLucrative)}</td><td>${esc(rt.cvFocus)}</td></tr>`).join('')}</table>` : `<ul>${hub.typicalRoles.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`}
<p style="margin-top:12px"><strong>সিভি ও পরীক্ষা প্রস্তুতি:</strong> ${esc(hub.selectionTipsBn)}</p>
<div class="cta-row">
<a class="cta-quiet" href="/tools/photo-signature-resizer">৩০০×৩০০ ছবি ও স্বাক্ষর রিসাইজার</a>
<a class="cta-quiet" href="/tools/job-match">CV বনাম সার্কুলার ম্যাচ চেকার</a>
<a class="cta-quiet" href="/tools/scam-shield">ভুয়া সার্কুলার যাচাই</a>
<a class="cta-quiet" href="/top-companies-salary-bangladesh">বেতন গাইড (২০২৬)</a>
</div>
</section>

${renderCareerCtaCard(hub.name)}

<h2>সাধারণ প্রশ্নোত্তর (${esc(hub.name)} FAQ)</h2>
${hub.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}

${relatedHtml}
${peersHtml}
</main>
<footer><p>সতর্কতা: HereWeGrow নিয়োগকারী সংস্থা নয়। ${esc(hub.name)}-এ আবেদনের আগে অফিসিয়াল পোর্টাল (${esc(hub.officialUrl)}) যাচাই করুন—কোনো ব্যক্তিগত বিকাশ/নগদ নম্বরে টাকা পাঠাবেন না।</p></footer>
</body>
</html>`;
}

function sectorThumbPath(sectorOrFilter: string): string {
  const s = sectorOrFilter.toLowerCase();
  if (s === 'govt' || s === 'bcs' || s === 'overseas') return '/thumbs/jobs-govt.jpg';
  if (s === 'bank' || s === 'bank-govt' || s === 'bank-private') return '/thumbs/jobs-bank.jpg';
  if (s === 'ngo') return '/thumbs/jobs-ngo.jpg';
  if (s === 'private' || s === 'tech-corp' || s === 'pharma' || s === 'healthcare' || s === 'rmg' || s === 'defense') return '/thumbs/jobs-private.jpg';
  return '/thumbs/jobs-all.jpg';
}

function sectorGradient(sector: string): string {
  const s = sector.toLowerCase();
  if (s === 'govt' || s === 'bcs' || s === 'overseas') return 'radial-gradient(circle at 15% 15%,#dcfce7 0%,#f8fafc 55%,#fef3c7 100%)';
  if (s === 'bank' || s === 'bank-govt' || s === 'bank-private') return 'radial-gradient(circle at 15% 15%,#dbeafe 0%,#f8fafc 55%,#fef3c7 100%)';
  if (s === 'ngo') return 'radial-gradient(circle at 15% 15%,#ccfbf1 0%,#f8fafc 55%,#e0f2fe 100%)';
  return 'radial-gradient(circle at 15% 15%,#e0e7ff 0%,#f8fafc 55%,#cffafe 100%)';
}

function renderCenteredHeroCard(opts: {
  sector: string;
  pill: string;
  title: string;
  subtitle: string;
  logoUrl: string;
  employer: string;
  chips: string[];
}): string {
  const logoHtml = opts.logoUrl
    ? `<img class="hero-card-logo" src="${esc(opts.logoUrl)}" alt="${esc(opts.employer)} logo" loading="eager" />`
    : '';
  return `<div class="hero-card" style="background:${sectorGradient(opts.sector)}">
${logoHtml}
<span class="hero-card-pill">${esc(opts.pill)}</span>
<h2>${esc(opts.title)}</h2>
<p>${esc(opts.subtitle)}</p>
<div class="hero-chips">${opts.chips.map((c) => `<span class="hero-chip">${esc(c)}</span>`).join('')}</div>
</div>`;
}

function renderCareerCtaCard(context: string): string {
  const waText = `Hello HereWeGrow, I saw "${context}" and want personal help with my CV, career service, or matching jobs.`;
  const waHref = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(waText)}`;
  return `<section class="ctr-card" aria-label="Career Solutions & Free Job Alerts">
<h3>আপনার সিভি, চাকরি খোঁজা ও ক্যারিয়ার প্রস্তুতি — একসাথে</h3>
<div class="ctr-grid">
<div class="ctr-box">
<strong>ফ্রি জব অ্যালার্ট ও গাইড (Subscriptions)</strong>
<p>পছন্দের সেক্টরে নতুন ভেরিফায়েড সার্কুলার, আবেদন গাইড ও প্রোফাইল আপডেট একদম ফ্রিতে পান।</p>
<a class="ctr-sub" href="/job-circular-bangladesh#job-alerts">ফ্রি অ্যালার্ট চালু করুন →</a>
</div>
<div class="ctr-box">
<strong>পার্সোনাল সিভি ও জব সার্ভিস (Paid · WhatsApp)</strong>
<p>এক্সপার্টের হাতে ATS CV, কভার লেটার, প্রোফাইল সেটআপ এবং আপনার জন্য সঠিক চাকরি খুঁজে দেওয়ার পার্সোনাল সার্ভিস।</p>
<a class="ctr-wa" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp-এ কথা বলুন (${esc(SUPPORT_WHATSAPP_DISPLAY)}) ↗</a>
</div>
</div>
</section>`;
}

function renderJobShareAndMetrics(title: string, path: string): string {
  const fullUrl = `${SITE}${path}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${fullUrl}`)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`;
  return `<div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:16px 0">
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
<strong style="margin-right:4px">শেয়ার করুন:</strong>
<a class="cta-quiet" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
<a class="cta-quiet" href="${esc(fbHref)}" target="_blank" rel="noopener noreferrer">Facebook</a>
<button type="button" class="cta-quiet" id="hwg-copy-link" style="cursor:pointer;font:inherit">লিংক কপি</button>
</div>
<span id="hwg-views" style="font-size:.9rem;font-weight:600;color:#115e38"></span>
</div>
<script>(function(){try{var p=${JSON.stringify(path)};var u=${JSON.stringify(fullUrl)};var b=document.getElementById('hwg-copy-link');if(b){b.onclick=function(){if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){b.textContent='কপি হয়েছে!';setTimeout(function(){b.textContent='লিংক কপি';},2000);});}};}var k='hwg_vid';var v=localStorage.getItem(k);if(!v){v=(crypto&&crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));localStorage.setItem(k,v);}var s=sessionStorage.getItem('hwg_sid');if(!s){s=String(Date.now());sessionStorage.setItem('hwg_sid',s);}var body=JSON.stringify({vid:v,sid:s,type:'pageview',path:p});if(navigator.sendBeacon){navigator.sendBeacon('/api/t',new Blob([body],{type:'application/json'}));}else{fetch('/api/t',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true});}fetch('/api/counters?keys='+encodeURIComponent('view:'+p)).then(function(r){return r.ok?r.json():null;}).then(function(d){var el=document.getElementById('hwg-views');if(el&&d&&d.counters&&d.counters['view:'+p]){el.textContent=Number(d.counters['view:'+p]).toLocaleString()+' বার দেখা হয়েছে';}});}catch(e){}})();</script>`;
}

export function renderGoneCircularPage(slugOrPath: string): string {
  const isCompany = slugOrPath.includes('/company/');
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, follow" />
<title>${isCompany ? 'Employer Hub Not Found' : 'Circular Closed or Removed'} | HereWeGrow</title>
<style>${CSS}</style>
</head>
<body>
${SHELL_HEAD}
<main>
<nav class="crumbs"><a href="/">Home</a> / <a href="/jobs">Jobs</a></nav>
<div class="banner-closed" style="margin-top:20px">
<h1>${isCompany ? 'এই প্রতিষ্ঠানের হাব পেজটি পাওয়া যায়নি' : 'এই চাকরির সার্কুলারটি বন্ধ হয়েছে বা সরানো হয়েছে'}</h1>
<p>এই নিয়োগ বিজ্ঞপ্তিটির মেয়াদ শেষ হয়েছে অথবা তথ্য আপডেটের কারণে সরানো হয়েছে। বর্তমানে চলমান যাচাইকৃত সরকারি, ব্যাংক, এনজিও ও প্রাইভেট চাকরি দেখতে নিচের লিংকে যান:</p>
<div class="cta-row">
<a class="cta" href="/jobs">সকল চলমান চাকরি দেখুন →</a>
<a class="cta-quiet" href="/jobs/govt">সরকারি ও টেলিটক</a>
<a class="cta-quiet" href="/jobs/bank">ব্যাংক জব</a>
<a class="cta-quiet" href="/jobs/ngo">এনজিও</a>
</div>
</div>
</main>
<footer><p>HereWeGrow — Bangladesh Career &amp; CV Platform (<a href="/">herewegrow.pro</a>)</p></footer>
</body>
</html>`;
}

export function jobsSitemapXml(
  rows: Pick<CircularRow, 'slug' | 'updated_at'>[],
  activeCompanySlugs?: Set<string>,
): string {
  const last = rows.reduce((m, r) => (r.updated_at > m ? r.updated_at : m), Date.now());
  const day = new Date(last).toISOString().slice(0, 10);
  const hubsToInclude = activeCompanySlugs
    ? EMPLOYER_HUBS.filter((h) => activeCompanySlugs.has(h.slug))
    : EMPLOYER_HUBS;
  const urls = [
    `  <url><loc>${SITE}/jobs</loc><lastmod>${day}</lastmod><priority>0.9</priority></url>`,
    ...CLEAN_JOB_CATEGORY_SLUGS.map((c) => `  <url><loc>${SITE}/jobs/${c}</loc><lastmod>${day}</lastmod><priority>0.85</priority></url>`),
    ...hubsToInclude.map((h) => `  <url><loc>${SITE}/jobs/company/${esc(h.slug)}</loc><lastmod>${day}</lastmod><priority>0.85</priority></url>`),
    ...rows.map((r) => `  <url><loc>${SITE}/jobs/${esc(r.slug)}</loc><lastmod>${new Date(r.updated_at).toISOString().slice(0, 10)}</lastmod><priority>0.8</priority></url>`),
  ].join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
