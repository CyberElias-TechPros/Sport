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
       order by coalesce(published_at, created_at) desc
       limit 4`,
      [current.id],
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

export default async function ArticleDetailPage({ params }: { params: { slug: string } }) {
  const article = await loadArticle(params.slug).catch(() => null);
  if (!article) notFound();

  const related = await loadRelated(article);
  const published = formatDate(article.published_at ?? article.created_at);
  const isExternal = article.type === 'external';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.name.ng';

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

          {isExternal && article.source_url && (
            <div className="article-source-cta">
              <p className="article-source-cta__title">Read the full story at the original source</p>
              <p className="article-source-cta__text">
                Sporteefied aggregates headlines and short summaries with attribution. The full report is published by {article.source_name || 'the original publisher'}.
              </p>
              <a className="btn btn-primary" href={article.source_url} target="_blank" rel="noreferrer noopener">
                Read full story on {article.source_name || 'source'} <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}

          {!isExternal && !article.body && article.summary && (
            <p className="article-note">This story is published on Sporteefied. More reporting can be added by editors from the admin desk.</p>
          )}

          {!isExternal && !article.body && !article.summary && (
            <p className="article-note">No article body is available yet.</p>
          )}
        </article>

        <aside className="article-aside" aria-label="More stories">
          <div className="page-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">MORE STORIES</p>
                <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Latest from Sporteefied</h2>
              </div>
            </div>
            {related.length === 0 ? (
              <p className="meta-line" style={{ marginTop: 12 }}>More stories will appear as ingestion runs.</p>
            ) : (
              <div className="aside-story-list">
                {related.map((r) => (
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
        </aside>
      </div>
    </main>
  );
}
