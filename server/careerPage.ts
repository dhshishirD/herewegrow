// Renders a published role pack to one self-contained, search-friendly HTML page.
// Only free content goes in: growth plan, goal sheet, cover letter, interview questions
// and CV notes are Pro and never appear here.

import { escapeHtml as esc, renderMarkdown } from './markdown';
import type { RolePack } from './rolePack';
import { renderSiteFooter, renderSiteHeader, SHELL_CSS } from './careerShell';
import { relatedTemplates } from '../shared/careerTemplates';
import { EMPLOYER_HUBS } from '../shared/employerHubs';
import { SINGLE_TEMPLATE_PRICE } from '../shared/templates';

const SITE = 'https://herewegrow.pro';

/** JSON for a <script type="application/ld+json"> block that cannot close the tag early. */
export const ldJson = (data: unknown) =>
  JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const list = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '');

export const CSS = `
:root{--ink:#0b1a33;--muted:#51607a;--line:#e2e8f2;--mist:#f2f5fa;--blue:#1d5bd8;--navy:#0b1f3f}
*{box-sizing:border-box}body{margin:0;font:16px/1.65 system-ui,-apple-system,"Segoe UI","Noto Sans Bengali","Hind Siliguri",sans-serif;color:var(--ink);background:#fbfcfe}
main{max-width:760px;margin:0 auto;padding:28px 20px 64px}h1{font-size:2rem;line-height:1.2;margin:.2em 0}h2{font-size:1.35rem;margin:1.8em 0 .5em}h3{font-size:1.1rem}
.sub{color:var(--muted);margin:0 0 1rem}.crumbs{font-size:.875rem;color:var(--muted)}.crumbs a{color:var(--blue)}
.card{background:var(--mist);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:12px 0}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left}
a{color:var(--blue)}.cta{display:inline-block;background:var(--blue);color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600}
.cta-quiet{display:inline-block;background:#fff;color:var(--blue);border:1px solid var(--line);text-decoration:none;padding:8px 14px;border-radius:8px;font-weight:600;font-size:.92rem}
.cta-quiet:hover{border-color:var(--blue)}
.note{font-size:.875rem;color:var(--muted)}
.table-wrap{overflow-x:auto;margin:12px 0}.table-wrap table{min-width:480px}th{font-size:.875rem;color:var(--muted)}
blockquote{margin:16px 0;padding:12px 16px;border-left:4px solid var(--blue);background:var(--mist);border-radius:0 12px 12px 0}blockquote p{margin:0}
.btn-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:14px 0}.btn-row .free{font-size:.9rem;color:var(--muted)}
.tpls{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;padding:0;list-style:none;margin:12px 0}
.tpl{display:block;height:100%;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;text-decoration:none;color:var(--ink)}
.tpl:hover{border-color:var(--blue)}.tpl img{display:block;width:100%;height:auto;aspect-ratio:210/297;object-fit:cover;object-position:top;background:var(--mist);border-radius:6px}
.tpl strong{display:block;margin-top:8px;font-size:.95rem;line-height:1.3}.tpl span{font-size:.85rem;color:var(--muted)}
.hwg-bar-wrap{display:flex;align-items:center;gap:8px;min-width:120px}
.hwg-bar{flex:1;height:10px;background:#e2e8f2;border-radius:999px;overflow:hidden;min-width:72px}
.hwg-bar-fill{display:block;height:100%;background:linear-gradient(90deg,#1d5bd8,#0e9f6e);border-radius:999px}
.hwg-bar-lbl{font-size:.82rem;color:var(--muted);white-space:nowrap}
.sal-chart{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0 6px;padding:12px;background:#fff;border:1px solid var(--line);border-radius:10px}
.sal-col{display:flex;flex-direction:column;gap:4px}
.sal-col-top{display:flex;justify-content:space-between;font-size:.8rem;font-weight:600;color:var(--muted)}
.sal-col-track{height:12px;background:#e8eef8;border-radius:999px;overflow:hidden}
.sal-col-fill{height:100%;border-radius:999px;background:var(--blue)}
.sal-col-fill.mid{background:#0f766e}
.sal-col-fill.sr{background:#0b1f3f}
.sal-col-val{font-size:.84rem;font-weight:700;color:var(--ink)}
.skill-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px;padding:0;list-style:none;margin:12px 0}
.skill-item{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.skill-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:.92rem;font-weight:600}
.skill-lvl{font-size:.76rem;color:var(--blue);background:#eef4ff;padding:2px 8px;border-radius:999px;white-space:nowrap}
.skill-meter{height:7px;background:#e8eef8;border-radius:999px;overflow:hidden;margin-top:7px}
.skill-meter span{display:block;height:100%;background:linear-gradient(90deg,#1d5bd8,#3b82f6);border-radius:999px}
.career-flow{margin:16px 0;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.career-flow svg{display:block;width:100%;height:auto}
.snap-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0}
.snap-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.snap-k{display:flex;align-items:center;gap:5px;font-size:.76rem;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--muted)}
.snap-v{display:block;font-size:.95rem;font-weight:700;color:var(--ink);margin-top:3px}
.ic{width:14px;height:14px;flex-shrink:0;display:inline-block;vertical-align:middle}
.dist-bar{display:flex;height:12px;border-radius:999px;overflow:hidden;background:#e8eef8;margin:10px 0 8px}
.dist-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:.82rem;color:var(--muted)}
.dist-dot{display:inline-block;width:9px;height:9px;border-radius:999px;margin-right:5px}
.story-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
.story-step{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 13px}
.story-step strong{display:block;font-size:.88rem;color:var(--blue);margin-bottom:4px}
.story-step p{margin:0;font-size:.86rem;color:var(--ink);line-height:1.45}
.hub-pills{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}
.hub-pill{display:inline-block;background:#fff;border:1px solid var(--line);border-radius:999px;padding:5px 12px;font-size:.83rem;font-weight:600;text-decoration:none;color:var(--ink)}
.hub-pill:hover{border-color:var(--blue);color:var(--blue)}
.live-jobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin:12px 0 6px}
.live-job{display:flex;align-items:flex-start;gap:10px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;text-decoration:none;color:var(--ink)}
.live-job:hover{border-color:var(--blue)}
.live-job img{width:36px;height:36px;border-radius:8px;object-fit:contain;background:#fff;border:1px solid var(--line);padding:3px;flex-shrink:0}
.live-job strong{display:block;font-size:.88rem;line-height:1.3;color:var(--ink)}
.live-job span{display:block;font-size:.78rem;color:var(--muted);margin-top:2px}
@media(max-width:640px){.snap-grid{grid-template-columns:repeat(2,1fr)}.story-grid{grid-template-columns:1fr}}
@media(max-width:560px){.sal-chart{grid-template-columns:1fr}}
` + SHELL_CSS;

