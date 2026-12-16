// Pass 3b: re-fetch ESPN items with the CORRECT body extractor.
// ESPN article body lives in <div class="article-body">. Cut off before
// the "Editor's Picks" / "Related" sidebar markers.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FILE = 'rss-news-fulltext.json';
const data = JSON.parse(fs.readFileSync(path.join(ROOT, FILE), 'utf8'));

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&#x27;/g, "'").replace(/&#x2f;/g, '/')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function extractESPNBody(html) {
  // Locate the article-body div
  const marker = html.indexOf('class="article-body"');
  const start = marker > 0 ? html.lastIndexOf('<', marker) : -1;
  if (start < 0) return null;
  // End at first of: </article>, Editor's Picks section, or Related content
  let end = html.length;
  for (const m of ['</article>', '<!-- EDITORS_PICKS -->', 'class="EditorsPicks"', 'class="related-content"', 'data-espn-ads="post-article"']) {
    const i = html.indexOf(m, start);
    if (i > 0 && i < end) end = i;
  }
  let body = html.slice(start, end);
  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\n{3,}/g, '\n\n');
  const text = decodeEntities(body)
    .replace(/\s{2,}/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .trim();
  return text || null;
}

async function fetchCleanESPN(it) {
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
      const txt = extractESPNBody(html);
      const wc = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
      if (wc >= 40) {
        it.fullText = txt;
        it.wordCount = wc;
        it.fetchStatus = r.status;
        it.finalUrl = r.url;
        it.fetched = true;
        return true;
      }
      await new Promise(r2 => setTimeout(r2, 1500));
    } catch (e) { await new Promise(r2 => setTimeout(r2, 1500)); }
  }
  return false;
}

(async () => {
  const espn = data.items.filter(x => x.sourceName.startsWith('ESPN') && x.fetched);
  console.log('Re-fetching ESPN items with correct body extractor:', espn.length);
  let ok = 0, fail = 0;
  for (let i = 0; i < espn.length; i++) {
    const r = await fetchCleanESPN(espn[i]);
    r ? ok++ : fail++;
    if ((i + 1) % 40 === 0) console.log('  progress', i + 1, '/', espn.length, '| ok:', ok);
    await new Promise(r2 => setTimeout(r2, 250));
  }
  console.log('ESPN body re-fetch done:', ok, 'ok,', fail, 'failed');
  fs.writeFileSync(path.join(ROOT, FILE), JSON.stringify(data, null, 2));
  console.log('Wrote', FILE);
})();
