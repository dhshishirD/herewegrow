// The free templates are never sold, but anyone who bought one before keeps it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { quoteCart } from '../shared/cart';
import { findProduct } from '../shared/catalog';
import { FREE_TEMPLATE_IDS } from '../shared/freeTemplates';
import { handleCheckout, handleVerify, resolveTemplateProduct } from './handlers';
import type { Env } from './paymently';
import { fakeD1, fakeKV } from './testkit';

const SITE = 'https://herewegrow.pro';
const PAID = ['ats-modern-corporate-2page', 'ats-corporate-standard-2page'];
const FREE = FREE_TEMPLATE_IDS[0];

const env = (): Env => ({
  DB: fakeD1(), KV: fakeKV(), SESSION_SECRET: 's', PAYMENT_API_KEY: 'k',
  FILES: { head: async () => ({ size: 1 }), get: async () => null } as unknown as Env['FILES'],
});
const post = (path: string, body: unknown) =>
  new Request(`${SITE}${path}`, { method: 'POST', headers: { Origin: SITE, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

afterEach(() => vi.unstubAllGlobals());

describe('free templates and payment', () => {
  it('refuses to start a payment for a free template', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    for (const id of FREE_TEMPLATE_IDS) {
      const res = await handleCheckout(post('/api/checkout', { productId: `tpl-${id}`, phone: '01712345678', name: 'A' }), env());
      expect(res.status, id).toBe(400);
      expect(await res.json()).toMatchObject({ error: 'product' });
      expect(resolveTemplateProduct({ productId: `tpl-${id}` }).product).toBeUndefined();
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('leaves free templates out of a cart total', () => {
    expect(quoteCart([FREE])).toMatchObject({ count: 0, total: 0 });
    expect(quoteCart([FREE, ...PAID])).toEqual(quoteCart(PAID));
    expect(resolveTemplateProduct({ productId: 'cart', templateIds: [...FREE_TEMPLATE_IDS] }).product).toBeUndefined();
  });

  it('still sells a paid template at the same price', () => {
    expect(resolveTemplateProduct({ productId: `tpl-${PAID[0]}` }).product?.price).toBe(29);
    expect(findProduct(`tpl-${PAID[0]}`)!.files).toEqual([`${PAID[0]}.docx`]);
  });

  const verify = async (metadata: Record<string, string>, amount: string) => {
    vi.stubGlobal('fetch', async () => Response.json({ status: 'COMPLETED', amount, metadata, transaction_id: 'T-OLD' }));
    return (await (await handleVerify(post('/api/verify', { invoiceId: 'OLD1' }), env())).json()) as { status: string; downloads: { file: string }[] };
  };

  it('keeps the download of someone who bought one of them before', async () => {
    const r = await verify({ product_id: `tpl-${FREE}` }, '29.00');
    expect(r.status).toBe('paid');
    expect(r.downloads.map((d) => d.file)).toEqual([`${FREE}.docx`]);
  });

  it('keeps all downloads of an old cart order that included one', async () => {
    const ids = [FREE, PAID[0]];
    const old = quoteCart(ids, { includeFree: true });
    const r = await verify({ product_id: 'cart', template_ids: ids.join(',') }, String(old.total));
    expect(r.status).toBe('paid');
    expect(r.downloads.map((d) => d.file)).toEqual(ids.map((id) => `${id}.docx`));
  });
});
