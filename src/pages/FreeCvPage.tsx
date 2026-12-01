import { useEffect } from 'react';
import { PageHead } from '../components/PageHead';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import { track } from '../lib/track';
import {
  FREE_CV_AUTHOR, FREE_CV_BLOCKS, FREE_CV_FAQ, FREE_CV_FORMATS, FREE_CV_LABELS, FREE_CV_LINKS, FREE_CV_LINKS_HEADING,
  FREE_CV_PAGE, FREE_CV_PATH, FREE_CV_UPDATED, freeCvFiles, imageLabel, pagesLabel,
} from '../../shared/freeCvPage';

/** /free-cv-template. Same copy as the prerendered HTML (shared/freeCvHtml.ts). Files are static, in public/free-cv/. */
export function FreeCvPage() {
  useEffect(() => {
    setPageMeta(FREE_CV_PAGE.title, FREE_CV_PAGE.description, FREE_CV_PATH);
  }, []);
  const count = (format: string, file: string) => () => track('free_cv_download', { format, file });
  return (
    <>
      <PageHead crumbs={[]} title={FREE_CV_PAGE.h1} intro={<p className="text-base font-medium text-ink sm:text-lg">{FREE_CV_PAGE.answer}</p>} />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <nav aria-labelledby="jump">
          <h2 id="jump" className="text-xl sm:text-2xl">{FREE_CV_PAGE.jumpHeading}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {FREE_CV_FORMATS.map((f) => <li key={f.slug}><a href={`#${f.slug}`} className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-leaf hover:bg-mist">{f.name}</a></li>)}
          </ul>
        </nav>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {FREE_CV_FORMATS.map((f, i) => {
            const files = freeCvFiles(f);
            return (
              <li key={f.slug} id={f.slug} className="flex scroll-mt-24 flex-col rounded-xl border border-line bg-white p-3">
                <a href={files.images[0]} target="_blank" rel="noopener">
                  <img src={files.previews[0]} alt={f.alt} width={600} height={849} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" className="h-auto w-full rounded-lg border border-line" />
                </a>
                <h2 className="mt-3 text-lg leading-snug">{f.name}<span lang="bn" className="mt-0.5 block text-sm font-normal text-muted">{f.bn}</span></h2>
                <p className="mt-2 text-sm font-semibold">{pagesLabel(f.pages)}</p>
                <p className="mt-1 flex-1 text-sm text-muted">{f.bestFor}</p>
                <a className="btn btn-primary mt-3 w-full" href={files.docx} download onClick={count(f.slug, 'docx')}>{FREE_CV_LABELS.docx}</a>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a className="btn flex-1 border border-line bg-white !px-3 text-sm" href={files.pdf} download onClick={count(f.slug, 'pdf')}>{FREE_CV_LABELS.pdf}</a>
                  {files.images.map((u, n) => <a key={u} className="btn flex-1 border border-line bg-white !px-3 text-sm" href={u} download onClick={count(f.slug, 'image')}>{imageLabel(f.pages, n)}</a>)}
                </div>
              </li>
            );
          })}
        </ul>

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
