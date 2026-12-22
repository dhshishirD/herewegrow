// The photo and signature resizer tool itself. Everything runs in the browser (canvas); nothing is uploaded.
// Used by the hub page (src/pages/PhotoResizer.tsx) and the passport photo page (src/pages/PassportPhotoMaker.tsx).

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { num, useLang } from '../lib/lang';
import { Link } from '../lib/router';
import { gaEvent, tracker } from '../lib/track';
import {
  HEIC_MESSAGE,
  PRESETS,
  classifyFile,
  fitWithin,
  KB_MAX_SIDE,
  mmLabel,
  unreachableMessage,
  type PresetDef,
  type PresetGroup,
} from '../../shared/photoPresets';

export type PresetId = string;

interface Spec {
  w: number;
  h: number;
  kb: number | null;
  keepRatio: boolean;
}

interface Result {
  url: string;
  bytes: number;
  name: string;
  w: number;
  h: number;
  sheet4rUrl?: string;
  sheet4rCount?: number;
  sheetA4Url?: string;
  sheetA4Count?: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const GROUPS: { id: PresetGroup; title: { en: string; bn: string } }[] = [
  { id: 'job', title: { en: 'Job application forms', bn: 'চাকরির আবেদনের ফর্ম' } },
  { id: 'print', title: { en: 'Common print sizes (300 DPI)', bn: 'প্রচলিত প্রিন্ট সাইজ (৩০০ DPI)' } },
  { id: 'kb', title: { en: 'Make the file smaller (keeps the shape)', bn: 'ফাইল ছোট করুন (আকৃতি একই থাকে)' } },
];

function buildPrintSheet(
  photoCanvas: HTMLCanvasElement,
  sheetW: number,
  sheetH: number,
  margin: number,
  gap: number,
): Promise<{ blob: Blob; count: number } | null> {
  const pw = photoCanvas.width;
  const ph = photoCanvas.height;
  const cols = Math.max(1, Math.floor((sheetW - margin * 2 + gap) / (pw + gap)));
  const rows = Math.max(1, Math.floor((sheetH - margin * 2 + gap) / (ph + gap)));
  const sheet = document.createElement('canvas');
  sheet.width = sheetW;
  sheet.height = sheetH;
  const ctx = sheet.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheetW, sheetH);

  const gridW = cols * pw + (cols - 1) * gap;
  const gridH = rows * ph + (rows - 1) * gap;
  const startX = Math.round((sheetW - gridW) / 2);
  const startY = Math.round((sheetH - gridH) / 2);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * (pw + gap);
      const y = startY + r * (ph + gap);
      ctx.drawImage(photoCanvas, x, y);
      ctx.strokeRect(x, y, pw, ph);
    }
  }

  return new Promise((resolve) => {
    sheet.toBlob(
      (blob) => resolve(blob ? { blob, count: cols * rows } : null),
      'image/jpeg',
      0.93,
    );
  });
}

