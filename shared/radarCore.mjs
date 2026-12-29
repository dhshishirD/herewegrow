// Shared pure-ESM radar filtering, extraction, and JSON API adapters.
// Used by both server/radarScan.ts (Cloudflare Worker) and scripts/jobRadar.mjs (Node 22 GitHub Action).

export const JOB_HINT =
  /career|circular|recruit|vacanc|notice|job|apply|নিয়োগ|নিয়োগ|বিজ্ঞপ্তি|সার্কুলার/i;

export const NON_JOB_RE =
  /\b(election|ballot|voter|tender|rfq|eoi|pre-bid|privacy|terms|cookie|about us|contact us|login|sign in|sign up|forgot your password|forgot username|annual report|annual procurement|procurement plan|audit|procurement notice|deposit account|special notice deposit|legal notice|capital market|press release|bill payment|agm|egm|general meeting|zero coupon bond|dividend|shareholders|credit card|apply for loans|loan application|important circulars of bangladesh bank|infectious disease surveillance|recover reg|uav\/?\s*drone|illegal forex|code of conduct|send a feedback|skill gap tool|united kingdom|united states|español|français|português)\b|নির্বাচন|খসড়া|খসড়া|মতামত|দরপত্র|দরপ্রস্তাব|সভার নোটিশ|টেন্ডার|বিধিমালা|আদালত আইন|সচরাচর জিজ্ঞাসা|সতর্কীকরণ|পুঁজিবাজার|বিনিয়োগকারী|বিনিয়োগকারী|এভসেক|এরোড্রাম/i;

export const JOB_HINT_RE =
  /\b(job|jobs|career|careers|recruit|recruitment|vacancy|vacancies|hiring|apply|officer|engineer|manager|assistant|trainee|intern|nurse|doctor|pharmacist|instructor|teacher|circular)\b|নিয়োগ|নিয়োগ|চাকরি|সার্কুলার|পদ/i;

const GENERIC_NAV_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'for', 'to', 'in', 'on', 'at', 'by', 'with', 's',
  'career', 'careers', 'circular', 'circulars', 'circuler', 'notice', 'notices', 'recruitment', 'recruitments',
  'vacancy', 'vacancies', 'job', 'jobs', 'apply', 'now', 'here', 'how', 'view', 'details',
  'more', 'read', 'learn', 'see', 'show', 'less', 'current', 'available', 'opening', 'openings',
  'opportunities', 'opportunity', 'archived', 'archive', 'office', 'order', 'posting', 'other',
  'all', 'find', 'search', 'explore', 'portal', 'external', 'internal', 'online', 'download',
  'pdf', 'ongoing', 'browse', 'home', 'page', 'login', 'admin', 'register', 'registration', 'new',
  'sign', 'up', 'forgot', 'password', 'username', 'verify', 'refund', 'payment', 'faq', 'faqs',
  'frequently', 'asked', 'questions', 'about', 'us', 'contact', 'privacy', 'policy', 'terms',
  'use', 'legal', 'tender', 'un', 'plan', 'your', 'profile', 'trends', 'skill', 'skills',
  'employment', 'reporting', 'appointment', 'guidance', 'application', 'erecruitment', 'status',
  'result', 'results', 'admit', 'card', 'applicants', 'copy', 'recover', 'reg', 'no', 'growth',
  'special', 'bank', 'sales', 'rss', 'feed', 'powered', 'trakstar', 'hire',
  'সার্কুলার', 'বিজ্ঞপ্তি', 'নিয়োগ', 'নিয়োগের', 'বিধি', 'সংক্রান্ত', 'সচরাচর', 'জিজ্ঞাসা', 'বিস্তারিত', 'আবেদন', 'করুন', 'দেখুন', 'অন্যান্য', 'এসিআর', 'নোটিশ', 'বোর্ড',
]);

