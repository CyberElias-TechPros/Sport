import type { Metadata } from 'next';
import Link from 'next/link';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { bootstrapSporteefiedDatabase } from '@/lib/server/bootstrap-db';
import { DataState } from '../data-state';
import LiveNewsFeed from './live-news-feed';

export const metadata: Metadata = {
  title: 'Sports News',
  description: 'Latest sports headlines and updates from Sporteefied, with source attribution and links to original publishers.',
  alternates: { canonical: '/news' },
};

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  source_name: string | null;
  source_url: string | null;
  image_url: string | null;
  published_at: string | null;
  created_at: string;
  type: string;
};

async function loadArticles(q?: string, page = 1) {
  if (!isDatabaseConfigured()) return { configured: false, items: [] as ArticleRow[], editorial: [] as ArticleRow[], total: 0 };
  try { await bootstrapSporteefiedDatabase(); } catch { /* best-effort */ }
  const params: unknown[] = [];
  let where = "status = 'published'";
  if (q) { params.push(`%${q}%`); where += ` and (title ilike $${params.length} or coalesce(summary,'') ilike $${params.length})`; }
  const pageSize = 24;
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * pageSize;
  const countRows = await dbQuery<{ count: string }>(`select count(*)::text as count from public.articles where ${where}`, params).catch(() => [{ count: '0' }]);
  const total = Number(countRows[0]?.count ?? 0);
  params.push(pageSize);
  params.push(offset);
  const items = await dbQuery<ArticleRow>(
    `select id, title, slug, summary, source_name, source_url, image_url, published_at, created_at, type
     from public.articles where ${where}
     order by coalesce(published_at, created_at) desc limit $${params.length - 1} offset $${params.length}`,
    params,
  );
  let editorial: ArticleRow[] = [];
  try {
    editorial = await dbQuery<ArticleRow>(
      `select id, title, slug, summary, source_name, source_url, image_url, published_at, created_at, type
       from public.articles where status = 'published' and type = 'editorial'
       order by coalesce(published_at, created_at) desc limit 4`,
    );
  } catch { /* ignore */ }
  return { configured: true, items, editorial, total };
}

