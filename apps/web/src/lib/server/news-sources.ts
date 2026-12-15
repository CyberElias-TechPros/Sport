import 'server-only';
import type { RssItem } from './rss';

type EspnNewsLeague = { sport: string; league: string; category: string; label: string };

const ESPN_NEWS_LEAGUES: EspnNewsLeague[] = [
  { sport: 'football', league: 'nfl', category: 'american-football', label: 'ESPN NFL' },
  { sport: 'basketball', league: 'nba', category: 'basketball', label: 'ESPN NBA' },
  { sport: 'baseball', league: 'mlb', category: 'baseball', label: 'ESPN MLB' },
  { sport: 'hockey', league: 'nhl', category: 'ice-hockey', label: 'ESPN NHL' },
  { sport: 'soccer', league: 'eng.1', category: 'football', label: 'ESPN Premier League' },
  { sport: 'soccer', league: 'esp.1', category: 'football', label: 'ESPN La Liga' },
  { sport: 'soccer', league: 'ger.1', category: 'football', label: 'ESPN Bundesliga' },
  { sport: 'soccer', league: 'ita.1', category: 'football', label: 'ESPN Serie A' },
  { sport: 'soccer', league: 'fra.1', category: 'football', label: 'ESPN Ligue 1' },
  { sport: 'soccer', league: 'uefa.champions', category: 'football', label: 'ESPN Champions League' },
  { sport: 'soccer', league: 'usa.1', category: 'football', label: 'ESPN MLS' },
  { sport: 'racing', league: 'f1', category: 'formula-1', label: 'ESPN F1' },
  { sport: 'mma', league: 'ufc', category: 'mma', label: 'ESPN UFC' },
  { sport: 'golf', league: 'pga', category: 'golf', label: 'ESPN Golf' },
  { sport: 'tennis', league: 'atp', category: 'tennis', label: 'ESPN Tennis' },
  { sport: 'basketball', league: 'wnba', category: 'basketball', label: 'ESPN WNBA' },
  { sport: 'football', league: 'college-football', category: 'american-football', label: 'ESPN NCAAF' },
  { sport: 'basketball', league: 'mens-college-basketball', category: 'basketball', label: 'ESPN NCAAM' },
];

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}
function asArray(v: unknown): unknown[] { return Array.isArray(v) ? v : []; }
function clip(s: string | null, max: number): string | null {
  if (!s) return null;
  const t = s.trim();
  if (!t) return null;
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}
function cleanText(s: unknown): string | null {
  if (typeof s !== 'string') return null;
  const t = s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return t || null;
}

async function fetchJson(url: string, timeoutMs = 10000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: 'application/json',
        'user-agent': 'SporteefiedBot/1.0 (+https://sporteefied.name.ng; headline/link aggregator)',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchEspnNewsItems(): Promise<{ items: RssItem[]; sourcesFetched: number; sourcesFailed: number }> {
  const items: RssItem[] = [];
  let sourcesFetched = 0;
  let sourcesFailed = 0;
  const batchSize = 4;

  for (let i = 0; i < ESPN_NEWS_LEAGUES.length; i += batchSize) {
    const batch = ESPN_NEWS_LEAGUES.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(async (lg) => {
      const url = `https://site.api.espn.com/apis/site/v2/sports/${encodeURIComponent(lg.sport)}/${encodeURIComponent(lg.league)}/news`;
      return { lg, json: await fetchJson(url) };
    }));
    for (const r of results) {
      if (r.status === 'rejected') { sourcesFailed++; continue; }
      const { lg, json } = r.value;
      const root = asRecord(json);
      const articles = asArray(root?.articles);
      if (!root) { sourcesFailed++; continue; }
      sourcesFetched++;
      for (const a of articles.slice(0, 15)) {
        const ar = asRecord(a);
        if (!ar) continue;
        const headline = cleanText(ar.headline) || cleanText(ar.title);
        if (!headline) continue;
        const links = asRecord(ar.links);
        const web = asRecord(links?.web);
        const link = typeof web?.href === 'string' ? web.href : (typeof ar.link === 'string' ? ar.link : null);
        if (!link || !/^https?:\/\//i.test(link)) continue;
        const description = clip(cleanText(ar.description), 280);
        const published = typeof ar.published === 'string' ? ar.published : null;
        const publishedAt = published && !Number.isNaN(new Date(published).getTime()) ? new Date(published).toISOString() : null;
        const images = asArray(ar.images);
        const img0 = asRecord(images[0]);
        const imageUrl = typeof img0?.url === 'string' && /^https?:\/\//i.test(img0.url) ? img0.url : null;
        const byline = cleanText(ar.byline);
        items.push({
          title: headline,
          link,
          summary: description,
          sourceName: lg.label,
          publisherName: byline ? `ESPN (${byline})` : 'ESPN',
          sourceUrl: link,
          publishedAt,
          imageUrl,
          category: lg.category,
        });
      }
    }
  }
  return { items, sourcesFetched, sourcesFailed };
}

// Curated public subreddits (link posts only). Keyless public JSON.
const REDDIT_SUBS: Array<{ sub: string; category: string; label: string }> = [
  { sub: 'soccer', category: 'football', label: 'r/soccer' },
  { sub: 'nba', category: 'basketball', label: 'r/nba' },
  { sub: 'nfl', category: 'american-football', label: 'r/nfl' },
  { sub: 'baseball', category: 'baseball', label: 'r/baseball' },
  { sub: 'hockey', category: 'ice-hockey', label: 'r/hockey' },
  { sub: 'formula1', category: 'formula-1', label: 'r/formula1' },
  { sub: 'tennis', category: 'tennis', label: 'r/tennis' },
  { sub: 'MMA', category: 'mma', label: 'r/MMA' },
  { sub: 'Boxing', category: 'boxing', label: 'r/Boxing' },
  { sub: 'Cricket', category: 'cricket', label: 'r/Cricket' },
  { sub: 'golf', category: 'golf', label: 'r/golf' },
  { sub: 'rugbyunion', category: 'rugby', label: 'r/rugbyunion' },
  { sub: 'sports', category: 'general', label: 'r/sports' },
  { sub: 'CFB', category: 'american-football', label: 'r/CFB' },
  { sub: 'CollegeBasketball', category: 'basketball', label: 'r/CollegeBasketball' },
];

function extractPublisherFromUrl(url: string): string | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (!host || host.endsWith('reddit.com') || host.endsWith('redd.it')) return null;
    // Simple brand mapping for common publishers.
    const known: Record<string, string> = {
      'espn.com': 'ESPN', 'bbc.co.uk': 'BBC Sport', 'bbc.com': 'BBC Sport',
      'skysports.com': 'Sky Sports', 'theguardian.com': 'The Guardian',
      'nytimes.com': 'The New York Times', 'theathletic.com': 'The Athletic',
      'reuters.com': 'Reuters', 'apnews.com': 'AP News', 'cbssports.com': 'CBS Sports',
      'yahoo.com': 'Yahoo Sports', 'sports.yahoo.com': 'Yahoo Sports',
      'goal.com': 'GOAL', 'si.com': 'Sports Illustrated', 'nbcsports.com': 'NBC Sports',
      'nfl.com': 'NFL.com', 'nba.com': 'NBA.com', 'mlb.com': 'MLB.com', 'nhl.com': 'NHL.com',
      'formula1.com': 'Formula 1', 'motorsport.com': 'Motorsport.com', 'autosport.com': 'Autosport',
    };
    if (known[host]) return known[host];
    // Derive a readable name.
    const parts = host.split('.');
    const base = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
    if (!base) return null;
    return base.charAt(0).toUpperCase() + base.slice(1);
  } catch {
    return null;
  }
}

