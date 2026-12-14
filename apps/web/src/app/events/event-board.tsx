'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DataState } from '../data-state';

const sports = ['All sports', 'Football', 'Basketball', 'Formula 1', 'Cricket', 'Tennis'];

const views = {
  live: {
    eyebrow: 'SCORES & EVENTS',
    title: 'Live hub',
    description:
      'Browse current multi-sport events. Scores and event details appear only from approved, rights-cleared sources.',
    empty: 'live events',
  },
  scores: {
    eyebrow: 'RESULTS',
    title: 'Final & recent scores',
    description:
      'Review verified results by sport. Sporteefied does not estimate or invent final scores.',
    empty: 'completed results',
  },
  fixtures: {
    eyebrow: 'SCHEDULE',
    title: 'Upcoming fixtures',
    description: 'Browse upcoming event schedules when a permitted, verified source is available.',
    empty: 'upcoming fixtures',
  },
} as const;

const tabs = [
  { href: '/live', mode: 'live', label: 'Live now' },
  { href: '/scores', mode: 'scores', label: 'Scores' },
  { href: '/fixtures', mode: 'fixtures', label: 'Fixtures' },
] as const;

type EventView = keyof typeof views;

export function EventBoard({ mode }: { mode: EventView }) {
  const [activeSport, setActiveSport] = useState('All sports');
  const view = views[mode];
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
          <span className="status-pill status-pill--warning">Provider not connected</span>
        </div>

        <div className="event-sport-filters" role="group" aria-label="Filter events by sport">
          {sports.map((sport) => (
            <button
              key={sport}
              type="button"
              className={
                activeSport === sport ? 'event-sport-filter is-active' : 'event-sport-filter'
              }
              aria-pressed={activeSport === sport}
              onClick={() => setActiveSport(sport)}
            >
              {sport}
            </button>
          ))}
        </div>

        <DataState
          title={`No verified ${sportPrefix}${view.empty} available`}
          description="Sporteefied will not invent scores, schedules, event details, or timestamps. Event data will appear only after a licensed provider is approved and verified."
          tone="warning"
        />
        <p className="provenance-line">Source: none configured · Last updated: unavailable</p>
      </section>
    </main>
  );
}
