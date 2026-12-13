// Pure, unit-tested HTML & JSON-LD renderer for /jobs and /jobs/<slug>.
// Supports the "Closed, Never Deleted" SEO lifecycle:
//   - Active (status='active' and deadline >= today): 200 OK + JobPosting JSON-LD + Apply CTA
//   - Closed (status='closed' or deadline < today): 200 OK + NO JobPosting JSON-LD + Closed banner + Active Related Jobs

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
>;

export function resolveEmployerLogo(logoUrl?: string, officialUrl?: string): string {
  const custom = (logoUrl ?? '').trim();
  if (/^https?:\/\//i.test(custom)) return custom;
  try {
    if (officialUrl) {
      const host = new URL(officialUrl).hostname.replace(/^www\./, '');
      if (host) return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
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
  const resolved = resolveEmployerLogo(logoUrl, officialUrl);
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

const CSS = `
:root{--ink:#0b1a33;--muted:#51607a;--line:#e2e8f2;--mist:#f2f5fa;--blue:#1d5bd8;--navy:#0b1f3f;--teal:#0f766e;--teal-bg:#d5f5ee;--alert:#b3402a;--alert-bg:#fef2f2}
*{box-sizing:border-box}body{margin:0;font:16px/1.65 system-ui,-apple-system,"Segoe UI","Noto Sans Bengali","Hind Siliguri",sans-serif;color:var(--ink);background:#fbfcfe}
header{background:var(--navy);color:#fff;padding:14px 20px}header .in{max-width:860px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
header a{color:#fff;text-decoration:none;font-weight:700}header nav a{font-weight:500;font-size:.92rem;margin-left:14px;color:rgba(255,255,255,.85)}
main{max-width:820px;margin:0 auto;padding:28px 20px 64px}
h1{font-size:1.9rem;line-height:1.22;margin:.35em 0}h2{font-size:1.35rem;margin:1.8em 0 .5em}
.crumbs{font-size:.875rem;color:var(--muted)}.crumbs a{color:var(--blue)}
.badge{display:inline-block;padding:4px 12px;border-radius:999px;font-size:.82rem;font-weight:700}
.badge-open{background:var(--teal-bg);color:var(--teal)}.badge-closed{background:var(--alert-bg);color:var(--alert)}
.banner-closed{background:var(--alert-bg);border:1px solid #fecaca;border-radius:12px;padding:16px 18px;margin:16px 0}
.card{background:var(--mist);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:14px 0}
table{border-collapse:collapse;width:100%;background:#fff;border-radius:10px;overflow:hidden}th,td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}th{width:34%;color:var(--muted);font-weight:600}
.cta-row{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}
.cta{display:inline-block;background:var(--blue);color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600}
.cta-quiet{display:inline-block;background:#fff;color:var(--ink);border:1.5px solid var(--line);text-decoration:none;padding:9px 16px;border-radius:8px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin:12px 0}
.rel{display:block;background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px;text-decoration:none;color:var(--ink)}.rel:hover{border-color:var(--blue)}
.rel strong{display:block;font-size:.98rem}.rel span{font-size:.84rem;color:var(--muted)}
.co-head{display:flex;align-items:center;gap:14px;margin:10px 0 6px}
.co-row{display:flex;align-items:center;gap:10px}
.co-logo{width:38px;height:38px;border-radius:9px;object-fit:contain;background:#fff;border:1px solid var(--line);padding:4px;flex-shrink:0}
.co-logo-lg{width:54px;height:54px;border-radius:12px;padding:6px}
.co-mono{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:9px;background:var(--navy);color:#fff;font-weight:700;font-size:.85rem;flex-shrink:0}
.co-mono-lg{width:54px;height:54px;border-radius:12px;font-size:1.05rem}
footer{border-top:1px solid var(--line);padding:24px 20px;color:var(--muted);font-size:.875rem;max-width:820px;margin:0 auto}
`;

const SHELL_HEAD = `<header><div class="in"><a href="/">HereWeGrow</a><nav><a href="/job-circular-bangladesh">Circular Hub</a><a href="/jobs">All Jobs</a><a href="/builder">CV Builder</a><a href="/tools/photo-signature-resizer">300×300 Photo</a><a href="/interview-questions-bangladesh">Interview Q&amp;A</a></nav></div></header>`;

export function renderCircularPage(c: CircularRow, related: CircularSummary[], todayIso: string): string {
  const url = `${SITE}/jobs/${c.slug}`;
  const closed = isCircularClosed(c, todayIso);
  const sec = sectorLabel(c.sector);
  const skills = parseList(c.skills_json);
  const docs = parseList(c.documents_json);
  const title = `${c.title_en} – ${c.employer} Job Circular | HereWeGrow`;
  const deadlineLabel = c.deadline ? esc(c.deadline) : 'চলমান (Ongoing)';
  const description = `${c.employer} job circular (${c.title_bn}): ${c.deadline ? `deadline ${c.deadline}` : 'ongoing recruitment'}, qualification ${c.education}. How to apply, required skills, CV format & documents.`;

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

  const resolvedLogo = resolveEmployerLogo(c.logo_url, c.official_url);

  // Google requires JobPosting markup to be omitted on expired/closed circulars.
  if (!closed) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: c.title_en,
      description: `${c.overview ? `${c.overview} ` : ''}${c.title_bn} at ${c.employer}. Education: ${c.education}. Experience: ${c.experience}.`,
      datePosted: new Date(c.created_at).toISOString().slice(0, 10),
      ...(c.deadline ? { validThrough: `${c.deadline}T23:59:59+06:00` } : {}),
      hiringOrganization: {
        '@type': 'Organization',
        name: c.employer,
        sameAs: c.official_url,
        ...(resolvedLogo ? { logo: resolvedLogo } : {}),
      },
      jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: c.location || 'Dhaka', addressCountry: 'BD' } },
    });
  }

  const relatedHtml = related.length
    ? `<section id="related"><h2>${closed ? 'একই সেক্টরের চলমান সার্কুলার (Active Related Jobs)' : 'একই সেক্টরের আরও চাকরি'}</h2><div class="grid">${related
        .map(
          (r) =>
            `<a class="rel" href="/jobs/${esc(r.slug)}"><strong>${esc(r.title_bn)}</strong><span>${esc(r.employer)} · ${r.deadline ? `শেষ তারিখ: ${esc(r.deadline)}` : 'চলমান (Ongoing)'}</span></a>`,
        )
        .join('')}</div></section>`
    : `<section id="related"><h2>চলমান চাকরির খবর</h2><p><a class="cta-quiet" href="/job-circular-bangladesh">সকল অফিসিয়াল পোর্টাল ও জব অ্যালার্ট দেখুন →</a></p></section>`;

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

  const applySteps = c.how_to_apply
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/og.jpg" />
<style>${CSS}</style>
${jsonLd.map((d) => `<script type="application/ld+json">${ldJson(d)}</script>`).join('\n')}
</head>
<body>
${SHELL_HEAD}
<main>
<nav class="crumbs"><a href="/">Home</a> / <a href="/jobs">Jobs</a> / ${esc(c.employer)}</nav>
<p style="margin-top:12px"><span class="badge ${closed ? 'badge-closed' : 'badge-open'}">${closed ? `Closed (${esc(c.deadline || 'Closed')})` : `Open · শেষ তারিখ: ${deadlineLabel}`}</span> <span class="crumbs"> · ${esc(sec.bn)}</span></p>
<div class="co-head">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'lg')}<div><div class="crumbs">${esc(c.employer)} · ${esc(c.location)}</div><h1 style="margin:2px 0 0">${esc(c.title_bn)} — ${esc(c.employer)}</h1></div></div>
<p>${esc(c.title_en)} at ${esc(c.employer)} (${esc(c.location)}). নিচে অফিসিয়াল সার্কুলারের বিস্তারিত, যোগ্যতা, আবেদন পদ্ধতি, সিভি গাইড ও প্রয়োজনীয় কাগজপত্র দেওয়া হলো।</p>
${closedBanner}
${applyCta}
${closed ? relatedHtml : ''}
${overviewHtml}

