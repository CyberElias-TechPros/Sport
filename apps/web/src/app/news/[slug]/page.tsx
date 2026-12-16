import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

type Article = {
  id: string; title: string; slug: string; summary: string | null; body: string | null;
  type: string; source_name: string | null; source_url: string | null; canonical_url: string | null;
  image_url: string | null; published_at: string | null; created_at: string; updated_at: string;
};

type RelatedArticle = {
  id: string; title: string; slug: string; summary: string | null; source_name: string | null;
  image_url: string | null; published_at: string | null; created_at: string; type: string;
};

type LiveEvent = {
  id: string; start_time_utc: string; status: string; competition_name: string | null;
  sport_name: string; home_name: string | null; away_name: string | null;
  home_score: string | null; away_score: string | null;
};

async function loadArticle(slug: string): Promise<Article | null> {
  if (!isDatabaseConfigured()) return null;
  const rows = await dbQuery<Article>(
    `select id, title, slug, summary, body, type, source_name, source_url, canonical_url, image_url, published_at, created_at, updated_at
     from public.articles where slug = $1 and status = 'published' limit 1`,
    [slug],
  );
  return rows[0] ?? null;
}

async function loadRelated(current: Article): Promise<RelatedArticle[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await dbQuery<RelatedArticle>(
      `select id, title, slug, summary, source_name, image_url, published_at, created_at, type
       from public.articles
       where status = 'published' and id <> $1
       order by (case when type = 'editorial' then 0 else 1 end),
                (case when source_name = $2 then 0 else 1 end),
                coalesce(published_at, created_at) desc
       limit 10`,
      [current.id, current.source_name ?? ''],
    );
  } catch {
    return [];
  }
}

async function loadEditorialPicks(excludeId: string): Promise<RelatedArticle[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await dbQuery<RelatedArticle>(
      `select id, title, slug, summary, source_name, image_url, published_at, created_at, type
       from public.articles
       where status = 'published' and type = 'editorial' and id <> $1
       order by coalesce(published_at, created_at) desc
       limit 3`,
      [excludeId],
    );
  } catch {
    return [];
  }
}

async function loadLiveEvents(): Promise<LiveEvent[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await dbQuery<LiveEvent>(
      `select e.id, e.start_time_utc, e.status, c.name as competition_name,
              s.name as sport_name,
              max(case when ep.side='home' then ep.name end) as home_name,
              max(case when ep.side='away' then ep.name end) as away_name,
              max(case when ep.side='home' then ep.score end) as home_score,
              max(case when ep.side='away' then ep.score end) as away_score
       from public.events e
       left join public.competitions c on c.id = e.competition_id
       join public.sports s on s.id = e.sport_id
       left join public.event_participants ep on ep.event_id = e.id
       group by e.id, e.start_time_utc, e.status, c.name, s.name
       order by case when e.status = 'live' then 0 when e.status = 'scheduled' then 1 else 2 end,
                abs(extract(epoch from (e.start_time_utc - now()))) asc
       limit 4`,
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await loadArticle(params.slug).catch(() => null);
  if (!article) return { title: 'Article not found' };
  const description = article.summary || `Read ${article.title} on Sporteefied.`;
  const url = `/news/${article.slug}`;
  return {
    title: article.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description,
      url,
      type: 'article',
      publishedTime: article.published_at ?? article.created_at,
      modifiedTime: article.updated_at,
      images: article.image_url ? [{ url: article.image_url }] : undefined,
    },
    twitter: {
      card: article.image_url ? 'summary_large_image' : 'summary',
      title: article.title,
      description,
      images: article.image_url ? [article.image_url] : undefined,
    },
  };
}

function formatDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' });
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

function eventLabel(status: string) {
  const map: Record<string, string> = { scheduled: 'Upcoming', live: 'Live', completed: 'FT', postponed: 'Postponed', cancelled: 'Cancelled', delayed: 'Delayed' };
  return map[status] ?? status;
}

