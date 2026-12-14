import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export async function GET(_request: Request, context: { params: { id: string } }) {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: null, source: 'sample' }, { status: 503 });
  }
  const { id } = context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: { code: 'INVALID_ID', message: 'Invalid event id.' } }, { status: 400 });
  }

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
      sport_specific_data: unknown;
      last_synced_at: string | null;
    }>(
      `select e.id, e.start_time_utc, e.venue, e.status, e.round,
              s.slug as sport_slug, s.name as sport_name,
              c.name as competition_name, c.slug as competition_slug,
              e.sport_specific_data, e.last_synced_at
       from public.events e
       join public.sports s on s.id = e.sport_id
       left join public.competitions c on c.id = e.competition_id
       where e.id = $1
       limit 1`,
      [id],
    );
    const row = rows[0];
    if (!row) return Response.json({ error: { code: 'NOT_FOUND', message: 'Event not found.' } }, { status: 404 });

    const participants = await dbQuery<{ name: string; short_name: string | null; side: string | null; score: string | null }>(
      `select name, short_name, side, score from public.event_participants where event_id = $1 order by side asc nulls last, name asc`,
      [id],
    );

    const ssd = row.sport_specific_data && typeof row.sport_specific_data === 'object' ? (row.sport_specific_data as Record<string, unknown>) : {};
    const sourceName = typeof ssd.source === 'string' ? ssd.source : null;
    const attribution = typeof ssd.attribution === 'string' ? ssd.attribution : null;

    return Response.json({
      data: {
        id: row.id,
        startTimeUtc: row.start_time_utc,
        venue: row.venue ?? null,
        status: row.status,
        round: row.round ?? null,
        sport: { slug: row.sport_slug, name: row.sport_name },
        competition: row.competition_name ? { slug: String(row.competition_slug), name: row.competition_name } : null,
        participants: participants.map((p) => ({ name: p.name, shortName: p.short_name, side: p.side, score: p.score })),
        provenance: {
          source: sourceName,
          attribution,
          lastSyncedAt: row.last_synced_at,
        },
      },
      source: 'database',
    });
  } catch {
    return Response.json({ error: { code: 'INTERNAL', message: 'Failed to load event.' } }, { status: 500 });
  }
}
