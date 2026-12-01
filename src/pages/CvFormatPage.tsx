import { useEffect } from 'react';
import { PageHead } from '../components/PageHead';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import {
  CV_FORMAT_ANSWER, CV_FORMAT_AUTHOR, CV_FORMAT_CHECKED, CV_FORMAT_FAQ, CV_FORMAT_FAQ_HEADING, CV_FORMAT_FREE, CV_FORMAT_GALLERY_HEADING, CV_FORMAT_GALLERY_LINKS, CV_FORMAT_GALLERY_NOTE, CV_FORMAT_LINKS, CV_FORMAT_LINKS_HEADING, CV_FORMAT_NOTE, CV_FORMAT_PATH, CV_FORMAT_SEO, CV_FORMAT_SOURCES, CV_FORMAT_TOC_HEADING, CV_FORMAT_UPDATED, CV_FORMAT_WRITE_LINK,
  cvFormatGallery, cvFormatSections, cvFormatToc, type Piece, type SampleCv,
} from '../../shared/cvFormatPage';
import { FREE_BUTTON, freeDownloadUrl } from '../../shared/freeTemplates';

function SampleCvView({ c }: { c: SampleCv }) {
  return (
    <section id={c.id} className="max-w-3xl">
      <h2 className="text-2xl sm:text-3xl">{c.h2}</h2>
      <p className="mt-3 text-base leading-relaxed">{c.intro}</p>
      <div className="mt-3 rounded-xl border border-line bg-white p-4 text-base sm:p-6">
        <p className="rounded-md bg-paper px-3 py-2 text-sm font-semibold text-muted">{c.label}</p>
        <h3 className="mt-4 text-xl font-bold">{c.name}</h3>
        <p className="text-muted">{c.contact}</p>
        {c.sections.map((sec) => (
          <div key={sec.h} className="mt-4">
            <h4 className="border-b border-line pb-1 text-sm font-bold uppercase tracking-wide text-ink">{sec.h}</h4>
            {sec.entries.map((e, i) => (
              <div key={i} className="mt-2">
                {e.head && <p className="font-semibold">{e.head}</p>}
                {e.lines?.map((l) => <p key={l}>{l}</p>)}
                {e.bullets && <ul className="mt-1 list-disc space-y-1 pl-5">{e.bullets.map((x) => <li key={x}>{x}</li>)}</ul>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

const Pieces = ({ list }: { list: Piece[] }) => (
  <>{list.map((x, i) => (typeof x === 'string' ? x : 'code' in x ? <code key={i} className="rounded bg-mist px-1 text-[0.95em] break-all">{x.code}</code> : <Link key={i} href={x.href} className={LINK}>{x.text}</Link>))}</>
);

/** The free Word downloads. The download buttons are plain links, so the browser saves the file directly. */
function FreeDownloads() {
  const f = CV_FORMAT_FREE;
  return (
    <section id={f.id} className="scroll-mt-24 space-y-4">
      <h2 className="max-w-3xl text-2xl sm:text-3xl">{f.h2}</h2>
      <p className="max-w-3xl leading-relaxed">{f.intro}</p>
      <ul className="grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-3">
        {f.cards.map((c) => (
          <li key={c.id} className="mx-auto flex w-full max-w-xs flex-col rounded-xl border border-line bg-white p-3">
            <Link href={`/templates/${c.id}`} className="block">
              <img src={`/templates/${c.id}/thumb.webp`} alt={c.alt} width={420} height={544} loading="lazy" decoding="async" className="aspect-[420/544] w-full rounded object-cover object-top ring-1 ring-line" />
            </Link>
            <p className="mt-2 grow font-semibold leading-snug">{c.title}</p>
            <a href={freeDownloadUrl(c.id, CV_FORMAT_PATH)} rel="nofollow" className="btn btn-primary mt-3 w-full !px-3 text-center text-sm">{FREE_BUTTON.bn}</a>
            <Link href={`/templates/${c.id}`} className={`${LINK} mt-2 text-center text-sm`}>{f.templateLinkText}</Link>
          </li>
        ))}
      </ul>
      <h3 className="text-xl font-semibold">{f.pickHeading}</h3>
      <div className="max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-sm">
          <thead><tr>{f.table.head.map((h) => <th key={h} className="border border-line bg-mist p-2 text-left">{h}</th>)}</tr></thead>
          <tbody>{f.table.rows.map((r) => <tr key={r[0]}>{r.map((x, i) => <td key={i} className="border border-line bg-white p-2 align-top">{x}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="max-w-3xl"><strong>{f.cautionLead}</strong> {f.caution}</p>
      <h3 className="text-xl font-semibold">{f.editHeading}</h3>
      <ol className="max-w-3xl list-decimal space-y-1.5 pl-5">{f.steps.map((x) => <li key={x.lead}><strong>{x.lead}</strong> {x.text}</li>)}</ol>
      <h3 className="text-xl font-semibold">{f.mobileHeading}</h3>
      <p className="max-w-3xl leading-relaxed"><Pieces list={f.mobile} /></p>
      <h3 className="text-xl font-semibold">{f.changeHeading}</h3>
      <ul className="max-w-3xl list-disc space-y-1.5 pl-5">{f.change.map((x, i) => <li key={i}><Pieces list={x} /></li>)}</ul>
      <p className="max-w-3xl"><Pieces list={f.help} /></p>
    </section>
  );
}

function Gallery() {
  return (
    <div className="mt-5">
      <h3 className="text-xl font-semibold">{CV_FORMAT_GALLERY_HEADING}</h3>
      <p className="mt-1 text-base text-muted">{CV_FORMAT_GALLERY_NOTE}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cvFormatGallery().map((g) => (
          <li key={g.id}>
            <Link href={g.href} className="block rounded-lg border border-line bg-white p-1.5 hover:border-leaf">
              <img src={g.img} alt={g.alt} width={420} height={544} loading="lazy" decoding="async" className="aspect-[420/544] w-full rounded object-cover object-top" />
              <span className="mt-1.5 block text-sm font-semibold leading-snug">{g.label}</span>
              <span className="block text-xs text-muted">{g.kind}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-base">{CV_FORMAT_GALLERY_LINKS.map((l) => <Link key={l.href} href={l.href} className={LINK}>{l.text}</Link>)}</p>
    </div>
  );
}

/** /cv-format-bd. Same copy as the prerendered HTML (shared/cvFormatHtml.ts). */
export function CvFormatPage() {
  useEffect(() => setPageMeta(CV_FORMAT_SEO.title, CV_FORMAT_SEO.description, CV_FORMAT_PATH), []);
  return (
    <>
      <PageHead crumbs={[]} title={CV_FORMAT_SEO.h1} intro={<p className="text-base font-medium text-ink sm:text-lg">{CV_FORMAT_ANSWER}</p>} />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <FreeDownloads />
        <div className="max-w-3xl space-y-10">
          <nav id="toc" aria-label={CV_FORMAT_TOC_HEADING} className="rounded-xl border border-line bg-white p-4 sm:p-5">
            <p className="font-semibold">{CV_FORMAT_TOC_HEADING}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">{cvFormatToc().map((t) => <li key={t.id}><a href={`#${t.id}`} className={LINK}>{t.text}</a></li>)}</ol>
          </nav>
          <p className="text-base">{CV_FORMAT_WRITE_LINK.lead} <Link href={CV_FORMAT_WRITE_LINK.href} className={LINK}>{CV_FORMAT_WRITE_LINK.text}</Link></p>
          {cvFormatSections().map((x) => (x.kind === 'sample' ? <SampleCvView key={x.s.id} c={x.s} /> : x.gallery ? (
            <div key={x.b.id}><BlockView b={x.b} /><div className="max-w-3xl"><Gallery /></div></div>
          ) : <BlockView key={x.b.id} b={x.b} />))}
          <FaqView items={CV_FORMAT_FAQ} heading={CV_FORMAT_FAQ_HEADING} />
          <section id="more">
            <h2 className="text-2xl sm:text-3xl">{CV_FORMAT_LINKS_HEADING}</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {CV_FORMAT_LINKS.map((l) => <li key={l.href}><Link href={l.href} className={LINK}>{l.text}</Link></li>)}
            </ul>
          </section>
        </div>
        <Foot sources={CV_FORMAT_SOURCES} updated={CV_FORMAT_UPDATED} checked={CV_FORMAT_CHECKED} author={CV_FORMAT_AUTHOR} lines={[CV_FORMAT_NOTE]} />
      </div>
    </>
  );
}
