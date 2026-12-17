// Merge all rewrite-out/batch-NNN.json files into one news-rewrites.json
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'rewrite-out');
const files = fs.readdirSync(dir).filter(f => /^batch-\d{3}\.json$/.test(f)).sort();

let all = [];
let errors = [];
for (const f of files) {
  const p = path.join(dir, f);
  let b;
  try {
    b = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    errors.push(f + ': ' + e.message);
    continue;
  }
  for (const it of b.items) {
    // normalise: strip helper fields, keep frontend-relevant ones
    const o = {
      id: it.id,
      title: it.title,
      sourceName: it.sourceName,
      sourceUrl: it.sourceUrl,
      publishedAt: it.publishedAt,
      category: it.category,
    };
    if (it.status === 'unavailable' || it.status === 'duplicate') {
      o.status = it.status;
      o.note = it.note;
    } else {
      o.imageUrl = it.imageUrl || null;
      o.simpleTitle = it.simpleTitle;
      o.simpleText = it.simpleText;
    }
    all.push(o);
  }
}

if (errors.length) {
  console.error('ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}

// de-dupe by id, keep order
const seen = new Set();
all = all.filter(o => { if (seen.has(o.id)) return false; seen.add(o.id); return true; });
all.sort((a, b) => a.id - b.id);

const out = {
  generatedAt: new Date().toISOString(),
  source: 'Sport/rewrite-out/batch-001.json .. batch-102.json',
  totalItems: all.length,
  rewritten: all.filter(o => !o.status).length,
  unavailable: all.filter(o => o.status === 'unavailable').length,
  duplicate: all.filter(o => o.status === 'duplicate').length,
  items: all,
};

const target = path.join(__dirname, '..', 'news-rewrites.json');
fs.writeFileSync(target, JSON.stringify(out, null, 2));
console.log('wrote', target);
console.log('total:', out.totalItems, '| rewritten:', out.rewritten, '| unavailable:', out.unavailable, '| duplicate:', out.duplicate);
console.log('id range:', out.items[0].id, '-', out.items[out.items.length - 1].id);
