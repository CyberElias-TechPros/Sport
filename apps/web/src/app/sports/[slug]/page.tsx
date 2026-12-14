'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiClient } from '../../../lib/api-client';
import { DataState } from '../../data-state';

type Sport = { id: string; slug: string; name: string; category: string; isActive: boolean };
type SportsResponse = { data: Sport[]; source?: 'express-api' | 'database' | 'supabase' | 'sample' };

export default function SportDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [sport, setSport] = useState<Sport | null>(null);
  const [source, setSource] = useState<SportsResponse['source']>();
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<SportsResponse>('/sports')
      .then((body) => {
        if (cancelled) return;
        setSport(body.data.find((item) => item.slug === slug && item.isActive) ?? null);
        setSource(body.source);
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="page-container content-page">
        <DataState title="Loading sport" description="Getting the sport directory entry." />
      </main>
    );
  }
  if (unavailable) {
    return (
      <main className="page-container content-page">
        <DataState
          title="Sport details unavailable"
          description="The sports directory could not be loaded. Please try again later."
          tone="warning"
        />
      </main>
    );
  }
  if (!sport) {
    return (
      <main className="page-container content-page">
        <DataState
          title="Sport not found"
          description="This sport is not in the current directory."
        />
        <Link className="text-link" href="/sports">
          Back to all sports <span aria-hidden="true">→</span>
        </Link>
      </main>
    );
  }

  return (
    <main className="page-container content-page sport-detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/sports">Sports</Link>
        <span aria-hidden="true">/</span>
        <span>{sport.name}</span>
      </nav>
      <header className="sport-detail-hero">
        <div className="sport-detail-icon" aria-hidden="true">
          ◈
        </div>
        <div>
          <p className="eyebrow">{sport.category.replaceAll('-', ' ')}</p>
          <h1>{sport.name}</h1>
          <p>
            Explore public coverage and discover what is available for {sport.name.toLowerCase()}.
          </p>
        </div>
      </header>
      <div className="sport-detail-grid">
        <section className="surface-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NEWS &amp; STORIES</p>
              <h2>Coverage</h2>
            </div>
            <span className="status-pill">Unavailable</span>
          </div>
          <DataState
            title="No verified coverage yet"
            description="News sources are not connected until rights are verified."
            tone="warning"
          />
        </section>
        <section className="surface-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SCORES &amp; EVENTS</p>
              <h2>Schedule</h2>
            </div>
            <span className="status-pill">Unavailable</span>
          </div>
          <DataState
            title="No verified schedule yet"
            description="Scores and fixtures will appear after an approved provider is configured."
            tone="warning"
          />
        </section>
      </div>
      <p className="provenance-line">
        Directory source: {source === 'sample' ? 'sample catalog' : 'configured directory'} · Last
        updated: unavailable
      </p>
    </main>
  );
}
