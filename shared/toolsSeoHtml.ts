// Static HTML and structured data for the tools hub and the four tool guides (scripts/seo.ts).
import { esc } from './pageHtml';
import { HUB_CHOOSER, HUB_CHOOSER_HEADING, HUB_FAQ, HUB_INTRO, TOOLS_GUIDE_UPDATED_LABEL, type ToolGuideData } from './toolsSeo';

const link = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`;
const faqLd = (faq: { q: { en: string }; a: { en: string } }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })),
});

export function toolGuideBody(h1: string, lead: string, g: ToolGuideData): string {
  return `<h1>${esc(h1)}</h1><p>${esc(lead)}</p><h2>সংক্ষিপ্ত উত্তর</h2><p>${esc(g.answer.bn)}</p><h2>${esc(g.stepsHeading.bn)}</h2><ol>${g.steps.map((x) => `<li><strong>${esc(x.title.bn)}</strong> ${esc(x.body.bn)}</li>`).join('')}</ol><h2>${esc(g.listHeading.bn)}</h2><ul>${g.list.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>${esc(g.tipsHeading.bn)}</h2><ul>${g.tips.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>প্রশ্ন ও উত্তর</h2><ul>${g.faq.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><h2>আরও দেখুন</h2><ul>${g.related.map((l) => `<li>${link(l.href, l.label.bn)}</li>`).join('')}</ul><p>সর্বশেষ হালনাগাদ ${TOOLS_GUIDE_UPDATED_LABEL.bn}।</p>`;
}

export const toolGuideLd = (g: ToolGuideData) => faqLd(g.faq);

export function hubBody(items: { href: string; name: string; body: string; guide?: { href: string; label: string } }[]): string {
  return `<h1>চাকরিপ্রার্থীদের জন্য ফ্রি টুলস</h1><p>${esc(HUB_INTRO.bn)}</p><h2>সব ফ্রি টুল</h2><ul>${items.map((x) => `<li>${link(x.href, x.name)}: ${esc(x.body)}</li>`).join('')}</ul><h2>টুলের সাথে পড়ার গাইড</h2><ul>${items.filter((x) => x.guide).map((x) => `<li>${link(x.guide!.href, x.guide!.label)} · ${esc(x.name)}</li>`).join('')}</ul><h2>${esc(HUB_CHOOSER_HEADING.bn)}</h2><ul>${HUB_CHOOSER.map((x) => `<li>${esc(x.need.bn)}: ${link(x.href, x.tool.bn)}</li>`).join('')}</ul><h2>প্রশ্ন ও উত্তর</h2><ul>${HUB_FAQ.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><p>সর্বশেষ হালনাগাদ ${TOOLS_GUIDE_UPDATED_LABEL.bn}।</p>`;
}
export const hubFaqLd = () => faqLd(HUB_FAQ);
