import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DataState } from '../../data-state';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

type EventDetail = {
  id: string;
  startTimeUtc: string;
  venue: string | null;
  status: string;
  round: string | null;
  sport: { slug: string; name: string };
  competition: { slug: string; name: string } | null;
  participants: Array<{ name: string; shortName: string | null; side: string | null; score: string | null }>;
  provenance: { source: string | null; attribution: string | null; lastSyncedAt: string | null };
};

async function loadEvent(id: string): Promise<EventDetail | null> {
  if (!isDatabaseConfigured()) return null;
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
     where e.id = $1 limit 1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  const participants = await dbQuery<{ name: string; short_name: string | null; side: string | null; score: string | null }>(
    `select name, short_name, side, score from public.event_participants where event_id = $1 order by side asc nulls last, name asc`,
    [id],
  );
  const ssd = row.sport_specific_data && typeof row.sport_specific_data === 'object' ? (row.sport_specific_data as Record<string, unknown>) : {};
  return {
    id: row.id,
    startTimeUtc: row.start_time_utc,
    venue: row.venue ?? null,
    status: row.status,
    round: row.round ?? null,
    sport: { slug: row.sport_slug, name: row.sport_name },
    competition: row.competition_name ? { slug: String(row.competition_slug), name: row.competition_name } : null,
    participants: participants.map((p) => ({ name: p.name, shortName: p.short_name, side: p.side, score: p.score })),
    provenance: {
      source: typeof ssd.source === 'string' ? ssd.source : null,
      attribution: typeof ssd.attribution === 'string' ? ssd.attribution : null,
      lastSyncedAt: row.last_synced_at,
    },
  };
}

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' });
}

function labelForStatus(status: string) {
  const map: Record<string, string> = { scheduled: 'Scheduled', live: 'Live', completed: 'Full time', postponed: 'Postponed', cancelled: 'Cancelled', delayed: 'Delayed' };
  return map[status] ?? (status.charAt(0).toUpperCase() + status.slice(1));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const event = await loadEvent(params.id).catch(() => null);
  if (!event) return { title: 'Event not found' };
  const home = event.participants.find((p) => p.side === 'home')?.name ?? 'TBD';
  const away = event.participants.find((p) => p.side === 'away')?.name ?? 'TBD';
  const title = `${home} vs ${away} — ${event.sport.name}`;
  const description = `${labelForStatus(event.status)} ${event.sport.name}${event.competition ? ` ${event.competition.name}` : ''}: ${home} vs ${away}. ${event.venue ? `Venue: ${event.venue}. ` : ''}Live score, schedule, and details on Sporteefied.`;
  return {
    title,
    description,
    alternates: { canonical: `/events/${event.id}` },
    openGraph: { title, description, type: 'website', url: `/events/${event.id}` },
    twitter: { card: 'summary', title, description },
  };
}

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  let event: EventDetail | null = null;
  let error: string | null = null;
  try {
    event = await loadEvent(id);
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load event';
  }

  if (!event && !error) notFound();

  const home = event?.participants.find((p) => p.side === 'home') ?? event?.participants[0] ?? null;
  const away = event?.participants.find((p) => p.side === 'away') ?? event?.participants[1] ?? null;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';
  const homeName = home?.name ?? 'TBD';
  const awayName = away?.name ?? 'TBD';

  const jsonLd = event ? {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${homeName} vs ${awayName}`,
    sport: event.sport.name,
    startDate: event.startTimeUtc,
    eventStatus: event.status === 'cancelled' ? 'https://schema.org/EventCancelled'
      : event.status === 'postponed' ? 'https://schema.org/EventPostponed'
      : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: event.venue ? { '@type': 'Place', name: event.venue } : undefined,
    homeTeam: home ? { '@type': 'SportsTeam', name: home.name } : undefined,
    awayTeam: away ? { '@type': 'SportsTeam', name: away.name } : undefined,
    url: `${siteUrl}/events/${event.id}`,
    description: `${event.sport.name}${event.competition ? ` - ${event.competition.name}` : ''}: ${homeName} vs ${awayName}`,
  } : null;

  return (
    <main className="page-container content-page">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/scores">Scores</Link>
        <span aria-hidden="true">/</span>
        <span>{event?.sport.name ?? 'Event'}</span>
      </nav>

      {error && (
        <DataState title="Event unavailable" description="This event could not be loaded right now. Please try again later." tone="warning" />
      )}

      {event && (
        <>
          <header className="page-intro">
            <p className="eyebrow">{event.sport.name}{event.competition ? ` · ${event.competition.name}` : ''}</p>
            <h1>{homeName} <span style={{ color: '#777', fontWeight: 700 }}>vs</span> {awayName}</h1>
            <p>{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</p>
          </header>

          <section className="match-hero" aria-label="Scoreboard">
            <div className="match-hero__top">
              <p className="match-hero__comp">{event.sport.name}{event.competition ? ` · ${event.competition.name}` : ''}{event.round ? ` · ${event.round}` : ''}</p>
              <span className={`game-card__status ${event.status === 'live' ? 'is-live' : event.status === 'completed' ? 'is-final' : ''}`}>{labelForStatus(event.status)}</span>
            </div>

            <div className="match-hero__body">
              {event.participants.length > 0 ? (
                <div className="match-hero__teams">
                  {event.participants.map((p) => (
                    <div key={`${p.side}-${p.name}`} className="match-hero__team">
                      <div>
                        <div className="match-hero__team-name">{p.name}</div>
                        <div className="match-hero__team-sub">{p.side === 'home' ? 'Home' : p.side === 'away' ? 'Away' : (p.shortName ?? 'Team')}</div>
                      </div>
                      <div className={`match-hero__score ${p.score == null ? 'is-empty' : ''}`}>{p.score ?? '–'}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <DataState title="Participants unavailable" description="Participant details have not been synced for this event yet." tone="warning" />
              )}
            </div>

            <dl className="match-hero__meta">
              <div><dt>Status</dt><dd>{labelForStatus(event.status)}</dd></div>
              <div><dt>Start</dt><dd>{formatDate(event.startTimeUtc)}</dd></div>
              <div><dt>Venue</dt><dd>{event.venue || 'TBA'}</dd></div>
              <div><dt>Round</dt><dd>{event.round || '—'}</dd></div>
            </dl>

            <p className="match-hero__provenance">
              Source: {event.provenance.source ?? 'configured provider'}{event.provenance.attribution ? ` · ${event.provenance.attribution}` : ''} · Last synced: {event.provenance.lastSyncedAt ? formatDate(event.provenance.lastSyncedAt) : 'unavailable'}
            </p>
          </section>

          <div style={{ marginTop: 20, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <Link className="text-link" href={`/sports/${event.sport.slug}`}>More {event.sport.name}</Link>
            <Link className="text-link" href="/scores">All scores</Link>
            <Link className="text-link" href="/fixtures">Fixtures</Link>
          </div>
        </>
      )}
    </main>
  );
}
