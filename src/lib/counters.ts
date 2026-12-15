import { useEffect, useState } from 'react';

export function useCounters(opts: { keys?: string[]; prefix?: string }): Record<string, number> {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const keysStr = (opts.keys ?? []).join(',');
  const prefix = opts.prefix ?? '';

  useEffect(() => {
    if (!keysStr && !prefix) return;
    let cancelled = false;
    const params = new URLSearchParams();
    if (prefix) params.set('prefix', prefix);
    if (keysStr) params.set('keys', keysStr);
    fetch(`/api/counters?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ok?: boolean; counters?: Record<string, number> } | null) => {
        if (!cancelled && data?.ok && data.counters) setCounts(data.counters);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [keysStr, prefix]);

  return counts;
}
