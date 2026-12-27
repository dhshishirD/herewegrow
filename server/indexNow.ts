// IndexNow instant indexing helper for Bing, DuckDuckGo, Yahoo, and Yandex.
// Key file is hosted at https://herewegrow.pro/<INDEXNOW_KEY>.txt (public/).

export const INDEXNOW_HOST = 'herewegrow.pro';
export const INDEXNOW_KEY = '7b9d4c2a8e1f46b5a3c9e0d2f4186b3a';
export const INDEXNOW_KEY_URL = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

export function normalizeIndexNowUrls(urls: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of urls) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) continue;
    try {
      const abs = trimmed.startsWith('/') ? `https://${INDEXNOW_HOST}${trimmed}` : trimmed;
      const parsed = new URL(abs);
      if (parsed.hostname !== INDEXNOW_HOST) continue;
      parsed.protocol = 'https:';
      const clean = parsed.toString();
      if (!seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    } catch {
      // ignore invalid URLs
    }
  }
  return out;
}

export async function submitIndexNow(
  urls: string[],
  fetchFn: typeof fetch = fetch,
): Promise<{ ok: boolean; submitted: number; status?: number }> {
  const urlList = normalizeIndexNowUrls(urls);
  if (!urlList.length) return { ok: true, submitted: 0 };
  if (fetchFn === fetch && typeof process !== 'undefined' && process.env?.VITEST) {
    return { ok: true, submitted: urlList.length, status: 202 };
  }
  try {
    let lastStatus = 200;
    let total = 0;
    for (let i = 0; i < urlList.length; i += 5000) {
      const batch = urlList.slice(i, i + 5000);
      const res = await fetchFn(INDEXNOW_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          host: INDEXNOW_HOST,
          key: INDEXNOW_KEY,
          keyLocation: INDEXNOW_KEY_URL,
          urlList: batch,
        }),
      });
      lastStatus = res.status;
      if (!res.ok) return { ok: false, submitted: total, status: res.status };
      total += batch.length;
    }
    return { ok: true, submitted: total, status: lastStatus };
  } catch {
    return { ok: false, submitted: 0 };
  }
}
