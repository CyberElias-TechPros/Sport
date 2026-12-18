'use client';

import { useEffect, useState } from 'react';
import { loadNews, sourceLabel, type LoadResult, type LiveNewsItem } from '@/lib/news-live';

type Props = {
  /** Comma-separated env var, e.g. `NEXT_PUBLIC_NEWS_API_URL=https://worker.example.workers.dev` */
  apiBaseUrl?: string | null;
  /** If true, suppress the built-in Postgres-backed article list and show only live items. */
  replaceStatic?: boolean;
};

export default function LiveNewsFeed({ apiBaseUrl, replaceStatic = false }: Props) {
  const [result, setResult] = useState<LoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadNews(apiBaseUrl, { limit: 200 })
      .then((r) => {
        if (!cancelled) {
          setResult(r);
          setError(r.error ?? null);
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
          {result.totalItems ?? result.items.length} total · showing {result.items.length}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {result.items.map((item) => (
          <LiveNewsCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────

function LiveNewsCard({ item }: { item: LiveNewsItem }) {
  // For rewritten items use the simple text; otherwise use the original title as summary.
  const displayTitle = item.simpleTitle?.trim() || item.title;
  const displayBody = item.simpleText?.trim() || item.title;

  return (
    <article
      className="grid-card"
      style={{ border: '1px solid #e5e5e5', borderRadius: 10, padding: 14, background: '#fff' }}
    >
      {item.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8, marginBottom: 10 }}
        />
      ) : null}

      {item.sourceName ? (
        <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#888', margin: '0 0 6px' }}>
          {item.sourceName}
          {item.category ? ` · ${item.category}` : ''}
        </p>
      ) : null}

      <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 8px', lineHeight: 1.35, color: '#111' }}>
        {displayTitle}
      </h3>

      {displayBody !== displayTitle ? (
        <p style={{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, margin: 0 }}>
          {displayBody.length > 220 ? `${displayBody.slice(0, 220)}…` : displayBody}
        </p>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: '0.72rem', color: '#888' }}>
        <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</span>
        {item.sourceUrl ? (
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            style={{ color: '#0066cc', textDecoration: 'none', fontWeight: 500 }}
          >
            Source ↗
          </a>
        ) : null}
      </div>
    </article>
  );
}
