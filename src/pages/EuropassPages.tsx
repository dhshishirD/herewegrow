import { useEffect } from 'react';
import { PageHead } from '../components/PageHead';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { BuildButton, ChoiceCards } from '../components/seo/Choices';
import { OwnPreview, TemplateImage } from '../components/seo/Previews';
import { HelperQuiz, HowStrip } from '../components/seo/Quiz';
import { StickyBar } from '../components/seo/StickyBar';
import {
  CHOICES_HEADING, EUROPASS_EXAMPLES, EUROPASS_PREVIEW, EUROPASS_WHATSAPP_HREF, HOW_HEADING, HOW_LABELS, PILLAR_FOLDED, QUIZ, QUIZ_HEADING, QUIZ_INTRO, WORD_FOLDED, europassChoices, quizResult,
  EUROPASS_AUTHOR, EUROPASS_BUILDER_HREF, EUROPASS_CHECKED, EUROPASS_HUB_PATH, EUROPASS_PILLAR_PATH, EUROPASS_PRICES, EUROPASS_PRIVACY,
  EUROPASS_SEO, EUROPASS_SOURCES, EUROPASS_UNOFFICIAL, EUROPASS_UPDATED, EUROPASS_WORD_PATH, HUB_CHOOSE, HUB_FAQ, HUB_INTRO,
  PILLAR_ANSWER, PILLAR_BLOCKS, PILLAR_EXTRA_LINKS, PILLAR_FAQ, PILLAR_INTRO, WORD_EXTRA_LINKS, WORD_ANSWER, WORD_BLOCKS, WORD_FAQ, europassHubTemplates, imageAlt,
  type HubTemplate,
} from '../../shared/europassPages';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import { track } from '../lib/track';

const A = LINK;
const KIND = 'europass';
const FAQ_HEADING = 'Questions about the Europass-style CV';
const crumbsFor = (path: string) =>
  path === EUROPASS_PILLAR_PATH ? []
  : path === EUROPASS_HUB_PATH ? [{ href: '/templates', label: { en: 'Templates', bn: 'টেমপ্লেট' } }]
  : [{ href: EUROPASS_PILLAR_PATH, label: { en: 'Europass CV', bn: 'ইউরোপাস সিভি' } }];

const Foot_ = ({ sources }: { sources?: boolean }) => (
  <Foot sources={sources ? EUROPASS_SOURCES : undefined} updated={EUROPASS_UPDATED} checked={EUROPASS_CHECKED} author={EUROPASS_AUTHOR} lines={[EUROPASS_PRIVACY, EUROPASS_UNOFFICIAL]} />
);

const Cards = ({ wordHref, where }: { wordHref: string; where: string }) => (
  <ChoiceCards choices={europassChoices(wordHref)} heading={CHOICES_HEADING} kind={KIND} where={where} whatsappHref={EUROPASS_WHATSAPP_HREF} />
);

function Preview({ t, eager, full }: { t: HubTemplate; eager?: boolean; full?: boolean }) {
  return <TemplateImage src={full ? t.full : t.thumb} w={full ? t.fullW : t.w} h={full ? t.fullH : t.h} alt={imageAlt(t)} eager={eager} />;
}

const Sticky = ({ secondary }: { secondary: { label: string; href: string } }) => (
  <StickyBar heroId="hero-choices" primary={{ href: EUROPASS_BUILDER_HREF }} secondary={secondary} kind={KIND} />
);

function useSeo(path: keyof typeof EUROPASS_SEO) {
  const s = EUROPASS_SEO[path];
  useEffect(() => setPageMeta(s.title, s.description, path), [s, path]);
  return s;
}