<h2>এক নজরে নিয়োগ বিজ্ঞপ্তি</h2>
<table>
<tr><th>প্রতিষ্ঠান (Employer)</th><td>${esc(c.employer)}</td></tr>
<tr><th>পদের নাম (Post)</th><td>${esc(c.title_en)} (${esc(c.title_bn)})</td></tr>
<tr><th>সেক্টর (Sector)</th><td>${esc(sec.bn)} (${esc(sec.en)})</td></tr>
<tr><th>পদসংখ্যা (Vacancies)</th><td>${esc(c.vacancies)}</td></tr>
<tr><th>বেতন / গ্রেড (Salary)</th><td>${esc(c.salary_text)}</td></tr>
<tr><th>শিক্ষাগত যোগ্যতা</th><td>${esc(c.education)}</td></tr>
<tr><th>অভিজ্ঞতা</th><td>${esc(c.experience)}</td></tr>
<tr><th>বয়সসীমা</th><td>${esc(c.age_cutoff)}</td></tr>
<tr><th>আবেদনের শেষ তারিখ</th><td><strong>${deadlineLabel}</strong></td></tr>
<tr><th>অফিসিয়াল ওয়েবসাইট</th><td><a href="${esc(c.official_url)}" target="_blank" rel="nofollow noopener">${esc(c.official_url)}</a></td></tr>
</table>

