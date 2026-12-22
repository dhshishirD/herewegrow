import { useEffect } from 'react';
import { PageHead } from '../components/PageHead';
import { CareerServiceCard } from '../components/CareerServiceCard';
import { ShareBar } from '../components/ShareBar';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { useCounters } from '../lib/counters';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import { track } from '../lib/track';
import {
  FREE_CV_AUTHOR, FREE_CV_BLOCKS, FREE_CV_FAQ, FREE_CV_FORMATS, FREE_CV_GROUPS, FREE_CV_LABELS, FREE_CV_LINKS, FREE_CV_LINKS_HEADING,
  FREE_CV_PAGE, FREE_CV_PATH, FREE_CV_UPDATED, freeCvFiles, imageLabel, pagesLabel, type FreeCvFormat,
} from '../../shared/freeCvPage';

const CHIP = 'inline-flex min-h-[44px] items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-leaf hover:bg-mist';
const count = (format: string, file: string) => () => track('free_cv_download', { format, file });

function Card({ f, eager, dlCount }: { f: FreeCvFormat; eager: boolean; dlCount: number }) {
  const files = freeCvFiles(f);
  return (
    <li id={f.slug} className="flex scroll-mt-24 flex-col rounded-xl border border-line bg-white p-3">
      <a href={files.images[0]} target="_blank" rel="noopener">
        <img src={files.previews[0]} alt={f.alt} width={600} height={849} loading={eager ? 'eager' : 'lazy'} decoding="async" className="h-auto w-full rounded-lg border border-line" />
      </a>
      <h3 className="mt-3 text-lg leading-snug">{f.name}<span lang="bn" className="mt-0.5 block text-sm font-normal text-muted">{f.bn}</span></h3>
      <p className="mt-2 flex items-center justify-between gap-2 text-sm font-semibold">
        <span>{pagesLabel(f.pages)}</span>
        {dlCount > 0 && <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-leaf">{dlCount.toLocaleString()} downloads</span>}
      </p>
      <p className="mt-1 flex-1 text-sm text-muted">{f.bestFor}</p>
      <a className="btn btn-primary mt-3 w-full" href={files.docx} download onClick={count(f.slug, 'docx')}>{FREE_CV_LABELS.docx}</a>
      <div className="mt-2 flex flex-wrap gap-2">
        <a className="btn flex-1 border border-line bg-white !px-3 text-sm" href={files.pdf} download onClick={count(f.slug, 'pdf')}>{FREE_CV_LABELS.pdf}</a>
        {files.images.map((u, n) => <a key={u} className="btn flex-1 border border-line bg-white !px-3 text-sm" href={u} download onClick={count(f.slug, 'image')}>{imageLabel(f.pages, n)}</a>)}
      </div>
    </li>
  );
}

/** /free-cv-template. Same copy as the prerendered HTML (shared/freeCvHtml.ts). Files are static, in public/free-cv/. */
export function FreeCvPage() {
  const counters = useCounters({ keys: ['view:/free-cv-template'], prefix: 'dl:free-cv:' });
  const views = counters['view:/free-cv-template'] ?? 0;
  useEffect(() => {
    setPageMeta(FREE_CV_PAGE.title, FREE_CV_PAGE.description, FREE_CV_PATH);
    // A link such as #driver-cv-format opens the page before React has drawn it, so jump again once it has.
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);
  return (
    <>
      <PageHead
        crumbs={[]}
        title={FREE_CV_PAGE.h1}
        intro={
          <div className="space-y-3">
            <p className="text-base font-medium text-ink sm:text-lg">{FREE_CV_PAGE.answer}</p>
            {views > 0 && <p className="text-sm font-semibold text-leaf">{views.toLocaleString()} জন দেখেছেন</p>}
          </div>
        }
      />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <ShareBar title={FREE_CV_PAGE.h1} path={FREE_CV_PATH} />
        <nav aria-labelledby="jump">
          <h2 id="jump" className="text-xl sm:text-2xl">{FREE_CV_PAGE.jumpHeading}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {FREE_CV_GROUPS.map((g) => <li key={g.id}><a href={`#${g.id}`} className={`${CHIP} !border-leaf !bg-leaf !text-white`}>{g.nav}</a></li>)}
            {FREE_CV_FORMATS.map((f) => <li key={f.slug} className="hidden sm:block"><a href={`#${f.slug}`} className={CHIP}>{f.name}</a></li>)}
          </ul>
        </nav>

        {FREE_CV_GROUPS.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-24">
            <h2 id={`${g.id}-h`} className="text-2xl sm:text-3xl">{g.h2}</h2>
            <p className="mt-2 max-w-3xl text-muted">{g.intro}</p>
            <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {FREE_CV_FORMATS.filter((f) => f.group === g.id).map((f) => (
                <Card key={f.slug} f={f} eager={FREE_CV_FORMATS.indexOf(f) < 2} dlCount={counters[`dl:free-cv:${f.slug}`] ?? 0} />
              ))}
            </ul>
          </section>
        ))}

        <CareerServiceCard context="Free CV Templates (16 Formats)" where="free_cv" />

        <div className="max-w-3xl space-y-10">
          {FREE_CV_BLOCKS.map((b) => <BlockView key={b.id} b={b} />)}
          <FaqView items={FREE_CV_FAQ} heading={FREE_CV_PAGE.faqHeading} />
          <section id="license">
            <h2 className="text-2xl sm:text-3xl">ব্যবহারের শর্ত</h2>
            <p className="mt-3">{FREE_CV_PAGE.license}</p>
          </section>
          <section id="more">
            <h2 className="text-2xl sm:text-3xl">{FREE_CV_LINKS_HEADING}</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {FREE_CV_LINKS.map((k) => <li key={k.href}><Link href={k.href} className={LINK}>{k.text}</Link></li>)}
            </ul>
          </section>
        </div>
        <Foot updated={FREE_CV_UPDATED} checked={FREE_CV_UPDATED} author={FREE_CV_AUTHOR} lines={[FREE_CV_PAGE.note]} />
      </div>
    </>
  );
}