export function EuropassPillarPage() {
  const s = useSeo(EUROPASS_PILLAR_PATH);
  const how = PILLAR_BLOCKS.find((b) => b.id === 'how')!;
  return (
    <>
      <PageHead crumbs={crumbsFor(EUROPASS_PILLAR_PATH)} title={s.h1} intro={<><p className="text-base font-medium text-ink sm:text-lg">{PILLAR_ANSWER}</p><p className="mt-4 flex flex-wrap gap-2"><Link href={EUROPASS_BUILDER_HREF} onClick={() => track('abroad_cta_click', { kind: 'europass', where: 'hero_top' })} className="btn btn-primary min-h-[48px]">Build free now</Link><a href="#choose-path" className="btn btn-quiet min-h-[48px] bg-white">Other options</a></p></>} />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="max-w-3xl space-y-6">
            <div id="hero-choices"><Cards wordHref={EUROPASS_WORD_PATH} where="hero" /></div>
            {PILLAR_INTRO.map((x) => <p key={x} className="text-base leading-relaxed">{x}</p>)}
          </div>
          <OwnPreview p={EUROPASS_PREVIEW} eager />
        </div>
        <HowStrip b={how} heading={HOW_HEADING} labels={HOW_LABELS} />
        <section id="europass-examples" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-ink sm:text-2xl">Standard &amp; Modern Europass-Style CV Examples (ইউরোপাস সিভি ফরমেট ও স্যাম্পল)</h2>
              <p className="mt-1 text-sm text-muted">Four clean, ready-to-use layouts (sample data, no EU logo). Pick the format that fits your goal and customize it free.</p>
            </div>
            <Link href={EUROPASS_HUB_PATH} className={A}>View all Word templates →</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EUROPASS_EXAMPLES.map((ex) => (
              <article key={ex.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
                <div className="border-b border-line bg-mist/40 p-2">
                  <img src={ex.src} width={ex.w} height={ex.h} alt={ex.alt} loading="lazy" decoding="async" className="w-full h-auto rounded-lg border border-line/70" />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-leaf/10 px-2.5 py-0.5 text-xs font-semibold text-leaf-dark">{ex.badge}</span>
                    <h3 className="text-base font-bold leading-snug text-ink">{ex.title}</h3>
                    <p className="text-xs leading-relaxed text-muted">{ex.bestFor}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-line/70 pt-2.5 text-xs">
                    <a href={ex.docx} download onClick={() => track('abroad_cta_click', { kind: 'europass_docx', where: `example_${ex.id}` })} className="font-semibold text-ink hover:text-leaf hover:underline">Word (.docx) ↓</a>
                    <Link href={EUROPASS_BUILDER_HREF} onClick={() => track('abroad_cta_click', { kind: 'europass', where: `example_${ex.id}` })} className="font-semibold text-leaf hover:underline">Build free →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
        <HelperQuiz id="do-i-need" heading={QUIZ_HEADING} intro={QUIZ_INTRO} questions={QUIZ} resolve={quizResult} />
        {PILLAR_BLOCKS.map((b) => <BlockView key={b.id} b={b} folded={PILLAR_FOLDED} skip="how" />)}
        <section className="max-w-3xl space-y-3">
          <BuildButton href={EUROPASS_BUILDER_HREF} kind={KIND} where="after_how" />
          <p className="leading-loose"><Link href="/tools/cv-checker" className={A}>Free CV checker</Link> · <Link href={EUROPASS_HUB_PATH} className={A}>All Europass-style templates</Link> · <Link href={EUROPASS_WORD_PATH} className={A}>Word template</Link> · <Link href="/services" className={A}>CV writing service</Link> · <Link href="/pro" className={A}>Pro</Link>{PILLAR_EXTRA_LINKS.map((l) => <span key={l.href}> · <Link href={l.href} className={A}>{l.text}</Link></span>)}</p>
        </section>
        <FaqView items={PILLAR_FAQ} heading={FAQ_HEADING} />
        <Foot_ />
      </div>
      <Sticky secondary={{ label: 'Word template', href: EUROPASS_WORD_PATH }} />
    </>
  );
}

export function EuropassHubPage() {
  const s = useSeo(EUROPASS_HUB_PATH);
  const tpls = europassHubTemplates();
  return (
    <>
      <PageHead crumbs={crumbsFor(EUROPASS_HUB_PATH)} title={s.h1} intro={<p>{HUB_INTRO}</p>} />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <div id="hero-choices" className="max-w-3xl"><Cards wordHref="#templates" where="hub" /></div>
        <p className="flex flex-wrap gap-3">
          <Link href={EUROPASS_PILLAR_PATH} className="btn btn-quiet min-h-[44px]">Europass CV guide</Link>
          <Link href={EUROPASS_WORD_PATH} className="btn btn-quiet min-h-[44px]">Word template details</Link>
        </p>
        <ul id="templates" className="grid scroll-mt-24 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tpls.map((t, i) => (
            <li key={t.id} className="space-y-3">
              <Link href={t.path}><Preview t={t} eager={i === 0} /></Link>
              <div>
                <h3 className="font-semibold"><Link href={t.path} className="hover:text-leaf">{t.name}</Link></h3>
                <p className="text-sm text-muted">{t.pages} {t.pages === 1 ? 'page' : 'pages'}, {t.color.toLowerCase()}. Word template {EUROPASS_PRICES.single}.</p>
              </div>
            </li>
          ))}
        </ul>
        <section id="choose" className="max-w-3xl">
          <h2 className="text-2xl sm:text-3xl">How to choose a Europass-style template</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">{HUB_CHOOSE.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <FaqView items={HUB_FAQ} heading={FAQ_HEADING} />
        <p className="max-w-3xl"><Link href="/templates" className={A}>All CV templates</Link> · <Link href="/tools/cv-checker" className={A}>Free CV checker</Link> · <Link href="/pro" className={A}>Pro</Link></p>
        <Foot_ />
      </div>
      <Sticky secondary={{ label: 'Templates', href: '#templates' }} />
    </>
  );
}