export function PhotoTool({ preset, onPreset, printFirst = false }: { preset: PresetId; onPreset: (id: PresetId) => void; printFirst?: boolean }) {
  const { t, lang } = useLang();
  const [custom, setCustom] = useState({ w: 300, h: 300, kb: 100 });
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotateDeg, setRotateDeg] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [showGuide, setShowGuide] = useState(true);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [whiten, setWhiten] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draggingFile, setDraggingFile] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const groups = printFirst ? [GROUPS[1], GROUPS[0], GROUPS[2]] : GROUPS;
  const toolId = printFirst ? 'passport_photo_maker' : 'photo_resizer';

  const def: PresetDef | undefined = PRESETS.find((p) => p.id === preset);
  const base: Spec = def ? { w: def.w, h: def.h, kb: def.kb, keepRatio: !!def.keepRatio } : { ...custom, keepRatio: false };
  const keepSize = base.keepRatio ? (img ? fitWithin(img.naturalWidth, img.naturalHeight, KB_MAX_SIDE) : fitWithin(4, 3, KB_MAX_SIDE)) : null;
  const spec: Spec = keepSize ? { ...base, w: keepSize.w, h: keepSize.h } : base;

  const isPortraitCrop = preset !== 'signature' && !spec.keepRatio;
  const canPrintSheet = def?.group === 'print' || preset === 'photo';

  const revokeResult = (r: Result | null) => {
    if (!r) return;
    URL.revokeObjectURL(r.url);
    if (r.sheet4rUrl) URL.revokeObjectURL(r.sheet4rUrl);
    if (r.sheetA4Url) URL.revokeObjectURL(r.sheetA4Url);
  };

  useEffect(() => {
    setWhiten(preset === 'signature');
    setZoom(1);
    setRotateDeg(0);
    setBrightness(100);
    setOffset({ x: 0, y: 0 });
  }, [preset]);

  const rotatedNat = useCallback(() => {
    if (!img) return { nw: 0, nh: 0 };
    const swapped = rotateDeg % 180 !== 0;
    return { nw: swapped ? img.naturalHeight : img.naturalWidth, nh: swapped ? img.naturalWidth : img.naturalHeight };
  }, [img, rotateDeg]);

  const draw = useCallback(
    (canvas: HTMLCanvasElement, scale = 1) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const cw = Math.max(1, Math.round(spec.w * scale));
      const ch = Math.max(1, Math.round(spec.h * scale));
      canvas.width = cw;
      canvas.height = ch;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
      if (!img) return;
      const { nw, nh } = rotatedNat();
      const b = Math.max(cw / nw, ch / nh);
      const s = b * zoom;
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      const cx = cw / 2 + offset.x * cw;
      const cy = ch / 2 + offset.y * ch;

      ctx.save();
      ctx.imageSmoothingQuality = 'high';
      if (brightness !== 100) ctx.filter = `brightness(${brightness}%)`;
      ctx.translate(cx, cy);
      if (rotateDeg !== 0) ctx.rotate((rotateDeg * Math.PI) / 180);
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();

      if (whiten) {
        const data = ctx.getImageData(0, 0, cw, ch);
        const p = data.data;
        for (let i = 0; i < p.length; i += 4) {
          const lum = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
          if (lum > 165) {
            p[i] = p[i + 1] = p[i + 2] = 255;
          } else {
            p[i] *= 0.7;
            p[i + 1] *= 0.7;
            p[i + 2] *= 0.7;
          }
        }
        ctx.putImageData(data, 0, 0);
      }
    },
    [img, rotatedNat, spec.w, spec.h, zoom, offset, whiten, rotateDeg, brightness],
  );

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current);
    setResult((r) => {
      revokeResult(r);
      return null;
    });
  }, [draw]);

  const limits = () => {
    if (!img) return { mx: 0, my: 0 };
    const { nw, nh } = rotatedNat();
    const b = Math.max(spec.w / nw, spec.h / nh) * zoom;
    return {
      mx: Math.max(0, (nw * b - spec.w) / 2 / spec.w),
      my: Math.max(0, (nh * b - spec.h) / 2 / spec.h),
    };
  };

  useEffect(() => {
    const { mx, my } = limits();
    setOffset((o) => ({ x: clamp(o.x, -mx, mx), y: clamp(o.y, -my, my) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, img, spec.w, spec.h, rotateDeg]);

  const onFile = (file?: File) => {
    setError(null);
    if (!file) return;
    const kind = classifyFile(file);
    if (kind === 'notImage') {
      setError(t({ en: 'Choose a photo file (JPG or PNG).', bn: 'একটি ছবি ফাইল বেছে নিন (JPG বা PNG)।' }));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setImg(image);
      setZoom(1);
      setRotateDeg(0);
      setBrightness(100);
      setOffset({ x: 0, y: 0 });
    };
    image.onerror = () =>
      setError(kind === 'heic' ? t(HEIC_MESSAGE) : t({ en: 'This image could not be opened. Try a JPG or PNG.', bn: 'ছবিটি খোলা যায়নি। JPG বা PNG চেষ্টা করুন।' }));
    image.src = url;
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!img) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };
  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const { mx, my } = limits();
    setOffset({
      x: clamp(drag.current.ox + (e.clientX - drag.current.x) / rect.width, -mx, mx),
      y: clamp(drag.current.oy + (e.clientY - drag.current.y) / rect.height, -my, my),
    });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const exportJpeg = async () => {
    setError(null);
    const canvas = document.createElement('canvas');
    const toBlob = (q: number) => new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', q));
    const name = `${preset === 'signature' ? 'signature' : preset === 'passport' ? 'passport-photo' : 'photo'}-${spec.w}x${spec.h}.jpg`;
    const finish = async (blob: Blob) => {
      revokeResult(result);
      let sheet4rUrl: string | undefined;
      let sheet4rCount: number | undefined;
      let sheetA4Url: string | undefined;
      let sheetA4Count: number | undefined;

      if (canPrintSheet && canvas.width <= 1200 && canvas.height <= 1200) {
        const s4r = await buildPrintSheet(canvas, 1800, 1200, 45, 24);
        if (s4r) {
          sheet4rUrl = URL.createObjectURL(s4r.blob);
          sheet4rCount = s4r.count;
        }
        const sa4 = await buildPrintSheet(canvas, 2480, 3508, 70, 28);
        if (sa4) {
          sheetA4Url = URL.createObjectURL(sa4.blob);
          sheetA4Count = sa4.count;
        }
      }

      setResult({
        url: URL.createObjectURL(blob),
        bytes: blob.size,
        name,
        w: canvas.width,
        h: canvas.height,
        sheet4rUrl,
        sheet4rCount,
        sheetA4Url,
        sheetA4Count,
      });
      tracker.event('photo_export', { preset, kind: 'single' });
      gaEvent('tool_complete', { tool: toolId, preset, kind: 'single' });
    };

    if (spec.kb === null) {
      draw(canvas);
      const b = await toBlob(0.92);
      if (b) await finish(b);
      return;
    }

    const limit = spec.kb * 1024;
    const scales = spec.keepRatio ? [1, 0.75, 0.5, 0.35, 0.25] : [1];
    let smallest: { bytes: number; w: number; h: number } | null = null;
    for (const scale of scales) {
      draw(canvas, scale);
      let lo = 0.2;
      let hi = 0.95;
      let best: Blob | null = null;
      const first = await toBlob(hi);
      if (first && first.size <= limit) best = first;
      else {
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2;
          const b = await toBlob(mid);
          if (b && b.size <= limit) {
            best = b;
            lo = mid;
          } else hi = mid;
        }
      }
      if (!best) {
        const floor = await toBlob(0.05);
        if (floor && (!smallest || floor.size < smallest.bytes)) smallest = { bytes: floor.size, w: canvas.width, h: canvas.height };
        continue;
      }
      await finish(best);
      return;
    }
    if (smallest) setError(t(unreachableMessage(smallest.bytes, spec.kb, smallest.w, smallest.h)));
  };

  const presetButton = (id: PresetId, label: { en: string; bn: string }, sub: string) => (
    <button
      key={id}
      type="button"
      onClick={() => onPreset(id)}
      aria-pressed={preset === id}
      className={`rounded-xl border-2 px-4 py-3 text-left transition-colors ${preset === id ? 'border-leaf bg-leaf-soft' : 'border-line hover:border-leaf/50'}`}
    >
      <span className="block font-display font-semibold">{t(label)}</span>
      <span className="block text-sm text-muted">{sub}</span>
    </button>
  );

  const subOf = (p: PresetDef) => {
    if (p.group === 'kb') return t({ en: `Up to ${p.kb} KB, same shape`, bn: `${num(p.kb ?? 0, 'bn')} KB পর্যন্ত, একই আকৃতি` });
    const px = num(`${p.w}×${p.h} px`, lang);
    const mm = p.mm ? ` · ${num(mmLabel(p.mm), lang)}` : '';
    const kb = p.kb ? ` · ${num(p.kb, lang)} KB` : '';
    return `${px}${mm}${kb}`;
  };

  return (
    <section id="photo-tool" className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-6">
        <div>
          <p className="label">{t({ en: '1. What are you making?', bn: '১. কী বানাবেন?' })}</p>
          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g.id}>
                <p className="mb-2 text-sm font-semibold text-muted">{t(g.title)}</p>
                <div className="grid grid-cols-2 gap-3">
                  {PRESETS.filter((p) => p.group === g.id).map((p) => presetButton(p.id, p.label, subOf(p)))}
                  {g.id === 'kb' && presetButton('custom', { en: 'Other size', bn: 'অন্য মাপ' }, t({ en: 'Set your own', bn: 'নিজে দিন' }))}
                </div>
              </div>
            ))}
          </div>
          {preset === 'custom' && (
            <div className="mt-3 grid grid-cols-3 gap-3">
              {(['w', 'h', 'kb'] as const).map((k) => (
                <div key={k}>
                  <label className="label text-sm" htmlFor={`spec-${k}`}>
                    {k === 'w' ? t({ en: 'Width (px)', bn: 'প্রস্থ (px)' }) : k === 'h' ? t({ en: 'Height (px)', bn: 'উচ্চতা (px)' }) : t({ en: 'Max size (KB)', bn: 'সর্বোচ্চ (KB)' })}
                  </label>
                  <input
                    id={`spec-${k}`}
                    type="number"
                    min={k === 'kb' ? 5 : 20}
                    max={2000}
                    value={custom[k]}
                    onChange={(e) => setCustom({ ...custom, [k]: clamp(Number(e.target.value) || 0, k === 'kb' ? 5 : 20, 2000) })}
                    className="field"
                  />
                </div>
              ))}
            </div>
          )}
          <p className="mt-3 text-sm text-muted">
            {t({
              en: 'These are common sizes, not a rule of any portal. Always check the size in your own circular or form.',
              bn: 'এগুলো প্রচলিত মাপ, কোনো পোর্টালের নিয়ম নয়। নিজের বিজ্ঞপ্তি বা ফর্মে কোন মাপ চাওয়া হয়েছে তা সবসময় দেখে নিন।',
            })}
          </p>
        </div>

        <div>
          <label className="label" htmlFor="photo-file">{t({ en: '2. Choose your image', bn: '২. ছবি বেছে নিন' })}</label>
          <label
            htmlFor="photo-file"
            onDragOver={(e) => { e.preventDefault(); setDraggingFile(true); }}
            onDragLeave={() => setDraggingFile(false)}
            onDrop={(e) => { e.preventDefault(); setDraggingFile(false); const f = e.dataTransfer.files?.[0]; if (f) void onFile(f); }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-5 text-center transition-colors ${draggingFile ? 'border-leaf bg-leaf-soft' : 'border-leaf/40 bg-leaf-soft/40 hover:border-leaf hover:bg-leaf-soft/70'}`}
          >
            <span className="inline-flex items-center gap-2 rounded-lg bg-leaf px-4 py-2 text-sm font-semibold text-white">
              {img ? t({ en: 'Change photo', bn: 'অন্য ছবি বেছে নিন' }) : t({ en: 'Tap or drop photo here', bn: 'ছবি বেছে নিন বা এখানে টেনে ছাড়ুন' })}
            </span>
            <span className="text-xs text-muted">
              {t({ en: 'JPG, PNG or HEIC — stays on your device, never uploaded', bn: 'JPG, PNG বা HEIC — ছবি আপনার ডিভাইসেই থাকে, আপলোড হয় না' })}
            </span>
            <input ref={fileInputRef} id="photo-file" type="file" accept="image/*,.heic,.heif" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <p className="mt-2 text-sm text-muted">
            {preset === 'signature'
              ? t({ en: 'Sign on white paper with a black or blue pen, then take a clear photo in good light.', bn: 'সাদা কাগজে কালো বা নীল কলমে স্বাক্ষর করে ভালো আলোয় পরিষ্কার ছবি তুলুন।' })
              : t({ en: 'Use a recent photo with a plain light background, facing the camera.', bn: 'হালকা একরঙা ব্যাকগ্রাউন্ডে ক্যামেরার দিকে তাকানো সাম্প্রতিক ছবি ব্যবহার করুন।' })}
          </p>
        </div>

        {img && (
          <div className="space-y-4 rounded-2xl border border-line bg-mist/60 p-4">
            {!spec.keepRatio && (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="label mb-0" htmlFor="zoom">{t({ en: '3. Zoom, rotate & frame', bn: '৩. জুম, ঘোরানো ও ফ্রেম সাজান' })}</label>
                  <button
                    type="button"
                    onClick={() => setRotateDeg((d) => (d + 90) % 360)}
                    className="rounded-lg border border-line bg-white px-3 py-1 text-xs font-semibold text-ink hover:border-leaf hover:text-leaf"
                  >
                    {t({ en: 'Rotate 90°', bn: '৯০° ঘোরান' })}
                  </button>
                </div>
                <input id="zoom" type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="mt-2 w-full accent-[#0f6b4c]" />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between text-sm">
                <label className="font-medium text-ink" htmlFor="brightness">{t({ en: 'Brightness', bn: 'উজ্জ্বলতা (Brightness)' })}</label>
                <span className="text-xs text-muted">{brightness}%</span>
              </div>
              <input id="brightness" type="range" min={80} max={125} step={1} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-1 w-full accent-[#0f6b4c]" />
            </div>

            {preset === 'signature' && (
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={whiten} onChange={(e) => setWhiten(e.target.checked)} className="h-5 w-5 accent-[#0f6b4c]" />
                <span>{t({ en: 'Clean the background to pure white', bn: 'স্বাক্ষরের পেছন পরিষ্কার সাদা করুন' })}</span>
              </label>
            )}

            {isPortraitCrop && (
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} className="h-4 w-4 accent-[#0f6b4c]" />
                <span>{t({ en: 'Show passport face-alignment guide (not saved in file)', bn: 'মুখ সাজানোর গাইড দেখান (ফাইলে সেভ হবে না)' })}</span>
              </label>
            )}

            <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={exportJpeg}>
              {t({ en: 'Make my file', bn: 'ফাইল তৈরি করুন' })}
            </button>
          </div>
        )}

        {error && <p role="alert" className="rounded-lg bg-alert/10 px-4 py-3 text-alert">{error}</p>}
      </div>

      <div>
        <div className="rounded-2xl bg-mist p-5 sm:p-8">
          <p className="mb-3 text-sm text-muted">
            {t({ en: 'Preview at the final size', bn: 'চূড়ান্ত মাপে প্রিভিউ' })}: {num(`${spec.w}×${spec.h}`, lang)} px
            {def?.mm ? ` (${num(mmLabel(def.mm), lang)})` : ''}
          </p>
          <div className="relative mx-auto" style={{ maxWidth: spec.w >= spec.h ? '100%' : `${(spec.w / spec.h) * 100}%` }}>
            <canvas
              ref={canvasRef}
              onClick={() => { if (!img) fileInputRef.current?.click(); }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={`block w-full touch-none bg-white ring-1 ring-line ${img && !spec.keepRatio ? 'cursor-grab active:cursor-grabbing' : !img ? 'cursor-pointer' : ''}`}
              style={{ aspectRatio: `${spec.w} / ${spec.h}` }}
              aria-label={img ? t({ en: 'Image preview. Drag to move the image.', bn: 'ছবির প্রিভিউ। সরাতে টেনে নিন।' }) : t({ en: 'Click to choose a photo', bn: 'ছবি বেছে নিতে ক্লিক করুন' })}
            />
            {!img && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center text-sm font-semibold text-leaf hover:bg-leaf-soft/30"
              >
                <span>{t({ en: 'Tap to choose photo', bn: 'ছবি দিতে এখানে ট্যাপ করুন' })}</span>
              </button>
            )}
            {img && isPortraitCrop && showGuide && (
              <svg
                viewBox="0 0 100 120"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
              >
                <ellipse cx="50" cy="48" rx="25" ry="32" fill="none" stroke="#0f6b4c" strokeWidth="0.9" strokeDasharray="3 2" />
                <line x1="12" y1="45" x2="88" y2="45" stroke="#0f6b4c" strokeWidth="0.6" strokeDasharray="2 2" />
                <path d="M 14 120 Q 50 86 86 120" fill="none" stroke="#0f6b4c" strokeWidth="0.8" strokeDasharray="3 2" />
              </svg>
            )}
          </div>
          {!img && <p className="mt-4 text-center text-muted">{t({ en: 'Your image will appear here.', bn: 'আপনার ছবি এখানে দেখাবে।' })}</p>}
          {!result && canPrintSheet && (
            <p className="mt-3 rounded-lg bg-white/80 px-3 py-2 text-center text-xs font-medium text-leaf-dark ring-1 ring-line">
              {t({
                en: 'Includes 1-click Single JPG + 4×6" (6 photos) & A4 (30 photos) print sheets with cut lines.',
                bn: 'এখানে একক JPG-এর সাথে পাচ্ছেন কাটিং দাগসহ ৪×৬" (৬ কপি) ও A4 (৩০ কপি) প্রিন্ট শিট।',
              })}
            </p>
          )}

          {result && (
            <div className="mt-6 space-y-3 rounded-xl bg-white p-5 ring-1 ring-line">
              <p className="font-display text-lg font-semibold text-leaf">
                {t({ en: 'Ready', bn: 'তৈরি' })}: {num(`${result.w}×${result.h}`, lang)} px, {num((result.bytes / 1024).toFixed(1), lang)} KB
              </p>
              {spec.kb !== null && (
                <p className="text-sm text-muted">
                  {t({ en: `Under the ${spec.kb} KB limit.`, bn: `${num(spec.kb, 'bn')} KB সীমার মধ্যে।` })}
                </p>
              )}
              <a href={result.url} download={result.name} className="btn btn-primary w-full">
                {t({ en: 'Download Single JPG', bn: 'একক JPG ডাউনলোড করুন' })}
              </a>

              {(result.sheet4rUrl || result.sheetA4Url) && (
                <div className="grid gap-2 pt-1 sm:grid-cols-2">
                  {result.sheet4rUrl && (
                    <a
                      href={result.sheet4rUrl}
                      download={`print-4R-4x6-${result.sheet4rCount}pcs.jpg`}
                      onClick={() => { tracker.event('photo_export', { preset, kind: 'sheet_4r' }); gaEvent('tool_complete', { tool: toolId, preset, kind: 'sheet_4r' }); }}
                      className="btn border border-leaf bg-leaf-soft/60 text-sm font-semibold text-leaf-dark hover:bg-leaf-soft"
                    >
                      {t({
                        en: `4×6" Print Sheet (${result.sheet4rCount} pcs)`,
                        bn: `৪×৬" প্রিন্ট শিট (${num(result.sheet4rCount ?? 0, 'bn')} কপি)`,
                      })}
                    </a>
                  )}
                  {result.sheetA4Url && (
                    <a
                      href={result.sheetA4Url}
                      download={`print-A4-${result.sheetA4Count}pcs.jpg`}
                      onClick={() => { tracker.event('photo_export', { preset, kind: 'sheet_a4' }); gaEvent('tool_complete', { tool: toolId, preset, kind: 'sheet_a4' }); }}
                      className="btn border border-line bg-mist text-sm font-semibold text-ink hover:border-leaf"
                    >
                      {t({
                        en: `A4 Print Sheet (${result.sheetA4Count} pcs)`,
                        bn: `A4 প্রিন্ট শিট (${num(result.sheetA4Count ?? 0, 'bn')} কপি)`,
                      })}
                    </a>
                  )}
                </div>
              )}

              <div className="border-t border-line pt-3 text-xs text-muted">
                <p>
                  {t({ en: 'Need a studio background or a full CV?', bn: 'ব্যাকগ্রাউন্ড পরিবর্তন বা পূর্ণাঙ্গ সিভি দরকার?' })}{' '}
                  <Link href="/tools/professional-cv-photo" className="font-semibold text-leaf underline">
                    {t({ en: 'Studio CV Photo →', bn: 'স্টুডিও CV ফটো →' })}
                  </Link>{' '}
                  ·{' '}
                  <Link href="/builder" className="font-semibold text-leaf underline">
                    {t({ en: 'Free CV Builder →', bn: 'ফ্রি CV বিল্ডার →' })}
                  </Link>
                </p>
              </div>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-muted">
          {t({
            en: 'Your picture stays in your browser. The file is made on your device and is not uploaded.',
            bn: 'আপনার ছবি আপনার ব্রাউজারেই থাকে। ফাইল আপনার ডিভাইসেই তৈরি হয়, আপলোড হয় না।',
          })}
        </p>
      </div>
    </section>
  );
}
