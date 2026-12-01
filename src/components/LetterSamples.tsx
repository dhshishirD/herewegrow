import { useEffect, useState } from 'react';
import { useLang } from '../lib/lang';
import { downloadLetterDocx } from '../lib/letterDocx';
import { LETTER_SAMPLES } from '../lib/letterSamples';
import { track } from '../lib/track';

/** Ready sample letters: read the preview on the page, download the one you want as a Word file. */
export function LetterSamples() {
  const { t } = useLang();
  const [open, setOpen] = useState(LETTER_SAMPLES[0].id);
  const cur = LETTER_SAMPLES.find((x) => x.id === open) ?? LETTER_SAMPLES[0];
  useEffect(() => {
    const h = (e: Event) => { const id = (e as CustomEvent<string>).detail; if (LETTER_SAMPLES.some((x) => x.id === id)) setOpen(id); };
    window.addEventListener('letter-sample', h);
    return () => window.removeEventListener('letter-sample', h);
  }, []);
  return (
    <section id="samples" className="scroll-mt-4 border-t border-line" aria-labelledby="samples-h">
      <div className="wrap py-12">
        <h2 id="samples-h" className="text-3xl">{t({ en: 'Sample application letters (preview and Word download)', bn: 'আবেদনপত্রের নমুনা (প্রিভিউ ও Word ডাউনলোড)' })}</h2>
        <p className="mt-3 max-w-3xl text-muted">{t({ en: 'All names and details are made up. Replace them with your own and follow the wording of the real circular.', bn: 'সব নাম ও তথ্য কাল্পনিক। নিজের তথ্য বসান এবং আসল বিজ্ঞপ্তির ভাষা মেনে চলুন।' })}</p>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist">
          {LETTER_SAMPLES.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === cur.id} onClick={() => setOpen(x.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${x.id === cur.id ? 'bg-leaf text-white ring-leaf' : 'bg-white ring-line hover:ring-leaf'}`}>
              {t(x.label)}
            </button>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-muted">{t(cur.note)}</p>
        {cur.subject && <p className="mt-2 font-semibold">{t(cur.subject)}</p>}
        <pre className="mt-4 max-w-3xl overflow-x-auto whitespace-pre-wrap rounded-2xl bg-white p-6 font-sans leading-relaxed ring-1 ring-line">{cur.text}</pre>
        <button type="button" className="btn btn-primary mt-4"
          onClick={async () => { await downloadLetterDocx(cur.text, cur.input.lang, `sample-${cur.id}.docx`); track('letter_sample_word'); }}>
          {t({ en: 'Download this sample as Word', bn: 'এই নমুনা Word-এ নামান' })}
        </button>
      </div>
    </section>
  );
}
