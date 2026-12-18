// Build a small static fallback for the Vercel frontend from the full rewrite set.
// The full Sport/news-rewrites.json (~1.9 MB) is too big to bundle; this ships
// the newest N REWRITTEN items (~450 bytes each) as apps/web/public/news-fallback.json.
// Re-run after each big batch merge to refresh the fallback.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LIMIT = 400;

const full = JSON.parse(readFileSync(join(__dirname, '..', 'news-rewrites.json'), 'utf8'));
const items = full.items
  .filter((i) => i.simpleText) // only real rewrites, no unavailable/duplicate markers
  .slice(0, LIMIT);

const out = {
  generatedAt: new Date().toISOString(),
  source: 'static fallback (subset of news-rewrites.json)',
  note: 'Live data is served by the Cloudflare Worker at NEXT_PUBLIC_NEWS_API_URL; this is the offline fallback.',
  totalItems: items.length,
  items,
};

// __dirname is Sport/scripts, so one level up is Sport/.
const target = join(__dirname, '..', 'apps', 'web', 'public', 'news-fallback.json');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(out, null, 2));
console.log(`Wrote ${items.length} items to ${target} (${(Buffer.byteLength(JSON.stringify(out)) / 1024).toFixed(1)} KB)`);
