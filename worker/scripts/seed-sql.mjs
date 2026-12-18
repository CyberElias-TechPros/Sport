// One-time remote seed for wrangler 4.x where `d1 import` is gone.
// Emits INSERT OR REPLACE SQL (chunked) that you run through:
//   npx wrangler d1 execute sporteefied-news --remote --file <chunk>
// Same column mapping as seed-d1.mjs, so it's a faithful port.
//
// Usage:  node worker/scripts/seed-sql.mjs
//   -> writes worker/db/seed-00.sql ... worker/db/seed-NN.sql
//   -> print the files in order so you can loop `d1 execute` over them.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CHUNK = 500;

const source = join(__dirname, '..', '..', 'news-rewrites.json');
if (!existsSync(source)) {
  console.error('news-rewrites.json not found. Run after merging batches.');
  process.exit(1);
}
const data = JSON.parse(readFileSync(source, 'utf8'));
const now = new Date().toISOString();

const outDir = join(__dirname, '..', 'db');
mkdirSync(outDir, { recursive: true });
// clear any prior chunk files
for (const f of readdirSync(outDir)) if (/^seed-\d{2}\.sql$/.test(f)) rmSync(join(outDir, f));

const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);

const files = [];
let buf = [];
const flush = () => {
  if (!buf.length) return;
  const n = files.length;
  const path = join(outDir, `seed-${String(n).padStart(2, '0')}.sql`);
  writeFileSync(path, buf.join('\n') + '\n');
  files.push(path);
  buf = [];
};

let n = 0;
for (const item of data.items) {
  const status = item.status && item.status !== 'rewritten' ? 'unavailable' : 'rewritten';
  const row = `INSERT OR REPLACE INTO articles
  (guid,title,source_name,source_url,image_url,published_at,category,simple_title,simple_text,status,model,created_at,rewritten_at)
VALUES (
  ${q(String(item.id))}, ${q(item.title || '')}, ${q(item.sourceName || '')}, ${q(item.sourceUrl || '')}, ${q(item.imageUrl || null)},
  ${q(item.publishedAt || null)}, ${q(item.category || null)},
  ${status === 'rewritten' ? q(item.simpleTitle || null) : 'NULL'},
  ${status === 'rewritten' ? q(item.simpleText || null) : 'NULL'},
  ${q(status)}, ${q('local-batch-rewrite')}, ${q(now)},
  ${status === 'rewritten' ? q(now) : 'NULL'}
);`;
  buf.push(row);
  n++;
  if (buf.length >= CHUNK) flush();
}
flush();

console.log(`Generated ${files.length} chunk files for ${n} items (${CHUNK}/chunk):`);
for (const f of files) console.log('  ' + f);
console.log('\nThen run, in order:\n  ' + files.map((f) => `npx wrangler d1 execute sporteefied-news --remote --file ${f.replace(/\\/g, '/')}`).join('\n  '));
