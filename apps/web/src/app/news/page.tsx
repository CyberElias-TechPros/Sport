import type { Metadata } from 'next';
import Link from 'next/link';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { DataState } from '../data-state';

export const metadata: Metadata = {
  title: 'Sports News',
  description: 'Latest sports headlines and stories from Sporteefied and verified sources, with attribution and links to original publishers.',
  alternates: { canonical: '/news' },
};

type Article = {
  id: string; title: string; slug: string; summary: string | null; type: string;
  source_name: string | null; source_url: string | null; image_url: string | null; published_at: string | null; created_at: string;
};

async function loadArticles(q: string): Promise<Article[]> {
  if (!isDatabaseConfigured()) return [];
  const values: unknown[] = [];
  const where: string[] = ["status = 'published'"];
  if (q) {
    values.push(`%${q}%`);
    const idx = `$${values.length}`;
    where.push(`(title ilike ${idx} or coalesce(summary,'') ilike ${idx} or coalesce(source_name,'') ilike ${idx})`);
  }
  values.push(50);
  return dbQuery<Article>(
    `select id, title, slug, summary, type, source_name, source_url, image_url, published_at, created_at
     from public.articles
     where ${where.join(' and ')}
     order by coalesce(published_at, created_at) desc
     limit $${values.length}`,
    values,
  ).catch(() => []);
}

function formatDate(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default async function NewsPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q ?? '').trim().slice(0, 80);
  const articles = await loadArticles(q);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Sports News',
    description: 'Latest sports headlines and stories from Sporteefied and verified sources.',
    url: `${siteUrl}/news`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: articles.slice(0, 20).map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${siteUrl}/news/${a.slug}`,
        name: a.title,
      })),
    },
  };

  return (
    <main className="page-container content-page news-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">EDITORIAL &amp; VERIFIED SOURCES</p>
          <h1>Sports news</h1>
          <p>Latest sports headlines from verified sources. External stories link to the original publisher.</p>
        </div>
      </header>

      <section className="news-filter-panel" aria-label="News filters">
        <form action="/news" method="get" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
          <label className="visually-hidden" htmlFor="news-q">Filter news</label>
          <input id="news-q" name="q" type="search" defaultValue={q} placeholder="Filter news…" style={{ maxWidth: 320 }} />
          <button type="submit" className="btn btn-secondary">Filter</button>
          {q ? <Link className="text-link" href="/news">Clear</Link> : null}
        </form>
        <span className="status-pill">{articles.length > 0 ? `${articles.length} stories` : 'No stories yet'}</span>
      </section>

      <section aria-label="News stories" style={{ marginTop: 18 }}>
        {articles.length === 0 && (
          <div className="page-panel">
            <DataState
              eyebrow="NEWSROOM"
              title={q ? `No stories matching "${q}"` : 'No published stories yet'}
              description={q ? 'Try a different search term.' : 'Published editorial articles and rights-cleared external headlines will appear here after ingestion runs.'}
              tone={q ? 'neutral' : 'warning'}
            />
            <p className="provenance-line">Source: configured feeds · Updated by ingestion</p>
          </div>
        )}
        {articles.length > 0 && (
          <div className="story-grid">
            {articles.map((a) => (
              <article key={a.id} className="story-card" style={{ display: 'grid', gap: 14, gridTemplateColumns: a.image_url ? 'minmax(0, 180px) minmax(0, 1fr)' : 'minmax(0, 1fr)', alignItems: 'start' }}>
                {a.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.image_url} alt="" loading="lazy" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, background: '#0b0f14' }} />
                ) : null}
                <div style={{ minWidth: 0 }}>
                  <p className="story-card__source">{a.source_name ?? (a.type === 'editorial' ? 'Sporteefied editorial' : 'Source')}</p>
                  <h2 className="story-card__title">
                    <Link href={`/news/${a.slug}`}>{a.title}</Link>
                  </h2>
                  {a.summary && <p className="story-card__summary">{a.summary}</p>}
                  <p className="content-card__footer">
                    <span>{formatDate(a.published_at ?? a.created_at)}</span>
                    {a.source_url ? <a href={a.source_url} target="_blank" rel="noreferrer noopener">Original source ↗</a> : <span>Sporteefied</span>}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
