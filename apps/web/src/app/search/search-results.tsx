import Link from 'next/link';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { DataState } from '../data-state';

type Sport = { id: string; slug: string; name: string; category: string };
type Article = { title: string; slug: string; summary: string | null; source_name: string | null; published_at: string | null; created_at: string };
type Community = { slug: string; name: string; description: string | null; member_count: string };
type EventRow = { id: string; start_time_utc: string; status: string; sport_name: string; competition_name: string | null; home_name: string | null; away_name: string | null };

function fmtDate(v: string | null) {
  if (!v) return '';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export async function SearchResults({ query }: { query: string }) {
  if (!query) {
    return (
      <div className="page-panel">
        <DataState title="Search Sporteefied" description="Enter a term to search sports, news, events, and communities." />
      </div>
    );
  }
  if (!isDatabaseConfigured()) {
    return (
      <div className="page-panel">
        <DataState title="Search unavailable" description="The database is not configured." tone="warning" />
      </div>
    );
  }

  const q = `%${query}%`;
  const [sports, articles, communities, events] = await Promise.all([
    dbQuery<Sport>(
      `select id, slug, name, category from public.sports where is_active = true and (name ilike $1 or category ilike $1 or slug ilike $1) order by name asc limit 12`,
      [q],
    ).catch(() => []),
    dbQuery<Article>(
      `select title, slug, summary, source_name, published_at, created_at from public.articles
       where status = 'published' and (title ilike $1 or coalesce(summary,'') ilike $1 or coalesce(source_name,'') ilike $1)
       order by coalesce(published_at, created_at) desc limit 8`,
      [q],
    ).catch(() => []),
    dbQuery<Community>(
      `select c.slug, c.name, c.description, count(m.user_id)::text as member_count
       from public.communities c left join public.community_members m on m.community_id = c.id
       where c.is_active = true and c.visibility = 'public' and (c.name ilike $1 or coalesce(c.description,'') ilike $1)
       group by c.id order by c.name asc limit 8`,
      [q],
    ).catch(() => []),
    dbQuery<EventRow>(
      `select e.id, e.start_time_utc, e.status, s.name as sport_name, c.name as competition_name,
              max(case when ep.side='home' then ep.name end) as home_name,
              max(case when ep.side='away' then ep.name end) as away_name
       from public.events e
       join public.sports s on s.id = e.sport_id
       left join public.competitions c on c.id = e.competition_id
       left join public.event_participants ep on ep.event_id = e.id
       where (s.name ilike $1 or coalesce(c.name,'') ilike $1 or exists (select 1 from public.event_participants ep2 where ep2.event_id=e.id and ep2.name ilike $1))
       group by e.id, e.start_time_utc, e.status, s.name, c.name
       order by e.start_time_utc desc limit 8`,
      [q],
    ).catch(() => []),
  ]);

  const total = sports.length + articles.length + communities.length + events.length;

  if (total === 0) {
    return (
      <div className="page-panel">
        <DataState title={`No results for "${query}"`} description="Try a different term. Search covers sports, news, events, and communities." />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <p className="search-results__count">{total} results for “{query}”</p>

      {sports.length > 0 && (
        <section className="page-panel" aria-label="Sports results">
          <div className="section-heading"><div><p className="eyebrow">SPORTS</p><h2>Sports</h2></div><span className="status-pill">{sports.length}</span></div>
          <div className="sports-grid" style={{ marginTop: 12 }}>
            {sports.map((sport) => (
              <Link className="sport-card" href={`/sports/${sport.slug}`} key={sport.id}>
                <div className="sport-card__header"><div><p className="eyebrow">SPORT</p><h2>{sport.name}</h2></div><span className="sport-card__icon" aria-hidden="true">◈</span></div>
                <div className="sport-card__footer"><span>{sport.category.replaceAll('-', ' ')}</span><span>Explore →</span></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="page-panel" aria-label="News results">
          <div className="section-heading"><div><p className="eyebrow">NEWS</p><h2>News</h2></div><span className="status-pill">{articles.length}</span></div>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {articles.map((a) => (
              <Link key={a.slug} href={`/news/${a.slug}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                <div className="eyebrow">{a.source_name || 'News'}</div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{a.title}</div>
                {a.summary ? <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{a.summary.slice(0, 160)}</div> : null}
              </Link>
            ))}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="page-panel" aria-label="Event results">
          <div className="section-heading"><div><p className="eyebrow">EVENTS</p><h2>Events</h2></div><span className="status-pill">{events.length}</span></div>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {events.map((e) => (
              <Link key={e.id} href={`/events/${e.id}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                <div className="eyebrow">{e.sport_name}{e.competition_name ? ` · ${e.competition_name}` : ''}</div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{e.home_name ?? 'TBD'} vs {e.away_name ?? 'TBD'}</div>
                <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{fmtDate(e.start_time_utc)} · {e.status}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {communities.length > 0 && (
        <section className="page-panel" aria-label="Community results">
          <div className="section-heading"><div><p className="eyebrow">COMMUNITIES</p><h2>Communities</h2></div><span className="status-pill">{communities.length}</span></div>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {communities.map((c) => (
              <Link key={c.slug} href={`/communities/${c.slug}`} className="page-panel" style={{ display: 'block', padding: 12, textDecoration: 'none', color: 'inherit' }}>
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                {c.description ? <div style={{ opacity: 0.8, fontSize: 14, marginTop: 4 }}>{c.description}</div> : null}
                <div className="provenance-line" style={{ marginTop: 6 }}>{Number(c.member_count || 0)} members</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
