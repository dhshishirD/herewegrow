import { describe, expect, it } from 'vitest';
import { renderRolePage } from '../server/careerPage';
import { validateRolePack } from '../server/rolePack';
import { loadAllPacks } from './careers';

const packs = loadAllPacks();
const pack = packs.find((p) => p.slug === 'accountant')!;
const html = renderRolePage(pack, Date.UTC(2026, 11, 1));
const all = JSON.stringify(pack);

describe('/careers/accountant targets the salary search', () => {
  it('has the approved title and a short description with the ranges and Bangla', () => {
    expect(pack.seo_title).toBe('Accountant Salary in Bangladesh 2026: By Level & Career');
    expect(pack.seo_desc!.length).toBeLessThanOrEqual(155);
    for (const s of ['15,000-30,000', '35,000-70,000', '80,000-150,000+', 'estimate', 'অ্যাকাউন্ট্যান্টের বেতন']) expect(pack.seo_desc).toContain(s);
  });

  it('shows a salary H1, and the monthly ranges in the first paragraph', () => {
    expect(html).toContain('<h1>Accountant Salary in Bangladesh (2026)</h1>');
    const first = html.slice(html.indexOf('</h1>')).match(/<p>(.*?)<\/p>/)![1];
    for (const s of ['15,000-30,000', '35,000-70,000', '80,000-150,000+', 'month', 'estimate']) expect(first).toContain(s);
  });

  it('links each salary example to the circular it came from', () => {
    for (const url of [
      'https://hotjobs.bdjobs.com/jobs/satataengi/satataengi.htm',
      'https://hotjobs1.bdjobs.com/taxsense-limited/taxsense1.html',
      'https://hotjobs1.bdjobs.com/dm-watch-limited/dmw33.html',
      'https://esdo.net.bd/erp/HR/PDF/VacancyAnnouncement/0710605082026141556.pdf',
    ]) expect(html).toContain(`href="${url}"`);
  });

  it('makes no claim it cannot show a source for', () => {
    expect(all).not.toMatch(/pay guides|real pay ranges|about BDT 90,000/i);
    expect(pack.body_md).toContain('least certain');
  });

  it('answers the Bangla salary question', () => {
    expect(pack.faq.some((f) => f.q.includes('অ্যাকাউন্ট্যান্টের বেতন কত'))).toBe(true);
  });
});

describe('optional seo_h1', () => {
  it('is left out of packs that do not set it, so other roles show no pending update', () => {
    const other = packs.find((p) => p.slug === 'nurse')!;
    expect('seo_h1' in other).toBe(false);
    expect(renderRolePage(other, 0)).toContain(`<h1>${other.title_en}</h1>`);
  });

  it('rejects an over-long value', () => {
    expect(validateRolePack({ ...pack, seo_h1: 'x'.repeat(121) }).ok).toBe(false);
  });
});