export function EuropassWordPage() {
  const s = useSeo(EUROPASS_WORD_PATH);
  const tpls = europassHubTemplates().slice(0, 5);
  return (
    <>
      <PageHead crumbs={crumbsFor(EUROPASS_WORD_PATH)} title={s.h1} intro={<p className="font-medium text-ink">{WORD_ANSWER}</p>} />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <div id="hero-choices" className="max-w-3xl"><Cards wordHref="#templates" where="word" /></div>
        <p className="flex flex-wrap gap-3">
          <Link href={EUROPASS_PILLAR_PATH} className="btn btn-quiet min-h-[44px]">Europass CV guide</Link>
          <Link href={EUROPASS_HUB_PATH} className="btn btn-quiet min-h-[44px]">All Europass-style templates</Link>
        </p>
        <ul id="templates" className="grid scroll-mt-24 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tpls.map((t, i) => (
            <li key={t.id} className="space-y-2">
              <Link href={t.path}><Preview t={t} eager={i === 0} full /></Link>
              <p><Link href={t.path} className={A}>{t.color}, {t.pages} {t.pages === 1 ? 'page' : 'pages'}</Link></p>
            </li>
          ))}
        </ul>
        {WORD_BLOCKS.map((b) => <BlockView key={b.id} b={b} folded={WORD_FOLDED} />)}
        <FaqView items={WORD_FAQ} heading={FAQ_HEADING} />
        <p className="max-w-3xl"><Link href="/templates" className={A}>All CV templates</Link> · <Link href="/tools/cv-checker" className={A}>Free CV checker</Link> · <Link href="/pro" className={A}>Pro</Link>{WORD_EXTRA_LINKS.map((l) => <span key={l.href}> · <Link href={l.href} className={A}>{l.text}</Link></span>)}</p>
        <Foot_ />
      </div>
      <Sticky secondary={{ label: 'Templates', href: '#templates' }} />
    </>
  );
}
