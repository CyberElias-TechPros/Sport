import type { Pool } from 'pg';
import type { NormalizedEvent } from './normalize.js';

export type UpsertResult = { inserted: number; updated: number; skipped: number };

async function getSportId(pool: Pool, sportSlug: string): Promise<string | null> {
  const r = await pool.query(`select id from public.sports where slug = $1 limit 1`, [sportSlug]);
  return (r.rows[0]?.id as string | undefined) ?? null;
}

async function upsertCompetition(
  pool: Pool,
  sportId: string,
  slug: string,
  name: string,
): Promise<string> {
  const r = await pool.query(
    `insert into public.competitions (sport_id, name, slug, is_active)
     values ($1, $2, $3, true)
     on conflict (slug) do update set name = excluded.name, sport_id = excluded.sport_id, updated_at = now()
     returning id`,
    [sportId, name, slug],
  );
  return String(r.rows[0]!.id);
}

export async function upsertNormalizedEvents(pool: Pool, events: NormalizedEvent[]): Promise<UpsertResult> {
  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const event of events) {
    const sportId = await getSportId(pool, event.sportSlug);
    if (!sportId) {
      skipped += 1;
      continue;
    }

    let competitionId: string | null = null;
    if (event.competitionSlug && event.competitionName) {
      competitionId = await upsertCompetition(pool, sportId, event.competitionSlug, event.competitionName);
    }

    // Upsert by provider mapping (providerKey + providerEventId) stored in sport_specific_data.
    const existing = await pool.query(
      `select id from public.events
       where sport_specific_data->>'providerKey' = $1
         and sport_specific_data->>'providerEventId' = $2
       limit 1`,
      [event.providerKey, event.providerEventId],
    );

    let eventId: string;
    if (existing.rows[0]?.id) {
      eventId = String(existing.rows[0].id);
      await pool.query(
        `update public.events
         set competition_id = $2,
             start_time_utc = $3::timestamptz,
             venue = $4,
             status = $5,
             round = $6,
             sport_specific_data = $7::jsonb,
             last_synced_at = now(),
             updated_at = now()
         where id = $1`,
        [
          eventId,
          competitionId,
          event.startTimeUtc,
          event.venue,
          event.status,
          event.round,
          JSON.stringify(event.sportSpecificData),
        ],
      );
      updated += 1;
    } else {
      const insertedRow = await pool.query(
        `insert into public.events
          (sport_id, competition_id, start_time_utc, venue, status, round, sport_specific_data, last_synced_at)
         values ($1,$2,$3::timestamptz,$4,$5,$6,$7::jsonb, now())
         returning id`,
        [
          sportId,
          competitionId,
          event.startTimeUtc,
          event.venue,
          event.status,
          event.round,
          JSON.stringify(event.sportSpecificData),
        ],
      );
      eventId = String(insertedRow.rows[0]!.id);
      inserted += 1;
    }

    // Replace participants for determinism.
    await pool.query(`delete from public.event_participants where event_id = $1`, [eventId]);
    for (const p of event.participants) {
      await pool.query(
        `insert into public.event_participants
          (event_id, participant_type, name, short_name, side, score)
         values ($1, 'team', $2, $3, $4, $5)`,
        [eventId, p.name, p.shortName, p.side, p.score == null ? null : String(p.score)],
      );
    }
  }

  return { inserted, updated, skipped };
}
