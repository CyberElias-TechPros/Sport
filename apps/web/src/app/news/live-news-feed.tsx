'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { loadNews, sourceLabel, liveSlug, type LoadResult, type LiveNewsItem } from '@/lib/news-live';
import { LiveNewsCard } from './live-news-card';

type Props = {
  /** Comma-separated env var, e.g. `NEXT_PUBLIC_NEWS_API_URL=https://worker.example.workers.dev` */
  apiBaseUrl?: string | null;
  /** If true, suppress the built-in Postgres-backed article list and show only live items. */
  replaceStatic?: boolean;
};

const PAGE_SIZE = 30;

function isRewritable(item: LiveNewsItem) {
  // A "real" story has a full rewrite body; stubs (unavailable/duplicate) don't.
  return Boolean(item.simpleText?.trim());
}

export default function LiveNewsFeed({ apiBaseUrl, replaceStatic = false }: Props) {
  const [result, setResult] = useState<LoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // Load the full set so every item is reachable (not just the first cap).
    loadNews(apiBaseUrl, { limit: 20000 })
      .then((r) => {
        if (!cancelled) {
          setResult(r);
          setError(r.error ?? null);
          setVisible(PAGE_SIZE);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [apiBaseUrl]);

  // Split the feed into readable stories (up top) and unavailable stubs (collapsed).
  const { readable, stubs } = useMemo(() => {
    const items = result?.items ?? [];
    const readable = items.filter(isRewritable).sort((a, b) =>
      new Date(b.publishedAt ?? 0).getTime() - new Date(a.publishedAt ?? 0).getTime());
    const stubs = items.filter((i) => !isRewritable(i));
    return { readable, stubs };
  }, [result]);

  const shown = readable.slice(0, visible);

  if (loading) {
    return (
      <section aria-label="Loading live news" style={{ marginTop: 20 }}>
        <p className="eyebrow">LIVE NEWS</p>
        <p>Loading the latest headlines…</p>
      </section>
    );
  }

  if (!result || result.items.length === 0) {
    if (error) {
      return (
        <section aria-label="Live news unavailable" style={{ marginTop: 20 }}>
          <p className="eyebrow">LIVE NEWS</p>
          <p>
            Could not load live news: {error}.
            {!replaceStatic ? ' Showing saved headlines below instead.' : ''}
          </p>
        </section>
      );
    }
    return null; // nothing to show; the static Postgres list still renders below
  }

  const sourceText = sourceLabel(result.source, result.generatedAt);

  return (
    <section aria-label="Live news headlines" style={{ marginTop: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <p className="eyebrow" style={{ margin: 0 }}>LIVE NEWS · {sourceText}</p>
        <span style={{ fontSize: '0.75rem', color: '#888' }}>
          {result.totalItems ?? result.items.length} total · {readable.length} full stories
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {shown.map((item) => (
          <LiveNewsCard key={item.id} item={item} />
        ))}
      </div>

      {visible < readable.length && (
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <button className="btn btn-secondary" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Show more stories ({readable.length - visible} left)
          </button>
        </div>
      )}

      {stubs.length > 0 && (
        <details style={{ marginTop: 24 }}>
          <summary style={{ cursor: 'pointer', fontSize: '0.82rem', color: '#666', fontWeight: 600 }}>
            {stubs.length} headlines without full text
          </summary>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10, marginTop: 12 }}>
            {stubs.map((item) => (
              <Link
                key={item.id}
                href={`/news/live/${encodeURIComponent(liveSlug(item))}`}
                style={{
                  display: 'block', padding: 10, border: '1px solid #eee', borderRadius: 8,
                  fontSize: '0.85rem', color: '#333', textDecoration: 'none', background: '#fafafa',
                }}
              >
                <span style={{ color: '#999', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 4 }}>
                  {item.sourceName ?? 'Source'}{item.category ? ` · ${item.category}` : ''}
                </span>
                {item.title}
              </Link>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
