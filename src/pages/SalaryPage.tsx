import { useEffect } from 'react';
import { PageHead } from '../components/PageHead';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import {
  SALARY_ANSWER, SALARY_AUTHOR, SALARY_BLOCKS, SALARY_CHECKED, SALARY_FAQ, SALARY_FAQ_HEADING, SALARY_LINKS, SALARY_LINKS_HEADING, SALARY_NOTE, SALARY_PATH,
  SALARY_SEO, SALARY_SOURCES, SALARY_UPDATED,
} from '../../shared/salaryPage';

/** /top-companies-salary-bangladesh. Same copy as the prerendered HTML (shared/salaryHtml.ts). */
export function SalaryPage() {
  useEffect(() => setPageMeta(SALARY_SEO.title, SALARY_SEO.description, SALARY_PATH), []);
  return (
    <>
      <PageHead crumbs={[]} title={SALARY_SEO.h1} intro={<p className="text-base font-medium text-ink sm:text-lg">{SALARY_ANSWER}</p>} />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <div className="max-w-3xl space-y-10">
          {SALARY_BLOCKS.map((b) => <BlockView key={b.id} b={b} />)}
          <FaqView items={SALARY_FAQ} heading={SALARY_FAQ_HEADING} />
          <section id="more">
            <h2 className="text-2xl sm:text-3xl">{SALARY_LINKS_HEADING}</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {SALARY_LINKS.map((l) => <li key={l.href}><Link href={l.href} className={LINK}>{l.text}</Link></li>)}
            </ul>
          </section>
        </div>
        <Foot sources={SALARY_SOURCES} updated={SALARY_UPDATED} checked={SALARY_CHECKED} author={SALARY_AUTHOR} lines={[SALARY_NOTE]} />
      </div>
    </>
  );
}
