import 'server-only';
import { dbQuery, isDatabaseConfigured } from './db';
import { getCurrentUser } from './auth';
import { DEFAULT_RSS_FEEDS, fetchRssFeed, articleSlug, type RssItem } from './rss';
import { fetchEspnScoreboardEvents, type NormalizedEvent } from './sports-providers';
import { fetchEspnNewsItems, fetchRedditNewsItems } from './news-sources';
import { bootstrapSporteefiedDatabase } from './bootstrap-db';

async function ensureBootstrap() {
  try {
    await bootstrapSporteefiedDatabase();
  } catch {
    // best-effort; ingestion will fail with a clearer DB error if schema is truly missing
  }
}

export const MOCK_PROVIDER = {
  key: 'mock',
  name: 'Sporteefied Mock Provider',
  kind: 'mock' as const,
  rightsVerified: false,
};

function mockEvents(): NormalizedEvent[] {
  const now = Date.now();
  return [
    {
      providerKey: 'mock',
      providerEventId: 'mock-football-001',
      sportSlug: 'football',
      competitionSlug: 'demo-premier-league',
      competitionName: 'Demo Premier League',
      startTimeUtc: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
      venue: 'Demo Stadium',
      status: 'scheduled',
      round: 'Matchday 1',
      participants: [
        { name: 'Northbridge FC', shortName: 'NOR', side: 'home', score: null },
        { name: 'Eastvale United', shortName: 'EAS', side: 'away', score: null },
      ],
      sportSpecificData: { source: 'mock', note: 'Demo data only', providerKey: 'mock', providerEventId: 'mock-football-001' },
    },
    {
      providerKey: 'mock',
      providerEventId: 'mock-basketball-001',
      sportSlug: 'basketball',
      competitionSlug: 'demo-basketball-league',
      competitionName: 'Demo Basketball League',
      startTimeUtc: new Date(now - 30 * 60 * 1000).toISOString(),
      venue: 'Demo Arena',
      status: 'live',
      round: 'Game 5',
      participants: [
        { name: 'Metro Hoops', shortName: 'MET', side: 'home', score: 54 },
        { name: 'Coastal Kings', shortName: 'COA', side: 'away', score: 51 },
      ],
      sportSpecificData: { source: 'mock', note: 'Demo data only', providerKey: 'mock', providerEventId: 'mock-basketball-001' },
    },
    {
      providerKey: 'mock',
      providerEventId: 'mock-tennis-001',
      sportSlug: 'tennis',
      competitionSlug: 'demo-open',
      competitionName: 'Demo Open',
      startTimeUtc: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
      venue: 'Demo Court',
      status: 'completed',
      round: 'Final',
      participants: [
        { name: 'Alex Rivera', shortName: 'RIV', side: 'home', score: 2 },
        { name: 'Sam Lee', shortName: 'LEE', side: 'away', score: 1 },
      ],
      sportSpecificData: { source: 'mock', note: 'Demo data only', providerKey: 'mock', providerEventId: 'mock-tennis-001' },
    },
  ];
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  try {
    const rows = await dbQuery<{ role_name: string }>(
      `select role_name from public.app_user_roles where user_id = $1 and role_name = 'admin' limit 1`,
      [user.id],
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

async function upsertNewsItems(items: RssItem[], providerLabel: string) {
  let inserted = 0;
  let skipped = 0;
  for (const item of items) {
    try {
      const existing = await dbQuery<{ id: string }>(
        `select id from public.articles where source_url = $1 limit 1`,
        [item.link],
      );
      if (existing[0]) { skipped++; continue; }

      const titleKey = item.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 120);
      if (titleKey.length > 20) {
        const titleDup = await dbQuery<{ id: string }>(
          `select id from public.articles where lower(regexp_replace(title, '[^a-zA-Z0-9]+', ' ', 'g')) = $1 limit 1`,
          [titleKey],
        );
        if (titleDup[0]) { skipped++; continue; }
      }

      const displaySource = item.publisherName || item.sourceName;
      const slug = articleSlug(displaySource, item.title);
      const slugExists = await dbQuery<{ id: string }>(`select id from public.articles where slug = $1 limit 1`, [slug]);
      const finalSlug = slugExists[0] ? `${slug}-${Date.now().toString(36).slice(-4)}` : slug;

      await dbQuery(
        `insert into public.articles
          (type, title, slug, summary, status, source_name, source_url, canonical_url, image_url, published_at)
         values ('external', $1, $2, $3, 'published', $4, $5, $6, $7, $8::timestamptz)
         on conflict (slug) do nothing`,
        [item.title, finalSlug, item.summary, displaySource, item.link, item.link, item.imageUrl, item.publishedAt],
      );
      inserted++;
    } catch {
      skipped++;
    }
  }
  return { provider: providerLabel, fetched: items.length, inserted, skipped };
}

async function upsertNormalizedEvents(events: NormalizedEvent[]) {
  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const event of events) {
    const sport = await dbQuery<{ id: string }>(`select id from public.sports where slug = $1 limit 1`, [event.sportSlug]);
    const sportId = sport[0]?.id;
    if (!sportId) { skipped++; continue; }

    let competitionId: string | null = null;
    if (event.competitionSlug && event.competitionName) {
      const comp = await dbQuery<{ id: string }>(
        `insert into public.competitions (sport_id, name, slug, is_active)
         values ($1,$2,$3,true)
         on conflict (slug) do update set name = excluded.name, updated_at = now()
         returning id`,
        [sportId, event.competitionName, event.competitionSlug],
      );
      competitionId = comp[0]?.id ?? null;
    }

    // Ensure sport_specific_data carries provider identity for idempotent lookup.
    const ssd = {
      ...event.sportSpecificData,
      providerKey: event.providerKey,
      providerEventId: event.providerEventId,
    };

    const existing = await dbQuery<{ id: string }>(
      `select id from public.events where sport_specific_data->>'providerKey' = $1 and sport_specific_data->>'providerEventId' = $2 limit 1`,
      [event.providerKey, event.providerEventId],
    );

    let eventId: string;
    if (existing[0]?.id) {
      eventId = String(existing[0].id);
      await dbQuery(
        `update public.events set competition_id=$2, start_time_utc=$3::timestamptz, venue=$4, status=$5, round=$6, sport_specific_data=$7::jsonb, last_synced_at=now(), updated_at=now() where id=$1`,
        [eventId, competitionId, event.startTimeUtc, event.venue, event.status, event.round, JSON.stringify(ssd)],
      );
      updated++;
    } else {
      const ins = await dbQuery<{ id: string }>(
        `insert into public.events (sport_id, competition_id, start_time_utc, venue, status, round, sport_specific_data, last_synced_at)
         values ($1,$2,$3::timestamptz,$4,$5,$6,$7::jsonb, now()) returning id`,
        [sportId, competitionId, event.startTimeUtc, event.venue, event.status, event.round, JSON.stringify(ssd)],
      );
      eventId = String(ins[0]!.id);
      inserted++;
    }

    await dbQuery(`delete from public.event_participants where event_id = $1`, [eventId]);
    for (const p of event.participants) {
      await dbQuery(
        `insert into public.event_participants (event_id, participant_type, name, short_name, side, score)
         values ($1, 'team', $2, $3, $4, $5)`,
        [eventId, p.name, p.shortName, p.side, p.score == null ? null : String(p.score)],
      );
    }
  }

  return { fetched: events.length, inserted, updated, skipped };
}

export async function runRssNewsIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();

  let inserted = 0;
  let skipped = 0;
  let failedFeeds = 0;
  const feedResults: Array<{ name: string; fetched: number }> = [];

  for (const feed of DEFAULT_RSS_FEEDS) {
    try {
      const items = await fetchRssFeed(feed);
      feedResults.push({ name: feed.name, fetched: items.length });
      for (const item of items) {
        // Dedupe by source URL.
        const existing = await dbQuery<{ id: string }>(
          `select id from public.articles where source_url = $1 limit 1`,
          [item.link],
        );
        if (existing[0]) { skipped++; continue; }

        // Also dedupe by normalized title to avoid same story from multiple aggregators.
        const titleKey = item.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 120);
        if (titleKey.length > 20) {
          const titleDup = await dbQuery<{ id: string }>(
            `select id from public.articles where lower(regexp_replace(title, '[^a-zA-Z0-9]+', ' ', 'g')) = $1 limit 1`,
            [titleKey],
          );
          if (titleDup[0]) { skipped++; continue; }
        }

        const displaySource = item.publisherName || item.sourceName;
        const slug = articleSlug(displaySource, item.title);
        // Ensure slug uniqueness.
        const slugExists = await dbQuery<{ id: string }>(`select id from public.articles where slug = $1 limit 1`, [slug]);
        const finalSlug = slugExists[0] ? `${slug}-${Date.now().toString(36).slice(-4)}` : slug;

        await dbQuery(
          `insert into public.articles
            (type, title, slug, summary, status, source_name, source_url, canonical_url, image_url, published_at)
           values ('external', $1, $2, $3, 'published', $4, $5, $6, $7, $8::timestamptz)
           on conflict (slug) do nothing`,
          [item.title, finalSlug, item.summary, displaySource, item.link, item.link, item.imageUrl, item.publishedAt],
        );
        inserted++;
      }
    } catch {
      failedFeeds++;
      feedResults.push({ name: feed.name, fetched: 0 });
    }
  }

  const result = {
    provider: 'rss-news',
    feeds: DEFAULT_RSS_FEEDS.length,
    failedFeeds,
    inserted,
    skipped,
    note: 'Headlines/summaries/links only. No full-article republishing.',
    feedResults: feedResults.slice(0, 10),
  };
  await logIngestion('rss-news', result as unknown as Record<string, unknown>);
  return result;
}

