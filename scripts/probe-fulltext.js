// Probe a sample article from each publisher to see which return clean full text
const samples = [
  { name: 'BBC', url: 'https://www.bbc.co.uk/sport/football/articles/cjqlqnxe06xlo?at_medium=RSS&at_campaign=rss' },
  { name: 'Sky Sports', url: 'https://www.skysports.com/football/news/11095/13624403/newcastle-united-have-revealed-plans-to-explore-building-a-new-world-class-stadium-to-replace-st-james-park' },
  { name: 'Guardian', url: 'https://www.theguardian.com/football/2026/dec/16/newcastle-plan-new-stadium-leave-st-james-park-1bn-leazes-park' },
  { name: 'ESPN', url: 'https://www.espn.com/nba/story/_/id/50795368/blazers-damian-lillard-says-blood-clot' },
  { name: 'Yahoo', url: 'https://sports.yahoo.com/nba/articles/nikola-joki-ja-morant-ejected-121858321.html' },
  { name: 'CBS', url: 'https://www.cbssports.com/nfl/news/nfl-week-15-picks-predictions-best-bets-cowboys-rams-2026/' },
];

function extractText(html) {
  // Strip scripts/styles, then grab paragraph-level text
  const noScript = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#\d+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return noScript;
}

async function probe(s) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(s.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      },
    });
    const html = await res.text();
    const text = extractText(html);
    const wordCount = text ? text.split(/\s+/).length : 0;
    // Heuristic: does the text look like an article or a block page?
    const hasBlock = /access denied|robot|captcha|enable javascript|403 forbidden|cloudflare/i.test(html);
    console.log(`\n=== ${s.name} ===`);
    console.log(`  HTTP ${res.status} | final URL: ${res.url.slice(0, 80)}`);
    console.log(`  text chars: ${text.length} | words: ${wordCount} | block page?: ${hasBlock}`);
    console.log(`  first 400 chars:\n  ${text.slice(0, 400)}`);
  } catch (err) {
    console.log(`\n=== ${s.name} ===\n  ERROR: ${err.message}`);
  } finally {
    clearTimeout(timer);
  }
}

(async () => {
  for (const s of samples) await probe(s);
  console.log('\nDone probing.');
})();
