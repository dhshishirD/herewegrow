import { useLang } from '../lib/lang';

/** Prominent one-click example above a tool, so visitors see a real result before they type anything. */
export function ExampleStrip({ text, button, onRun }: { text: { en: string; bn: string }; button: { en: string; bn: string }; onRun: () => void }) {
  const { t } = useLang();
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-leaf-soft px-5 py-4">
      <p className="min-w-[14rem] flex-1 font-semibold text-leaf-dark">{t(text)}</p>
      <button type="button" className="btn btn-primary" onClick={onRun}>{t(button)}</button>
    </div>
  );
}

/** Shown above a result that came from the built-in example, so nobody mistakes it for their own. */
export function ExampleNote({ onClear }: { onClear: () => void }) {
  const { t } = useLang();
  return (
    <div role="note" className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-gold bg-gold-soft px-4 py-3 text-sm">
      <span className="flex-1 font-semibold">{t({ en: 'This is an example result with made-up details. Add your own to see yours.', bn: 'এটি কাল্পনিক তথ্যের উদাহরণ ফল। নিজেরটা দেখতে আপনার তথ্য দিন।' })}</span>
      <button type="button" className="font-semibold text-leaf underline underline-offset-4" onClick={onClear}>{t({ en: 'Clear and start with mine', bn: 'মুছে নিজেরটা দিন' })}</button>
    </div>
  );
}