export async function runMockIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();
  const events = mockEvents();
  const result = await upsertNormalizedEvents(events);
  const out = { provider: 'mock', ...result, note: 'Demo data only. No external licensed feed.' };
  await logIngestion('mock-sports', out as unknown as Record<string, unknown>);
  return out;
}

export async function runEspnSportsIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();
  const { events, leaguesFetched, leaguesFailed, errors } = await fetchEspnScoreboardEvents();
  const result = await upsertNormalizedEvents(events);
  const out = {
    provider: 'espn-scoreboard',
    ...result,
    leaguesFetched,
    leaguesFailed,
    errors: errors.slice(0, 5),
    note: 'Factual score/schedule data from public ESPN scoreboard endpoints (keyless). Attribution retained in event metadata.',
  };
  await logIngestion('espn-sports', out as unknown as Record<string, unknown>);
  return out;
}

async function logIngestion(action: string, metadata: Record<string, unknown>) {
  try {
    await dbQuery(
      `insert into public.audit_logs (action, entity_type, entity_id, metadata)
       values ($1, 'ingestion', $2, $3::jsonb)`,
      [action, action, JSON.stringify(metadata)],
    );
  } catch {
    // best-effort logging only
  }
}

export async function runEspnNewsIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();
  const { items, sourcesFetched, sourcesFailed } = await fetchEspnNewsItems();
  const result = await upsertNewsItems(items, 'espn-news');
  const out = {
    ...result,
    sourcesFetched,
    sourcesFailed,
    note: 'Headlines/summaries/links from ESPN public news JSON endpoints (keyless). Full articles remain on ESPN/source.',
  };
  await logIngestion('espn-news', out as unknown as Record<string, unknown>);
  return out;
}

