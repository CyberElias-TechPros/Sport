// One-time seed: load the existing local Sport/news-rewrites.json into a local
// SQLite file, so you can push it to Cloudflare D1 with `wrangler d1 import`.
//
// Usage (from the repo root):
//   1. npx wrangler d1 create sporteefied-news
//      -> copy the returned database_id into both wrangler.toml and wrangler-cron.toml
//   2. npx wrangler d1 execute sporteefied-news --file worker/migrations/0001_init.sql
//   3. node worker/scripts/seed-d1.mjs        # builds worker/db/sporteefied-news.sqlite
//   4. npx wrangler d1 import sporteefied-news worker/db/sporteefied-news.sqlite
//   5. npx wrangler deploy --config worker/wrangler.toml
//      npx wrangler deploy --config worker/wrangler-cron.toml
//
// The frontend is then populated immediately (D1 already holds the 2,025 items);
// the 12h cron + queue only handle *new* items from that point on.
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- Build a minimal SQLite DB without native deps, using node:sqlite (Node 22+) ---
let DatabaseSync;
try {
  ({ DatabaseSync } = await import('node:sqlite'));
} catch {
  console.error('node:sqlite is not available. Use Node 22+ (run: node --version).');
  process.exit(1);
}

const source = join(__dirname, '..', '..', 'news-rewrites.json');
if (!existsSync(source)) {
  console.error('news-rewrites.json not found next to the repo. Run this after merging batches.');
  process.exit(1);
}
const data = JSON.parse(readFileSync(source, 'utf8'));

const outDir = join(__dirname, '..', 'db');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, 'sporteefied-news.sqlite');
if (existsSync(outFile)) writeFileSync(outFile, Buffer.alloc(0)); // reset

const db = new DatabaseSync(outFile);
db.exec(`
  CREATE TABLE articles (
    guid TEXT PRIMARY KEY, title TEXT NOT NULL, source_name TEXT, source_url TEXT,
    image_url TEXT, published_at TEXT, category TEXT, simple_title TEXT, simple_text TEXT,
    status TEXT NOT NULL DEFAULT 'pending', model TEXT, created_at TEXT NOT NULL, rewritten_at TEXT
  );
  CREATE INDEX idx_articles_status ON articles(status);
  CREATE INDEX idx_articles_published ON articles(published_at DESC);
  CREATE TABLE seen (
    guid TEXT PRIMARY KEY, source_url TEXT, first_seen TEXT NOT NULL
  );
`);

const now = new Date().toISOString();
const ins = db.prepare(
  `INSERT INTO articles (guid, title, source_name, source_url, image_url, published_at, category, simple_title, simple_text, status, model, created_at, rewritten_at)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
);
const seenIns = db.prepare(`INSERT OR IGNORE INTO seen (guid, source_url, first_seen) VALUES (?,?,?)`);

let n = 0;
db.exec('BEGIN');
for (const item of data.items) {
  const status = item.status && item.status !== 'rewritten' ? 'unavailable' : 'rewritten';
  ins.run(
    String(item.id),
    item.title || '',
    item.sourceName || '',
    item.sourceUrl || '',
    item.imageUrl || null,
    item.publishedAt || null,
    item.category || null,
    status === 'rewritten' ? item.simpleTitle || null : null,
    status === 'rewritten' ? item.simpleText || null : null,
    status,
    'local-batch-rewrite',
    now,
    status === 'rewritten' ? now : null,
  );
  if (item.sourceUrl) seenIns.run(String(item.id), item.sourceUrl, now);
  n++;
}
db.exec('COMMIT');
db.close();

console.log(`Seeded ${n} items into ${outFile}`);
console.log('Next:  npx wrangler d1 import sporteefied-news ' + outFile.split('\\').join('/'));