export default async function ArticleDetailPage({ params }: { params: { slug: string } }) {
  const article = await loadArticle(params.slug).catch(() => null);
  if (!article) notFound();

  const [related, editorials, liveEvents] = await Promise.all([
    loadRelated(article),
    loadEditorialPicks(article.id),
    loadLiveEvents(),
  ]);

  const published = formatDate(article.published_at ?? article.created_at);
  const isExternal = article.type === 'external';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.name.ng';
  const sameSource = related.filter((r) => r.source_name && r.source_name === article.source_name).slice(0, 4);
  const moreHeadlines = related.filter((r) => !sameSource.find((s) => s.id === r.id)).slice(0, 6);
  const keepReading = related.find((r) => r.id !== article.id) ?? null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.summary || undefined,
    datePublished: article.published_at ?? article.created_at,
    dateModified: article.updated_at,
    mainEntityOfPage: `${siteUrl}/news/${article.slug}`,
    image: article.image_url ? [article.image_url] : undefined,
    author: article.source_name ? { '@type': 'Organization', name: article.source_name } : { '@type': 'Organization', name: 'Sporteefied' },
    publisher: { '@type': 'Organization', name: 'Sporteefied', url: siteUrl },
    isAccessibleForFree: true,
  };

  return (
    <main className="page-container content-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/news">News</Link>
        <span aria-hidden="true">/</span>
        <span>{article.source_name || 'Story'}</span>
      </nav>

      <div className="article-layout">
        <article className="page-panel article-main">
          <p className="eyebrow">{isExternal ? (article.source_name ?? 'External source') : 'Sporteefied Editorial'}</p>
          <h1 className="article-title">{article.title}</h1>
          <div className="article-meta">
            <span>{published ? `Published ${published}` : 'Published date unavailable'}</span>
            {isExternal && article.source_name ? <span>Source: {article.source_name}</span> : null}
            {!isExternal && article.source_name ? <span>By {article.source_name}</span> : null}
            <span>{isExternal ? 'External report' : 'Full story on Sporteefied'}</span>
          </div>

          {article.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={article.image_url} alt="" className="article-hero-image" loading="eager" />
          ) : null}

          {article.summary && <p className="article-dek">{article.summary}</p>}

          {article.body ? (
            <div className="article-body">
              {article.body.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          ) : null}

          {isExternal && (
            <div className="article-source-cta">
              <p className="article-source-cta__title">Read the full report at the original publisher</p>
              <p className="article-source-cta__text">
                Sporteefied brings you the headline, summary, and source attribution so you can find the story fast. The full report is published by {article.source_name || 'the original publisher'}.
                {article.source_url ? ' Read it there, then come back for more scores, fixtures, and Sporteefied coverage.' : ''}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                {article.source_url && (
                  <a className="btn btn-primary" href={article.source_url} target="_blank" rel="noreferrer noopener">
                    Read full story on {article.source_name || 'source'} <span aria-hidden="true">↗</span>
                  </a>
                )}
                <Link className="btn btn-secondary" href="/news">More headlines</Link>
                <Link className="btn btn-secondary" href="/scores">Live scores</Link>
              </div>
            </div>
          )}

          {!isExternal && !article.body && article.summary && (
            <p className="article-note">This story is published on Sporteefied. More reporting can be added by editors from the admin desk.</p>
          )}

          {!isExternal && !article.body && !article.summary && (
            <p className="article-note">No article body is available yet.</p>
          )}

          {keepReading && (
            <div className="page-panel" style={{ marginTop: 24, padding: 20 }}>
              <p className="eyebrow">KEEP READING ON SPORTEEFIED</p>
              <Link href={`/news/${keepReading.slug}`} style={{ display: 'block', marginTop: 8, textDecoration: 'none', color: 'inherit' }}>
                <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {keepReading.source_name ?? (keepReading.type === 'editorial' ? 'Sporteefied Editorial' : 'News')}
                </span>
                <span style={{ display: 'block', marginTop: 6, fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.3 }}>
                  {keepReading.title}
                </span>
                {keepReading.summary ? <span style={{ display: 'block', marginTop: 8, color: '#555', lineHeight: 1.7 }}>{keepReading.summary}</span> : null}
              </Link>
            </div>
          )}

          {moreHeadlines.length > 0 && (
            <section className="section-block" style={{ marginTop: 28 }} aria-label="More headlines">
              <div className="section-head">
                <h2 className="section-head__title" style={{ fontSize: '1.6rem' }}>More headlines</h2>
                <Link className="section-head__link" href="/news">All news</Link>
              </div>
              <div className="stories-list">
                {moreHeadlines.slice(0, 6).map((r) => (
                  <Link key={r.id} href={`/news/${r.slug}`} className="story-row">
                    <div className="story-row__body">
                      <span className="story-row__meta">
                        <span className="story-row__source">{r.source_name ?? (r.type === 'editorial' ? 'Sporteefied' : 'News')}</span>
                        <span className="story-row__time">{timeAgo(r.published_at ?? r.created_at)}</span>
                      </span>
                      <h3 className="story-row__title">{r.title}</h3>
                      {r.summary ? <p className="story-row__dek">{r.summary}</p> : null}
                    </div>
                    {r.image_url ? (
                      <div className="story-row__thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.image_url} alt="" loading="lazy" />
                      </div>
                    ) : null}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className="article-aside" aria-label="More stories">
          {editorials.length > 0 && (
            <div className="page-panel" style={{ marginBottom: 20 }}>
              <div className="section-heading">
                <div>
                  <p className="eyebrow">SPORTEEFIED ORIGINALS</p>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Full stories on Sporteefied</h2>
                </div>
              </div>
              <div className="aside-story-list">
                {editorials.map((r) => (
                  <Link key={r.id} href={`/news/${r.slug}`} className="aside-story">
                    <span className="aside-story__source">Sporteefied Editorial</span>
                    <span className="aside-story__title">{r.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="page-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">MORE STORIES</p>
                <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Latest from Sporteefied</h2>
              </div>
            </div>
            {sameSource.length === 0 && moreHeadlines.length === 0 ? (
              <p className="meta-line" style={{ marginTop: 12 }}>More stories will appear as ingestion runs.</p>
            ) : (
              <div className="aside-story-list">
                {(sameSource.length > 0 ? sameSource : moreHeadlines.slice(0, 4)).map((r) => (
                  <Link key={r.id} href={`/news/${r.slug}`} className="aside-story">
                    <span className="aside-story__source">{r.source_name ?? (r.type === 'editorial' ? 'Sporteefied' : 'Source')}</span>
                    <span className="aside-story__title">{r.title}</span>
                  </Link>
                ))}
              </div>
            )}
            <p style={{ marginTop: 16 }}>
              <Link className="text-link" href="/news">All news →</Link>
            </p>
          </div>

          <div className="page-panel" style={{ marginTop: 20 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">ON SPORTEEFIED</p>
                <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Scores & fixtures</h2>
              </div>
            </div>
            {liveEvents.length > 0 ? (
              <div className="aside-story-list">
                {liveEvents.map((ev) => {
                  const name = (ev.home_name && ev.away_name) ? `${ev.home_name} vs ${ev.away_name}` : (ev.competition_name || ev.sport_name);
                  const score = (ev.home_score != null && ev.away_score != null) ? `${ev.home_score}–${ev.away_score}` : null;
                  return (
                    <Link key={ev.id} href={`/events/${ev.id}`} className="aside-story">
                      <span className="aside-story__source">{ev.competition_name || ev.sport_name} · {eventLabel(ev.status)}</span>
                      <span className="aside-story__title">{name}{score ? ` (${score})` : ''}</span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="meta-line" style={{ marginTop: 12 }}>Live scores and fixtures appear here when data is synced.</p>
            )}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
              <Link className="text-link" href="/live">Live</Link>
              <Link className="text-link" href="/scores">Scores</Link>
              <Link className="text-link" href="/fixtures">Fixtures</Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