export async function runRedditNewsIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();
  const { items, sourcesFetched, sourcesFailed } = await fetchRedditNewsItems();
  const result = await upsertNewsItems(items, 'reddit');
  const out = {
    ...result,
    sourcesFetched,
    sourcesFailed,
    note: 'Link posts from curated public sports subreddits (keyless). Links point to original publishers; no third-party article bodies copied.',
  };
  await logIngestion('reddit-news', out as unknown as Record<string, unknown>);
  return out;
}

function formatMatchDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
}

export async function runMatchReportGeneration() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();

  const events = await dbQuery<{
    id: string;
    start_time_utc: string;
    venue: string | null;
    status: string;
    round: string | null;
    sport_name: string;
    competition_name: string | null;
    home_name: string | null;
    away_name: string | null;
    home_score: string | null;
    away_score: string | null;
    source_name: string | null;
  }>(
    `select e.id, e.start_time_utc, e.venue, e.status, e.round,
            s.name as sport_name, c.name as competition_name,
            max(case when ep.side='home' then ep.name end) as home_name,
            max(case when ep.side='away' then ep.name end) as away_name,
            max(case when ep.side='home' then ep.score end) as home_score,
            max(case when ep.side='away' then ep.score end) as away_score,
            e.sport_specific_data->>'source' as source_name
     from public.events e
     join public.sports s on s.id = e.sport_id
     left join public.competitions c on c.id = e.competition_id
     left join public.event_participants ep on ep.event_id = e.id
     where e.status in ('completed', 'live')
     group by e.id, e.start_time_utc, e.venue, e.status, e.round, s.name, c.name, e.sport_specific_data
     order by e.start_time_utc desc
     limit 60`,
  );

  let created = 0;
  let skipped = 0;

  for (const ev of events) {
    const home = ev.home_name || 'Home team';
    const away = ev.away_name || 'Away team';
    const hasScore = ev.home_score != null && ev.away_score != null;
    const slug = `match-report-${ev.id}`.toLowerCase();

    const existing = await dbQuery<{ id: string }>(
      `select id from public.articles where slug = $1 limit 1`,
      [slug],
    );
    if (existing[0]) { skipped++; continue; }

    const comp = ev.competition_name ? ` (${ev.competition_name})` : '';
    const scoreLine = hasScore ? `${home} ${ev.home_score}–${ev.away_score} ${away}` : `${home} vs ${away}`;
    const title = ev.status === 'live'
      ? `Live: ${scoreLine}${comp}`
      : `${scoreLine}${comp} — Match Report`;

    const summary = ev.status === 'live'
      ? `Live update: ${scoreLine}${comp}. ${ev.venue ? `Venue: ${ev.venue}. ` : ''}Follow the latest verified score on Sporteefied.`
      : `${scoreLine}${comp}. ${ev.venue ? `Played at ${ev.venue}. ` : ''}Factual match summary from Sporteefied.`;

    const paragraphs: string[] = [];
    paragraphs.push(
      ev.status === 'live'
        ? `${home} and ${away} are in action${ev.competition_name ? ` in ${ev.competition_name}` : ''}${ev.round ? ` (${ev.round})` : ''}. The match is currently live${hasScore ? `, with the score at ${home} ${ev.home_score}–${ev.away_score} ${away}` : ''}.`
        : `${home} faced ${away}${ev.competition_name ? ` in ${ev.competition_name}` : ''}${ev.round ? ` (${ev.round})` : ''}${ev.venue ? ` at ${ev.venue}` : ''}.`,
    );
    if (ev.status !== 'live') {
      if (hasScore) {
        const hs = Number(ev.home_score);
        const as = Number(ev.away_score);
        let outcome = 'The match ended level.';
        if (Number.isFinite(hs) && Number.isFinite(as)) {
          if (hs > as) outcome = `${home} won the match ${ev.home_score}–${ev.away_score}.`;
          else if (as > hs) outcome = `${away} won the match ${ev.away_score}–${ev.home_score}.`;
          else outcome = `The match finished in a ${ev.home_score}–${ev.away_score} draw.`;
        }
        paragraphs.push(outcome);
      } else {
        paragraphs.push('The final score was not available in the synced provider data at the time of this report.');
      }
    }
    paragraphs.push(`Kickoff: ${formatMatchDate(ev.start_time_utc)}.`);
    paragraphs.push(`This is a factual Sporteefied match report based on verified score and schedule data${ev.source_name ? ` (source: ${ev.source_name})` : ''}. It does not include fabricated play-by-play. For live updates and full coverage, visit the Sporteefied match center.`);

    const body = paragraphs.join('\n\n');
    const publishedAt = ev.status === 'live' ? new Date().toISOString() : ev.start_time_utc;

    await dbQuery(
      `insert into public.articles
        (type, title, slug, summary, body, status, author_name, source_name, published_at)
       values ('editorial', $1, $2, $3, $4, 'published', 'Sporteefied Desk', 'Sporteefied Match Reports', $5::timestamptz)
       on conflict (slug) do update set
         title = excluded.title,
         summary = excluded.summary,
         body = excluded.body,
         status = 'published',
         updated_at = now()`,
      [title, slug, summary, body, publishedAt],
    );
    created++;
  }

  const out = { created, skipped, checked: events.length, note: 'Factual Sporteefied match reports generated from synced event data (no fabricated play-by-play).' };
  await logIngestion('match-reports', out as unknown as Record<string, unknown>);
  return out;
}