function parseFirstBdt(text: string): number | null {
  const m = /(?:BDT|Tk\.?|৳)\s*([0-9][0-9,]{2,})|([0-9][0-9,]{3,})\s*(?:BDT|Tk|taka|per month)/i.exec(text);
  const raw = (m?.[1] ?? m?.[2] ?? '').replace(/,/g, '');
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function renderSalaryChart(s: RolePack['salary']): string {
  const e = parseFirstBdt(s.entry);
  const m = parseFirstBdt(s.mid);
  const sr = parseFirstBdt(s.senior);
  if (!e && !m && !sr) return '';
  const max = Math.max(e ?? 0, m ?? 0, sr ?? 0, 1);
  const pct = (v: number | null, fallback: number) => (v ? Math.max(18, Math.round((v / max) * 100)) : fallback);
  const fmt = (v: number | null) => (v ? `BDT ${v.toLocaleString('en-IN')}+` : 'Varies');
  return `<div class="sal-chart" role="img" aria-label="Salary progression chart from entry to senior level">
<div class="sal-col"><div class="sal-col-top"><span>Entry</span><span>${pct(e, 30)}%</span></div><div class="sal-col-track"><div class="sal-col-fill" style="width:${pct(e, 30)}%"></div></div><div class="sal-col-val">${esc(fmt(e))}</div></div>
<div class="sal-col"><div class="sal-col-top"><span>Mid</span><span>${pct(m, 60)}%</span></div><div class="sal-col-track"><div class="sal-col-fill mid" style="width:${pct(m, 60)}%"></div></div><div class="sal-col-val">${esc(fmt(m))}</div></div>
<div class="sal-col"><div class="sal-col-top"><span>Senior</span><span>${pct(sr, 95)}%</span></div><div class="sal-col-track"><div class="sal-col-fill sr" style="width:${pct(sr, 95)}%"></div></div><div class="sal-col-val">${esc(fmt(sr))}</div></div>
</div>`;
}

function skillPct(level: string): number {
  const l = level.toLowerCase();
  if (l.includes('core') || l.includes('essential') || l.includes('high')) return 95;
  if (l.includes('important') || l.includes('medium')) return 78;
  return 64;
}

function renderCareerIllustration(pack: RolePack): string {
  const isDefence = /defence|defense|security|police|army|navy|air|border|ansar|coast/i.test(`${pack.field} ${pack.title_en}`);
  const steps = isDefence
    ? [
        ['1. Circular & Apply', 'Check age, height & GPA'],
        ['2. Medical & Written', 'Physical test & MCQ/Written'],
        ['3. ISSB / Viva', '4-day selection or board'],
        ['4. Academy & Rank', 'Training, pay & progression'],
      ]
    : [
        ['1. Eligibility', 'Degree, skills & checklist'],
        ['2. CV & Apply', 'ATS-ready CV & circulars'],
        ['3. Assessment', 'Written test & interview'],
        ['4. Growth Track', 'Entry to senior pay scale'],
      ];
  return `<div class="career-flow" aria-label="Career pathway illustration">
<svg viewBox="0 0 720 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(pack.title_en)} career pathway steps">
  <rect x="0" y="0" width="720" height="112" rx="10" fill="#f8fafd"/>
  ${steps
    .map(([title, sub], i) => {
      const x = 14 + i * 176;
      const fill = i === 0 ? '#1d5bd8' : i === 1 ? '#0f766e' : i === 2 ? '#1e3a8a' : '#0b1f3f';
      const arrow =
        i < 3
          ? `<path d="M${x + 162} 56 L${x + 174} 56 M${x + 169} 51 L${x + 174} 56 L${x + 169} 61" stroke="#64748b" stroke-width="2" fill="none" stroke-linecap="round"/>`
          : '';
      return `<rect x="${x}" y="14" width="160" height="84" rx="10" fill="#ffffff" stroke="#dbe4f3"/>
  <rect x="${x}" y="14" width="160" height="8" rx="4" fill="${fill}"/>
  <circle cx="${x + 22}" cy="44" r="11" fill="${fill}"/>
  <text x="${x + 22}" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff" font-family="system-ui,sans-serif">${i + 1}</text>
  <text x="${x + 40}" y="47" font-size="12" font-weight="700" fill="#0b1a33" font-family="system-ui,sans-serif">${esc(title.replace(/^\d+\.\s*/, ''))}</text>
  <text x="${x + 12}" y="76" font-size="10.5" fill="#51607a" font-family="system-ui,sans-serif">${esc(sub)}</text>${arrow}`;
    })
    .join('\n  ')}
</svg>
</div>`;
}

const ICON_BRIEFCASE = `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`;
const ICON_TRENDING = `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`;
const ICON_AWARD = `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
const ICON_CALENDAR = `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`;

function renderQuickSnapshot(pack: RolePack): string {
  const e = parseFirstBdt(pack.salary.entry);
  const sr = parseFirstBdt(pack.salary.senior);
  const rangeText =
    e && sr
      ? `BDT ${e.toLocaleString('en-IN')} – ${sr.toLocaleString('en-IN')}+`
      : pack.salary.entry.replace(/\s*\([^)]*\)/g, '').trim().slice(0, 36);
  const coreCount = pack.skills.filter((k) => /core|essential|high/i.test(k.level)).length || pack.skills.length;
  return `<div class="snap-grid" aria-label="2026 Role Snapshot">
<div class="snap-box"><span class="snap-k">${ICON_TRENDING}<span>Monthly Pay</span></span><span class="snap-v">${esc(rangeText)}</span></div>
<div class="snap-box"><span class="snap-k">${ICON_BRIEFCASE}<span>Hiring Orgs</span></span><span class="snap-v">${pack.companies.length}+ employer types</span></div>
<div class="snap-box"><span class="snap-k">${ICON_AWARD}<span>Core Skills</span></span><span class="snap-v">${coreCount} key competencies</span></div>
<div class="snap-box"><span class="snap-k">${ICON_CALENDAR}<span>Verified</span></span><span class="snap-v">${esc(pack.salary.checked)}</span></div>
</div>`;
}

function renderSkillPriorityChart(skills: RolePack['skills']): string {
  if (!skills.length) return '';
  let core = 0;
  let imp = 0;
  let grow = 0;
  for (const k of skills) {
    const l = k.level.toLowerCase();
    if (l.includes('core') || l.includes('essential') || l.includes('high')) core++;
    else if (l.includes('important') || l.includes('medium')) imp++;
    else grow++;
  }
  const tot = Math.max(1, core + imp + grow);
  const pCore = Math.round((core / tot) * 100);
  const pImp = Math.round((imp / tot) * 100);
  const pGrow = Math.max(0, 100 - pCore - pImp);
  return `<div class="card"><strong>Skill Priority Mix (${tot} total skills)</strong>
<div class="dist-bar" role="img" aria-label="Skill priority distribution: ${core} Core, ${imp} Important, ${grow} Growing">
${core ? `<span style="width:${pCore}%;background:#1d5bd8"></span>` : ''}
${imp ? `<span style="width:${pImp}%;background:#0f766e"></span>` : ''}
${grow ? `<span style="width:${pGrow}%;background:#6366f1"></span>` : ''}
</div>
<div class="dist-leg">
<span><i class="dist-dot" style="background:#1d5bd8"></i>Core (${core})</span>
<span><i class="dist-dot" style="background:#0f766e"></i>Important (${imp})</span>
<span><i class="dist-dot" style="background:#6366f1"></i>Growing (${grow})</span>
</div></div>`;
}

function renderSectorDemandChart(companies: string[]): string {
  if (!companies.length) return '';
  const top = companies.slice(0, 5);
  const tiers = ['Primary', 'High', 'Strong', 'Active', 'Steady'];
  return `<div class="card"><strong>Top Hiring Sectors &amp; Demand Focus</strong>
<div style="margin-top:10px;display:flex;flex-direction:column;gap:8px">
${top
  .map((c, idx) => {
    const w = Math.max(42, 96 - idx * 12);
    const label = c.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    const tier = tiers[idx] ?? 'Active';
    return `<div><div style="display:flex;justify-content:space-between;font-size:.84rem;margin-bottom:3px"><span>${esc(label)}</span><span class="note">${tier}</span></div><div class="hwg-bar"><span class="hwg-bar-fill" style="width:${w}%"></span></div></div>`;
  })
  .join('')}
</div></div>`;
}

function renderCareerStory(pack: RolePack): string {
  const topSkills = pack.skills
    .slice(0, 3)
    .map((s) => s.name.split('(')[0].trim())
    .join(', ');
  const firstCo = pack.companies[0] ? pack.companies[0].split('(')[0].trim() : 'leading Bangladesh employers';
  return `<h2>Real Career Progression Story (${esc(pack.title_en)})</h2>
<div class="story-grid">
<div class="story-step"><strong>Year 0–1 · Entry Stage</strong><p>Start in ${esc(firstCo)} around ${esc(pack.salary.entry)}. Focus on mastering ${esc(topSkills || 'core workflows')} and building a clean 1–2 page ATS CV.</p></div>
<div class="story-step"><strong>Year 2–4 · Mid-Level Growth</strong><p>Step up to ${esc(pack.salary.mid)} by owning independent deliverables, reporting accuracy, and cross-team coordination.</p></div>
<div class="story-step"><strong>Year 5+ · Senior / Lead Track</strong><p>Advance toward ${esc(pack.salary.senior)} by leading teams, mentoring juniors, and handling high-stakes compliance or strategy.</p></div>
</div>`;
}

function matchJobCategoryForRole(pack: RolePack): { href: string; label: string; hubCategory: string; apiFilter: string } {
  const hay = `${pack.slug} ${pack.field} ${pack.title_en}`.toLowerCase();
  if (/bank|finance|account/.test(hay)) return { href: '/jobs/bank', label: 'Browse Bank & Finance Circulars', hubCategory: '/jobs/bank', apiFilter: 'bank' };
  if (/bcs|govt|defence|defense|army|navy|air-force|police|ansar|border|fire|coast|teacher/.test(hay)) {
    return { href: '/jobs/govt', label: 'Browse Govt, BCS & Defence Circulars', hubCategory: '/jobs/govt', apiFilter: 'govt' };
  }
  if (/nurse|doctor|ngo/.test(hay)) return { href: '/jobs/ngo', label: 'Browse NGO & Healthcare Circulars', hubCategory: '/jobs/ngo', apiFilter: 'ngo' };
  if (/software|engineer|it|tech/.test(hay)) return { href: '/jobs?filter=it', label: 'Browse IT & Engineering Jobs', hubCategory: '/jobs/private', apiFilter: 'it' };
  return { href: '/jobs/private', label: 'Browse Private & Corporate Circulars', hubCategory: '/jobs/private', apiFilter: 'private' };
}

function renderOpportunitiesBox(pack: RolePack): string {
  const cat = matchJobCategoryForRole(pack);
  const matchingHubs = EMPLOYER_HUBS.filter((h) => h.categoryHub === cat.hubCategory).slice(0, 36);
  return `<div class="card"><strong>Live Job Opportunities &amp; Top Employers</strong>
<p style="margin:6px 0 10px">Explore active verified circulars and employer hubs hiring for ${esc(pack.title_en)} and related roles:</p>
<div id="hwg-live-jobs" class="live-jobs" data-filter="${esc(cat.apiFilter)}" hidden></div>
<div class="btn-row" style="margin:8px 0">
<a class="cta" href="${esc(cat.href)}">${esc(cat.label)}</a>
<a class="cta-quiet" href="/jobs">All Live Circulars</a>
<a class="cta-quiet" href="/job-circular-bangladesh#job-alerts">Set Free Job Alert</a>
</div>
${
  matchingHubs.length
    ? `<div class="hub-pills">${matchingHubs.map((h) => `<a class="hub-pill" href="/jobs/company/${esc(h.slug)}">${esc(h.name)}</a>`).join('')}</div>`
    : ''
}
</div>`;
}

function renderLearningRoadmap(pack: RolePack): string {
  const core = pack.skills.filter((k) => /core|essential|high/i.test(k.level)).slice(0, 3).map((k) => k.name);
  const imp = pack.skills.filter((k) => /important|medium/i.test(k.level)).slice(0, 3).map((k) => k.name);
  const grow = pack.skills.filter((k) => !/core|essential|high|important|medium/i.test(k.level)).slice(0, 2).map((k) => k.name);
  if (!core.length && !imp.length && !grow.length) return '';
  return `<h2>Free Learning Roadmap &amp; Prep Materials</h2>
<div class="story-grid">
<div class="story-step"><strong>Phase 1 · Foundation</strong><p>${esc(core.join(' · ') || 'Core domain fundamentals & terminology')}</p></div>
<div class="story-step"><strong>Phase 2 · Job-Ready Tools</strong><p>${esc(imp.join(' · ') || 'Practical software, reporting & communication')}</p></div>
<div class="story-step"><strong>Phase 3 · Competitive Edge</strong><p>${esc(grow.join(' · ') || 'Modern workflows, automation & interview practice')}</p></div>
</div>
<div class="btn-row" style="margin-top:8px">
<a class="cta-quiet" href="/interview-questions-bangladesh">Interview Q&amp;A Bank (BD)</a>
<a class="cta-quiet" href="/cover-letter">Cover Letter &amp; Email Samples</a>
<a class="cta-quiet" href="/tools/cv-checker">Free ATS CV Checker</a>
</div>`;
}

/** Everything inside <main>: the same HTML for the public page and the admin preview. All text is escaped. */
export function renderRoleBody(pack: RolePack): string {
  const s = pack.salary;
  const courses = pack.courses.length
    ? `<h2>Courses to close the gap</h2><ul>${pack.courses
        .map(
          (c) =>
            `<li><a href="${esc(c.url)}" rel="noopener nofollow${c.is_affiliate ? ' sponsored' : ''}">${esc(c.title)}</a> <span class="note">${esc(c.provider)}</span></li>`,
        )
        .join('')}</ul>${pack.courses.some((c) => c.is_affiliate) ? '<p class="note">Some course links are affiliate links. They cost you nothing extra.</p>' : ''}`
    : '';
  const skills = pack.skills.length
    ? `<h2>Skills employers look for</h2>${renderSkillPriorityChart(pack.skills)}<ul class="skill-grid">${pack.skills
        .map(
          (k) =>
            `<li class="skill-item"><div class="skill-head"><span>${esc(k.name)}</span><span class="skill-lvl">${esc(k.level)}</span></div><div class="skill-meter" aria-hidden="true"><span style="width:${skillPct(k.level)}%"></span></div></li>`,
        )
        .join('')}</ul>`
    : '';
  const faq = pack.faq.length
    ? `<h2>Frequently asked questions</h2>${pack.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`
    : '';

  return `<nav class="crumbs"><a href="/">Home</a> / <a href="/careers">Careers</a> / ${esc(pack.title_en)}</nav>
<h1>${esc(pack.title_en)}</h1>
${pack.title_bn ? `<p class="sub">${esc(pack.title_bn)} · ${esc(pack.field)}</p>` : `<p class="sub">${esc(pack.field)}</p>`}
<p>${esc(pack.summary)}</p>
${renderQuickSnapshot(pack)}
${renderCareerIllustration(pack)}
${buildButton('top')}
<div class="card"><strong>Salary range (BDT per month)</strong>
${renderSalaryChart(s)}
<table><tr><th>Entry</th><th>Mid</th><th>Senior</th></tr><tr><td>${esc(s.entry)}</td><td>${esc(s.mid)}</td><td>${esc(s.senior)}</td></tr></table>
<p class="note">${esc(s.note)} Last checked ${esc(s.checked)}.</p></div>
<h2>Benefits</h2>${list(pack.benefits)}
<h2>Who hires</h2>${renderSectorDemandChart(pack.companies)}${list(pack.companies)}
${pack.season.length ? `<h2>When vacancies appear</h2>${list(pack.season)}` : ''}
${skills}
${renderCareerStory(pack)}
${renderMarkdown(pack.body_md)}
${renderLearningRoadmap(pack)}
${courses}
${renderOpportunitiesBox(pack)}
${faq}
${renderRelatedTemplates(pack)}
<p>Check your current CV first with the <a href="/tools/cv-checker">free CV checker</a>.</p>
<div class="card"><strong>Free Resources &amp; Live Circulars</strong>
<p style="margin:6px 0 10px">Prepare your complete application with our free Bangladesh tools:</p>
<div class="btn-row" style="margin:0">
<a class="cta-quiet" href="/jobs">Active Job Circulars</a>
<a class="cta-quiet" href="/job-circular-bangladesh#age-check">BCS / Govt Age Calculator</a>
<a class="cta-quiet" href="/tools/passport-size-photo-maker">Passport Photo (35×45 mm)</a>
<a class="cta-quiet" href="/blog/bangla-cv-format">Free CV Formats (Word)</a>
</div></div>
<div class="card"><strong>Need Custom CV Writing or Career Solutions Support?</strong>
<p>Get a recruiter-ready CV, cover letter, and interview toolkit tailored for ${esc(pack.title_en)} roles in Bangladesh.</p>
<div class="btn-row" style="margin:10px 0 0">
<a class="cta" href="https://wa.me/8801981505761?text=${encodeURIComponent(`Hello, I need a professional CV for ${pack.title_en}.`)}" target="_blank" rel="noopener">WhatsApp for CV Writing</a>
<a class="cta-quiet" href="/pro">See Pro Toolkit</a>
<a class="cta-quiet" href="/builder">Build CV Free</a>
</div></div>
${renderCareerShareAndMetrics(pack.title_en, `/careers/${pack.slug}`)}
${buildButton('bottom', pack.title_en)}`;
}

function renderCareerShareAndMetrics(title: string, path: string): string {
  const fullUrl = `${SITE}${path}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${fullUrl}`)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`;
  return `<div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:14px 0">
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
<strong style="margin-right:4px">Share:</strong>
<a class="cta-quiet" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
<a class="cta-quiet" href="${esc(fbHref)}" target="_blank" rel="noopener noreferrer">Facebook</a>
<button type="button" class="cta-quiet" id="hwg-copy-link" style="cursor:pointer;font:inherit">Copy link</button>
</div>
<span id="hwg-views" style="font-size:.9rem;font-weight:600;color:#115e38"></span>
</div>
<script>(function(){try{var p=${JSON.stringify(path)};var u=${JSON.stringify(fullUrl)};var b=document.getElementById('hwg-copy-link');if(b){b.onclick=function(){if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){b.textContent='Copied!';setTimeout(function(){b.textContent='Copy link';},2000);});}};}var k='hwg_vid';var v=localStorage.getItem(k);if(!v){v=(crypto&&crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));localStorage.setItem(k,v);}var s=sessionStorage.getItem('hwg_sid');if(!s){s=String(Date.now());sessionStorage.setItem('hwg_sid',s);}var body=JSON.stringify({vid:v,sid:s,type:'pageview',path:p});if(navigator.sendBeacon){navigator.sendBeacon('/api/t',new Blob([body],{type:'application/json'}));}else{fetch('/api/t',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true});}fetch('/api/counters?keys='+encodeURIComponent('view:'+p)).then(function(r){return r.ok?r.json():null;}).then(function(d){var el=document.getElementById('hwg-views');if(el&&d&&d.counters&&d.counters['view:'+p]){el.textContent=Number(d.counters['view:'+p]).toLocaleString()+' views';}});var box=document.getElementById('hwg-live-jobs');if(box){var flt=box.getAttribute('data-filter')||'all';fetch('/api/jobs/latest?filter='+encodeURIComponent(flt)+'&limit=8').then(function(r){return r.ok?r.json():null;}).then(function(d){var jobs=d&&Array.isArray(d.jobs)?d.jobs:[];if(!jobs.length)return;jobs.forEach(function(j){var a=document.createElement('a');a.className='live-job';a.href='/jobs/'+j.slug;if(j.logo_url){var img=document.createElement('img');img.src=j.logo_url;img.alt=j.employer||'';img.loading='lazy';img.onerror=function(){this.style.display='none';};a.appendChild(img);}var info=document.createElement('div');var t=document.createElement('strong');t.textContent=j.title_bn||j.title_en||j.slug;var meta=document.createElement('span');meta.textContent=(j.employer||'')+(j.deadline?' · Deadline: '+j.deadline:' · Ongoing');info.appendChild(t);info.appendChild(meta);a.appendChild(info);box.appendChild(a);});box.hidden=false;});}}catch(e){}})();</script>`;
}

const buildButton = (where: 'top' | 'bottom', title?: string) =>
  `<div class="btn-row" data-build="${where}">${where === 'bottom' && title ? `<strong>Ready to apply as ${esc(title)}?</strong>` : ''}<a class="cta" href="/builder">Build a CV for this role</a><span class="free">Free PDF &amp; Word download. No sign-up needed.</span></div>`;

/** Up to 3 CV formats that suit the role, with preview image, page count and price. */
function renderRelatedTemplates(pack: RolePack): string {
  const tpls = relatedTemplates(pack.title_en, pack.field);
  if (!tpls.length) return '';
  return `<h2>CV formats for this role</h2><ul class="tpls">${tpls
    .map(
      (t) =>
        `<li><a class="tpl" href="/templates/${esc(t.id)}"><img src="/templates/${esc(t.id)}/thumb.webp" alt="${esc(t.title.en)} preview" width="420" height="594" loading="lazy" decoding="async" /><strong>${esc(t.title.en)}</strong><span>${t.pages} ${t.pages === 1 ? 'page' : 'pages'} · BDT ${SINGLE_TEMPLATE_PRICE}</span></a></li>`,
    )
    .join('')}</ul><p><a href="/templates">See all CV templates</a></p>`;
}

export function renderRolePage(pack: RolePack, updatedAt: number): string {
  const url = `${SITE}/careers/${pack.slug}`;
  const title = pack.seo_title ?? `${pack.title_en} in Bangladesh | HereWeGrow`;
  const description = pack.seo_desc ?? (pack.summary.length > 155 ? `${pack.summary.slice(0, 152)}...` : pack.summary);
  const modified = new Date(updatedAt).toISOString();

  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      image: `${SITE}/og.jpg`,
      dateModified: modified,
      mainEntityOfPage: url,
      inLanguage: 'en',
      author: { '@type': 'Person', name: 'Daloyar Hassan Shishir', url: `${SITE}/about`, sameAs: ['https://www.dhshishir.com'] },
      publisher: { '@id': `${SITE}/#org` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'HereWeGrow', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Careers', item: `${SITE}/careers` },
        { '@type': 'ListItem', position: 3, name: pack.title_en, item: url },
      ],
    },
  ];
  if (pack.faq.length) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pack.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  const minSalary = parseFirstBdt(pack.salary.entry);
  const maxSalary = parseFirstBdt(pack.salary.senior);
  jsonLd.push({
    '@context': 'https://schema.org',
    '@type': 'Occupation',
    name: pack.title_en,
    description,
    occupationLocation: { '@type': 'Country', name: 'Bangladesh' },
    skills: pack.skills.map((k) => k.name).join(', '),
    ...(minSalary
      ? {
          estimatedSalary: {
            '@type': 'MonetaryAmountDistribution',
            name: 'base',
            currency: 'BDT',
            duration: 'P1M',
            minValue: minSalary,
            ...(maxSalary ? { maxValue: maxSalary } : {}),
          },
        }
      : {}),
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="index,follow,max-image-preview:large" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="HereWeGrow" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/og.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<style>${CSS}</style>
${jsonLd.map((d) => `<script type="application/ld+json">${ldJson(d)}</script>`).join('\n')}
</head>
<body>
${renderSiteHeader("/careers")}
<main>
${renderRoleBody(pack)}
</main>
${renderSiteFooter()}
<!-- hwg-career-v3 -->
</body>
</html>
`;
}
