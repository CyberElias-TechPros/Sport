import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }

  try {
    const rows = await dbQuery<{
      id: string;
      title: string;
      slug: string;
      summary: string | null;
      type: string;
      source_name: string | null;
      source_url: string | null;
      image_url: string | null;
      published_at: string | null;
      created_at: string;
    }>(
      `select id, title, slug, summary, type, source_name, source_url, image_url, published_at, created_at
       from public.articles
       where status = 'published'
       order by coalesce(published_at, created_at) desc
       limit 50`,
    );

    return Response.json({
      data: rows.map((row) => ({
        id: row.id,
        title: row.title,
        slug: row.slug,
        summary: row.summary,
        type: row.type,
        sourceName: row.source_name,
        sourceUrl: row.source_url,
        imageUrl: row.image_url,
        publishedAt: row.published_at ?? row.created_at,
      })),
      nextCursor: null,
      source: 'database',
    });
  } catch {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }
}