<h2>আবেদন করার নিয়ম (Step-by-Step How to Apply)</h2>
<ol>${applySteps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>আবেদনের আগে আপনার বয়স সীমা যাচাই করতে ব্যবহার করুন <a href="/job-circular-bangladesh#age-check">Govt &amp; BCS Age Calculator</a>।</p>

${skillsHtml}
${docsHtml}
${selectionHtml}
${cvTipsHtml}

<div class="card">
<strong>এই পদের জন্য পেশাদার সিভি তৈরি করুন</strong>
<p>রিক্রুটার বা ATS সফটওয়্যারে সিভি যেন বাদ না পড়ে, সেজন্য পরিষ্কার ফরম্যাটে সিভি বানান এবং জমা দেওয়ার আগে স্কোর যাচাই করুন।</p>
<div class="cta-row">
<a class="cta" href="/builder">ফ্রি সিভি তৈরি করুন</a>
<a class="cta-quiet" href="/tools/cv-checker">ফ্রি CV চেকার</a>
<a class="cta-quiet" href="/interview-questions-bangladesh">ইন্টারভিউ প্রশ্ন ও উত্তর</a>
</div>
</div>

<h2>সাধারণ প্রশ্নোত্তর (FAQ)</h2>
${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}

${!closed ? relatedHtml : ''}
</main>
<footer>
<p>সর্বশেষ হালনাগাদ: ${esc(new Date(c.updated_at).toISOString().slice(0, 10))} · HereWeGrow সরকারি বা বেসরকারি নিয়োগকারী সংস্থা নয়; আবেদনের আগে মূল অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন। কোনো ব্যক্তিগত নম্বরে টাকা পাঠাবেন না।</p>
</footer>
</body>
</html>`;
}

export function renderJobsIndex(active: CircularSummary[], closed: CircularSummary[]): string {
  const activeHtml = active.length
    ? `<div class="grid">${active
        .map(
          (c) =>
            `<a class="rel" href="/jobs/${esc(c.slug)}"><div class="co-row">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'sm')}<div><span class="badge badge-open">Open · ${c.deadline ? esc(c.deadline) : 'Ongoing'}</span><strong style="margin-top:4px">${esc(c.title_bn)}</strong><span>${esc(c.employer)} · ${esc(sectorLabel(c.sector).bn)}</span></div></div></a>`,
        )
        .join('')}</div>`
    : `<p class="card">নতুন ভেরিফায়েড সার্কুলার শীঘ্রই যুক্ত হচ্ছে। <a href="/job-circular-bangladesh#job-alerts">ফ্রি সেক্টর অ্যালার্ট চালু করুন</a> অথবা <a href="/job-circular-bangladesh">অফিসিয়াল পোর্টালগুলো দেখুন</a>।</p>`;

  const closedHtml = closed.length
    ? `<h2>সাম্প্রতিক শেষ হওয়া সার্কুলার (Archive &amp; CV Guides)</h2><div class="grid">${closed
        .map(
          (c) =>
            `<a class="rel" href="/jobs/${esc(c.slug)}"><div class="co-row">${logoBadgeHtml(c.employer, c.logo_url, c.official_url, 'sm')}<div><span class="badge badge-closed">Closed · ${esc(c.deadline)}</span><strong style="margin-top:4px">${esc(c.title_bn)}</strong><span>${esc(c.employer)}</span></div></div></a>`,
        )
        .join('')}</div>`
    : '';

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Verified Bangladesh Job Circulars (2026) | HereWeGrow</title>
<meta name="description" content="যাচাইকৃত সরকারি, ব্যাংক, এনজিও, ফার্মা, হেলথকেয়ার ও প্রাইভেট চাকরির বিজ্ঞপ্তি, আবেদন গাইড ও ফ্রি সেক্টর অ্যালার্ট।" />
<link rel="canonical" href="${SITE}/jobs" />
<style>${CSS}</style>
</head>
<body>
${SHELL_HEAD}
<main>
<nav class="crumbs"><a href="/">Home</a> / Jobs</nav>
<h1>Verified Bangladesh Job Circulars (2026)</h1>
<p>প্রতিটি চাকরির বিজ্ঞপ্তি অফিসিয়াল ওয়েবসাইট থেকে যাচাইকৃত—সাথে আবেদন পদ্ধতি, প্রয়োজনীয় দক্ষতা ও সিভি গাইড।</p>
<div class="cta-row">
<a class="cta" href="/job-circular-bangladesh#job-alerts">১১ সেক্টরের ফ্রি জব অ্যালার্ট নিন</a>
<a class="cta-quiet" href="/job-circular-bangladesh">অফিসিয়াল পোর্টাল ও বয়স ক্যালকুলেটর</a>
</div>
<h2>চলমান চাকরির বিজ্ঞপ্তি (Active Circulars)</h2>
${activeHtml}
${closedHtml}
</main>
<footer><p>HereWeGrow — Bangladesh Career &amp; CV Platform (<a href="/">herewegrow.pro</a>)</p></footer>
</body>
</html>`;
}

export function jobsSitemapXml(rows: Pick<CircularRow, 'slug' | 'updated_at'>[]): string {
  const last = rows.reduce((m, r) => (r.updated_at > m ? r.updated_at : m), Date.now());
  const urls = [
    `  <url><loc>${SITE}/jobs</loc><lastmod>${new Date(last).toISOString().slice(0, 10)}</lastmod><priority>0.9</priority></url>`,
    ...rows.map((r) => `  <url><loc>${SITE}/jobs/${esc(r.slug)}</loc><lastmod>${new Date(r.updated_at).toISOString().slice(0, 10)}</lastmod><priority>0.8</priority></url>`),
  ].join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
