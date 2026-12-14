'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiClient } from '../../../lib/api-client';
import { DataState } from '../../data-state';

type Sport = { id: string; slug: string; name: string; category: string; isActive: boolean };
type SportsResponse = { data: Sport[]; source?: 'express-api' | 'database' | 'supabase' | 'sample' };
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

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function SportDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [sport, setSport] = useState<Sport | null>(null);
  const [source, setSource] = useState<SportsResponse['source']>();
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoaded, setEventsLoaded] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [followMsg, setFollowMsg] = useState('');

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
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetch(`/api/v1/events?sport=${encodeURIComponent(slug)}&limit=20`, { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ data?: EventItem[] }>)
      .then((body) => { if (!cancelled) setEvents(Array.isArray(body.data) ? body.data : []); })
      .catch(() => { if (!cancelled) setEvents([]); })
      .finally(() => { if (!cancelled) setEventsLoaded(true); });
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetch('/api/me/follows', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) return null;
        return (await r.json()) as { data?: Array<{ entity_type: string; entity_id: string }> };
      })
      .then((body) => {
        if (cancelled || !body?.data) return;
        setFollowing(body.data.some((f) => f.entity_type === 'sport' && f.entity_id === slug));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [slug]);

  async function toggleFollow() {
    if (!slug) return;
    setFollowBusy(true); setFollowMsg('');
    try {
      const method = following ? 'DELETE' : 'POST';
      const res = await fetch('/api/me/follows', {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ entityType: 'sport', entityId: slug }),
      });
      if (res.status === 401) { setFollowMsg('Sign in to follow sports.'); return; }
      if (!res.ok) { setFollowMsg('Could not update follow.'); return; }
      setFollowing(!following);
    } finally { setFollowBusy(false); }
  }

  if (loading) {
    return <main className="page-container content-page"><DataState title="Loading sport" description="Getting the sport directory entry." /></main>;
  }
  if (unavailable) {
    return (
      <main className="page-container content-page">
        <DataState title="Sport details unavailable" description="The sports directory could not be loaded. Please try again later." tone="warning" />
      </main>
    );
  }
  if (!sport) {
    return (
      <main className="page-container content-page">
        <DataState title="Sport not found" description="This sport is not in the current directory." />
        <Link className="text-link" href="/sports">Back to all sports <span aria-hidden="true">→</span></Link>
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
        <div className="sport-detail-icon" aria-hidden="true">◈</div>
        <div>
          <p className="eyebrow">{sport.category.replaceAll('-', ' ')}</p>
          <h1>{sport.name}</h1>
          <p>Follow {sport.name.toLowerCase()} coverage, schedules, and results on Sporteefied.</p>
          <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => void toggleFollow()} disabled={followBusy}>
              {following ? 'Following' : 'Follow sport'}
            </button>
            {followMsg ? <span className="auth-message">{followMsg}</span> : null}
          </div>
        </div>
      </header>

      <div className="sport-detail-grid">
        <section className="surface-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NEWS &amp; STORIES</p>
              <h2>Coverage</h2>
            </div>
            <span className="status-pill">Live feed</span>
          </div>
          <p style={{ marginTop: 8 }}>
            See latest {sport.name.toLowerCase()} headlines from configured free RSS sources.
          </p>
          <Link className="text-link" href={`/news?q=${encodeURIComponent(sport.name)}`}>Browse {sport.name} news <span aria-hidden="true">→</span></Link>
        </section>

        <section className="surface-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SCORES &amp; EVENTS</p>
              <h2>Schedule & results</h2>
            </div>
            <span className={`status-pill ${events.length > 0 ? 'status-pill--positive' : ''}`}>{events.length > 0 ? `${events.length} events` : 'No data yet'}</span>
          </div>

          {!eventsLoaded && <DataState title="Loading events" description={`Checking for ${sport.name.toLowerCase()} events.`} />}
          {eventsLoaded && events.length === 0 && (
            <DataState
              title="No events synced yet"
              description="Events appear after free-source ingestion runs (ESPN scoreboard / configured providers). Admin can trigger ingestion from the admin endpoint."
              tone="warning"
            />
          )}
          {eventsLoaded && events.length > 0 && (
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {events.map((event) => {
                const home = event.participants?.find((p) => p.side === 'home');
                const away = event.participants?.find((p) => p.side === 'away');
                return (
                  <Link key={event.id} href={`/events/${event.id}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <span className="eyebrow" style={{ margin: 0 }}>{event.competition?.name ?? sport.name}</span>
                      <span className="status-pill">{event.status}</span>
                    </div>
                    <div style={{ marginTop: 6, fontWeight: 600 }}>
                      {home?.name ?? 'TBD'} {home?.score != null ? home.score : ''} <span style={{ opacity: 0.7 }}>vs</span> {away?.score != null ? away.score : ''} {away?.name ?? 'TBD'}
                    </div>
                    <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <p className="provenance-line">
        Directory source: {source === 'sample' ? 'sample catalog' : 'configured directory'} · Events source: database (when available)
      </p>
    </main>
  );
}
