'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { loadNews, liveSlug, type LoadResult, type LiveNewsItem } from '@/lib/news-live';
import { LiveNewsCard, ImagePlaceholder } from '../../live-news-card';

const RELATED_COUNT = 5;

function LiveArticleDetail() {
  const params = useParams<{ id: string }>();
  const apiBaseUrl = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_NEWS_API_URL : undefined) || null;
  // The [id] segment now holds a readable slug (/news/live/<slug>), with a
  // numeric id fallback so any older /news/live/<numeric> links still resolve.
  const slugParam = params?.id ?? '';

  const [result, setResult] = useState<LoadResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // Load the full set (no limit) so any item can be looked up by slug.
    loadNews(apiBaseUrl, { limit: 20000 })
      .then((r) => { if (!cancelled) setResult(r); })
      .catch(() => { if (!cancelled) setResult({ items: [], source: 'none', error: 'could not load' }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [apiBaseUrl, slugParam]);

  const item: LiveNewsItem | undefined = useMemo(() => {
    if (!result) return undefined;
    const decoded = decodeURIComponent(slugParam);
    return result.items.find(
      (i) => liveSlug(i) === decoded || String(i.id) === decoded,
    );
  }, [result, slugParam]);

  const related: LiveNewsItem[] = useMemo(() => {
    if (!result || !item) return [];
    const sameSource = result.items.filter((i) => i.id !== item.id && i.sourceName && i.sourceName === item.sourceName);
    const sameCat = result.items.filter((i) => i.id !== item.id && i.category && i.category === item.category && !(i.sourceName && i.sourceName === item.sourceName));
    return [...sameSource, ...sameCat].slice(0, RELATED_COUNT);
  }, [result, item]);

  if (loading) {
    return (
      <section className="page-container content-page" style={{ minHeight: 280 }}>
        <p className="eyebrow">LIVE NEWS</p>
        <h1 style={{ fontSize: '1.6rem' }}>Loading story…</h1>
      </section>
    );
  }

  if (!item) {
    return (
      <section className="page-container content-page" style={{ minHeight: 280 }}>
        <p className="eyebrow">LIVE NEWS</p>
        <h1 style={{ fontSize: '1.6rem' }}>Story not found</h1>
        <p style={{ color: '#555', maxWidth: 560 }}>
          This live story could not be located{result?.error ? ` (${result.error})` : ''}. It may have been
          superseded by the next pipeline run. Browse the latest live headlines instead.
        </p>
        <Link className="btn btn-secondary" href="/news" style={{ marginTop: 12 }}>← Back to live news</Link>
      </section>
    );
  }

  const title = item.simpleTitle?.trim() || item.title;
  const body = item.simpleText?.trim() || '';
  const isUnavailable = item.status === 'unavailable' || !body;
  const paragraphs = body ? body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : [];

  return (
    <article className="page-container content-page" style={{ maxWidth: 760 }}>
      <header style={{ marginBottom: 18 }}>
        <p className="eyebrow" style={{ marginBottom: 8 }}>
          {item.sourceName ? `${item.sourceName}${item.category ? ` · ${item.category}` : ''}` : 'LIVE NEWS'}
        </p>
        <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.6rem)', lineHeight: 1.2, margin: '0 0 10px' }}>{title}</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', color: '#888', fontSize: '0.78rem', flexWrap: 'wrap' }}>
          {item.publishedAt ? <span>{new Date(item.publishedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span> : null}
          {result?.generatedAt ? <span>Feed updated {new Date(result.generatedAt).toLocaleString(undefined, { dateStyle: 'medium' })}</span> : null}
        </div>
      </header>

      {item.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          style={{ width: '100%', maxHeight: 380, objectFit: 'cover', borderRadius: 12, margin: '0 0 18px' }}
        />
      ) : (
        <ImagePlaceholder item={item} />
      )}

      {isUnavailable ? (
        <div style={{ background: '#f6f6f6', border: '1px solid #e5e5e5', borderRadius: 10, padding: 16, color: '#444', lineHeight: 1.6 }}>
          <p style={{ margin: '0 0 8px', fontWeight: 600, color: '#111' }}>Full text not available</p>
          <p style={{ margin: 0 }}>
            {item.note ? `${item.note} ` : ''}
            We could not pull the complete article from the original source, so this story is shown as a
            headline only. The original is available at the publisher — follow the source link below.
          </p>
        </div>
      ) : (
        <div style={{ lineHeight: 1.7, fontSize: '1.02rem', color: '#1a1a1a' }}>
          {paragraphs.map((p, i) => (
            <p key={i} style={{ margin: '0 0 16px' }}>{p}</p>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
          marginTop: 22, paddingTop: 16, borderTop: '1px solid #eee',
        }}
      >
        {item.sourceUrl ? (
          <a className="btn btn-primary" href={item.sourceUrl} target="_blank" rel="noreferrer noopener">
            Read original source ↗
          </a>
        ) : null}
        <Link className="btn btn-secondary" href="/news">← All live news</Link>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: 34 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
            <p className="eyebrow" style={{ margin: 0 }}>RELATED STORIES</p>
            <Link href="/news" style={{ fontSize: '0.75rem', color: '#0066cc' }}>See more</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
            {related.map((r) => (
              <LiveNewsCard key={r.id} item={r} compact />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

// Shared card used by both the main feed and the related strip on the detail page.
export default function LiveArticlePage() {
  return (
    <Suspense fallback={<div className="page-container"><p>Loading…</p></div>}>
      <LiveArticleDetail />
    </Suspense>
  );
}