const FOREIGN_JOB_RE =
  /\b(kenya|nairobi|nigeria|ethiopia|addis ababa|uganda|tanzania|india|new delhi|pakistan|nepal|sri lanka|philippines|indonesia|sudan|yemen|aden|somalia|afghanistan|ukraine|kyiv|geneva|switzerland|new york|rome|vienna|tokyo|japan|lao(?:\s+people's|\s+nationals)?|vientiane|viet\s*nam|vietnamese\s+nationals|ha noi|hanoi|port moresby|pap\.?\s*new\s*guinea|tunis|tunisia|brussels|belgium|phnom penh|cambodia|n'?djamena|chad|guinea-bissau|conakry|bangkok|thailand|dubai|abu dhabi|uae|myanmar|yangon|iraq|baghdad|syria|gaza|palestine|brazil|colombia|peru|bolivia|ecuador|venezuela|honduras|haiti|guatemala|mexico|panama|morocco|egypt|jordan|lebanon|turkey|turkiye|madagascar|mali|niger|burkina faso|malawi|zambia|zimbabwe|mozambique|angola|congo|drc|cameroon|senegal|ghana|liberia|sierra leone|rwanda|burundi|south sudan|latin america|consultant\.e)\b/i;

const GENERIC_CAREER_URL_RE =
  /^https?:\/\/(?:www\.)?(?:airastra\.com\/career|ollyo\.com\/careers\/roles|careers\.pathao\.com\/blog\/jobs\/[a-z-]+-department)\/?$/i;

const BD_LOCATION_HINT_RE =
  /\b(bangladesh|dhaka|chattogram|chittagong|sylhet|rajshahi|khulna|barishal|barisal|rangpur|mymensingh|cox'?s?\s*bazaa?r)\b/i;

export function isGenericOrNonJobLead(title, url = '') {
  const cleanTitle = title.replace(/&amp;/gi, '&').replace(/&#0*38;/g, '&').trim();
  if (!cleanTitle || cleanTitle.length < 8) return true;
  if (/[{};]/.test(cleanTitle) || cleanTitle.startsWith('.')) return true;
  if (/^https?:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url)) return true;
  if (GENERIC_CAREER_URL_RE.test(url.trim())) return true;
  if (FOREIGN_JOB_RE.test(url) && !BD_LOCATION_HINT_RE.test(`${cleanTitle} ${url}`)) return true;
  const norm = cleanTitle
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u{2460}-\u{24FF}\u{2700}-\u{27BF}\u{1F300}-\u{1FAFF}]/gu, ' ')
    .replace(/[\s|–—/\\,&+?:()[\]*"'’]+/g, ' ')
    .trim();
  const words = norm.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return true;
  if (words.every((w) => GENERIC_NAV_WORDS.has(w))) return true;
  if (/^(about |why join us|career advice|unicef careers home|europass |careers at |download .+ job application|bangladesh bank\s*bb|banker'?s selection committee|powered by |available job)/i.test(norm)) return true;
  if (/\/feed\/?(\?|$)|\brss\b/i.test(url) && words.includes('rss')) return true;
  if (FOREIGN_JOB_RE.test(cleanTitle) && !BD_LOCATION_HINT_RE.test(cleanTitle)) return true;
  if (NON_JOB_RE.test(cleanTitle) && !/\b(officer|engineer|manager|assistant|trainee|intern|specialist|analyst|coordinator|consultant)\b/i.test(cleanTitle)) return true;
  return false;
}

const TELETALK_SUBDOMAIN_HINT = /circular\s*ref|advertisement|ongoing/i;

const DEFAULT_HEADERS = {
  'User-Agent': 'HereWeGrowJobRadar/1.0 (+https://herewegrow.pro/job-circular-bangladesh)',
  Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

const SOFT_WAF_RE =
  /<title>\s*Request Rejected\s*<\/title>|\/TSPD\/|Please enable JavaScript to view the page content[\s\S]*support ID|cf-browser-verification|Attention Required!\s*\|\s*Cloudflare/i;

const EMPTY_SPA_RE = /<div\s+id=["'](?:root|app)["'][^>]*>\s*<\/div>/i;

const GENERIC_LINK_TEXT_RE =
  /^(?:view|details|download|open|link|read more|see more|click here|দেখুন|বিস্তারিত|ডাউনলোড|আবেদন)?$/i;

export function decodeEntities(s) {
  return s
    .replace(/&amp;/gi, '&')
    .replace(/&#0*38;/g, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&nbsp;/gi, ' ');
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function isTeletalkPortalHost(url) {
  try {
    return /\.teletalk\.com\.bd$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

function resolveHref(rawHref, baseUrl) {
  if (
    !rawHref ||
    rawHref.startsWith('#') ||
    rawHref.startsWith('javascript:') ||
    rawHref.startsWith('mailto:') ||
    rawHref.startsWith('tel:')
  ) {
    return null;
  }
  try {
    let abs = new URL(rawHref, baseUrl).toString();
    if (abs.endsWith('#')) abs = abs.slice(0, -1);
    return abs;
  } catch {
    return null;
  }
}

function addLead(found, seen, absUrl, title, isIgnored, maxLeads) {
  if (found.length >= maxLeads) return;
  if (!absUrl || !title || seen.has(absUrl)) return;
  if (isIgnored(title, absUrl)) return;
  seen.add(absUrl);
  found.push({ link_url: absUrl.slice(0, 400), link_title: title.slice(0, 220) });
}

/**
 * Extracts circular leads from HTML tables (such as Bangladesh National Portal
 * `.gov.bd/site/view/notices` where `<a>` text is "দেখুন"/"Download" while the
 * actual circular title lives in `<td data-column="title">` or a sibling cell).
 */
export function extractTableRowNotices(
  cleanHtml,
  baseUrl,
  isIgnored = isGenericOrNonJobLead,
  seen = new Set(),
  maxLeads = 10,
) {
  const found = [];
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let trMatch;
  while ((trMatch = trRe.exec(cleanHtml)) !== null && found.length < maxLeads) {
    const rowHtml = trMatch[1];
    const titleCol = /<td\b[^>]*data-column=["']title["'][^>]*>([\s\S]*?)<\/td>/i.exec(rowHtml);
    let rowTitle = titleCol ? stripTags(titleCol[1]) : '';

    if (!rowTitle) {
      const cells = [...rowHtml.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)]
        .map((c) => stripTags(c[1]))
        .filter((t) => t.length >= 12 && !/^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/.test(t));
      cells.sort((a, b) => b.length - a.length);
      rowTitle = cells[0] || '';
    }
    if (!rowTitle || !JOB_HINT.test(rowTitle)) continue;

    const hrefMatch = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let aMatch;
    while ((aMatch = hrefMatch.exec(rowHtml)) !== null) {
      const anchorText = stripTags(aMatch[2]);
      if (anchorText && !GENERIC_LINK_TEXT_RE.test(anchorText) && anchorText.length >= 12) continue;
      const abs = resolveHref(decodeEntities(aMatch[1].trim()), baseUrl);
      if (!abs) continue;
      addLead(found, seen, abs, rowTitle, isIgnored, maxLeads);
      break;
    }
  }
  return found;
}

/**
 * Extracts candidate job/circular links from static or server-rendered HTML,
 * combining standard anchor matching with National Portal table-row extraction.
 */
export function extractCandidateLinks(html, baseUrl, isIgnored = isGenericOrNonJobLead, maxLeads = 10) {
  const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, ' ');
  const teletalkSubdomain = isTeletalkPortalHost(baseUrl);
  const found = [];
  const seen = new Set();

  const re = /<a\b[^>]*href=(?:["']([^"']+)["']|([^\s"'=<>`]+))[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(cleanHtml)) !== null && found.length < maxLeads) {
    const rawHref = decodeEntities((m[1] ?? m[2] ?? '').trim());
    const abs = resolveHref(rawHref, baseUrl);
    if (!abs) continue;
    const text = stripTags(m[3]);
    const matchesHint =
      JOB_HINT.test(rawHref) ||
      JOB_HINT.test(text) ||
      /\/vacancy-preview\/\d+/i.test(rawHref) ||
      (teletalkSubdomain && TELETALK_SUBDOMAIN_HINT.test(text));
    if (!matchesHint) continue;
    addLead(found, seen, abs, text, isIgnored, maxLeads);
  }

  if (found.length < maxLeads) {
    const rowLeads = extractTableRowNotices(cleanHtml, baseUrl, isIgnored, seen, maxLeads - found.length);
    found.push(...rowLeads);
  }
  return found;
}

export function detectSoftBlock(html, extractedCount) {
  if (extractedCount > 0) return undefined;
  if (SOFT_WAF_RE.test(html)) return 'WAF/BotBlock';
  const anchorCount = (html.match(/<a\b[^>]*href=/gi) || []).length;
  if (anchorCount === 0 && (EMPTY_SPA_RE.test(html) || (html.length < 3500 && /<script\b/i.test(html)))) {
    return 'SPA/JS-rendered';
  }
  return undefined;
}

async function fetchJson(url, fetchFn, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      signal: ctrl.signal,
      headers: { ...DEFAULT_HEADERS, Accept: 'application/json, text/plain, */*' },
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } catch (e) {
    return {
      ok: false,
      status: 'ERR',
      error: e instanceof Error ? e.name : 'FetchError',
      data: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function scanTeletalkAllJobs(src, fetchFn, isIgnored) {
  const base = 'https://alljobs.teletalk.com.bd';
  const first = await fetchJson(`${base}/api/v1/govt-jobs/org-list?page=1&limit=20`, fetchFn);
  if (!first.ok) {
    return { httpStatus: first.status, error: first.error, leads: [] };
  }
  const count = Number(first.data?.count ?? 0);
  const totalPages = Math.min(Math.max(1, Math.ceil(count / 20)), 5);
  const pages = [first.data];
  if (totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, idx) =>
        fetchJson(`${base}/api/v1/govt-jobs/org-list?page=${idx + 2}&limit=20`, fetchFn),
      ),
    );
    for (const r of rest) {
      if (r.ok && r.data) pages.push(r.data);
    }
  }

  const found = [];
  const seen = new Set();
  for (const page of pages) {
    const orgs = Array.isArray(page?.govtOrgJobs) ? page.govtOrgJobs : [];
    for (const org of orgs) {
      const orgName = String(org?.name || '').trim();
      const shortName = String(org?.short_name || '').trim();
      const jobs = Array.isArray(org?.govt_jobs) ? org.govt_jobs : [];
      for (const job of jobs) {
        if (!job?.id || !job?.job_title) continue;
        const orgId = job.organization_id ?? org.id;
        const linkUrl = `${base}/jobs/government/${orgId}?jobId=${job.id}`;
        const suffix = shortName && !orgName.includes(shortName) ? ` (${shortName})` : '';
        const title = orgName ? `${String(job.job_title).trim()} — ${orgName}${suffix}` : String(job.job_title).trim();
        addLead(found, seen, linkUrl, title, isIgnored, 45);
      }
    }
  }
  return { httpStatus: 200, leads: found, sourceUrl: src.url };
}

async function scanIdlcJobs(_src, fetchFn, isIgnored) {
  const res = await fetchJson('https://apps.idlc.com/career/api/v1/JobList', fetchFn);
  if (!res.ok) {
    return { httpStatus: res.status, error: res.error, leads: [] };
  }
  const items = Array.isArray(res.data?.data) ? res.data.data : [];
  const found = [];
  const seen = new Set();
  for (const item of items) {
    if (!item?.id || !item?.title) continue;
    const loc =
      typeof item.location === 'string' && item.location.trim()
        ? ` (${item.location.trim().replace(/\.$/, '')})`
        : '';
    addLead(
      found,
      seen,
      `https://apps.idlc.com/career#/jobsDetails/${item.id}`,
      `${String(item.title).trim()}${loc}`,
      isIgnored,
      15,
    );
  }
  return { httpStatus: 200, leads: found };
}

async function scanOracleHcmJobs(src, fetchFn, isIgnored) {
  const parsed = new URL(src.url);
  const siteMatch = /\/sites\/([A-Za-z0-9_]+)/i.exec(parsed.pathname);
  const siteNumber = siteMatch?.[1] || 'CX_1';
  const apiUrl = `${parsed.origin}/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&expand=requisitionList.secondaryLocations&finder=findReqs;siteNumber=${encodeURIComponent(siteNumber)},limit=20,sortBy=POSTING_DATES_DESC`;
  const res = await fetchJson(apiUrl, fetchFn);
  if (!res.ok) {
    return { httpStatus: res.status, error: res.error, leads: [] };
  }
  const reqs = Array.isArray(res.data?.items?.[0]?.requisitionList) ? res.data.items[0].requisitionList : [];
  const found = [];
  const seen = new Set();
  for (const req of reqs) {
    if (!req?.Id || !req?.Title) continue;
    const loc =
      typeof req.PrimaryLocation === 'string' && req.PrimaryLocation.trim()
        ? ` (${req.PrimaryLocation.trim()})`
        : '';
    addLead(
      found,
      seen,
      `${parsed.origin}/hcmUI/CandidateExperience/en/sites/${siteNumber}/job/${req.Id}`,
      `${String(req.Title).trim()}${loc}`,
      isIgnored,
      20,
    );
  }
  return { httpStatus: 200, leads: found };
}

async function scanBdjobsBankJobs(src, fetchFn, isIgnored) {
  const catApi = 'https://api.bdjobs.com/Jobs/api/JobSearch/GetJobSearch?isPro=0&category=2';
  const bkashApi = 'https://api.bdjobs.com/Jobs/api/JobSearch/GetJobSearch?isPro=0&Keyword=bKash&pg=1';
  const responses = await Promise.all([
    fetchJson(`${catApi}&pg=1`, fetchFn),
    fetchJson(`${catApi}&pg=2`, fetchFn),
    fetchJson(`${catApi}&pg=3`, fetchFn),
    fetchJson(`${catApi}&pg=4`, fetchFn),
    fetchJson(bkashApi, fetchFn),
  ]);
  if (responses.every((r) => !r.ok)) {
    return { httpStatus: responses[0].status, error: responses[0].error, leads: [] };
  }
  const rows = responses.flatMap((r) => (Array.isArray(r.data?.data) ? r.data.data : []));
  const found = [];
  const seen = new Set();
  const bankOrgRe =
    /\b(bank|finance|leasing|fintech|bkash|nagad|upay|idlc|ipdc|lankabangla|dbh|credit bureau|capital|securities|asset management|exchange|toppay|palmpay|finmagic|credit agency|microfinance)\b|ব্যাংক|ফাইন্যান্স|বিকাশ|নগদ/i;
  const excludeOrgRe = /\b(agency|disneyland|group of|garments|hi-tech|reputed|confidential|leading\s+(?:company|group|multinational|conglomerate|bank))\b|\([^)]*branch\)/i;

  for (const item of rows) {
    const id = String(item?.Jobid ?? item?.jobId ?? '').trim();
    const jobTitle = String(item?.jobTitle ?? '').trim();
    const companyName = String(item?.companyName ?? '').trim();
    if (!id || !jobTitle || !companyName) continue;
    if (!bankOrgRe.test(companyName) || excludeOrgRe.test(companyName)) continue;

    const title = `${jobTitle} — ${companyName}`;
    addLead(found, seen, `https://bdjobs.com/h/details/${id}?ln=1`, title, isIgnored, 80);
  }
  return { httpStatus: 200, leads: found, sourceUrl: src.url };
}

async function scanBangladeshBankPortal(src, fetchFn, isIgnored) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetchFn(src.url, { signal: ctrl.signal, headers: DEFAULT_HEADERS });
    if (!res.ok) {
      return { httpStatus: res.status, leads: [] };
    }
    const html = await res.text();
    if (SOFT_WAF_RE.test(html)) {
      return { httpStatus: res.status, error: 'WAF/BotBlock', leads: [] };
    }
    const found = [];
    const seen = new Set();
    const baseUrl = res.url || src.url;
    const btnRe = /<button\b[^>]*data-pdf=["']([^"']+)["'][^>]*>([\s\S]*?)<\/button>/gi;
    let m;
    while ((m = btnRe.exec(html)) !== null && found.length < 20) {
      const abs = resolveHref(decodeEntities(m[1].trim()), baseUrl);
      if (!abs) continue;
      const before = html.slice(Math.max(0, m.index - 800), m.index);
      const heading = /<(?:h[1-6]|td|div)[^>]*class=["'][^"']*(?:title|post|job)[^"']*["'][^>]*>([\s\S]*?)<\/(?:h[1-6]|td|div)>/i.exec(before);
      const fallbackTitle = stripTags(m[2]);
      const title = heading ? stripTags(heading[1]) : fallbackTitle;
      addLead(found, seen, abs, title || 'Bangladesh Bank Circular', isIgnored, 20);
    }
    return { httpStatus: res.status, leads: found };
  } catch (e) {
    return {
      httpStatus: 'ERR',
      error: e instanceof Error ? e.name : 'FetchError',
      leads: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

async function scanBracJobs(_src, fetchFn, isIgnored) {
  const res = await fetchJson('https://er-api.brac.net/api/v1/job/public/job-posts/?limit=30', fetchFn);
  if (!res.ok) {
    return { httpStatus: res.status, error: res.error, leads: [] };
  }
  const rows = Array.isArray(res.data?.results) ? res.data.results : [];
  const found = [];
  const seen = new Set();
  for (const item of rows) {
    if (!item?.id || !item?.job_title) continue;
    if (item.is_internal_job && !item.is_external_job) continue;
    const title = String(item.job_title).trim();
    const loc =
      typeof item.job_location_details === 'string' && item.job_location_details.trim()
        ? ` (${stripTags(item.job_location_details).slice(0, 40)})`
        : '';
    addLead(found, seen, `https://careers.brac.net/jobs/${item.id}`, `${title}${loc}`, isIgnored, 25);
  }
  return { httpStatus: 200, leads: found };
}

async function scanGrameenphoneJobs(_src, fetchFn, isIgnored) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetchFn('https://www.telenor.com/api/jobs/jobfeed.js', { signal: ctrl.signal, headers: DEFAULT_HEADERS });
    if (!res.ok) return { httpStatus: res.status, leads: [] };
    const js = await res.text();
    const start = js.indexOf('[');
    const end = js.lastIndexOf(']');
    if (start === -1 || end <= start) return { httpStatus: 200, leads: [] };
    const rows = JSON.parse(js.slice(start, end + 1));
    if (!Array.isArray(rows)) return { httpStatus: 200, leads: [] };
    const found = [];
    const seen = new Set();
    for (const item of rows) {
      if (String(item?.CountryCode ?? '').toUpperCase() !== 'BD') continue;
      if (!item?.Title || !item?.fullURL) continue;
      addLead(found, seen, String(item.fullURL).trim(), String(item.Title).trim(), isIgnored, 20);
    }
    return { httpStatus: 200, leads: found };
  } catch (e) {
    return { httpStatus: 'ERR', error: e instanceof Error ? e.name : 'FetchError', leads: [] };
  } finally {
    clearTimeout(timer);
  }
}

const SOURCE_ADAPTERS = [
  {
    match: (url) => /(?:^|\.)careers\.brac\.net$/i.test(url.hostname),
    run: scanBracJobs,
  },
  {
    match: (url) => /(?:^|\.)grameenphone\.com$/i.test(url.hostname),
    run: scanGrameenphoneJobs,
  },
  {
    match: (url) => /(?:^|\.)alljobs\.teletalk\.com\.bd$/i.test(url.hostname),
    run: scanTeletalkAllJobs,
  },
  {
    match: (url) => /(?:^|\.)api\.bdjobs\.com$/i.test(url.hostname),
    run: scanBdjobsBankJobs,
  },
  {
    match: (url) => /(?:^|\.)erecruitment\.bb\.org\.bd$/i.test(url.hostname),
    run: scanBangladeshBankPortal,
  },
  {
    match: (url) =>
      /(?:^|\.)idlc\.com$/i.test(url.hostname) && /^\/(?:career|careers)/i.test(url.pathname),
    run: scanIdlcJobs,
  },
  {
    match: (url) =>
      /\.ocs\.oraclecloud\.com$/i.test(url.hostname) && /CandidateExperience/i.test(url.pathname),
    run: scanOracleHcmJobs,
  },
];

/**
 * Fetches and extracts job/circular leads for a single RadarSource entry,
 * dispatching to JSON API adapters for known SPA portals and falling back
 * to HTML + table-row extraction with soft-block diagnostics.
 */
export async function scanSourceLeads(src, fetchFn = fetch, isIgnored = isGenericOrNonJobLead) {
  let parsedUrl = null;
  try {
    parsedUrl = new URL(src.url);
  } catch {
    return { httpStatus: 'ERR', error: 'InvalidURL', leads: [] };
  }

  const adapter = SOURCE_ADAPTERS.find((a) => a.match(parsedUrl));
  if (adapter) {
    return adapter.run(src, fetchFn, isIgnored);
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetchFn(src.url, { signal: ctrl.signal, headers: DEFAULT_HEADERS });
    if (!res.ok) {
      return { httpStatus: res.status, leads: [] };
    }
    const html = await res.text();
    const leads = extractCandidateLinks(html, res.url || src.url, isIgnored);
    const softBlock = detectSoftBlock(html, leads.length);
    return { httpStatus: res.status, error: softBlock, leads };
  } catch (e) {
    return {
      httpStatus: 'ERR',
      error: e instanceof Error ? e.name : 'FetchError',
      leads: [],
    };
  } finally {
    clearTimeout(timer);
  }
}
