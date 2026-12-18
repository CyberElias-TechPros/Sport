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

type RelatedEvent = {
  id: string;
  start_time_utc: string;
  status: string;
  competition_name: string | null;
  home_name: string | null;
  away_name: string | null;
  home_score: string | null;
  away_score: string | null;
};

type RelatedNews = {
  slug: string;
  title: string;
  source_name: string | null;
  published_at: string | null;
  created_at: string;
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

async function loadRelatedEvents(event: EventDetail): Promise<RelatedEvent[]> {
  try {
    return await dbQuery<RelatedEvent>(
      `select e.id, e.start_time_utc, e.status, c.name as competition_name,
              max(case when ep.side='home' then ep.name end) as home_name,
              max(case when ep.side='away' then ep.name end) as away_name,
              max(case when ep.side='home' then ep.score end) as home_score,
              max(case when ep.side='away' then ep.score end) as away_score
       from public.events e
       left join public.competitions c on c.id = e.competition_id
       left join public.event_participants ep on ep.event_id = e.id
       where e.id <> $1 and (
         (c.slug = $2 and $2 is not null) or (e.sport_id = (select sport_id from public.events where id = $1 limit 1))
       )
       group by e.id, e.start_time_utc, e.status, c.name
       order by case when e.status = 'live' then 0 when e.status = 'scheduled' then 1 else 2 end,
                abs(extract(epoch from (e.start_time_utc - $3::timestamptz))) asc
       limit 6`,
      [event.id, event.competition?.slug ?? null, event.startTimeUtc],
    );
  } catch {
    return [];
  }
}

async function loadRelatedNews(event: EventDetail): Promise<RelatedNews[]> {
  try {
    const terms = [event.sport.name, event.competition?.name, ...event.participants.map((p) => p.name)]
      .filter((t): t is string => Boolean(t && t.length >= 3))
      .slice(0, 3);
    if (terms.length === 0) return [];
    const like = `%${terms[0]}%`;
    return await dbQuery<RelatedNews>(
      `select slug, title, source_name, published_at, created_at
       from public.articles
       where status = 'published' and (title ilike $1 or coalesce(summary,'') ilike $1)
       order by coalesce(published_at, created_at) desc
       limit 4`,
      [like],
    );
  } catch {
    return [];
  }
}

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' });
}

function shortDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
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

  const [relatedEvents, relatedNews] = event
    ? await Promise.all([loadRelatedEvents(event), loadRelatedNews(event)])
    : [[], []];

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
            <p className="eyebrow">MATCH CENTER · {event.sport.name}{event.competition ? ` · ${event.competition.name}` : ''}</p>
            <h1>{homeName} <span style={{ color: '#777', fontWeight: 700 }}>vs</span> {awayName}</h1>
            <p>{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</p>
          </header>

          <div className="article-layout">
            <div>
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
                            <div className="match-hero__team-sub">{p.side === 'home' ? 'Home' : p.side === 'away' ? 'Away' : (p.shortName ?? 'Participant')}</div>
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

              <section className="page-panel" style={{ marginTop: 20 }} aria-label="Match brief">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">SPORTEEFIED MATCH BRIEF</p>
                    <h2>{event.status === 'scheduled' ? 'Match preview' : event.status === 'live' ? 'Live match update' : 'Match report'}</h2>
                  </div>
                </div>
                <div className="article-body" style={{ marginTop: 12 }}>
                  <p>
                    {homeName} {event.status === 'scheduled' ? 'face' : event.status === 'live' ? 'are facing' : 'faced'} {awayName}
                    {event.competition ? ` in ${event.competition.name}` : ` in ${event.sport.name}`}
                    {event.round ? ` (${event.round})` : ''}.
                    {event.venue ? ` The match ${event.status === 'scheduled' ? 'is set for' : event.status === 'live' ? 'is underway at' : 'was played at'} ${event.venue}.` : ''}
                  </p>
                  <p>
                    {event.status === 'scheduled' && `Kickoff is scheduled for ${formatDate(event.startTimeUtc)}. Sporteefied will show the score and status here as provider data updates.`}
                    {event.status === 'live' && `The match is currently live${home?.score != null && away?.score != null ? ` with the score at ${homeName} ${home.score}–${away.score} ${awayName}` : ''}. Refresh for the latest verified score.`}
                    {event.status === 'completed' && `${home?.score != null && away?.score != null ? `The final score was ${homeName} ${home.score}–${away.score} ${awayName}.` : 'The match has finished. Final score details will appear here when the provider confirms them.'}`}
                    {(event.status === 'postponed' || event.status === 'cancelled' || event.status === 'delayed') && `This match is currently marked as ${labelForStatus(event.status).toLowerCase()}. Check back for updated scheduling information from the data provider.`}
                  </p>
                  <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                    This brief is based on verified match data synced by Sporteefied{event.provenance.source ? ` (source: ${event.provenance.source})` : ''}. Line-by-line stats, timelines, and play-by-play are shown only when a configured provider supplies them.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
                  <Link className="btn btn-secondary" href={`/sports/${event.sport.slug}`}>More {event.sport.name}</Link>
                  <Link className="btn btn-secondary" href="/news">Latest news</Link>
                  <Link className="btn btn-secondary" href="/fixtures">Fixtures</Link>
                </div>
              </section>

              {relatedEvents.length > 0 && (
                <section className="section-block" aria-label="Related matches">
                  <div className="section-head">
                    <h2 className="section-head__title" style={{ fontSize: '1.7rem' }}>More matches</h2>
                    <Link className="section-head__link" href="/scores">All scores</Link>
                  </div>
                  <div className="game-list">
                    {relatedEvents.map((ev) => {
                      const isFinal = ev.status === 'completed';
                      const statusClass = ev.status === 'live' ? 'is-live' : isFinal ? 'is-final' : '';
                      return (
                        <Link key={ev.id} href={`/events/${ev.id}`} className="game-card">
                          <div className="game-card__top">
                            <p className="game-card__comp">{ev.competition_name || event.sport.name}</p>
                            <span className={`game-card__status ${statusClass}`}>{labelForStatus(ev.status)}</span>
                          </div>
                          <div className="game-card__body">
                            <div className="game-card__team">
                              <span className="game-card__team-name">{ev.home_name || 'TBD'}</span>
                              <span className={`game-card__score ${ev.home_score == null ? 'is-empty' : ''}`}>{ev.home_score ?? '–'}</span>
                            </div>
                            <div className="game-card__team">
                              <span className="game-card__team-name">{ev.away_name || 'TBD'}</span>
                              <span className={`game-card__score ${ev.away_score == null ? 'is-empty' : ''}`}>{ev.away_score ?? '–'}</span>
                            </div>
                          </div>
                          <div className="game-card__footer">
                            <p className="game-card__meta">{shortDate(ev.start_time_utc)}</p>
                            <span className="game-card__cta">Game center →</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            <aside className="article-aside" aria-label="Related news and links">
              <div className="page-panel">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">RELATED NEWS</p>
                    <h2 style={{ margin: '6px 0 0', fontSize: '1.3rem' }}>Around {event.sport.name}</h2>
                  </div>
                </div>
                {relatedNews.length > 0 ? (
                  <div className="aside-story-list">
                    {relatedNews.map((n) => (
                      <Link key={n.slug} href={`/news/${n.slug}`} className="aside-story">
                        <span className="aside-story__source">{n.source_name ?? 'News'}</span>
                        <span className="aside-story__title">{n.title}</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="meta-line" style={{ marginTop: 12 }}>No related headlines yet. Run news ingestion from Admin to pull the latest stories.</p>
                )}
                <p style={{ marginTop: 16 }}>
                  <Link className="text-link" href="/news">All news →</Link>
                </p>
              </div>

              <div className="page-panel" style={{ marginTop: 20 }}>
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">QUICK LINKS</p>
                    <h2 style={{ margin: '6px 0 0', fontSize: '1.3rem' }}>More on Sporteefied</h2>
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 0, marginTop: 8 }}>
                  <Link className="list-row" href={`/sports/${event.sport.slug}`}><div className="list-row__title" style={{ marginTop: 0 }}>{event.sport.name} hub</div><div className="list-row__meta">News, schedule, and results</div></Link>
                  <Link className="list-row" href="/live"><div className="list-row__title" style={{ marginTop: 0 }}>Live scores</div><div className="list-row__meta">What’s happening now</div></Link>
                  <Link className="list-row" href="/fixtures"><div className="list-row__title" style={{ marginTop: 0 }}>Fixtures</div><div className="list-row__meta">Upcoming matches and events</div></Link>
                  <Link className="list-row" href="/communities"><div className="list-row__title" style={{ marginTop: 0 }}>Communities</div><div className="list-row__meta">Talk with other fans</div></Link>
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
