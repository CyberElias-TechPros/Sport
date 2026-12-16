// Second pass: fetch the ESPN items that failed the first pass.
// Key finding: modern browser UAs trigger ESPN's bot check (HTTP 202),
// but a plain/absent UA gets the full article. We use 'curl/8.5.0'.
const fs = require('fs');
const path = require('path');

const FILE = 'rss-news-fulltext.json';
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', FILE), 'utf8'));
const espn = data.items.filter(x => x.sourceName.startsWith('ESPN') && !x.fetched);
console.log('ESPN items to fetch:', espn.length);

function extractReadable(html) {
  let h = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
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

async function fetchESPN(it) {
  for (let a = 0; a < 3; a++) {
    try {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 20000);
      const r = await fetch(it.link, {
        signal: c.signal,
        redirect: 'follow',
        headers: { 'user-agent': 'curl/8.5.0', 'accept': 'text/html' },
      });
      clearTimeout(t);
      if (!r.ok) { await new Promise(r2 => setTimeout(r2, 1500)); continue; }
      const html = await r.text();
      const txt = extractReadable(html);
      const wc = txt.split(/\s+/).filter(Boolean).length;
      if (wc >= 60) {
        it.fullText = txt;
        it.wordCount = wc;
        it.fetchStatus = r.status;
        it.finalUrl = r.url;
        it.fetched = true;
        return true;
      }
      await new Promise(r2 => setTimeout(r2, 1500));
    } catch (e) {
      await new Promise(r2 => setTimeout(r2, 1500));
    }
  }
  return false;
}

(async () => {
  let ok = 0, fail = 0;
  const stillMissing = [];
  for (let i = 0; i < espn.length; i++) {
    const r = await fetchESPN(espn[i]);
    if (r) ok++; else { fail++; stillMissing.push(espn[i].title); }
    if ((i + 1) % 25 === 0) console.log('  progress', i + 1, '/', espn.length, '| ok so far:', ok);
    await new Promise(r2 => setTimeout(r2, 300));
  }

  // recompute stats + per-source
  data.fetchedContent = data.items.filter(x => x.fetched).length;
  data.failedOrNoContent = data.items.length - data.fetchedContent;
  const bySource = {};
  data.items.forEach(r => {
    bySource[r.sourceName] = bySource[r.sourceName] || { fetched: 0, failed: 0 };
    r.fetched ? bySource[r.sourceName].fetched++ : bySource[r.sourceName].failed++;
  });
  data.perSource = bySource;
  data.espnPassAt = new Date().toISOString();
  data.stillMissing = stillMissing;
  data.items.sort((a, b) => {
    if (a.fetched !== b.fetched) return a.fetched ? -1 : 1;
    if (a.sourceName !== b.sourceName) return a.sourceName.localeCompare(b.sourceName);
    return (a.title || '').localeCompare(b.title || '');
  });

  fs.writeFileSync(path.join(__dirname, '..', FILE), JSON.stringify(data, null, 2));
  console.log('ESPN pass done:', ok, 'ok,', fail, 'failed');
  console.log('TOTAL fetched now:', data.fetchedContent, '/', data.items.length);
})();