function formatDate(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function timeAgo(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return days < 7 ? `${days}d ago` : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default async function NewsPage({ searchParams }: { searchParams?: { q?: string; page?: string } }) {
  const q = (searchParams?.q ?? '').trim();
  const page = Math.max(1, parseInt(searchParams?.page ?? '1', 10) || 1);
  const { configured, items: articles, editorial: editorialItems, total } = await loadArticles(q || undefined, page).catch(() => ({ configured: true, items: [] as ArticleRow[], editorial: [] as ArticleRow[], total: 0 }));
  const [lead, ...rest] = articles;
  const editorial = editorialItems.filter((a) => a.id !== lead?.id).slice(0, 4);
  const pageSize = 24;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const makePageHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (p > 1) params.set('page', String(p));
    const qs = params.toString();
    return `/news${qs ? `?${qs}` : ''}`;
  };

  return (
    <main className="page-container content-page">
      <header className="page-intro">
        <p className="eyebrow">NEWSROOM</p>
        <h1>Sports news</h1>
        <p>Real headlines from trusted publishers, plus original Sporteefied editorial. External stories always link to the original publisher.</p>
      </header>

      {!configured && (
        <DataState
          eyebrow="CONFIGURATION NEEDED"
          title="Database not configured"
          description="Configure the database to load published news."
          tone="warning"
        />
      )}

      <section className="news-filter-panel" aria-label="News filters">
        <form action="/news" method="get" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
          <label className="visually-hidden" htmlFor="news-q">Filter news</label>
          <input id="news-q" name="q" type="search" defaultValue={q} placeholder="Filter news by keyword…" style={{ maxWidth: 360 }} />
          <button type="submit" className="btn btn-secondary">Filter</button>
          {q ? <Link className="text-link" href="/news">Clear</Link> : null}
        </form>
        <span className="status-pill">{total > 0 ? `${total} stories` : 'No stories yet'}</span>
      </section>

      {configured && articles.length === 0 && (
        <section className="page-panel" style={{ marginTop: 18 }}>
          <DataState
            eyebrow="NEWSROOM"
            title={q ? `No stories matching "${q}"` : 'No published stories yet'}
            description={q ? 'Try a different keyword or clear the filter.' : 'Run ingestion from the Admin desk to pull the latest headlines from BBC, ESPN, Sky Sports, Guardian, Yahoo, CBS, and Google News feeds. Original Sporteefied editorials can also be published from Admin.'}
            tone={q ? 'neutral' : 'warning'}
          />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            <Link className="btn btn-primary" href="/admin">Open Admin</Link>
            <Link className="btn btn-secondary" href="/about">About Sporteefied</Link>
          </div>
        </section>
      )}

      {/* Live feed from the Cloudflare pipeline (falls back to public/news-fallback.json).
          Set NEXT_PUBLIC_NEWS_API_URL to the deployed Worker origin to enable live mode. */}
      <LiveNewsFeed apiBaseUrl={process.env.NEXT_PUBLIC_NEWS_API_URL} />

      {lead && !q && page === 1 && (
        <section className={`hero-banner ${lead.image_url ? '' : 'hero-banner--no-image'}`} style={{ marginTop: 20, minHeight: 420 }} aria-label="Lead story">
          {lead.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="hero-banner__media" src={lead.image_url} alt="" loading="eager" />
          ) : null}
          <div className="hero-banner__overlay" aria-hidden="true" />
          <div className="hero-banner__content">
            <p className="hero-banner__kicker">{lead.source_name ?? (lead.type === 'editorial' ? 'Sporteefied Editorial' : 'Top story')}</p>
            <h2 className="hero-banner__title" style={{ fontSize: 'clamp(1.8rem, 4vw, 3.2rem)' }}>
              <Link href={`/news/${lead.slug}`}>{lead.title}</Link>
            </h2>
            {lead.summary ? <p className="hero-banner__summary">{lead.summary.slice(0, 260)}{lead.summary.length > 260 ? '…' : ''}</p> : null}
            <div className="hero-banner__meta">
              <span>{formatDate(lead.published_at ?? lead.created_at)}</span>
              {lead.source_url ? <span>Original source available</span> : <span>On Sporteefied</span>}
            </div>
            <div className="hero-banner__actions">
              <Link className="btn btn-primary" href={`/news/${lead.slug}`}>{lead.type === 'editorial' ? 'Read story' : 'Read summary'}</Link>
              {lead.source_url ? <a className="btn btn-secondary" href={lead.source_url} target="_blank" rel="noreferrer noopener">Original source ↗</a> : null}
            </div>
          </div>
        </section>
      )}

      {!q && page === 1 && editorial.length > 0 && (
        <section aria-label="Sporteefied Originals" style={{ marginTop: 28 }}>
          <div className="section-head">
            <div>
              <p className="eyebrow">SPORTEEFIED ORIGINALS</p>
              <h2 className="section-head__title">Full stories on Sporteefied</h2>
            </div>
            <Link className="section-head__link" href="/news?q=Sporteefied">All originals</Link>
          </div>
          <div className="section-grid">
            {editorial.map((a) => (
              <article key={a.id} className="grid-card">
                <Link href={`/news/${a.slug}`} className="grid-card__media" aria-label={a.title} style={!a.image_url ? { background: 'linear-gradient(135deg, #0b0b0b, #333)', minHeight: 180, display: 'block' } : undefined}>
                  {a.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.image_url} alt="" loading="lazy" />
                  ) : (
                    <div className="grid-card__placeholder" aria-hidden="true" />
                  )}
                </Link>
                <p className="card-tag">Sporteefied Editorial</p>
                <h3 className="grid-card__title">
                  <Link href={`/news/${a.slug}`}>{a.title}</Link>
                </h3>
                {a.summary && <p className="grid-card__summary">{a.summary.slice(0, 160)}{a.summary.length > 160 ? '…' : ''}</p>}
                <div className="card-meta">
                  <span className="card-meta__time">{timeAgo(a.published_at ?? a.created_at)}</span>
                  <span style={{ color: '#1a7f37', fontWeight: 700, fontSize: '0.76rem' }}>Full story</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section aria-label="News stories" style={{ marginTop: 28 }}>
          <div className="section-head">
            <div>
              <p className="eyebrow">{q ? 'SEARCH RESULTS' : 'LATEST'}</p>
              <h2 className="section-head__title">{q ? `Results for “${q}”` : 'More stories'}</h2>
            </div>
          </div>
          <div className="section-grid">
            {(q ? articles : rest).map((a) => (
              <article key={a.id} className="grid-card">
                <Link href={`/news/${a.slug}`} className="grid-card__media" aria-label={a.title}>
                  {a.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.image_url} alt="" loading="lazy" />
                  ) : (
                    <div className="grid-card__placeholder" aria-hidden="true" />
                  )}
                </Link>
                <p className="card-tag">{a.source_name ?? (a.type === 'editorial' ? 'Sporteefied Editorial' : 'Source')}</p>
                <h3 className="grid-card__title">
                  <Link href={`/news/${a.slug}`}>{a.title}</Link>
                </h3>
                {a.summary && <p className="grid-card__summary">{a.summary.slice(0, 140)}{a.summary.length > 140 ? '…' : ''}</p>}
                <div className="card-meta">
                  <span className="card-meta__time">{timeAgo(a.published_at ?? a.created_at)}</span>
                  {a.source_url ? <a href={a.source_url} target="_blank" rel="noreferrer noopener" style={{ color: '#666', textDecoration: 'none', fontSize: '0.76rem' }}>Source ↗</a> : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {configured && totalPages > 1 && (
        <nav className="page-panel" style={{ marginTop: 24, display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }} aria-label="Pagination">
          <span className="meta-line">Page {page} of {totalPages} · {total} stories</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {page > 1 ? <Link className="btn btn-secondary" href={makePageHref(page - 1)}>Previous</Link> : <span />}
            {page < totalPages ? <Link className="btn btn-secondary" href={makePageHref(page + 1)}>Next</Link> : null}
          </div>
        </nav>
      )}
    </main>
  );
}
