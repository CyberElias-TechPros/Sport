'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { filterActiveSports } from '@sporteefied/business-logic';
import { apiClient } from '../../lib/api-client';
import { DataState } from '../data-state';

type Sport = { id: string; slug: string; name: string; category: string; isActive: boolean };
type SportsResponse = { data: Sport[]; source?: 'express-api' | 'database' | 'supabase' | 'sample' };

export function SearchResults({ query }: { query: string }) {
  const [sports, setSports] = useState<Sport[]>([]);
  const [source, setSource] = useState<SportsResponse['source']>();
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

  const results = useMemo(() => filterActiveSports(sports, query), [query, sports]);

  if (loading) {
    return (
      <div className="page-panel">
        <DataState
          title="Loading search results"
          description="Searching the current sports directory."
        />
      </div>
    );
  }
  if (error) {
    return (
      <div className="page-panel">
        <DataState
          title="Search is unavailable"
          description="The current directory could not be loaded. Please try again later."
          tone="warning"
        />
      </div>
    );
  }
  if (!query) {
    return (
      <div className="page-panel">
        <DataState
          title="Search the sports directory"
          description="Enter a sport name above to see matching entries."
        />
      </div>
    );
  }
  if (results.length === 0) {
    return (
      <div className="page-panel">
        <DataState
          title="No sports matched that search"
          description="Try another term. Search currently covers the active sports directory only."
        />
      </div>
    );
  }

  return (
    <section className="search-results" aria-label="Sports search results">
      <p className="search-results__count">
        {results.length} {results.length === 1 ? 'result' : 'results'} in sports ·{' '}
        {source === 'sample' ? 'sample directory' : 'configured directory'}
      </p>
      <div className="sports-grid">
        {results.map((sport) => (
          <Link className="sport-card" href={`/sports/${sport.slug}`} key={sport.id}>
            <div className="sport-card__header">
              <div>
                <p className="eyebrow">SPORT</p>
                <h2>{sport.name}</h2>
              </div>
              <span className="sport-card__icon" aria-hidden="true">
                ◈
              </span>
            </div>
            <div className="sport-card__footer">
              <span>{sport.category.replaceAll('-', ' ')}</span>
              <span>Explore →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