export async function runSportsIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();
  // Sports-only scheduled path. News ingestion is owned by the Cloudflare
  // Worker (12h cron) and is intentionally NOT re-run here.
  const [espnSports] = await Promise.allSettled([
    runEspnSportsIngestion(),
  ]);
  let matchReports: unknown = null;
  try { matchReports = await runMatchReportGeneration(); } catch (e) { matchReports = { error: e instanceof Error ? e.message : 'failed' }; }

  const result = {
    espnSports: espnSports.status === 'fulfilled' ? espnSports.value : { error: espnSports.reason instanceof Error ? espnSports.reason.message : 'failed' },
    matchReports,
    note: 'Sports-only cron path. News ingestion is owned by the Cloudflare Worker.',
  };
  await logIngestion('sports-cron', result as unknown as Record<string, unknown>);
  return result;
}

export async function runAllFreeIngestion() {
  if (!isDatabaseConfigured()) throw new Error('Database not configured');
  await ensureBootstrap();
  const [rss, espnNews, reddit, espnSports] = await Promise.allSettled([
    runRssNewsIngestion(),
    runEspnNewsIngestion(),
    runRedditNewsIngestion(),
    runEspnSportsIngestion(),
  ]);
  // Generate factual on-site match reports after sports data sync.
  let matchReports: unknown = null;
  try { matchReports = await runMatchReportGeneration(); } catch (e) { matchReports = { error: e instanceof Error ? e.message : 'failed' }; }

  const result = {
    rssNews: rss.status === 'fulfilled' ? rss.value : { error: rss.reason instanceof Error ? rss.reason.message : 'failed' },
    espnNews: espnNews.status === 'fulfilled' ? espnNews.value : { error: espnNews.reason instanceof Error ? espnNews.reason.message : 'failed' },
    redditNews: reddit.status === 'fulfilled' ? reddit.value : { error: reddit.reason instanceof Error ? reddit.reason.message : 'failed' },
    espnSports: espnSports.status === 'fulfilled' ? espnSports.value : { error: espnSports.reason instanceof Error ? espnSports.reason.message : 'failed' },
    matchReports,
  };
  await logIngestion('all-free', result as unknown as Record<string, unknown>);
  return result;
}
