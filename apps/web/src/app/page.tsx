import { unstable_noStore as noStore } from "next/cache";
import Link from "next/link";
import { dbQuery, isDatabaseConfigured } from "@/lib/server/db";
import { bootstrapSporteefiedDatabase } from "@/lib/server/bootstrap-db";
import { ForYouFeed } from "./for-you-feed";

export const dynamic = "force-dynamic";

type FeedStory = { id: string; slug: string; title: string; summary: string | null; source_name: string | null; image_url: string | null; published_at: string | null; created_at: string; type: string };
type FeedEvent = { id: string; start_time_utc: string; status: string; competition_name: string | null; sport_name: string; sport_slug: string; home_name: string | null; away_name: string | null; home_score: number | null; away_score: number | null };
type SportRow = { name: string; slug: string };

function timeAgo(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function eventLabel(status: string) {
  const map: Record<string, string> = { scheduled: 'Upcoming', live: 'Live', completed: 'FT', postponed: 'Postponed', cancelled: 'Cancelled', delayed: 'Delayed' };
  return map[status] ?? status;
}

function eventTimeOrStatus(ev: FeedEvent) {
  if (ev.status === 'live') return 'Live';
  if (ev.status === 'completed') return 'FT';
  const d = new Date(ev.start_time_utc);
  if (Number.isNaN(d.getTime())) return eventLabel(ev.status);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

async function loadHomeData() {
  noStore();
  let stories: FeedStory[] = [];
  let editorial: FeedStory[] = [];
  let events: FeedEvent[] = [];
  let sports: SportRow[] = [];
  if (isDatabaseConfigured()) {
    try { await bootstrapSporteefiedDatabase(); } catch { /* best-effort */ }
    try {
      stories = await dbQuery<FeedStory>(
        `select id, slug, title, summary, source_name, image_url, published_at, created_at, type
         from public.articles where status = 'published'
         order by coalesce(published_at, created_at) desc limit 28`,
      );
    } catch { /* empty */ }
    try {
      editorial = await dbQuery<FeedStory>(
        `select id, slug, title, summary, source_name, image_url, published_at, created_at, type
         from public.articles where status = 'published' and type = 'editorial'
         order by coalesce(published_at, created_at) desc limit 4`,
      );
    } catch { /* empty */ }
    try {
      events = await dbQuery<FeedEvent>(
        `select e.id, e.start_time_utc, e.status,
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
  return { stories, editorial, events, sports };
}

function StoryImage({ src, alt, className, placeholderClassName }: { src: string | null; alt: string; className: string; placeholderClassName: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={src} alt={alt} loading="lazy" />;
  }
  return <div className={placeholderClassName} aria-hidden="true"><span>S</span></div>;
}

export default async function Home() {
  const { stories, editorial, events, sports } = await loadHomeData();
  const editorialLead = editorial[0] ?? stories.find((s) => s.type === 'editorial') ?? null;
  const lead = editorialLead ?? stories[0] ?? null;
  const rest = stories.filter((s) => s.id !== lead?.id);
  const stackA = rest.slice(0, 2);
  const stackB = rest.slice(2, 4);
  const latestRail = rest.slice(0, 10);
  const moreGrid = rest.slice(4, 14);
  const editorialStories = editorial.filter((s) => s.id !== lead?.id).slice(0, 4);
  const footballStories = stories.filter((s) => /football|premier|liga|serie|uefa|fifa|soccer|nfl/i.test(`${s.title} ${s.source_name ?? ''}`)).slice(0, 5);
  const hoopsStories = stories.filter((s) => /nba|basketball|wnba|ncaa/i.test(`${s.title} ${s.source_name ?? ''}`)).slice(0, 5);
  const sportList = sports.length > 0 ? sports : [
    { name: 'Football', slug: 'football' }, { name: 'Basketball', slug: 'basketball' },
    { name: 'Formula 1', slug: 'formula-1' }, { name: 'Tennis', slug: 'tennis' },
    { name: 'Cricket', slug: 'cricket' }, { name: 'American Football', slug: 'american-football' },
    { name: 'Baseball', slug: 'baseball' }, { name: 'Ice Hockey', slug: 'ice-hockey' },
    { name: 'MMA', slug: 'mma' }, { name: 'Boxing', slug: 'boxing' },
    { name: 'Golf', slug: 'golf' }, { name: 'Rugby', slug: 'rugby' },
  ];

  return (
    <main className="page-container home-page">
      {/* Scoreboard / matches strip */}
      <section className="scoreboard" aria-label="Matches and scores">
        <div className="scoreboard__inner">
          <div className="scoreboard__header">
            <h2 className="scoreboard__title">Matches <span aria-hidden="true">›</span></h2>
            <div className="scoreboard__nav">
              <Link className="scoreboard__link" href="/live">Live scores</Link>
              <Link className="scoreboard__link" href="/scores">Results</Link>
              <Link className="scoreboard__link" href="/fixtures">Fixtures</Link>
            </div>
          </div>
          {events.length > 0 ? (
            <div className="score-strip">
              {events.slice(0, 4).map((ev) => (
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
                  <p className={`score-tile__state ${ev.status === 'live' ? 'is-live' : ''}`}>
                    {eventTimeOrStatus(ev)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="score-strip">
              <div className="score-tile" style={{ gridColumn: '1 / -1' }}>
                <p className="score-tile__league">Sporteefied</p>
                <p style={{ margin: 0, color: '#444', fontSize: '0.94rem', lineHeight: 1.7 }}>
                  No fixtures synced yet. Run ingestion from Admin to pull live scores and schedules.
                </p>
                <p className="score-tile__state">Awaiting sync</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Top stories */}
      <section className="top-stories section-block" aria-label="Top stories" style={{ marginTop: 28 }}>
        <div className="section-head">
          <h2 className="section-head__title">Top stories</h2>
          <Link className="section-head__link" href="/news">More</Link>
        </div>

        {lead ? (
          <div className="top-stories__layout">
            <article className="lead-story">
              <Link href={`/news/${lead.slug}`} className="lead-story__media" aria-label={lead.title}>
                <StoryImage src={lead.image_url} alt="" className="" placeholderClassName="lead-story__placeholder" />
              </Link>
              <div className="lead-story__body">
                <p className="card-tag">{lead.source_name ?? (lead.type === 'editorial' ? 'Sporteefied Editorial' : 'News')}</p>
                <h3 className="lead-story__title">
                  <Link href={`/news/${lead.slug}`}>{lead.title}</Link>
                </h3>
                {lead.summary ? <p className="lead-story__summary">{lead.summary.slice(0, 220)}{lead.summary.length > 220 ? '…' : ''}</p> : null}
                <div className="card-meta">
                  <span className="card-meta__time">{timeAgo(lead.published_at ?? lead.created_at)}</span>
                </div>
              </div>
            </article>

            <div className="story-stack">
              {stackA.map((story) => (
                <article key={story.id} className="stack-card">
                  <Link href={`/news/${story.slug}`} className="stack-card__media" aria-label={story.title}>
                    <StoryImage src={story.image_url} alt="" className="" placeholderClassName="stack-card__placeholder" />
                  </Link>
                  <p className="card-tag">{story.source_name ?? 'News'}</p>
                  <h3 className="stack-card__title"><Link href={`/news/${story.slug}`}>{story.title}</Link></h3>
                  <div className="card-meta"><span className="card-meta__time">{timeAgo(story.published_at ?? story.created_at)}</span></div>
                </article>
              ))}
            </div>

            <div className="story-stack">
              {stackB.map((story) => (
                <article key={story.id} className="stack-card">
                  <Link href={`/news/${story.slug}`} className="stack-card__media" aria-label={story.title}>
                    <StoryImage src={story.image_url} alt="" className="" placeholderClassName="stack-card__placeholder" />
                  </Link>
                  <p className="card-tag">{story.source_name ?? 'News'}</p>
                  <h3 className="stack-card__title"><Link href={`/news/${story.slug}`}>{story.title}</Link></h3>
                  <div className="card-meta"><span className="card-meta__time">{timeAgo(story.published_at ?? story.created_at)}</span></div>
                </article>
              ))}
            </div>

            <aside className="latest-panel" aria-label="Latest news">
              <div className="latest-panel__header">
                <h3 className="latest-panel__title">Latest news</h3>
                <Link className="latest-panel__more" href="/news">See all</Link>
              </div>
              <ul className="latest-list">
                {latestRail.map((story) => (
                  <li key={story.id} className="latest-list__item">
                    <Link href={`/news/${story.slug}`} className="latest-list__link">
                      <span className="latest-list__time">{timeAgo(story.published_at ?? story.created_at)}</span>
                      <p className="latest-list__headline">{story.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        ) : (
          <div className="page-panel">
            <p className="eyebrow">NEWSROOM</p>
            <h3 style={{ margin: '8px 0 0', fontSize: '1.8rem', fontWeight: 900, color: '#111' }}>No stories yet</h3>
            <p className="meta-line" style={{ marginTop: 10 }}>
              The newsroom is ready. Sign in as admin and run <strong>“Run all free ingestion (RSS + ESPN)”</strong> to pull live headlines, then publish Sporteefied editorial stories from the Admin desk.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <Link className="btn btn-primary" href="/admin">Open Admin</Link>
              <Link className="btn btn-secondary" href="/about">About Sporteefied</Link>
            </div>
          </div>
        )}
      </section>

      {/* Latest scores */}
      {events.length > 0 && (
        <section className="section-block" aria-label="Latest scores">
          <div className="section-head">
            <h2 className="section-head__title">{events.some(e => e.status === 'live') ? 'Live now' : 'Scores & fixtures'}</h2>
            <Link className="section-head__link" href="/scores">More</Link>
          </div>
          <div className="game-list">
            {events.slice(0, 4).map((ev) => {
              const homeName = ev.home_name || 'TBD';
              const awayName = ev.away_name || 'TBD';
              const hs = ev.home_score;
              const as = ev.away_score;
              const isFinal = ev.status === 'completed';
              const homeWin = isFinal && hs != null && as != null && hs > as;
              const awayWin = isFinal && hs != null && as != null && as > hs;
              const statusClass = ev.status === 'live' ? 'is-live' : isFinal ? 'is-final' : '';
              const label = ev.status === 'live' ? 'Live' : ev.status === 'completed' ? 'FT' : new Date(ev.start_time_utc).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
              return (
                <Link key={ev.id} href={`/events/${ev.id}`} className="game-card">
                  <div className="game-card__top">
                    <p className="game-card__comp">{ev.competition_name || ev.sport_name}</p>
                    <span className={`game-card__status ${statusClass}`}>{label}</span>
                  </div>
                  <div className="game-card__body">
                    <div className="game-card__team">
                      <span className={`game-card__team-name ${homeWin ? 'is-winner' : awayWin ? 'is-loser' : ''}`}>{homeName}</span>
                      <span className={`game-card__score ${awayWin ? 'is-loser' : ''} ${hs == null ? 'is-empty' : ''}`}>{hs ?? '–'}</span>
                    </div>
                    <div className="game-card__team">
                      <span className={`game-card__team-name ${awayWin ? 'is-winner' : homeWin ? 'is-loser' : ''}`}>{awayName}</span>
                      <span className={`game-card__score ${homeWin ? 'is-loser' : ''} ${as == null ? 'is-empty' : ''}`}>{as ?? '–'}</span>
                    </div>
                  </div>
                  <div className="game-card__footer">
                    <p className="game-card__meta">{new Date(ev.start_time_utc).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    <span className="game-card__cta">Game center →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <ForYouFeed />

      {/* Sporteefied Originals */}
      {editorialStories.length > 0 && (
        <section className="section-block" aria-label="Sporteefied Originals">
          <div className="section-head">
            <div>
              <p className="eyebrow">SPORTEEFIED ORIGINALS</p>
              <h2 className="section-head__title">Full stories, only on Sporteefied</h2>
            </div>
            <Link className="section-head__link" href="/news?q=Sporteefied">More</Link>
          </div>
          <div className="section-grid">
            {editorialStories.map((story) => (
              <article key={story.id} className="grid-card">
                <Link href={`/news/${story.slug}`} className="grid-card__media" aria-label={story.title}>
                  <StoryImage src={story.image_url} alt="" className="" placeholderClassName="grid-card__placeholder" />
                </Link>
                <p className="card-tag">Sporteefied Editorial</p>
                <h3 className="grid-card__title"><Link href={`/news/${story.slug}`}>{story.title}</Link></h3>
                {story.summary ? <p className="grid-card__summary">{story.summary.slice(0, 140)}{story.summary.length > 140 ? '…' : ''}</p> : null}
                <div className="card-meta">
                  <span className="card-meta__time">{timeAgo(story.published_at ?? story.created_at)}</span>
                  <span style={{ color: '#1a7f37', fontWeight: 700, fontSize: '0.76rem' }}>Full story</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* More headlines grid */}
      {moreGrid.length > 0 && (
        <section className="section-block" aria-label="More headlines">
          <div className="section-head">
            <h2 className="section-head__title">More headlines</h2>
            <Link className="section-head__link" href="/news">More</Link>
          </div>
          <div className="section-grid">
            {moreGrid.slice(0, 5).map((story) => (
              <article key={story.id} className="grid-card">
                <Link href={`/news/${story.slug}`} className="grid-card__media" aria-label={story.title}>
                  <StoryImage src={story.image_url} alt="" className="" placeholderClassName="grid-card__placeholder" />
                </Link>
                <p className="card-tag">{story.source_name ?? 'News'}</p>
                <h3 className="grid-card__title"><Link href={`/news/${story.slug}`}>{story.title}</Link></h3>
                <div className="card-meta"><span className="card-meta__time">{timeAgo(story.published_at ?? story.created_at)}</span></div>
              </article>
            ))}
          </div>
          <div className="section-more"><Link className="btn btn-secondary" href="/news">More</Link></div>
        </section>
      )}

      {/* Football section */}
      {footballStories.length > 0 && (
        <section className="section-block" aria-label="Football">
          <div className="section-head">
            <h2 className="section-head__title">Football</h2>
            <Link className="section-head__link" href="/sports/football">More</Link>
          </div>
          <div className="section-grid">
            {footballStories.map((story) => (
              <article key={story.id} className="grid-card">
                <Link href={`/news/${story.slug}`} className="grid-card__media" aria-label={story.title}>
                  <StoryImage src={story.image_url} alt="" className="" placeholderClassName="grid-card__placeholder" />
                </Link>
                <p className="card-tag">{story.source_name ?? 'Football'}</p>
                <h3 className="grid-card__title"><Link href={`/news/${story.slug}`}>{story.title}</Link></h3>
                <div className="card-meta"><span className="card-meta__time">{timeAgo(story.published_at ?? story.created_at)}</span></div>
              </article>
            ))}
          </div>
          <div className="section-more"><Link className="btn btn-secondary" href="/sports/football">More</Link></div>
        </section>
      )}

      {/* Basketball section */}
      {hoopsStories.length > 0 && (
        <section className="section-block" aria-label="Basketball">
          <div className="section-head">
            <h2 className="section-head__title">Basketball</h2>
            <Link className="section-head__link" href="/sports/basketball">More</Link>
          </div>
          <div className="section-grid">
            {hoopsStories.map((story) => (
              <article key={story.id} className="grid-card">
                <Link href={`/news/${story.slug}`} className="grid-card__media" aria-label={story.title}>
                  <StoryImage src={story.image_url} alt="" className="" placeholderClassName="grid-card__placeholder" />
                </Link>
                <p className="card-tag">{story.source_name ?? 'Basketball'}</p>
                <h3 className="grid-card__title"><Link href={`/news/${story.slug}`}>{story.title}</Link></h3>
                <div className="card-meta"><span className="card-meta__time">{timeAgo(story.published_at ?? story.created_at)}</span></div>
              </article>
            ))}
          </div>
          <div className="section-more"><Link className="btn btn-secondary" href="/sports/basketball">More</Link></div>
        </section>
      )}

      {/* Sports directory */}
      <section className="section-block" aria-label="Explore sports">
        <div className="section-head">
          <h2 className="section-head__title">Explore sports</h2>
          <Link className="section-head__link" href="/sports">More</Link>
        </div>
        <div className="sport-chips">
          {sportList.map((sport) => (
            <Link key={sport.slug} href={`/sports/${sport.slug}`} className="sport-chip">{sport.name}</Link>
          ))}
        </div>
      </section>

      {/* About / value prop */}
      <section className="section-block" aria-label="About Sporteefied">
        <div className="page-panel" style={{ display: 'flex', justifyContent: 'space-between', gap: 24, alignItems: 'center', flexWrap: 'wrap', padding: '28px 28px' }}>
          <div style={{ maxWidth: 760 }}>
            <p className="eyebrow">SPORTEEFIED</p>
            <h2 style={{ margin: '10px 0 0', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 900, letterSpacing: '-0.02em', color: '#111', lineHeight: 1.05 }}>
              Every sport. Every story. Every fan.
            </h2>
            <p className="meta-line" style={{ marginTop: 12, fontSize: '1rem' }}>
              Live scores, trusted headlines from real publishers, and original Sporteefied editorial — in one place. External stories always link to the original source.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn btn-primary" href="/news">Newsroom</Link>
            <Link className="btn btn-secondary" href="/about">About</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
