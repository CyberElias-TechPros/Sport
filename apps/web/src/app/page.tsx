import type { Metadata } from 'next';
import Link from 'next/link';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

type Article = { title: string; slug: string; summary: string | null; source_name: string | null; published_at: string | null; created_at: string };
type EventRow = { id: string; start_time_utc: string; status: string; sport_name: string; competition_name: string | null; home_name: string | null; away_name: string | null; home_score: string | null; away_score: string | null };

async function loadHomeData() {
  if (!isDatabaseConfigured()) return { articles: [] as Article[], events: [] as EventRow[], sportsCount: 0 };
  try {
    const [articles, events, sportsCountRows] = await Promise.all([
      dbQuery<Article>(
        `select title, slug, summary, source_name, published_at, created_at
         from public.articles where status = 'published'
         order by coalesce(published_at, created_at) desc limit 5`,
      ).catch(() => []),
      dbQuery<EventRow>(
        `select e.id, e.start_time_utc, e.status, s.name as sport_name, c.name as competition_name,
                max(case when ep.side='home' then ep.name end) as home_name,
                max(case when ep.side='away' then ep.name end) as away_name,
                max(case when ep.side='home' then ep.score end) as home_score,
                max(case when ep.side='away' then ep.score end) as away_score
         from public.events e
         join public.sports s on s.id = e.sport_id
         left join public.competitions c on c.id = e.competition_id
         left join public.event_participants ep on ep.event_id = e.id
         where e.status in ('live','scheduled')
         group by e.id, e.start_time_utc, e.status, s.name, c.name
         order by case when e.status='live' then 0 else 1 end, e.start_time_utc asc
         limit 5`,
      ).catch(() => []),
      dbQuery<{ count: string }>(`select count(*)::text as count from public.sports where is_active = true`).catch(() => []),
    ]);
    return { articles, events, sportsCount: Number(sportsCountRows[0]?.count ?? 0) };
  } catch {
    return { articles: [] as Article[], events: [] as EventRow[], sportsCount: 0 };
  }
}

