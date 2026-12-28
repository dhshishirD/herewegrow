import { renderToString } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CheckoutProvider } from '../components/Checkout';
import { AuthProvider } from '../lib/auth';
import { CartProvider } from '../lib/cart';
import { LangProvider } from '../lib/lang';
import { AccountPage } from './Account';
import { PartnerRoute } from './Partner';
import { DisclaimerPage } from './Policies';
import { TemplateDetail } from './Templates';

const prevWindow = (globalThis as { window?: unknown }).window;
const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;

beforeAll(() => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
    key: () => null,
    length: 0,
  };
  (globalThis as { localStorage?: unknown }).localStorage = storage;
  (globalThis as { window?: unknown }).window = {
    location: { pathname: '/', search: '', origin: 'https://herewegrow.pro', href: 'https://herewegrow.pro/' },
    addEventListener: () => {},
    removeEventListener: () => {},
    history: { pushState: () => {}, replaceState: () => {} },
    localStorage: storage,
  };
});

afterAll(() => {
  (globalThis as { window?: unknown }).window = prevWindow;
  (globalThis as { localStorage?: unknown }).localStorage = prevStorage;
});

const wrap = (node: React.ReactNode) =>
  renderToString(
    <LangProvider>
      <AuthProvider>
        <CartProvider>
          <CheckoutProvider>{node}</CheckoutProvider>
        </CartProvider>
      </AuthProvider>
    </LangProvider>,
  );

describe('AdSense readiness page renders', () => {
  it('renders TemplateDetail without throwing ReferenceError', () => {
    for (const id of [
      'ats-banking-standard-bd',
      'hwg-cv-job-biodata-general-worker-006',
      'creative-modern-executive-2page',
      'ats-graduate-standard-single-page',
      'hwg-cv-designed-accountant-cv',
      'hwg-cv-simple-classic-009',
    ]) {
      const html = wrap(<TemplateDetail id={id} />);
      expect(html, id).toContain('<h1');
      expect(html, id).toContain('https://wa.me/?text=');
      expect(html, id).toContain(`/templates/${id}`);
    }
  });

  it('renders full Partner landing content instead of ellipsis before auth resolves', () => {
    const html = wrap(<PartnerRoute path="/partner" />);
    expect(html).toContain('<h1');
    expect(html).toContain('HWG');
    expect(html).not.toBe('<div class="wrap py-24 text-muted">…</div>');
  });

  it('renders Account sign-in UI instead of ellipsis before auth resolves', () => {
    const html = wrap(<AccountPage />);
    expect(html).toContain('<h1');
    expect(html).toContain('সেশন যাচাই হচ্ছে');
  });

  it('renders DisclaimerPage', () => {
    const html = wrap(<DisclaimerPage />);
    expect(html).toContain('<h1');
    expect(html).toContain('স্বাধীন ক্যারিয়ার প্ল্যাটফর্ম');
  });
});
