// Build the static fallback for the Vercel frontend from the full rewrite set.
// Ships ALL real rewrites (no unavailable/duplicate markers) as
// apps/web/public/news-fallback.json so the frontend carries the complete
// dataset even before/without the Cloudflare Worker API. ~1.1 MB raw,
// ~200 KB gzipped - trivial as a Vercel static asset. Re-run after each
// big batch merge to refresh the fallback.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const full = JSON.parse(readFileSync(join(__dirname, '..', 'news-rewrites.json'), 'utf8'));
const items = full.items.filter((i) => i.simpleText); // only real rewrites

const out = {
  generatedAt: new Date().toISOString(),
  source: 'static fallback (full rewrite set from news-rewrites.json)',
  note: 'Live data is served by the Cloudflare Worker at NEXT_PUBLIC_NEWS_API_URL; this is the offline fallback.',
  totalItems: items.length,
  items,
};

// __dirname is Sport/scripts, so one level up is Sport/.
const target = join(__dirname, '..', 'apps', 'web', 'public', 'news-fallback.json');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(out, null, 2));
console.log(`Wrote ${items.length} items to ${target} (${(Buffer.byteLength(JSON.stringify(out)) / 1024).toFixed(1)} KB)`);
