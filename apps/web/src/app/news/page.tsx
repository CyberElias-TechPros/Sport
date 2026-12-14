'use client';

import { useEffect, useState } from 'react';
import { DataState } from '../data-state';

type Article = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  type: string;
  sourceName: string | null;
  sourceUrl: string | null;
  imageUrl: string | null;
  publishedAt: string | null;
};

export default function NewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [source, setSource] = useState('loading');
  const [q, setQ] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQ(params.get('q') ?? '');
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    const qs = params.toString();
    fetch(`/api/v1/news${qs ? `?${qs}` : ''}`, { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ data?: Article[]; source?: string }>)
      .then((body) => {
        if (cancelled) return;
        setArticles(Array.isArray(body.data) ? body.data : []);
        setSource(body.source ?? 'unknown');
      })
      .catch(() => {
        if (!cancelled) { setArticles([]); setSource('unavailable'); }
      })
      .finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, [q]);

  return (
    <main className="page-container content-page news-page">
      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">EDITORIAL &amp; VERIFIED SOURCES</p>
          <h1>Sports news</h1>
          <p>
            First-party coverage and rights-cleared stories from verified publishers.
          </p>
        </div>
      </header>

      <section className="news-filter-panel" aria-label="News status" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="status-pill">{articles.length > 0 ? `${articles.length} stories` : 'No stories yet'}</span>
        {q.trim() ? <span className="status-pill">Filter: {q.trim()}</span> : null}
        {q.trim() ? <a className="text-link" href="/news">Clear filter</a> : null}
      </section>

      <section className="news-empty" aria-label="News stories">
        {!loaded && <DataState title="Loading news" description="Fetching the latest published stories." tone="neutral" />}
        {loaded && articles.length === 0 && (
          <>
            <DataState
              eyebrow="NEWSROOM"
              title="No published stories yet"
              description="Published editorial articles and rights-cleared external links will appear here. External publishers remain disabled until source rights are verified."
              tone="warning"
            />
            <p className="provenance-line">External sources: none configured · Last updated: unavailable</p>
          </>
        )}
        {loaded && articles.length > 0 && (
          <div style={{ display: 'grid', gap: 16 }}>
            {articles.map((a) => (
              <article key={a.id} className="page-panel" style={{ padding: 16 }}>
                <p className="eyebrow" style={{ margin: 0 }}>{a.sourceName ?? (a.type === 'editorial' ? 'Sporteefied editorial' : 'Source')}</p>
                <h3 style={{ margin: '8px 0' }}>
                  {a.sourceUrl ? <a href={a.sourceUrl} target="_blank" rel="noreferrer noopener">{a.title}</a> : a.title}
                </h3>
                {a.summary && <p style={{ margin: '0 0 8px', opacity: 0.85 }}>{a.summary}</p>}
                <p className="provenance-line" style={{ margin: 0 }}>
                  {a.publishedAt ? new Date(a.publishedAt).toLocaleString() : ''}{a.sourceUrl ? ' · Original source' : ''}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
