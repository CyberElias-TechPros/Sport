import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 80);
  const limitRaw = Number(url.searchParams.get('limit') ?? '50');
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 100) : 50;

  try {
    const values: unknown[] = [];
    const where: string[] = ["status = 'published'"];
    if (q) {
      values.push(`%${q}%`);
      const idx = `$${values.length}`;
      where.push(`(title ilike ${idx} or coalesce(summary,'') ilike ${idx} or coalesce(source_name,'') ilike ${idx})`);
    }
    values.push(limit);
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
       where ${where.join(' and ')}
       order by coalesce(published_at, created_at) desc
       limit $${values.length}`,
      values,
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
