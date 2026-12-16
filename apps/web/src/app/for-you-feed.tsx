'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Follow = { entity_type: string; entity_id: string };
type EventItem = {
  id: string;
  startTimeUtc?: string;
  start_time_utc?: string;
  status: string;
  sport?: { slug: string; name: string };
  competition?: { slug: string; name: string } | null;
  participants?: Array<{ name: string; side: string | null; score: string | null }>;
};
type ArticleItem = {
  id: string; title: string; slug: string; summary: string | null;
  source_name?: string | null; sourceName?: string | null;
  image_url?: string | null; imageUrl?: string | null;
  published_at?: string | null; publishedAt?: string | null;
  created_at?: string | null; createdAt?: string | null;
  type: string;
};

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

export function ForYouFeed() {
  const [follows, setFollows] = useState<Follow[] | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/me/follows', { cache: 'no-store' });
        if (!res.ok) { if (!cancelled) { setFollows([]); setLoaded(true); } return; }
        const body = (await res.json()) as { data?: Follow[] };
        const list = Array.isArray(body.data) ? body.data : [];
        if (cancelled) return;
        setFollows(list);
        const sportSlugs = list.filter((f) => f.entity_type === 'sport').map((f) => f.entity_id).slice(0, 5);
        const primary = sportSlugs[0];
        if (!primary) { setLoaded(true); return; }
        const [evRes, ...newsRes] = await Promise.all([
          fetch(`/api/v1/events?sport=${encodeURIComponent(primary)}&limit=6`, { cache: 'no-store' }).catch(() => null),
          ...sportSlugs.slice(0, 2).map((s) => fetch(`/api/v1/news?q=${encodeURIComponent(s)}&limit=4`, { cache: 'no-store' }).catch(() => null)),
        ]);
        if (cancelled) return;
        if (evRes && evRes.ok) {
          const evBody = (await evRes.json()) as { data?: EventItem[] };
          setEvents(Array.isArray(evBody.data) ? evBody.data.slice(0, 6) : []);
        }
        const allArticles: ArticleItem[] = [];
        for (const nr of newsRes) {
          if (!nr || !nr.ok) continue;
          const nb = (await nr.json()) as { data?: ArticleItem[] };
          if (Array.isArray(nb.data)) allArticles.push(...nb.data);
        }
        // dedupe by id
        const seen = new Set<string>();
        const deduped = allArticles.filter((a) => { if (seen.has(a.id)) return false; seen.add(a.id); return true; });
        setArticles(deduped.slice(0, 6));
      } catch {
        if (!cancelled) setFollows([]);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (!loaded) return null;
  if (!follows || follows.length === 0) {
    return (
      <section className="section-block" aria-label="For you">
        <div className="section-head">
          <div>
            <p className="eyebrow">FOR YOU</p>
            <h2 className="section-head__title">Follow sports to personalize your feed</h2>
          </div>
          <Link className="section-head__link" href="/sports">Browse sports</Link>
        </div>
        <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.8, maxWidth: 760 }}>
          Follow the sports you care about and Sporteefied will bring their latest scores and stories into one place.
        </p>
      </section>
    );
  }

  return (
    <section className="section-block" aria-label="For you">
      <div className="section-head">
        <div>
          <p className="eyebrow">FOR YOU</p>
          <h2 className="section-head__title">From the sports you follow</h2>
        </div>
        <Link className="section-head__link" href="/sports">Manage follows</Link>
      </div>

      {events.length > 0 && (
        <div className="game-list" style={{ marginBottom: 18 }}>
          {events.slice(0, 4).map((ev) => {
            const home = ev.participants?.find((p) => p.side === 'home');
            const away = ev.participants?.find((p) => p.side === 'away');
            const comp = ev.competition?.name || ev.sport?.name || 'Match';
            return (
              <Link key={ev.id} href={`/events/${ev.id}`} className="game-card">
                <div className="game-card__top">
                  <p className="game-card__comp">{comp}</p>
                  <span className={`game-card__status ${ev.status === 'live' ? 'is-live' : ev.status === 'completed' ? 'is-final' : ''}`}>{statusLabel(ev.status)}</span>
                </div>
                <div className="game-card__body">
                  <div className="game-card__team"><span className="game-card__team-name">{home?.name || 'TBD'}</span><span className={`game-card__score ${home?.score == null ? 'is-empty' : ''}`}>{home?.score ?? '–'}</span></div>
                  <div className="game-card__team"><span className="game-card__team-name">{away?.name || 'TBD'}</span><span className={`game-card__score ${away?.score == null ? 'is-empty' : ''}`}>{away?.score ?? '–'}</span></div>
                </div>
                <div className="game-card__footer">
                  <p className="game-card__meta">{timeAgo(ev.startTimeUtc ?? ev.start_time_utc ?? null)}</p>
                  <span className="game-card__cta">Game center →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {articles.length > 0 && (
        <div className="aside-story-list">
          {articles.map((a) => (
            <Link key={a.id} href={`/news/${a.slug}`} className="aside-story">
              <span className="aside-story__source">{(a.source_name ?? a.sourceName) ?? (a.type === 'editorial' ? 'Sporteefied' : 'News')} · {timeAgo((a.published_at ?? a.publishedAt ?? a.created_at ?? a.createdAt) ?? null)}</span>
              <span className="aside-story__title">{a.title}</span>
            </Link>
          ))}
        </div>
      )}

      {events.length === 0 && articles.length === 0 && (
        <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.8 }}>
          No personalized updates yet. As followed sports are synced and covered, they’ll appear here.
        </p>
      )}
    </section>
  );
}
