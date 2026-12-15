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
    title: 'Live hub',
    description:
      'Browse current multi-sport events. Scores and event details appear only from approved or demo-marked sources.',
    empty: 'live events',
    status: 'live',
  },
  scores: {
    eyebrow: 'RESULTS',
    title: 'Final & recent scores',
    description: 'Review completed results by sport. Sporteefied does not estimate or invent final scores.',
    empty: 'completed results',
    status: 'completed',
  },
  fixtures: {
    eyebrow: 'SCHEDULE',
    title: 'Upcoming fixtures',
    description: 'Browse upcoming event schedules from the configured data source.',
    empty: 'upcoming fixtures',
    status: 'scheduled',
  },
} as const;

const tabs = [
  { href: '/live', mode: 'live', label: 'Live now' },
  { href: '/scores', mode: 'scores', label: 'Scores' },
  { href: '/fixtures', mode: 'fixtures', label: 'Fixtures' },
] as const;

type EventView = keyof typeof views;

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function labelForStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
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
    <main className="page-container content-page event-board-page">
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
            {source === 'database' ? 'DB-backed' : source === 'loading' ? 'Loading' : 'Unavailable'}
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
              description="No matching events are in the database yet. Demo ingestion can populate sample events (clearly marked as demo data)."
              tone="warning"
            />
            <p className="provenance-line">Source: {source === 'database' ? 'Sporteefied database' : 'unavailable'} · Last updated: {new Date().toLocaleString()}</p>
          </>
        )}

        {loaded && filtered.length > 0 && (
          <div className="event-list" style={{ display: 'grid', gap: 12 }}>
            {filtered.map((event) => {
              const home = event.participants?.find((p) => p.side === 'home');
              const away = event.participants?.find((p) => p.side === 'away');
              return (
                <Link key={event.id} href={`/events/${event.id}`} className="content-card">
                  <div className="content-card__meta">
                    <p className="eyebrow" style={{ margin: 0 }}>{event.sport.name}{event.competition ? ` · ${event.competition.name}` : ''}</p>
                    <span className={`status-pill ${event.status === 'live' ? 'status-pill--positive' : ''}`}>{labelForStatus(event.status)}</span>
                  </div>
                  <h3 className="content-card__title" style={{ fontSize: '1.1rem' }}>
                    <span>{home?.name ?? 'TBD'}</span>
                    {home?.score != null ? <span> {home.score}</span> : null}
                    <span style={{ opacity: 0.6, fontWeight: 500 }}> vs </span>
                    {away?.score != null ? <span>{away.score} </span> : null}
                    <span>{away?.name ?? 'TBD'}</span>
                  </h3>
                  <p className="content-card__summary">
                    {formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}{event.round ? ` · ${event.round}` : ''}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
