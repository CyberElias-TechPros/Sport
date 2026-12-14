import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

type Article = {
  id: string; title: string; slug: string; summary: string | null; body: string | null;
  type: string; source_name: string | null; source_url: string | null; canonical_url: string | null;
  image_url: string | null; published_at: string | null; created_at: string; updated_at: string;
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

  const published = formatDate(article.published_at ?? article.created_at);
  const isExternal = article.type === 'external';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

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
        <Link href="/news">News</Link>
        <span aria-hidden="true">/</span>
        <span>{article.source_name || 'Article'}</span>
      </nav>

      <article className="page-panel" style={{ padding: 24 }}>
        <p className="eyebrow">{article.source_name ?? (isExternal ? 'External source' : 'Sporteefied editorial')}</p>
        <h1 style={{ marginTop: 8 }}>{article.title}</h1>
        <p className="provenance-line">
          {published ? `Published ${published}` : 'Published date unavailable'}
          {isExternal && article.source_name ? ` · Source: ${article.source_name}` : ''}
        </p>

        {article.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.image_url} alt="" style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 12, marginTop: 16 }} loading="lazy" />
        ) : null}

        {article.summary && <p style={{ marginTop: 16, fontSize: 18, lineHeight: 1.7 }}>{article.summary}</p>}

        {article.body && (
          <div style={{ marginTop: 16, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{article.body}</div>
        )}

        {isExternal && article.source_url && (
          <div style={{ marginTop: 20, padding: 16, border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }}>
            <p style={{ margin: 0, fontWeight: 600 }}>Read the full story at the original source</p>
            <p style={{ margin: '8px 0 0', opacity: 0.85 }}>
              Sporteefied shows a headline and summary with attribution. Full coverage is available from the publisher.
            </p>
            <p style={{ marginTop: 12 }}>
              <a className="btn btn-primary" href={article.source_url} target="_blank" rel="noreferrer noopener">
                Read on {article.source_name || 'source'} <span aria-hidden="true">↗</span>
              </a>
            </p>
          </div>
        )}

        {!isExternal && !article.body && !article.summary && (
          <p style={{ marginTop: 16, opacity: 0.8 }}>No article body is available yet.</p>
        )}
      </article>
    </main>
  );
}
