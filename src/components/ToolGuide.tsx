import { num, useLang } from '../lib/lang';
import { Link } from '../lib/router';
import { TOOLS_GUIDE_UPDATED_LABEL, type ToolGuideData } from '../../shared/toolsSeo';

/** Written guide under a tool: the plain answer, steps, what it checks, limits, questions. Same words as the prerendered HTML. */
export function ToolGuide({ guide }: { guide: ToolGuideData }) {
  const { t, lang } = useLang();
  return (
    <div className="border-t border-line bg-mist">
      <div className="wrap grid gap-12 py-12">
        <section aria-labelledby="tg-answer">
          <h2 id="tg-answer" className="text-3xl">{t({ en: 'Short answer', bn: 'সংক্ষিপ্ত উত্তর' })}</h2>
          <p className="mt-4 max-w-3xl text-lg text-muted">{t(guide.answer)}</p>
        </section>
        <section aria-labelledby="tg-how">
          <h2 id="tg-how" className="text-3xl">{t(guide.stepsHeading)}</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-2">
            {guide.steps.map((s, i) => (
              <li key={s.title.en} className="rounded-2xl bg-white p-5 ring-1 ring-line">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf text-sm font-bold text-white">{num(i + 1, lang)}</span>
                <p className="mt-3 font-display text-lg font-semibold">{t(s.title)}</p>
                <p className="mt-1 text-muted">{t(s.body)}</p>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="tg-list">
          <h2 id="tg-list" className="text-3xl">{t(guide.listHeading)}</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-6 text-muted">{guide.list.map((x) => <li key={x.en}>{t(x)}</li>)}</ul>
        </section>
        <section aria-labelledby="tg-tips">
          <h2 id="tg-tips" className="text-3xl">{t(guide.tipsHeading)}</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-6 text-muted">{guide.tips.map((x) => <li key={x.en}>{t(x)}</li>)}</ul>
        </section>
        <section aria-labelledby="tg-faq">
          <h2 id="tg-faq" className="text-3xl">{t({ en: 'Questions and answers', bn: 'প্রশ্ন ও উত্তর' })}</h2>
          <div className="mt-6 max-w-3xl space-y-3">
            {guide.faq.map((f) => (
              <details key={f.q.en} className="group rounded-2xl bg-white p-5 ring-1 ring-line">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">{t(f.q)}</summary>
                <p className="mt-2 text-muted">{t(f.a)}</p>
              </details>
            ))}
          </div>
        </section>
        <section aria-labelledby="tg-next">
          <h2 id="tg-next" className="text-3xl">{t({ en: 'Related', bn: 'আরও দেখুন' })}</h2>
          <ul className="mt-4 space-y-2">
            {guide.related.map((l) => (
              <li key={l.href}><Link href={l.href} className="font-semibold text-leaf underline underline-offset-4">{t(l.label)}</Link></li>
            ))}
          </ul>
        </section>
        <p className="text-sm text-muted">{t({ en: `Last updated ${TOOLS_GUIDE_UPDATED_LABEL.en}.`, bn: `সর্বশেষ হালনাগাদ ${TOOLS_GUIDE_UPDATED_LABEL.bn}।` })}</p>
      </div>
    </div>
  );
}