export async function fetchRedditNewsItems(): Promise<{ items: RssItem[]; sourcesFetched: number; sourcesFailed: number }> {
  const items: RssItem[] = [];
  let sourcesFetched = 0;
  let sourcesFailed = 0;
  const batchSize = 3;

  for (let i = 0; i < REDDIT_SUBS.length; i += batchSize) {
    const batch = REDDIT_SUBS.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(async (s) => {
      const url = `https://www.reddit.com/r/${encodeURIComponent(s.sub)}/hot.json?limit=15&raw_json=1`;
      return { s, json: await fetchJson(url) };
    }));
    for (const r of results) {
      if (r.status === 'rejected') { sourcesFailed++; continue; }
      const { s, json } = r.value;
      const root = asRecord(json);
      const data = asRecord(root?.data);
      const children = asArray(data?.children);
      if (!data) { sourcesFailed++; continue; }
      sourcesFetched++;
      for (const child of children) {
        const c = asRecord(child);
        const post = asRecord(c?.data);
        if (!post) continue;
        if (post.stickied === true) continue;
        if (post.removed_by_category) continue;
        const over18 = post.over_18 === true;
        if (over18) continue;
        const isSelf = post.is_self === true;
        // Prefer link posts (point to original publisher). Skip self posts to avoid copying user text.
        if (isSelf) continue;
        const title = cleanText(post.title);
        if (!title || title.length < 10) continue;
        const url = typeof post.url_overridden_by_dest === 'string' ? post.url_overridden_by_dest : (typeof post.url === 'string' ? post.url : null);
        if (!url || !/^https?:\/\//i.test(url)) continue;
        // Skip reddit-internal links / images / galleries as "news"
        if (/reddit\.com\/|redd\.it\/|i\.redd\.it|v\.redd\.it/i.test(url)) continue;
        const permalink = typeof post.permalink === 'string' ? `https://www.reddit.com${post.permalink}` : null;
        const publisher = extractPublisherFromUrl(url);
        const thumbnail = typeof post.thumbnail === 'string' && /^https?:\/\//i.test(post.thumbnail) ? post.thumbnail : null;
        const preview = asRecord(post.preview);
        const previewImages = asArray(preview?.images);
        const preview0 = asRecord(previewImages[0]);
        const sourceImg = asRecord(preview0?.source);
        const previewUrl = typeof sourceImg?.url === 'string' && /^https?:\/\//i.test(sourceImg.url) ? sourceImg.url : null;
        const imageUrl = previewUrl || thumbnail;
        const created = typeof post.created_utc === 'number' ? new Date(post.created_utc * 1000).toISOString() : null;
        const score = typeof post.score === 'number' ? post.score : null;
        const numComments = typeof post.num_comments === 'number' ? post.num_comments : null;
        const summary = clip(
          [publisher ? `Source: ${publisher}.` : null, score != null ? `${score} upvotes` : null, numComments != null ? `${numComments} comments on Reddit` : null].filter(Boolean).join(' ') || `Trending on ${s.label}.`,
          240,
        );

        items.push({
          title,
          link: url,
          summary,
          sourceName: s.label,
          publisherName: publisher || `Reddit ${s.label}`,
          sourceUrl: url,
          publishedAt: created,
          imageUrl,
          category: s.category,
        });

        // Also keep the reddit permalink context out of stored fields (we don't have a field). No-op.
        void permalink;
      }
    }
  }
  return { items, sourcesFetched, sourcesFailed };
}
