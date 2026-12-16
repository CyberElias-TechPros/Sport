// Fetch all RSS news feeds and save results to a local JSON file
const feeds = [
  // --- BBC ---
  { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml', category: 'general' },
  { name: 'BBC Football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', category: 'football' },
  { name: 'BBC Cricket', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml', category: 'cricket' },
  { name: 'BBC Rugby Union', url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml', category: 'rugby' },
  { name: 'BBC Tennis', url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml', category: 'tennis' },
  { name: 'BBC Formula 1', url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml', category: 'formula-1' },
  { name: 'BBC Golf', url: 'https://feeds.bbci.co.uk/sport/golf/rss.xml', category: 'golf' },
  { name: 'BBC Boxing', url: 'https://feeds.bbci.co.uk/sport/boxing/rss.xml', category: 'boxing' },
  { name: 'BBC Athletics', url: 'https://feeds.bbci.co.uk/sport/athletics/rss.xml', category: 'athletics' },
  { name: 'BBC American Football', url: 'https://feeds.bbci.co.uk/sport/american-football/rss.xml', category: 'american-football' },
  { name: 'BBC Basketball', url: 'https://feeds.bbci.co.uk/sport/basketball/rss.xml', category: 'basketball' },

  // --- Sky Sports ---
  { name: 'Sky Sports', url: 'https://www.skysports.com/rss/12040', category: 'general' },
  { name: 'Sky Sports Football', url: 'https://www.skysports.com/rss/11095', category: 'football' },
  { name: 'Sky Sports Premier League', url: 'https://www.skysports.com/rss/11661', category: 'football' },
  { name: 'Sky Sports F1', url: 'https://www.skysports.com/rss/12433', category: 'formula-1' },
  { name: 'Sky Sports Cricket', url: 'https://www.skysports.com/rss/12123', category: 'cricket' },
  { name: 'Sky Sports Tennis', url: 'https://www.skysports.com/rss/12110', category: 'tennis' },
  { name: 'Sky Sports Golf', url: 'https://www.skysports.com/rss/12176', category: 'golf' },
  { name: 'Sky Sports Boxing', url: 'https://www.skysports.com/rss/12183', category: 'boxing' },
  { name: 'Sky Sports Rugby Union', url: 'https://www.skysports.com/rss/12321', category: 'rugby' },
  { name: 'Sky Sports NFL', url: 'https://www.skysports.com/rss/12118', category: 'american-football' },
  { name: 'Sky Sports NBA', url: 'https://www.skysports.com/rss/27118', category: 'basketball' },
  { name: 'Sky Sports Transfer News', url: 'https://www.skysports.com/rss/11095', category: 'football' },

  // --- Guardian ---
  { name: 'Guardian Sport', url: 'https://www.theguardian.com/sport/rss', category: 'general' },
  { name: 'Guardian Football', url: 'https://www.theguardian.com/football/rss', category: 'football' },
  { name: 'Guardian Cricket', url: 'https://www.theguardian.com/sport/cricket/rss', category: 'cricket' },
  { name: 'Guardian Tennis', url: 'https://www.theguardian.com/sport/tennis/rss', category: 'tennis' },
  { name: 'Guardian F1', url: 'https://www.theguardian.com/sport/formulaone/rss', category: 'formula-1' },
  { name: 'Guardian Rugby Union', url: 'https://www.theguardian.com/sport/rugby-union/rss', category: 'rugby' },
  { name: 'Guardian Golf', url: 'https://www.theguardian.com/sport/golf/rss', category: 'golf' },
  { name: 'Guardian Boxing', url: 'https://www.theguardian.com/sport/boxing/rss', category: 'boxing' },
  { name: 'Guardian US Sport', url: 'https://www.theguardian.com/sport/us-sport/rss', category: 'general' },

  // --- ESPN ---
  { name: 'ESPN Top Headlines', url: 'https://www.espn.com/espn/rss/news', category: 'general' },
  { name: 'ESPN NFL', url: 'https://www.espn.com/espn/rss/nfl/news', category: 'american-football' },
  { name: 'ESPN NBA', url: 'https://www.espn.com/espn/rss/nba/news', category: 'basketball' },
  { name: 'ESPN MLB', url: 'https://www.espn.com/espn/rss/mlb/news', category: 'baseball' },
  { name: 'ESPN NHL', url: 'https://www.espn.com/espn/rss/nhl/news', category: 'ice-hockey' },
  { name: 'ESPN Soccer', url: 'https://www.espn.com/espn/rss/soccer/news', category: 'football' },
  { name: 'ESPN MMA', url: 'https://www.espn.com/espn/rss/mma/news', category: 'mma' },
  { name: 'ESPN Tennis', url: 'https://www.espn.com/espn/rss/tennis/news', category: 'tennis' },
  { name: 'ESPN Golf', url: 'https://www.espn.com/espn/rss/golf/news', category: 'golf' },
  { name: 'ESPN F1', url: 'https://www.espn.com/espn/rss/rpm/news', category: 'formula-1' },
  { name: 'ESPN Boxing', url: 'https://www.espn.com/espn/rss/boxing/news', category: 'boxing' },
  { name: 'ESPN College Football', url: 'https://www.espn.com/espn/rss/ncf/news', category: 'american-football' },
  { name: 'ESPN College Basketball', url: 'https://www.espn.com/espn/rss/ncb/news', category: 'basketball' },

  // --- Yahoo Sports ---
  { name: 'Yahoo Sports', url: 'https://sports.yahoo.com/rss/', category: 'general' },
  { name: 'Yahoo NFL', url: 'https://sports.yahoo.com/nfl/rss/', category: 'american-football' },
  { name: 'Yahoo NBA', url: 'https://sports.yahoo.com/nba/rss/', category: 'basketball' },
  { name: 'Yahoo MLB', url: 'https://sports.yahoo.com/mlb/rss/', category: 'baseball' },
  { name: 'Yahoo NHL', url: 'https://sports.yahoo.com/nhl/rss/', category: 'ice-hockey' },
  { name: 'Yahoo Soccer', url: 'https://sports.yahoo.com/soccer/rss/', category: 'football' },
  { name: 'Yahoo MMA', url: 'https://sports.yahoo.com/mma/rss/', category: 'mma' },
  { name: 'Yahoo Golf', url: 'https://sports.yahoo.com/golf/rss/', category: 'golf' },
  { name: 'Yahoo Tennis', url: 'https://sports.yahoo.com/tennis/rss/', category: 'tennis' },

  // --- CBS Sports ---
  { name: 'CBS Sports', url: 'https://www.cbssports.com/rss/headlines/', category: 'general' },
  { name: 'CBS Sports NFL', url: 'https://www.cbssports.com/rss/headlines/nfl/', category: 'american-football' },
  { name: 'CBS Sports NBA', url: 'https://www.cbssports.com/rss/headlines/nba/', category: 'basketball' },
  { name: 'CBS Sports MLB', url: 'https://www.cbssports.com/rss/headlines/mlb/', category: 'baseball' },
  { name: 'CBS Sports NHL', url: 'https://www.cbssports.com/rss/headlines/nhl/', category: 'ice-hockey' },
  { name: 'CBS Sports Soccer', url: 'https://www.cbssports.com/rss/headlines/soccer/', category: 'football' },
  { name: 'CBS Sports College Football', url: 'https://www.cbssports.com/rss/headlines/college-football/', category: 'american-football' },
  { name: 'CBS Sports College Basketball', url: 'https://www.cbssports.com/rss/headlines/college-basketball/', category: 'basketball' },
  { name: 'CBS Sports Golf', url: 'https://www.cbssports.com/rss/headlines/golf/', category: 'golf' },
  { name: 'CBS Sports Tennis', url: 'https://www.cbssports.com/rss/headlines/tennis/', category: 'tennis' },
  { name: 'CBS Sports UFC', url: 'https://www.cbssports.com/rss/headlines/mma/', category: 'mma' },

  // --- Google News ---
  { name: 'Google News - Football', url: 'https://news.google.com/rss/search?q=football+soccer+match+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'football' },
  { name: 'Google News - Premier League', url: 'https://news.google.com/rss/search?q=Premier+League+football+when:2d&hl=en-GB&gl=GB&ceid=GB:en', category: 'football' },
  { name: 'Google News - Champions League', url: 'https://news.google.com/rss/search?q=UEFA+Champions+League+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'football' },
  { name: 'Google News - La Liga', url: 'https://news.google.com/rss/search?q=La+Liga+football+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'football' },
  { name: 'Google News - Transfers', url: 'https://news.google.com/rss/search?q=football+transfer+news+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'football' },
  { name: 'Google News - NBA', url: 'https://news.google.com/rss/search?q=NBA+basketball+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'basketball' },
  { name: 'Google News - NFL', url: 'https://news.google.com/rss/search?q=NFL+football+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'american-football' },
  { name: 'Google News - MLB', url: 'https://news.google.com/rss/search?q=MLB+baseball+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'baseball' },
  { name: 'Google News - NHL', url: 'https://news.google.com/rss/search?q=NHL+hockey+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'ice-hockey' },
  { name: 'Google News - Formula 1', url: 'https://news.google.com/rss/search?q=Formula+1+F1+Grand+Prix+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'formula-1' },
  { name: 'Google News - Tennis', url: 'https://news.google.com/rss/search?q=tennis+ATP+WTA+tournament+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'tennis' },
  { name: 'Google News - Cricket', url: 'https://news.google.com/rss/search?q=cricket+match+when:2d&hl=en-US&gl=US&ceid=US:en', category: 'cricket' },
  { name: 'Google News - Boxing', url: 'https://news.google.com/rss/search?q=boxing+fight+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'boxing' },
  { name: 'Google News - UFC/MMA', url: 'https://news.google.com/rss/search?q=UFC+MMA+fight+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'mma' },
  { name: 'Google News - Golf', url: 'https://news.google.com/rss/search?q=golf+PGA+tournament+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'golf' },
  { name: 'Google News - Rugby', url: 'https://news.google.com/rss/search?q=rugby+match+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'rugby' },
  { name: 'Google News - Athletics', url: 'https://news.google.com/rss/search?q=athletics+track+field+marathon+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'athletics' },
  { name: 'Google News - African Football', url: 'https://news.google.com/rss/search?q=African+football+AFCON+CAF+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'football' },
  { name: 'Google News - Nigeria Sports', url: 'https://news.google.com/rss/search?q=Nigeria+sports+football+NPFL+Super+Eagles+when:3d&hl=en-NG&gl=NG&ceid=NG:en', category: 'football' },
  { name: 'Google News - Women Sports', url: 'https://news.google.com/rss/search?q=women+sports+football+basketball+tennis+when:3d&hl=en-US&gl=US&ceid=US:en', category: 'general' },
];

function decodeEntities(value) {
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

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  if (!m?.[1]) return null;
  const v = decodeEntities(m[1]);
  return v || null;
}

function extractAtomLink(block) {
  const m = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  return m?.[1] ? decodeEntities(m[1]) : null;
}

function extractImage(block) {
  const media = block.match(/<media:(?:thumbnail|content)[^>]+url=["']([^"']+)["'][^>]*>/i);
  if (media?.[1]) return media[1];
  const media2 = block.match(/<media:content[^>]+url=["']([^"']+)["']/i);
  if (media2?.[1]) return media2[1];
  const enclosure = block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*(?:type=["']image\/[^"']+["'])?/i);
  if (enclosure?.[1] && /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(enclosure[1])) return enclosure[1];
  const enclosureImg = block.match(/<enclosure[^>]+type=["']image\/[^"']+["'][^>]+url=["']([^"']+)["']/i);
  if (enclosureImg?.[1]) return enclosureImg[1];
  const img = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (img?.[1]) return img[1];
  return null;
}

function extractPublisherName(block) {
  const m = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);
  if (m?.[1]) {
    const v = decodeEntities(m[1]);
    return v || null;
  }
  return null;
}

function parseRssFeed(xml, source) {
  const items = [];
  const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) ?? [];

  for (const block of blocks.slice(0, 30)) {
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link') || extractAtomLink(block);
    if (!title || !link) continue;

    const rawSummary =
      extractTag(block, 'description') ||
      extractTag(block, 'summary') ||
      extractTag(block, 'content:encoded') ||
      null;
    const summary = rawSummary ? rawSummary.slice(0, 700) : null;
    const publishedAt = extractTag(block, 'pubDate') || extractTag(block, 'published') || extractTag(block, 'updated') || extractTag(block, 'dc:date');
    const imageUrl = extractImage(block);
    const publisherName = extractPublisherName(block);

    items.push({
      title: title.slice(0, 300),
      link,
      summary,
      sourceName: source.name,
      publisherName,
      sourceUrl: link,
      publishedAt,
      imageUrl,
      category: source.category ?? null,
    });
  }

  return items;
}

async function fetchRssFeed(source, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
        'user-agent': 'SporteefiedBot/1.0 (+https://sporteefied.vercel.app; RSS headline aggregator; links to original)',
      },
    });
    if (!res.ok) {
      console.log(`  [${source.name}] HTTP ${res.status} - skipping`);
      return [];
    }
    const xml = await res.text();
    const items = parseRssFeed(xml, source);
    console.log(`  [${source.name}] ${items.length} items`);
    return items;
  } catch (err) {
    console.log(`  [${source.name}] Error: ${err.message}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  console.log(`Fetching ${feeds.length} RSS feeds...\n`);

  // Run feeds in batches of 10 to avoid overwhelming
  const allItems = [];
  const failedFeeds = [];

  for (let i = 0; i < feeds.length; i += 10) {
    const batch = feeds.slice(i, i + 10);
    console.log(`Batch ${Math.floor(i / 10) + 1}: ${batch.map(f => f.name).join(', ')}`);
    const results = await Promise.all(batch.map(f => fetchRssFeed(f)));
    results.forEach((items, idx) => {
      if (items.length === 0) {
        failedFeeds.push({ name: batch[idx].name, url: batch[idx].url });
      }
      allItems.push(...items);
    });
    // small pause between batches
    await new Promise(r => setTimeout(r, 500));
  }

  // Deduplicate by link
  const seen = new Set();
  const uniqueItems = allItems.filter(item => {
    const key = item.link;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const output = {
    fetchedAt: new Date().toISOString(),
    totalFeeds: feeds.length,
    totalItems: allItems.length,
    uniqueItems: uniqueItems.length,
    failedFeeds,
    items: uniqueItems,
  };

  const fs = require('fs');
  const outPath = process.argv[2] || 'rss-news-output.json';
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2));
  console.log(`\nDone! ${uniqueItems.length} unique items (out of ${allItems.length} total) saved to ${outPath}`);
  console.log(`Failed feeds: ${failedFeeds.length}`);
  failedFeeds.forEach(f => console.log(`  - ${f.name}`));
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
