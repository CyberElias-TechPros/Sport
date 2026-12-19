'use client';

// Client-side loader for the Sporteefied news feed.
// Primary source: the Cloudflare Worker API (live, refreshed every 12h by the pipeline).
// Fallback source: the static public/news-fallback.json shipped to Vercel (offline/last-good).
//
// This is intentionally a BROWSER fetch to the Worker so the data transfer bypasses
// Vercel's edge entirely (0 added Vercel bandwidth / function invocations).

export type LiveNewsItem = {
  id: string;
  title: string;
  sourceName: string;
  sourceUrl?: string | null;
  publishedAt?: string | null;
  category?: string | null;
  imageUrl?: string | null;
  simpleTitle?: string | null;
  simpleText?: string | null;
  status?: 'rewritten' | 'unavailable' | string;
  note?: string | null;
};

export type LoadSource = 'live' | 'fallback' | 'none';

export type LoadResult = {
  items: LiveNewsItem[];
  source: LoadSource;
  generatedAt?: string | null;
  totalItems?: number;
  error?: string;
};

function isItemList(v: unknown): v is LiveNewsItem[] {
  return Array.isArray(v) && v.every((x) => x && typeof x === 'object');
}

export async function fetchLiveNews(
  apiBaseUrl: string,
  opts: { category?: string; limit?: number } = {},
  timeoutMs = 10_000,
): Promise<LoadResult> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (opts.category) params.set('category', opts.category);
  if (opts.limit && opts.limit > 0) params.set('limit', String(opts.limit));
  const qs = params.toString();
  const url = `${base}/api/news${qs ? `?${qs}` : ''}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!isItemList(data.items)) throw new Error('unexpected payload');
    return {
      items: data.items,
      source: 'live',
      generatedAt: data.generatedAt ?? null,
      totalItems: data.totalItems,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchFallbackNews(timeoutMs = 8_000): Promise<LoadResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/news-fallback.json', { signal: controller.signal, cache: 'force-cache' });
    if (!res.ok) throw new Error(`fallback HTTP ${res.status}`);
    const data = await res.json();
    if (!isItemList(data.items)) throw new Error('unexpected fallback payload');
    return {
      items: data.items,
      source: 'fallback',
      generatedAt: data.generatedAt ?? null,
      totalItems: data.totalItems,
    };
  } finally {
    clearTimeout(timer);
  }
}

// Live-first, static-fallback. `apiBaseUrl` may be empty/undefined (then live is skipped).
export async function loadNews(
  apiBaseUrl?: string | null,
  opts: { category?: string; limit?: number } = {},
): Promise<LoadResult> {
  if (apiBaseUrl) {
    try {
      return await fetchLiveNews(apiBaseUrl, opts);
    } catch {
      /* fall through to static */
    }
  }
  try {
    const fb = await fetchFallbackNews();
    if (opts.limit && opts.limit > 0 && fb.items.length > opts.limit) {
      // Keep the static payload in memory but only return what the view shows.
      return { ...fb, items: fb.items.slice(0, opts.limit) };
    }
    return fb;
  } catch (e) {
    return { items: [], source: 'none', error: e instanceof Error ? e.message : String(e) };
  }
}

export function sourceLabel(source: LoadSource, generatedAt?: string | null): string {
  const stamp = generatedAt ? new Date(generatedAt).toLocaleString() : '';
  if (source === 'live') return `Live${stamp ? ` · updated ${stamp}` : ''}`;
  if (source === 'fallback') return `Offline (last saved${stamp ? ` ${stamp}` : ''})`;
  return 'Unavailable';
}

// Build a readable slug for a live-feed item so its detail page is
// /news/live/<slug> instead of /news/live/<numeric-id>.
// Deterministic: the same headline always yields the same slug, so the
// detail page can look the item up by matching this function across the feed.
export function liveSlug(item: Pick<LiveNewsItem, 'title' | 'simpleTitle' | 'id'>): string {
  const text = item.simpleTitle?.trim() || item.title?.trim() || item.id;
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/g, '');
  return base || String(item.id);
}