function fmtDate(v: string) {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

const sportPills = ['Football', 'Cricket', 'Basketball', 'Tennis', 'Formula 1', 'Athletics'];

export default async function HomePage() {
  const { articles, events, sportsCount } = await loadHomeData();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Sporteefied',
      url: siteUrl,
      slogan: 'Every Sport. Every Story. Every Fan.',
      description: 'A global multi-sport media and fan-community platform.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Sporteefied',
      url: siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <main className="page-container home-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="home-top-grid">
        <section className="brand-hero" aria-labelledby="home-heading">
          <div className="brand-hero__orb brand-hero__orb--one" aria-hidden="true" />
          <div className="brand-hero__orb brand-hero__orb--two" aria-hidden="true" />
          <div className="brand-hero__copy">
            <p className="eyebrow">GLOBAL SPORTS MEDIA &amp; FAN COMMUNITY</p>
            <h1 id="home-heading">
              Every Sport.
              <br />
              Every Story.
              <br />
              <span>Every Fan.</span>
            </h1>
            <p className="brand-hero__lead">
              Follow the sports you care about, get live scores and schedules, read trusted coverage, and join fan communities.
            </p>
            <div className="button-row">
              <Link className="button-primary" href="/sports">Explore sports <span aria-hidden="true">→</span></Link>
              <Link className="button-secondary" href="/news">Browse coverage</Link>
            </div>
          </div>
          <div className="brand-hero__signature" aria-hidden="true">S</div>
        </section>

        <section className="surface-card home-live-card" aria-labelledby="home-live-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SCORES &amp; SCHEDULE</p>
              <h2 id="home-live-heading">Live & upcoming</h2>
            </div>
            <span className={`status-pill ${events.length > 0 ? 'status-pill--positive' : ''}`}>
              {events.length > 0 ? `${events.length} events` : 'Awaiting sync'}
            </span>
          </div>

          {events.length === 0 ? (
            <div className="data-state data-state--warning" style={{ marginTop: 18, flex: 1 }}>
              <span className="data-state__icon" aria-hidden="true">!</span>
              <div>
                <p className="data-state__eyebrow">DATA STATUS</p>
                <h3>No events synced yet</h3>
                <p>Scores and fixtures appear here after the next free-source ingestion run.</p>
              </div>
            </div>
          ) : (
            <div className="feed-list" style={{ marginTop: 18 }}>
              {events.map((e) => (
                <Link key={e.id} href={`/events/${e.id}`} className="feed-card">
                  <div className="feed-card__meta">
                    <span>{e.sport_name}{e.competition_name ? ` · ${e.competition_name}` : ''}</span>
                    <span className={`status-pill ${e.status === 'live' ? 'status-pill--positive' : ''}`}>{e.status}</span>
                  </div>
                  <p className="feed-card__title">
                    {e.home_name ?? 'TBD'} {e.home_score ?? ''} <span style={{ opacity: 0.6 }}>vs</span> {e.away_score ?? ''} {e.away_name ?? 'TBD'}
                  </p>
                  <p className="feed-card__sub">{fmtDate(e.start_time_utc)}</p>
                </Link>
              ))}
            </div>
          )}
          <Link className="text-link" href="/live" style={{ marginTop: 14 }}>Open live hub <span aria-hidden="true">→</span></Link>
        </section>
      </div>

      <div className="home-content-grid">
        <section className="home-stories" aria-labelledby="stories-heading">
          <div className="section-heading section-heading--bottom">
            <div>
              <p className="eyebrow">EDITORIAL &amp; VERIFIED COVERAGE</p>
              <h2 id="stories-heading">Top stories</h2>
            </div>
            <Link className="text-link" href="/news">News desk <span aria-hidden="true">→</span></Link>
          </div>

          <nav className="sport-chip-list" aria-label="Browse by sport">
            {sportPills.map((sport) => (
              <Link className="sport-chip" href={`/search?q=${encodeURIComponent(sport)}`} key={sport}>
                {sport}
              </Link>
            ))}
          </nav>

          {articles.length === 0 ? (
            <div className="data-state data-state--warning" style={{ minHeight: 155, alignItems: 'center' }}>
              <span className="data-state__icon" aria-hidden="true">!</span>
              <div>
                <p className="data-state__eyebrow">DATA STATUS</p>
                <h3>Stories will appear here</h3>
                <p>Headlines from verified free sources appear after ingestion runs. External stories include attribution and a link to the original publisher.</p>
              </div>
            </div>
          ) : (
            <div className="story-grid">
              {articles.map((a) => (
                <Link key={a.slug} href={`/news/${a.slug}`} className="story-card">
                  <p className="story-card__source">{a.source_name || 'Sporteefied'}</p>
                  <h3 className="story-card__title">{a.title}</h3>
                  {a.summary && <p className="story-card__summary">{a.summary}</p>}
                </Link>
              ))}
            </div>
          )}
        </section>

        <aside className="home-rail" aria-label="Sports updates and community">
          <section className="surface-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SPORTS</p>
                <h2>Follow every sport</h2>
              </div>
              <span className="status-pill">{sportsCount > 0 ? `${sportsCount} sports` : 'Catalog'}</span>
            </div>
            <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>Browse the multi-sport directory and follow the sports you care about.</p>
            <Link className="text-link" href="/sports" style={{ marginTop: 12 }}>Browse sports <span aria-hidden="true">→</span></Link>
          </section>

          <section className="surface-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">FAN COMMUNITY</p>
                <h2>Join the conversation</h2>
              </div>
            </div>
            <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>Create or join communities, post with fellow fans, and follow your favorite sports.</p>
            <Link className="text-link" href="/communities" style={{ marginTop: 12 }}>Explore communities <span aria-hidden="true">→</span></Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
