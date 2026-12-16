// Build the rewrite queue: all fetched items sorted newest-first,
// split into batch files of 20 for sequential rewriting.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'rss-news-fulltext.json'), 'utf8'));

const items = data.items.filter(x => x.fetched);

function parseTs(v) {
  if (!v) return null;
  const t = new Date(v).getTime();
  return Number.isNaN(t) ? null : t;
}

items.forEach(x => { x._ts = parseTs(x.publishedAt); });
items.sort((a, b) => {
  if (a._ts && b._ts) return b._ts - a._ts;
  if (a._ts && !b._ts) return -1;
  if (!a._ts && b._ts) return 1;
  return (a.title || '').localeCompare(b.title || '');
});

const BATCH = 20;
const dir = path.join(ROOT, 'rewrite-batches');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const manifest = {
  builtAt: new Date().toISOString(),
  total: items.length,
  batchSize: BATCH,
  batches: Math.ceil(items.length / BATCH),
};

const ids = [];
items.forEach((x, i) => {
  x.id = i + 1;
  x.queueIndex = i;
});

for (let i = 0; i < items.length; i += BATCH) {
  const n = Math.floor(i / BATCH) + 1;
  const chunk = items.slice(i, i + BATCH);
  const file = path.join(dir, `batch-${String(n).padStart(3, '0')}.json`);
  fs.writeFileSync(file, JSON.stringify(chunk.map(({ _ts, ...rest }) => rest), null, 2));
  ids.push({ batch: n, count: chunk.length, firstTitle: chunk[0].title, firstTs: chunk[0]._ts ? new Date(chunk[0]._ts).toISOString() : null });
}

manifest.batchesList = ids;
fs.writeFileSync(path.join(dir, 'queue-manifest.json'), JSON.stringify(manifest, null, 2));

console.log(`Queue: ${items.length} articles in ${manifest.batches} batches of ${BATCH}`);
console.log('Newest 5 in batch 1:');
items.slice(0, 5).forEach(x => console.log(`  ${new Date(x._ts || 0).toISOString().slice(0, 10)} | ${x.sourceName} | ${x.title.slice(0, 70)}`));
