import { unstable_noStore as noStore } from "next/cache";
import Link from "next/link";
import { dbQuery, isDatabaseConfigured } from "@/lib/server/db";

export const dynamic = "force-dynamic";

type FeedStory = { id: string; slug: string; title: string; summary: string | null; source_name: string | null; image_url: string | null; published_at: string | null; created_at: string; type: string };
type FeedEvent = { id: string; start_time_utc: string; status: string; venue: string | null; competition_name: string | null; sport_name: string; sport_slug: string; home_name: string | null; away_name: string | null; home_score: number | null; away_score: number | null };
type SportRow = { name: string; slug: string };

type HomeData = {
  health: { status: "live" | "unavailable"; detail: string };
  stories: FeedStory[];
  events: FeedEvent[];
  sports: SportRow[];
};

function formatDate(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function relativeOrDate(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins >= 0 && mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs >= 0 && hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function eventLabel(status: string) {
  const map: Record<string, string> = { scheduled: 'Upcoming', live: 'Live', completed: 'Final', postponed: 'Postponed', cancelled: 'Cancelled', delayed: 'Delayed' };
  return map[status] ?? status;
}

async function loadHomeData(): Promise<HomeData> {
  noStore();
  let health: HomeData['health'] = { status: 'unavailable', detail: 'Database is not configured.' };
  let stories: FeedStory[] = [];
  let events: FeedEvent[] = [];
  let sports: SportRow[] = [];

  if (isDatabaseConfigured()) {
    try {
      await dbQuery('select 1');
      health = { status: 'live', detail: 'Platform services are responding.' };
    } catch {
      health = { status: 'unavailable', detail: 'Database is unreachable right now.' };
    }

    try {
      stories = await dbQuery<FeedStory>(
        `select id, slug, title, summary, source_name, image_url, published_at, created_at, type
         from public.articles where status = 'published'
         order by coalesce(published_at, created_at) desc limit 13`,
      );
    } catch { /* empty */ }
    try {
      events = await dbQuery<FeedEvent>(
        `select e.id, e.start_time_utc, e.status, e.venue,
                c.name as competition_name, s.name as sport_name, s.slug as sport_slug,
                max(case when ep.side = 'home' then ep.name end) as home_name,
                max(case when ep.side = 'away' then ep.name end) as away_name,
                max(case when ep.side = 'home' then ep.score end)::int as home_score,
                max(case when ep.side = 'away' then ep.score end)::int as away_score
         from public.events e
         join public.sports s on s.id = e.sport_id
         left join public.competitions c on c.id = e.competition_id
         left join public.event_participants ep on ep.event_id = e.id
         group by e.id, c.name, s.name, s.slug
         order by case when e.status = 'live' then 0 when e.status = 'scheduled' then 1 else 2 end,
                  case when e.status = 'completed' then -extract(epoch from e.start_time_utc) else extract(epoch from e.start_time_utc) end
         limit 8`,
      );
    } catch { /* empty */ }
    try {
      sports = await dbQuery<SportRow>(`select name, slug from public.sports order by name asc limit 12`);
    } catch { /* empty */ }
  }

  return { health, stories, events, sports };
}

export default async function Home() {
  const data = await loadHomeData();
  const sports = data.sports.length > 0 ? data.sports : [
    { name: 'Football', slug: 'football' },
    { name: 'Basketball', slug: 'basketball' },
    { name: 'Formula 1', slug: 'formula-1' },
    { name: 'Tennis', slug: 'tennis' },
    { name: 'Cricket', slug: 'cricket' },
    { name: 'American Football', slug: 'american-football' },
    { name: 'Baseball', slug: 'baseball' },
    { name: 'Ice Hockey', slug: 'ice-hockey' },
    { name: 'MMA', slug: 'mma' },
    { name: 'Boxing', slug: 'boxing' },
    { name: 'Golf', slug: 'golf' },
    { name: 'Rugby', slug: 'rugby' },
  ];
  const [hero, ...rest] = data.stories;
  const sideStories = rest.slice(0, 5);
  const moreStories = rest.slice(5, 9);
  const liveOrRecent = data.events.slice(0, 4);

  return (
    <main className="page-container home-page">
      <section className={`hero-banner ${hero?.image_url ? '' : 'hero-banner--no-image'}`} aria-label="Top story">
        {hero?.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="hero-banner__media" src={hero.image_url} alt="" loading="eager" />
        ) : null}
        <div className="hero-banner__overlay" aria-hidden="true" />
        <div className="hero-banner__content">
          <p className="hero-banner__kicker">
            {hero ? (hero.source_name ?? 'Sporteefied Newsroom') : 'Sporteefied'}
          </p>
          <h1 className="hero-banner__title">
            {hero ? <Link href={`/news/${hero.slug}`}>{hero.title}</Link> : <>Every Sport. Every Story. <span className="home-hero__accent">Every Fan.</span></>}
          </h1>
          <p className="hero-banner__summary">
            {hero?.summary ? (hero.summary.slice(0, 240) + (hero.summary.length > 240 ? '…' : '')) : 'Live scores, real sports news, and fan communities — built on verified data and clear source attribution. When the newsroom is quiet, run ingestion to pull the latest headlines and fixtures.'}
          </p>
          <div className="hero-banner__meta">
            {hero ? <span>{relativeOrDate(hero.published_at ?? hero.created_at)}</span> : <span>Global sports platform</span>}
            <span className={`status-pill ${data.health.status === 'live' ? 'status-pill--positive' : 'status-pill--warning'}`}>
              {data.health.status === 'live' ? 'Platform live' : 'Setup needed'}
            </span>
          </div>
          <div className="hero-banner__actions">
            {hero ? (
              <Link className="btn btn-primary" href={`/news/${hero.slug}`}>Read story</Link>
            ) : (
              <Link className="btn btn-primary" href="/news">Open newsroom</Link>
            )}
            <Link className="btn btn-secondary" href="/live">Live &amp; scores</Link>
          </div>
        </div>
      </section>

      <section className="section-block" aria-label="Scores and fixtures">
        <div className="section-head">
          <div>
            <p className="eyebrow">SCORES & FIXTURES</p>
            <h2 className="section-head__title">What&apos;s happening</h2>
          </div>
          <Link className="section-head__link" href="/fixtures">All fixtures →</Link>
        </div>
        {liveOrRecent.length > 0 ? (
          <div className="score-strip">
            {liveOrRecent.map((ev) => (
              <Link key={ev.id} href={`/events/${ev.id}`} className="score-tile">
                <p className="score-tile__league">{ev.competition_name || ev.sport_name}</p>
                <div className="score-tile__row">
                  <span className="score-tile__team">{ev.home_name || 'TBD'}</span>
                  <span className="score-tile__score">{ev.home_score ?? '–'}</span>
                </div>
                <div className="score-tile__row">
                  <span className="score-tile__team">{ev.away_name || 'TBD'}</span>
                  <span className="score-tile__score">{ev.away_score ?? '–'}</span>
                </div>
                <p className="score-tile__state">{ev.status === 'scheduled' ? formatDate(ev.start_time_utc) : eventLabel(ev.status)}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="page-panel">
            <p className="meta-line" style={{ margin: 0 }}>
              No fixtures synced yet. Scores and schedules appear here after ingestion runs (ESPN scoreboard, keyless).
            </p>
          </div>
        )}
      </section>

      <section className="section-block front-grid" aria-label="Latest news and activity">
        <div>
          <div className="section-head">
            <div>
              <p className="eyebrow">NEWSROOM</p>
              <h2 className="section-head__title">Latest stories</h2>
            </div>
            <Link className="section-head__link" href="/news">All news →</Link>
          </div>

          {sideStories.length > 0 ? (
            <div className="front-news-list">
              {sideStories.map((story) => (
                <article key={story.id} className="front-news-item">
                  {story.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="front-news-item__img" src={story.image_url} alt="" loading="lazy" />
                  ) : (
                    <div className="front-news-item__img front-news-item__img--placeholder" aria-hidden="true">Sporteefied</div>
                  )}
                  <div>
                    <p className="front-news-item__source">{story.source_name ?? (story.type === 'editorial' ? 'Sporteefied' : 'Source')}</p>
                    <h3 className="front-news-item__title">
                      <Link href={`/news/${story.slug}`}>{story.title}</Link>
                    </h3>
                    {story.summary ? <p className="front-news-item__summary">{story.summary.slice(0, 160)}{story.summary.length > 160 ? '…' : ''}</p> : null}
                    <p className="front-news-item__meta">{relativeOrDate(story.published_at ?? story.created_at)}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="page-panel">
              <p className="meta-line" style={{ margin: 0 }}>
                No stories yet. Run ingestion from Admin to pull live headlines from configured RSS and Google News sources (with source attribution and link-out).
              </p>
            </div>
          )}
        </div>

        <div className="panel-stack">
          <div className="page-panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">UPCOMING</p>
                <h2 className="section-head__title" style={{ fontSize: '1.2rem' }}>Next on the calendar</h2>
              </div>
            </div>
            {data.events.length > 0 ? (
              <div className="mini-event-list">
                {data.events.slice(0, 5).map((ev) => (
                  <Link key={ev.id} href={`/events/${ev.id}`} className="mini-event">
                    <div>
                      <p className="mini-event__comp">{ev.competition_name || ev.sport_name}</p>
                      <p className="mini-event__name">{ev.home_name || 'TBD'} <span style={{ color: '#8f9aa5' }}>vs</span> {ev.away_name || 'TBD'}</p>
                      <p className="mini-event__time">{formatDate(ev.start_time_utc)}</p>
                    </div>
                    <span className="mini-event__status">{eventLabel(ev.status)}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="meta-line">Fixtures appear after sports ingestion.</p>
            )}
            <p style={{ marginTop: 14 }}><Link className="text-link" href="/fixtures">See all fixtures →</Link></p>
          </div>

          <div className="page-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">EXPLORE SPORTS</p>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Find your game</h2>
              </div>
            </div>
            <div className="sport-chips" style={{ marginTop: 14 }}>
              {sports.slice(0, 12).map((sport) => (
                <Link key={sport.slug} href={`/sports/${sport.slug}`} className="sport-chip">{sport.name}</Link>
              ))}
            </div>
            <p style={{ marginTop: 14 }}><Link className="text-link" href="/sports">All sports →</Link></p>
          </div>

          <div className="page-panel" style={{ background: 'linear-gradient(180deg, rgba(255,122,24,0.08), rgba(20,24,29,0.95))' }}>
            <p className="eyebrow">THE SPORTEEFIED DESK</p>
            <h2 style={{ margin: '8px 0 0', fontSize: '1.2rem' }}>Built for fans. Powered by real sources.</h2>
            <p className="meta-line" style={{ marginTop: 10 }}>
              Sporteefied combines live scores, curated headlines from trusted publishers, and original Sporteefied editorial in one place. Every external story links to its source.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
              <Link className="btn btn-secondary" href="/about">About Sporteefied</Link>
              <Link className="btn btn-secondary" href="/communities">Communities</Link>
            </div>
          </div>
        </div>
      </section>

      {moreStories.length > 0 && (
        <section className="section-block" aria-label="More stories">
          <div className="section-head">
            <div>
              <p className="eyebrow">MORE TO READ</p>
              <h2 className="section-head__title">More headlines</h2>
            </div>
          </div>
          <div className="story-grid">
            {moreStories.map((story) => (
              <article key={story.id} className="story-card">
                <p className="story-card__source">{story.source_name ?? (story.type === 'editorial' ? 'Sporteefied' : 'Source')}</p>
                <h3 className="story-card__title" style={{ fontSize: '1.1rem' }}>
                  <Link href={`/news/${story.slug}`}>{story.title}</Link>
                </h3>
                {story.summary ? <p className="story-card__summary">{story.summary.slice(0, 140)}{story.summary.length > 140 ? '…' : ''}</p> : null}
                <div className="content-card__footer">
                  <span>{relativeOrDate(story.published_at ?? story.created_at)}</span>
                  <span>{story.type === 'editorial' ? 'Sporteefied' : 'Source linked'}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="section-block" aria-label="Platform status">
        <details className="page-panel" style={{ padding: 16 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#c9d2da' }}>Platform status</summary>
          <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`status-pill ${data.health.status === 'live' ? 'status-pill--positive' : 'status-pill--warning'}`}>
              {data.health.status === 'live' ? 'Live' : 'Unavailable'}
            </span>
            <span className="meta-line">{data.health.detail}</span>

          </div>
        </details>
      </section>
    </main>
  );
}
