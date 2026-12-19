'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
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

function toDateInputValue(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toDateInputValue(d);
}

function prettyDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { weekday: 'short', dateStyle: 'medium', timeStyle: 'short' });
}

function formatTime(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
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
  const view = views[mode];
  const [activeSport, setActiveSport] = useState('All sports');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [source, setSource] = useState<string>('loading');
  const [loaded, setLoaded] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => toDateInputValue(new Date()));
  const [useDateFilter, setUseDateFilter] = useState<boolean>(mode !== 'live');
  const today = toDateInputValue(new Date());

  useEffect(() => {
    setUseDateFilter(mode !== 'live');
  }, [mode]);

  // Fetch the current view. On the Live tab this is re-run on a timer so
  // in-progress games tick without the visitor reloading the page.
  const loadEvents = useCallback(() => {
    const params = new URLSearchParams({ status: view.status, limit: '60' });
    if (useDateFilter && selectedDate) params.set('date', selectedDate);
    fetch(`/api/v1/events?${params.toString()}`, { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ data?: EventItem[]; source?: string }>)
      .then((body) => {
        setEvents(Array.isArray(body.data) ? body.data : []);
        setSource(body.source ?? 'unknown');
        setLastUpdated(new Date());
      })
      .catch(() => {
        setEvents([]);
        setSource('unavailable');
      })
      .finally(() => setLoaded(true));
  }, [view.status, useDateFilter, selectedDate]);

  useEffect(() => {
    setLoaded(false);
    loadEvents();
    if (mode !== 'live') return;
    // Live tab: refresh every 30s. Backed by the 15-min ESPN scoreboard sync;
    // the poll picks up the freshest in-progress game data quickly.
    const id = setInterval(loadEvents, 30_000);
    return () => clearInterval(id);
  }, [mode, loadEvents]);

  const lastUpdatedLabel = lastUpdated ? lastUpdated.toLocaleString() : '—';

  const sports = useMemo(() => {
    const names = Array.from(new Set(events.map((e) => e.sport.name))).sort();
    return ['All sports', ...names];
  }, [events]);

  const filtered = useMemo(
    () => (activeSport === 'All sports' ? events : events.filter((e) => e.sport.name === activeSport)),
    [events, activeSport],
  );

  const grouped = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of filtered) {
      const key = ev.competition?.name ? `${ev.sport.name} · ${ev.competition.name}` : ev.sport.name;
      const arr = map.get(key) ?? [];
      arr.push(ev);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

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
            <p className="eyebrow">SCOREBOARD</p>
            <h2>{useDateFilter ? prettyDate(selectedDate) : 'Right now'}</h2>
          </div>
          <span className={`status-pill ${source === 'database' ? 'status-pill--positive' : 'status-pill--warning'}`}>
            {source === 'database' ? 'Live data' : source === 'loading' ? 'Loading' : 'Unavailable'}
          </span>
        </div>

        <div className="scoreboard-datebar" aria-label="Date navigation">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setUseDateFilter(true); setSelectedDate((d) => addDays(d, -1)); }} aria-label="Previous day">‹</button>
            <button type="button" className={`btn ${useDateFilter && selectedDate === addDays(today, -1) ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setUseDateFilter(true); setSelectedDate(addDays(today, -1)); }}>Yesterday</button>
            <button type="button" className={`btn ${useDateFilter && selectedDate === today ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setUseDateFilter(true); setSelectedDate(today); }}>Today</button>
            <button type="button" className={`btn ${useDateFilter && selectedDate === addDays(today, 1) ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setUseDateFilter(true); setSelectedDate(addDays(today, 1)); }}>Tomorrow</button>
            <button type="button" className="btn btn-secondary" onClick={() => { setUseDateFilter(true); setSelectedDate((d) => addDays(d, 1)); }} aria-label="Next day">›</button>
            {mode === 'live' && (
              <button type="button" className={`btn ${!useDateFilter ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUseDateFilter((v) => !v)}>
                {useDateFilter ? 'Show all live' : 'Filter by date'}
              </button>
            )}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#555', fontSize: '0.86rem', fontWeight: 600 }}>
            <span>Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => { if (e.target.value) { setUseDateFilter(true); setSelectedDate(e.target.value); } }}
              style={{ width: 'auto', minWidth: 160 }}
            />
          </label>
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
              title={useDateFilter ? `No ${sportPrefix}${view.empty} for this date` : `No ${sportPrefix}${view.empty} available`}
              description={useDateFilter
                ? 'Try another date, or switch tabs to see live, completed, or upcoming events.'
                : 'No matching events are in the database yet. Run ingestion from Admin to sync scores and schedules from configured sources.'}
              tone="warning"
            />
            <p className="provenance-line">Source: {source === 'database' ? 'Sporteefied database' : 'unavailable'} · Last updated: {lastUpdatedLabel}</p>
          </>
        )}

        {loaded && filtered.length > 0 && (
          <div style={{ display: 'grid', gap: 28 }}>
            {grouped.map(([groupName, groupEvents]) => (
              <div key={groupName}>
                <div className="section-head" style={{ marginBottom: 14 }}>
                  <h3 className="section-head__title" style={{ fontSize: '1.3rem' }}>{groupName}</h3>
                  <span style={{ color: '#666', fontSize: '0.82rem', fontWeight: 700 }}>{groupEvents.length} {groupEvents.length === 1 ? 'game' : 'games'}</span>
                </div>
                <div className="game-list">
                  {groupEvents.map((event) => {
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
                          <p className="game-card__comp">{event.competition?.name ?? event.sport.name}{event.round ? ` · ${event.round}` : ''}</p>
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
                          <p className="game-card__meta">{formatTime(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</p>
                          <span className="game-card__cta">Game center →</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {loaded && filtered.length > 0 && (
          <p className="provenance-line" style={{ marginTop: 18 }}>Source: Sporteefied database · Last updated: {lastUpdatedLabel}</p>
        )}
      </section>
    </main>
  );
}
