import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: null, source: 'sample' }, { status: 503 });
  }
  try {
    const rows = await dbQuery<{
      id: string; title: string; slug: string; summary: string | null; body: string | null;
      type: string; status: string; source_name: string | null; source_url: string | null;
      canonical_url: string | null; image_url: string | null; published_at: string | null; created_at: string; updated_at: string;
    }>(
      `select id, title, slug, summary, body, type, status, source_name, source_url, canonical_url, image_url, published_at, created_at, updated_at
       from public.articles
       where slug = $1 and status = 'published'
       limit 1`,
      [params.slug],
    );
    const row = rows[0];
    if (!row) return Response.json({ error: { code: 'NOT_FOUND', message: 'Article not found.' } }, { status: 404 });
    return Response.json({
      data: {
        id: row.id,
        title: row.title,
        slug: row.slug,
        summary: row.summary,
        body: row.body,
        type: row.type,
        sourceName: row.source_name,
        sourceUrl: row.source_url,
        canonicalUrl: row.canonical_url,
        imageUrl: row.image_url,
        publishedAt: row.published_at ?? row.created_at,
        updatedAt: row.updated_at,
      },
      source: 'database',
    });
  } catch {
    return Response.json({ error: { code: 'INTERNAL', message: 'Failed to load article.' } }, { status: 500 });
  }
}
