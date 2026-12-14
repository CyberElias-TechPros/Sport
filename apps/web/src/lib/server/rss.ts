import 'server-only';

export type RssFeedSource = {
  name: string;
  url: string;
  category?: string;
};

export type RssItem = {
  title: string;
  link: string;
  summary: string | null;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string | null;
  imageUrl: string | null;
};

// Curated free RSS sources from README (headlines/summaries + link-back only).
export const DEFAULT_RSS_FEEDS: RssFeedSource[] = [
  { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml', category: 'general' },
  { name: 'BBC Football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', category: 'football' },
  { name: 'Sky Sports', url: 'https://www.skysports.com/rss/12040', category: 'general' },
  { name: 'Sky Sports Football', url: 'https://www.skysports.com/rss/11095', category: 'football' },
  { name: 'Sky Sports F1', url: 'https://www.skysports.com/rss/12433', category: 'formula-1' },
  { name: 'Sky Sports Cricket', url: 'https://www.skysports.com/rss/12123', category: 'cricket' },
  { name: 'Sky Sports Tennis', url: 'https://www.skysports.com/rss/12110', category: 'tennis' },
  { name: 'Sky Sports Golf', url: 'https://www.skysports.com/rss/12176', category: 'golf' },
  { name: 'Sky Sports Boxing', url: 'https://www.skysports.com/rss/12183', category: 'boxing' },
  { name: 'Sky Sports Rugby Union', url: 'https://www.skysports.com/rss/12321', category: 'rugby' },
  { name: 'Sky Sports NFL', url: 'https://www.skysports.com/rss/12118', category: 'american-football' },
  { name: 'Yahoo Sports', url: 'https://sports.yahoo.com/rss/', category: 'general' },
  { name: 'Yahoo NFL', url: 'https://sports.yahoo.com/nfl/rss/', category: 'american-football' },
  { name: 'Yahoo NBA', url: 'https://sports.yahoo.com/nba/rss/', category: 'basketball' },
  { name: 'Yahoo Soccer', url: 'https://sports.yahoo.com/soccer/rss/', category: 'football' },
  { name: 'CBS Sports', url: 'https://www.cbssports.com/rss/headlines/', category: 'general' },
  { name: 'CBS Sports NFL', url: 'https://www.cbssports.com/rss/headlines/nfl/', category: 'american-football' },
  { name: 'CBS Sports NBA', url: 'https://www.cbssports.com/rss/headlines/nba/', category: 'basketball' },
  { name: 'CBS Sports MLB', url: 'https://www.cbssports.com/rss/headlines/mlb/', category: 'baseball' },
  { name: 'CBS Sports NHL', url: 'https://www.cbssports.com/rss/headlines/nhl/', category: 'ice-hockey' },
  { name: 'Guardian Sport', url: 'https://www.theguardian.com/sport/rss', category: 'general' },
  { name: 'ESPN Top Headlines', url: 'https://www.espn.com/espn/rss/news', category: 'general' },
  { name: 'ESPN NFL', url: 'https://www.espn.com/espn/rss/nfl/news', category: 'american-football' },
  { name: 'ESPN NBA', url: 'https://www.espn.com/espn/rss/nba/news', category: 'basketball' },
  { name: 'ESPN MLB', url: 'https://www.espn.com/espn/rss/mlb/news', category: 'baseball' },
  { name: 'ESPN NHL', url: 'https://www.espn.com/espn/rss/nhl/news', category: 'ice-hockey' },
  { name: 'ESPN Soccer', url: 'https://www.espn.com/espn/rss/soccer/news', category: 'football' },
  // Google News RSS (free, query-based) - headlines + link-back only.
  { name: 'Google News - Football', url: 'https://news.google.com/rss/search?q=football+soccer+match&hl=en-US&gl=US&ceid=US:en', category: 'football' },
  { name: 'Google News - Basketball', url: 'https://news.google.com/rss/search?q=NBA+basketball&hl=en-US&gl=US&ceid=US:en', category: 'basketball' },
  { name: 'Google News - Formula 1', url: 'https://news.google.com/rss/search?q=Formula+1+F1&hl=en-US&gl=US&ceid=US:en', category: 'formula-1' },
  { name: 'Google News - Tennis', url: 'https://news.google.com/rss/search?q=tennis+ATP+WTA&hl=en-US&gl=US&ceid=US:en', category: 'tennis' },
  { name: 'Google News - Cricket', url: 'https://news.google.com/rss/search?q=cricket+match&hl=en-US&gl=US&ceid=US:en', category: 'cricket' },
];

function decodeEntities(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string | null {
  // handles <tag>...</tag> and <tag attr="...">...</tag>
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  if (!m?.[1]) return null;
  const v = decodeEntities(m[1]);
  return v || null;
}

function extractAtomLink(block: string): string | null {
  const m = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  return m?.[1] ? decodeEntities(m[1]) : null;
}

function extractImage(block: string): string | null {
  const media = block.match(/<media:(?:thumbnail|content)[^>]+url=["']([^"']+)["']/i);
  if (media?.[1]) return media[1];
  const enclosure = block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image\/[^"']+["']/i);
  if (enclosure?.[1]) return enclosure[1];
  const img = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (img?.[1]) return img[1];
  return null;
}

function parseDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 90);
}

export function parseRssFeed(xml: string, source: RssFeedSource): RssItem[] {
  const items: RssItem[] = [];
  const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) ?? [];

  for (const block of blocks.slice(0, 30)) {
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link') || extractAtomLink(block);
    if (!title || !link) continue;

    const summary =
      extractTag(block, 'description') ||
      extractTag(block, 'summary') ||
      extractTag(block, 'content:encoded') ||
      null;
    const publishedAt = parseDate(extractTag(block, 'pubDate') || extractTag(block, 'published') || extractTag(block, 'updated') || extractTag(block, 'dc:date'));
    const imageUrl = extractImage(block);

    items.push({
      title: title.slice(0, 300),
      link,
      summary: summary ? summary.slice(0, 500) : null,
      sourceName: source.name,
      sourceUrl: link,
      publishedAt,
      imageUrl,
    });
  }

  return items;
}

export async function fetchRssFeed(source: RssFeedSource, timeoutMs = 8000): Promise<RssItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
        'user-agent': 'SporteefiedBot/1.0 (+https://sporteefied.vercel.app; RSS headline aggregator; links to original)',
      },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssFeed(xml, source);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export function articleSlug(sourceName: string, title: string): string {
  const base = slugify(`${sourceName}-${title}`);
  return base || `article-${Date.now()}`;
}
