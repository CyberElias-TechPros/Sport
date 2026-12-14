import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }

  try {
    const rows = await dbQuery<{
      id: string;
      slug: string;
      name: string;
      country_code: string | null;
      level: string | null;
      is_active: boolean;
      sport_slug: string;
      sport_name: string;
    }>(
      `select c.id, c.slug, c.name, c.country_code, c.level, c.is_active,
              s.slug as sport_slug, s.name as sport_name
       from public.competitions c
       join public.sports s on s.id = c.sport_id
       where c.is_active = true
       order by s.name asc, c.name asc`,
    );

    return Response.json({
      data: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        countryCode: row.country_code ?? null,
        level: row.level ?? null,
        isActive: Boolean(row.is_active),
        sport: { slug: row.sport_slug, name: row.sport_name },
      })),
      nextCursor: null,
      source: 'database',
    });
  } catch {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }
}
