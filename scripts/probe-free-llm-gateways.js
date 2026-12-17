// Probe: run one real simple-English rewrite through free key-less gateways.
// Source article: item from rewrite-batches/batch-001.json (dense content).
const fs = require('fs');
const path = require('path');

const batch = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rewrite-batches', 'batch-001.json'), 'utf8'));
const item = batch[0];
const article = item.fullText || item.summary || '';
console.log('TEST ARTICLE:', item.id, item.title.slice(0, 80));
console.log('article chars:', article.length);

const SYSTEM = `You rewrite sports news articles into very simple English for a general audience news app.
Rules:
- Short sentences. Easy everyday words. No jargon; explain specialist terms simply.
- Keep every fact, number, name and date accurate. Do not invent anything.
- Output a JSON object only, no markdown, with exactly these keys:
  {"simpleTitle": string, "simpleText": string}
- simpleTitle: one plain-English headline.
- simpleText: 4-10 plain-English sentences summarizing the article, in the original meaning.`;

const USER = `TITLE: ${item.title}\nSOURCE: ${item.sourceName}\nDATE: ${item.publishedAt}\n\nARTICLE:\n${article.slice(0, 4000)}`;

async function post(url, body, headers, label) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const text = await r.text();
    console.log(`\n=== ${label} === status ${r.status} in ${Date.now() - t0}ms`);
    console.log(text.slice(0, 1500));
    return text;
  } catch (e) {
    console.log(`\n=== ${label} === FAILED: ${e.message}`);
    return null;
  }
}

(async () => {
  // 1) Kilo Gateway anonymous free router
  await post('https://ai-gateway.kilo.ai/api/v1/chat/completions', {
    model: 'kilo-auto/free',
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: USER }],
    temperature: 0.2,
    max_tokens: 600,
  }, {}, 'KILO kilo-auto/free (anonymous)');

  // 2) OVH anonymous (2 req/min per IP/model - single call)
  await post('https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', {
    model: 'gpt-oss-20b',
    messages: [{ role: 'user', content: 'Reply with exactly: OK' }],
    max_tokens: 10,
  }, {}, 'OVH gpt-oss-20b (anonymous)');

  // 3) AI Horde OpenAI-compatible, anonymous key
  await post('https://oai.aihorde.net/v1/chat/completions', {
    model: 'stable-diffusion-xl-1-0',
    messages: [{ role: 'user', content: 'Reply with exactly: OK' }],
    max_tokens: 10,
  }, { Authorization: 'Bearer 0000000000' }, 'AI-HORDE (anonymous key)');
})();
