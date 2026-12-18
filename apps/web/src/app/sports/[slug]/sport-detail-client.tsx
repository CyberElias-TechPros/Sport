'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DataState } from '../../data-state';

export type SportEventItem = {
  id: string;
  startTimeUtc: string;
  venue: string | null;
  status: string;
  round: string | null;
  sportSlug: string;
  sportName: string;
  competitionSlug: string | null;
  competitionName: string | null;
  participants: Array<{ name: string; shortName: string | null; side: string | null; score: string | null }>;
};

export type SportArticleItem = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  source_name: string | null;
  image_url: string | null;
  published_at: string | null;
  created_at: string;
  type: string;
};

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function timeAgo(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return days < 7 ? `${days}d ago` : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function statusLabel(status: string) {
  const map: Record<string, string> = { scheduled: 'Upcoming', live: 'Live', completed: 'Final', postponed: 'Postponed', cancelled: 'Cancelled', delayed: 'Delayed' };
  return map[status] ?? status;
}

export function SportDetailClient({
  slug,
  sportName,
  sportCategory,
  initialEvents,
  initialArticles,
}: {
  slug: string;
  sportName: string;
  sportCategory: string;
  initialEvents: SportEventItem[];
  initialArticles: SportArticleItem[];
}) {
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [followMsg, setFollowMsg] = useState('');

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

  const live = initialEvents.filter((e) => e.status === 'live');
  const upcoming = initialEvents.filter((e) => e.status === 'scheduled').slice(0, 6);
  const recent = initialEvents.filter((e) => e.status !== 'scheduled' && e.status !== 'live').slice(0, 6);
  const editorial = initialArticles.filter((a) => a.type === 'editorial').slice(0, 2);
  const headlines = initialArticles.filter((a) => a.type !== 'editorial').slice(0, 8);

  return (
    <main className="page-container content-page sport-detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/sports">Sports</Link>
        <span aria-hidden="true">/</span>
        <span>{sportName}</span>
      </nav>
      <header className="sport-detail-hero">
        <div className="sport-detail-icon" aria-hidden="true">◈</div>
        <div>
          <p className="eyebrow">{sportCategory.replaceAll('-', ' ')}</p>
          <h1>{sportName}</h1>
          <p>Follow {sportName.toLowerCase()} coverage, scores, fixtures, and original Sporteefied stories in one place.</p>
          <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => void toggleFollow()} disabled={followBusy}>
              {following ? 'Following' : 'Follow sport'}
            </button>
            <Link className="btn btn-secondary" href={`/news?q=${encodeURIComponent(sportName)}`}>News</Link>
            <Link className="btn btn-secondary" href={`/scores?sport=${encodeURIComponent(slug)}`}>Scores</Link>
            {followMsg ? <span className="auth-message">{followMsg}</span> : null}
          </div>
        </div>
      </header>

      <div className="sport-detail-grid">
        <section className="surface-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SCORES &amp; FIXTURES</p>
              <h2>{live.length > 0 ? 'Live & upcoming' : 'Schedule & results'}</h2>
            </div>
            <span className={`status-pill ${initialEvents.length > 0 ? 'status-pill--positive' : ''}`}>
              {initialEvents.length > 0 ? `${initialEvents.length} events` : 'No data yet'}
            </span>
          </div>

          {initialEvents.length === 0 && (
            <DataState
              title="No events synced yet"
              description={`When ${sportName.toLowerCase()} fixtures and scores are ingested, they’ll appear here automatically.`}
              tone="warning"
            />
          )}

          {live.length > 0 && (
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {live.map((event) => {
                const home = event.participants?.find((p) => p.side === 'home');
                const away = event.participants?.find((p) => p.side === 'away');
                return (
                  <Link key={event.id} href={`/events/${event.id}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <span className="eyebrow" style={{ margin: 0 }}>{event.competitionName ?? sportName}</span>
                      <span className="status-pill status-pill--danger">Live</span>
                    </div>
                    <div style={{ marginTop: 6, fontWeight: 600 }}>
                      {home?.name ?? 'TBD'} {home?.score ?? ''} <span style={{ opacity: 0.7 }}>vs</span> {away?.score ?? ''} {away?.name ?? 'TBD'}
                    </div>
                    <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</div>
                  </Link>
                );
              })}
            </div>
          )}

          {upcoming.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p className="eyebrow">UPCOMING</p>
              <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                {upcoming.map((event) => {
                  const home = event.participants?.find((p) => p.side === 'home');
                  const away = event.participants?.find((p) => p.side === 'away');
                  return (
                    <Link key={event.id} href={`/events/${event.id}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <span className="eyebrow" style={{ margin: 0 }}>{event.competitionName ?? sportName}</span>
                        <span className="status-pill">{statusLabel(event.status)}</span>
                      </div>
                      <div style={{ marginTop: 6, fontWeight: 600 }}>
                        {home?.name ?? 'TBD'} <span style={{ opacity: 0.7 }}>vs</span> {away?.name ?? 'TBD'}
                      </div>
                      <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {recent.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p className="eyebrow">RECENT RESULTS</p>
              <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                {recent.map((event) => {
                  const home = event.participants?.find((p) => p.side === 'home');
                  const away = event.participants?.find((p) => p.side === 'away');
                  return (
                    <Link key={event.id} href={`/events/${event.id}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <span className="eyebrow" style={{ margin: 0 }}>{event.competitionName ?? sportName}</span>
                        <span className="status-pill">{statusLabel(event.status)}</span>
                      </div>
                      <div style={{ marginTop: 6, fontWeight: 600 }}>
                        {home?.name ?? 'TBD'} {home?.score ?? ''} <span style={{ opacity: 0.7 }}>-</span> {away?.score ?? ''} {away?.name ?? 'TBD'}
                      </div>
                      <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{formatDate(event.startTimeUtc)}{event.venue ? ` · ${event.venue}` : ''}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <p style={{ marginTop: 16 }}>
            <Link className="text-link" href={`/scores?sport=${encodeURIComponent(slug)}`}>All {sportName} scores →</Link>
          </p>
        </section>

        <section className="surface-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NEWS &amp; STORIES</p>
              <h2>Latest {sportName} coverage</h2>
            </div>
            <span className="status-pill">{initialArticles.length > 0 ? `${initialArticles.length} stories` : 'Live feed'}</span>
          </div>

          {editorial.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <p className="eyebrow">SPORTEEFIED ORIGINALS</p>
              <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                {editorial.map((a) => (
                  <Link key={a.id} href={`/news/${a.slug}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                    <span className="eyebrow" style={{ margin: 0 }}>Sporteefied Editorial</span>
                    <div style={{ marginTop: 6, fontWeight: 700, lineHeight: 1.4 }}>{a.title}</div>
                    {a.summary ? <div style={{ marginTop: 6, fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>{a.summary}</div> : null}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {headlines.length > 0 ? (
            <div className="aside-story-list" style={{ marginTop: 14 }}>
              {headlines.map((a) => (
                <Link key={a.id} href={`/news/${a.slug}`} className="aside-story">
                  <span className="aside-story__source">{a.source_name ?? 'News'} · {timeAgo(a.published_at ?? a.created_at)}</span>
                  <span className="aside-story__title">{a.title}</span>
                </Link>
              ))}
            </div>
          ) : (
            <DataState
              title="No stories yet"
              description={`Headlines mentioning ${sportName.toLowerCase()} will appear here after ingestion runs.`}
              tone="warning"
            />
          )}

          <p style={{ marginTop: 16 }}>
            <Link className="text-link" href={`/news?q=${encodeURIComponent(sportName)}`}>More {sportName} news →</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
