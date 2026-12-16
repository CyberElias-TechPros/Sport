// Fetch FULL article content for every unique RSS item.
// - Follows redirects (Google News -> real publisher).
// - Dedupes by final URL to avoid re-fetching the same underlying story.
// - Throttled concurrency pool + one retry + per-request timeout.
// - Strips scripts/styles/nav/footer/aside and collapses text to readable article body.
// - Reports per-source success/failure. Output: rss-news-fulltext.json
const fs = require('fs');
const path = require('path');

const SRC = process.argv[2] || 'rss-news-raw.json';
const OUT = process.argv[3] || 'rss-news-fulltext.json';
const CONCURRENCY = Number(process.env.CONCURRENCY || 8);
const TIMEOUT_MS = 15000;
const RETRY_WAIT_MS = 800;

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', SRC), 'utf8'));
const items = data.items;

function extractReadable(html) {
  let h = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<form[\s\S]*?<\/form>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const text = h
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|article|section|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#x27;/g, "'").replace(/&#x2f;/g, '/')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s{2,}/g, ' ');
  return text.replace(/\n\s*/g, '\n').trim();
}

function finalDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return null; }
}

function normalizeKey(link) {
  try {
    const u = new URL(link);
    // strip tracking + query params for dedupe
    u.search = '';
    u.hash = '';
    return u.origin + u.pathname.toLowerCase();
  } catch { return link.toLowerCase(); }
}

async function fetchOne(item, seenFinalUrls, attempts) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(item.link, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'accept-language': 'en-US,en;q=0.9',
      },
    });
  } finally {
    clearTimeout(timer);
  }
  const status = res.status;
  const finalUrl = res.url;
  const key = finalDomain(finalUrl) + '|' + (new URL(finalUrl).pathname.toLowerCase());
  if (!seenFinalUrls.has(key)) {
    const html = await res.text();
    const fullText = extractReadable(html);
    const wordCount = fullText ? fullText.split(/\s+/).filter(Boolean).length : 0;
    // treat very short bodies (<60 words) as not-useful
    return { ok: res.ok && wordCount >= 60, status, wordCount, fullText, finalUrl };
  }
  // already fetched an equivalent underlying article: skip network
  return { ok: true, status: 0, wordCount: 0, fullText: null, finalUrl, skippedDuplicate: true };
}

async function main() {
  const seen = new Set();
  const results = [];
  let cursor = 0;
  const stats = {}; // sourceName -> {ok, fail, total}
  let dupCount = 0;

  function worker() {
    return (async () => {
      while (true) {
        const i = cursor++;
        if (i >= items.length) return;
        const item = items[i];
        const src = item.sourceName;
        stats[src] = stats[src] || { ok: 0, fail: 0, total: 0, dup: 0 };
        stats[src].total++;
        let out = await fetchOne(item, seen, 0);
        if (!out.ok && !out.skippedDuplicate) {
          // one retry
          await new Promise(r => setTimeout(r, RETRY_WAIT_MS));
          out = await fetchOne(item, seen, 1);
        }
        if (out.skippedDuplicate) {
          dupCount++;
          stats[src].dup++;
        }
        const entry = {
          ...item,
          fullText: out.fullText,
          wordCount: out.wordCount,
          finalUrl: out.finalUrl,
          fetchStatus: out.status,
          fetched: !!out.fullText,
        };
        if (out.fullText) stats[src].ok++;
        else { stats[src].fail++; if (out.skippedDuplicate) entry.fetched = false; }
        results.push(entry);
      }
    })();
  }

  const pool = Array.from({ length: CONCURRENCY }, worker);
  await Promise.all(pool);

  // sort: fetched items first, then by source
  results.sort((a, b) => {
    if (a.fetched !== b.fetched) return a.fetched ? -1 : 1;
    if (a.sourceName !== b.sourceName) return a.sourceName.localeCompare(b.sourceName);
    if (a.title !== b.title) return a.title.localeCompare(b.title);
    return 0;
  });

  const fetchedCount = results.filter(r => r.fetched).length;
  const bySource = {};
  results.forEach(r => {
    bySource[r.sourceName] = bySource[r.sourceName] || { fetched: 0, failed: 0 };
    if (r.fetched) bySource[r.sourceName].fetched++; else bySource[r.sourceName].failed++;
  });

  const output = {
    fetchedAt: new Date().toISOString(),
    totalItems: results.length,
    fetchedContent: fetchedCount,
    skippedDuplicates: dupCount,
    failedOrNoContent: results.length - fetchedCount - dupCount,
    perSource: bySource,
    note: 'fullText is local raw material for rewriting. Published app must still show headline + excerpt + source link only (per source-rights register) unless policy updated.',
    items: results,
  };

  fs.writeFileSync(OUT, JSON.stringify(output, null, 2));
  console.log(`Done. ${fetchedCount}/${results.length} articles have full text. ${dupCount} skipped as duplicates.`);
  console.log('Per-source:\n' + JSON.stringify(bySource, null, 2));
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
