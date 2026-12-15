import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }

  const url = new URL(request.url);
  const sport = url.searchParams.get('sport');
  const status = url.searchParams.get('status');
  const date = url.searchParams.get('date'); // YYYY-MM-DD (UTC day)
  const limitRaw = Number(url.searchParams.get('limit') ?? '50');
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 100) : 50;

  const conditions: string[] = [];
  const values: unknown[] = [];
  if (sport) {
    values.push(sport);
    conditions.push(`s.slug = $${values.length}`);
  }
  if (status) {
    values.push(status);
    conditions.push(`e.status = $${values.length}`);
  }
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    values.push(`${date}T00:00:00Z`);
    const startIdx = values.length;
    values.push(`${date}T23:59:59.999Z`);
    const endIdx = values.length;
    conditions.push(`e.start_time_utc >= $${startIdx}::timestamptz and e.start_time_utc <= $${endIdx}::timestamptz`);
  }
  const where = conditions.length > 0 ? `where ${conditions.join(' and ')}` : '';
  values.push(limit);

  try {
    const rows = await dbQuery<{
      id: string;
      start_time_utc: string;
      venue: string | null;
      status: string;
      round: string | null;
      sport_slug: string;
      sport_name: string;
      competition_name: string | null;
      competition_slug: string | null;
    }>(
      `select e.id, e.start_time_utc, e.venue, e.status, e.round,
              s.slug as sport_slug, s.name as sport_name,
              c.name as competition_name, c.slug as competition_slug
       from public.events e
       join public.sports s on s.id = e.sport_id
       left join public.competitions c on c.id = e.competition_id
       ${where}
       order by e.start_time_utc ${status === 'scheduled' ? 'asc' : 'desc'}
       limit $${values.length}`,
      values,
    );

    const eventIds = rows.map((r) => r.id);
    const participants = eventIds.length
      ? await dbQuery<{ event_id: string; name: string; short_name: string | null; side: string | null; score: string | null }>(
          `select event_id, name, short_name, side, score
           from public.event_participants
           where event_id = any($1::uuid[])
           order by side asc nulls last, name asc`,
          [eventIds],
        )
      : [];

    const byEvent = new Map<string, Array<{ name: string; shortName: string | null; side: string | null; score: string | null }>>();
    for (const p of participants) {
      const arr = byEvent.get(p.event_id) ?? [];
      arr.push({ name: p.name, shortName: p.short_name, side: p.side, score: p.score });
      byEvent.set(p.event_id, arr);
    }

    return Response.json({
      data: rows.map((row) => ({
        id: row.id,
        startTimeUtc: row.start_time_utc,
        venue: row.venue ?? null,
        status: row.status,
        round: row.round ?? null,
        sport: { slug: row.sport_slug, name: row.sport_name },
        competition: row.competition_name
          ? { slug: String(row.competition_slug), name: row.competition_name }
          : null,
        participants: byEvent.get(row.id) ?? [],
      })),
      nextCursor: null,
      source: 'database',
    });
  } catch {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }
}
