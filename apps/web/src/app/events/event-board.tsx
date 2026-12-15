'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { DataState } from '../data-state';

type EventItem = {
  id: string;
  startTimeUtc: string;
  venue: string | null;
  status: string;
  round: string | null;
  sport: { slug: string; name: string };
  competition: { slug: string; name: string } | null;
  participants?: Array<{ name: string; shortName: string | null; side: string | null; score: string | null }>;
};

const views = {
  live: {
    eyebrow: 'SCORES & EVENTS',
    title: 'Live scores',
    description:
      'Follow live matches and events across sports. Scores and event details appear only from configured sources.',
    empty: 'live events',
    status: 'live',
  },
  scores: {
    eyebrow: 'RESULTS',
    title: 'Scores & results',
    description: 'Final and recent results by sport. Sporteefied does not estimate or invent scores.',
    empty: 'completed results',
    status: 'completed',
  },
  fixtures: {
    eyebrow: 'SCHEDULE',
    title: 'Fixtures',
    description: 'Upcoming schedules across sports from the configured data source.',
    empty: 'upcoming fixtures',
    status: 'scheduled',
  },
} as const;

const tabs = [
  { href: '/live', mode: 'live', label: 'Live' },
  { href: '/scores', mode: 'scores', label: 'Scores' },
  { href: '/fixtures', mode: 'fixtures', label: 'Fixtures' },
] as const;

type EventView = keyof typeof views;

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { weekday: 'short', dateStyle: 'medium', timeStyle: 'short' });
}

function labelForStatus(status: string) {
  const map: Record<string, string> = { scheduled: 'Scheduled', live: 'Live', completed: 'FT', postponed: 'Postponed', cancelled: 'Cancelled', delayed: 'Delayed' };
  return map[status] ?? (status.charAt(0).toUpperCase() + status.slice(1));
}

function scoreValue(v: string | null | undefined): number | null {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function EventBoard({ mode }: { mode: EventView }) {
  const [activeSport, setActiveSport] = useState('All sports');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [source, setSource] = useState<string>('loading');
  const [loaded, setLoaded] = useState(false);
  const view = views[mode];

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ status: view.status, limit: '50' });
    fetch(`/api/v1/events?${params.toString()}`, { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ data?: EventItem[]; source?: string }>)
      .then((body) => {
        if (cancelled) return;
        setEvents(Array.isArray(body.data) ? body.data : []);
        setSource(body.source ?? 'unknown');
      })
      .catch(() => {
        if (!cancelled) {
          setEvents([]);
          setSource('unavailable');
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [view.status]);

  const sports = useMemo(() => {
    const names = Array.from(new Set(events.map((e) => e.sport.name))).sort();
    return ['All sports', ...names];
  }, [events]);

  const filtered = useMemo(
    () => (activeSport === 'All sports' ? events : events.filter((e) => e.sport.name === activeSport)),
    [events, activeSport],
  );

  const sportPrefix = activeSport === 'All sports' ? '' : `${activeSport} `;

  return (
    <main className="page-container content-page scoreboard-page">
      <header className="page-intro">
        <p className="eyebrow">{view.eyebrow}</p>
        <h1>{view.title}</h1>
        <p>{view.description}</p>
      </header>

      <nav className="event-view-tabs" aria-label="Scores and fixtures">
        {tabs.map((tab) => (
          <Link
            key={tab.mode}
            href={tab.href}
            aria-current={mode === tab.mode ? 'page' : undefined}
            className={mode === tab.mode ? 'event-view-tab is-active' : 'event-view-tab'}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <section className="page-panel" aria-label={`${view.title} filters and results`}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">SPORT FILTER</p>
            <h2>Browse by sport</h2>
          </div>
          <span className={`status-pill ${source === 'database' ? 'status-pill--positive' : 'status-pill--warning'}`}>
            {source === 'database' ? 'Live data' : source === 'loading' ? 'Loading' : 'Unavailable'}
          </span>
        </div>

        <div className="event-sport-filters" role="group" aria-label="Filter events by sport">
          {sports.map((sport) => (
            <button
              key={sport}
              type="button"
              className={activeSport === sport ? 'event-sport-filter is-active' : 'event-sport-filter'}
              aria-pressed={activeSport === sport}
              onClick={() => setActiveSport(sport)}
            >
              {sport}
            </button>
          ))}
        </div>

        {!loaded && <DataState title="Loading events" description="Fetching the latest available events." tone="neutral" />}

        {loaded && filtered.length === 0 && (
          <>
            <DataState
              title={`No ${sportPrefix}${view.empty} available`}
              description="No matching events are in the database yet. Run ingestion from Admin to sync scores and schedules from configured sources."
              tone="warning"
            />
            <p className="provenance-line">Source: {source === 'database' ? 'Sporteefied database' : 'unavailable'} · Last updated: {new Date().toLocaleString()}</p>
          </>
        )}

        {loaded && filtered.length > 0 && (
          <div className="game-list">
            {filtered.map((event) => {
              const home = event.participants?.find((p) => p.side === 'home');
              const away = event.participants?.find((p) => p.side === 'away');
              const hs = scoreValue(home?.score);
              const as = scoreValue(away?.score);
              const isFinal = event.status === 'completed';
              const homeWin = isFinal && hs != null && as != null && hs > as;
              const awayWin = isFinal && hs != null && as != null && as > hs;
              const statusClass = event.status === 'live' ? 'is-live' : isFinal ? 'is-final' : '';

              return (
                <Link key={event.id} href={`/events/${event.id}`} className="game-card">
                  <div className="game-card__top">
                    <p className="game-card__comp">{event.sport.name}{event.competition ? ` · ${event.competition.name}` : ''}{event.round ? ` · ${event.round}` : ''}</p>
                    <span className={`game-card__status ${statusClass}`}>{labelForStatus(event.status)}</span>
                  </div>
                  <div className="game-card__body">
                    <div className="game-card__team">
                      <span className={`game-card__team-name ${homeWin ? 'is-winner' : awayWin ? 'is-loser' : ''}`}>{home?.name ?? 'TBD'}</span>
                      <span className={`game-card__score ${awayWin ? 'is-loser' : ''} ${home?.score == null ? 'is-empty' : ''}`}>{home?.score ?? '–'}</span>
                    </div>
                    <div className="game-card__team">
                      <span className={`game-card__team-name ${awayWin ? 'is-winner' : homeWin ? 'is-loser' : ''}`}>{away?.name ?? 'TBD'}</span>
                      <span className={`game-card__score ${homeWin ? 'is-loser' : ''} ${away?.score == null ? 'is-empty' : ''}`}>{away?.score ?? '–'}</span>
                    </div>
                  </div>
                  <div className="game-card__footer">
                    <p className="game-card__meta">{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</p>
                    <span className="game-card__cta">Game center →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
