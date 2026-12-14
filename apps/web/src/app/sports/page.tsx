'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { filterActiveSports } from '@sporteefied/business-logic';
import { apiClient } from '../../lib/api-client';
import { DataState } from '../data-state';

type Sport = { id: string; slug: string; name: string; category: string; isActive: boolean };
type SportsResponse = { data: Sport[]; source?: 'express-api' | 'database' | 'supabase' | 'sample' };

const icons: Record<string, string> = {
  football: '⚽',
  basketball: '🏀',
  cricket: '🏏',
  tennis: '🎾',
  'formula-1': '🏁',
  athletics: '🏃',
};

export default function SportsPage() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [source, setSource] = useState<SportsResponse['source']>();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<SportsResponse>('/sports')
      .then((body) => {
        if (cancelled) return;
        setSports(body.data);
        setSource(body.source);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredSports = useMemo(() => filterActiveSports(sports, query), [sports, query]);

  return (
    <main className="page-container content-page sports-page">
      <header className="page-intro">
        <p className="eyebrow">FIND YOUR GAME</p>
        <h1>Explore sports</h1>
        <p>
          Start with a sport you love. Public coverage is browsable without an account; schedules
          and scores are shown only when verified.
        </p>
      </header>

      <section aria-label="Sports directory">
        <div className="sports-toolbar">
          <label className="visually-hidden" htmlFor="sports-search">
            Filter sports
          </label>
          <input
            id="sports-search"
            className="sports-search"
            type="search"
            placeholder="Search sports…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="status-pill">
            {loading ? 'Loading sports…' : `${filteredSports.length} sports`}
          </span>
        </div>

        {loading ? (
          <div className="page-panel">
            <DataState
              title="Loading sport directory"
              description="Getting the available sports list."
            />
          </div>
        ) : error ? (
          <div className="page-panel">
            <DataState
              title="Sport directory unavailable"
              description="The sports list could not be loaded. Please try again later."
              tone="warning"
            />
          </div>
        ) : filteredSports.length ? (
          <div className="sports-grid">
            {filteredSports.map((sport) => (
              <Link className="sport-card" href={`/sports/${sport.slug}`} key={sport.id}>
                <div className="sport-card__header">
                  <div>
                    <p className="eyebrow">SPORT</p>
                    <h2>{sport.name}</h2>
                  </div>
                  <span className="sport-card__icon" aria-hidden="true">
                    {icons[sport.slug] ?? '◈'}
                  </span>
                </div>
                <div className="sport-card__footer">
                  <span>{sport.category.replaceAll('-', ' ')}</span>
                  <span aria-hidden="true">Explore →</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="page-panel empty-search">
            <DataState
              title="No sports found"
              description="Try a different search, such as football, cricket, or tennis."
            />
          </div>
        )}

        {source === 'sample' && !loading && (
          <p className="provenance-line">
            These are sample directory entries, not a complete production catalog.
          </p>
        )}
      </section>
    </main>
  );
}
