// Seed R2 with the published JSON, in the EXACT shape the live consumer's
// republish() produces, so the frontend has data before the first cron run.
// Reads Sport/news-rewrites.json (the seeded source) and mirrors the consumer's
// field mapping: rewritten -> full fields, everything else -> unavailable+note.
// Order: published_at DESC, matching the consumer query.
//
// Usage:  node worker/scripts/seed-r2.mjs   -> writes worker/db/published.json
// Then:   npx wrangler r2 object put sporteefied-news/news-rewrites.json < db/published.json
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const source = join(__dirname, '..', '..', 'news-rewrites.json');
if (!existsSync(source)) { console.error('news-rewrites.json not found'); process.exit(1); }

const data = JSON.parse(readFileSync(source, 'utf8'));
const now = new Date().toISOString();

const items = [...data.items]
  // rewritten = has a real simpleText; otherwise treat as unavailable (incl. duplicates),
  // matching the consumer which only ships status IN ('rewritten','unavailable').
  .map((i) => {
    const base = {
      id: String(i.id),
      title: i.title,
      sourceName: i.sourceName,
      sourceUrl: i.sourceUrl,
      publishedAt: i.publishedAt,
      category: i.category,
    };
    if (i.simpleText) {
      return { ...base, imageUrl: i.imageUrl, simpleTitle: i.simpleTitle, simpleText: i.simpleText };
    }
    return { ...base, status: 'unavailable', note: i.note || 'Not available at fetch time' };
  })
  // Order like the consumer: published_at DESC NULLS LAST, then id ASC.
  .sort((a, b) => {
    const at = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bt = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    if (bt !== at) return bt - at;
    return a.id.localeCompare(b.id, undefined, { numeric: true });
  });

const out = {
  generatedAt: now,
  source: 'Cloudflare Worker pipeline (live)',
  totalItems: items.length,
  rewritten: items.filter((i) => i.simpleText).length,
  unavailable: items.filter((i) => i.status === 'unavailable').length,
  items,
};

const outDir = join(__dirname, '..', 'db');
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'published.json');
writeFileSync(target, JSON.stringify(out, null, 2));
console.log(`Wrote ${out.totalItems} items (${out.rewritten} rewritten, ${out.unavailable} unavailable) to ${target} (${(Buffer.byteLength(JSON.stringify(out)) / 1024).toFixed(1)} KB)`);
console.log('Next:  npx wrangler r2 object put sporteefied-news/news-rewrites.json < db/published.json');
