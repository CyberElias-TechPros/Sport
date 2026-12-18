// MAIN deployable worker ("sporteefied-worker").
// - queue consumer: rewrites new items via key-less LLM, persists to D1, republishes to R2.
// - fetch routes: /api/news (streams the published JSON), /api/health.
// Bindings: DB (D1), BUCKET (R2), QUEUE (consumer). See wrangler.toml.
import { rewriteItem } from './lib.js';

const PUB_KEY = 'news-rewrites.json';

// CORS for the public JSON API. News is public data, so we echo the request
// Origin (falling back to "*") and let the browser cache the preflight for 1d.
function corsHeaders(origin, extra = {}) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    Vary: 'Origin',
    ...extra,
  };
}

// Serialize the published dataset straight from D1 -> R2. Single source of truth:
// D1 holds rows; R2 holds the exact JSON the frontend reads.
async function republish(env) {
  const db = env.DB;
  const rows = (
    await db
      .prepare(
        `SELECT guid,title,source_name,source_url,image_url,published_at,category,simple_title,simple_text,status,model
         FROM articles WHERE status IN ('rewritten','unavailable')
         ORDER BY published_at DESC NULLS LAST, guid ASC LIMIT 20000`,
      )
      .all()
  ).results;

  const items = rows.map((r) => {
    const base = {
      id: r.guid,
      title: r.title,
      sourceName: r.source_name,
      sourceUrl: r.source_url,
      publishedAt: r.published_at,
      category: r.category,
    };
    if (r.status === 'rewritten') {
      return { ...base, imageUrl: r.image_url, simpleTitle: r.simple_title, simpleText: r.simple_text };
    }
    return { ...base, status: 'unavailable', note: 'Not available at fetch time' };
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    source: 'Cloudflare Worker pipeline (live)',
    totalItems: items.length,
    rewritten: items.filter((i) => i.simpleText).length,
    unavailable: items.filter((i) => i.status === 'unavailable').length,
    items,
  };
  await env.BUCKET.put(PUB_KEY, JSON.stringify(payload), {
    httpMetadata: { contentType: 'application/json; charset=utf-8' },
    customMetadata: { items: String(items.length), generatedAt: payload.generatedAt },
  });
  return items.length;
}

export default {
  // ---- Queue consumer: rewrite + persist + republish, bounded per invocation ----
  async queue(batch, env, ctx) {
    // Bound total work so a single invocation stays well under the 30s free CPU cap.
    // Note: the cap counts CPU, not wall time; the LLM network await is not CPU,
    // so we run the bounded set in parallel to keep real-world latency ~15-20s.
    const cap = Number(env.MAX_PER_RUN) || 8;
    const toDo = batch.messages.slice(0, cap);
    const rest = batch.messages.slice(cap);

    const persist = async (message, out) => {
      const item = message.body || {};
      const status = out ? 'rewritten' : 'unavailable';
      await env.DB.prepare(
        `INSERT INTO articles (guid, title, source_name, source_url, image_url, published_at, category, simple_title, simple_text, status, model, created_at, rewritten_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
         ON CONFLICT(guid) DO UPDATE SET
           simple_title=excluded.simple_title, simple_text=excluded.simple_text,
           status=excluded.status, model=excluded.model, rewritten_at=excluded.rewritten_at`,
      )
        .bind(
          item.guid,
          item.title || '',
          item.sourceName || '',
          item.sourceUrl || item.link || '',
          item.imageUrl || null,
          item.publishedAt || null,
          item.category || null,
          out?.simpleTitle || null,
          out?.simpleText || null,
          status,
          out?.model || null,
          new Date().toISOString(),
          out ? new Date().toISOString() : null,
        )
        .run();
    };

    const CONCURRENCY = Number(env.REWRITE_CONCURRENCY) || 8;
    let ok = 0;
    // Run the bounded batch in parallel waves; each message is ack'd once settled.
    const settle = async (message) => {
      if (!message.body || !message.body.guid) {
        message.ack();
        return;
      }
      const out = await rewriteItem(message.body, env);
      await persist(message, out);
      if (out) ok++;
      message.ack();
    };
    for (let i = 0; i < toDo.length; i += CONCURRENCY) {
      await Promise.all(toDo.slice(i, i + CONCURRENCY).map(settle));
    }

    // Overflow: requeue unless we've hit the retry ceiling (avoid a poison loop).
    const maxRetry = Number(env.MAX_RETRIES) || 4;
    for (const message of rest) {
      if ((message.attempts ?? 1) >= maxRetry) {
        // give up on the whole overflow batch so the queue can drain forward
        message.ack();
      } else {
        message.retry();
      }
    }

    if (ok > 0 || batch.messages.length === 0) {
      // Republish only when we actually persisted new rewrites (or empty drain).
      const n = await republish(env);
      ctx.log?.(`queue: batch=${batch.messages.length} rewritten=${ok} published=${n}`);
    }
  },

  // ---- HTTP routes ----
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = request.headers.get('Origin');

    // Browser preflight from the frontend origin -> allow GET on the JSON routes.
    if (request.method === 'OPTIONS' && (path === '/api/news' || path === '/api/health')) {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin, {
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        }),
      });
    }

    if (path === '/api/health') {
      return new Response(JSON.stringify({ ok: true, at: new Date().toISOString() }), {
        status: 200,
        headers: corsHeaders(origin, { 'Content-Type': 'application/json' }),
      });
    }

    if (path === '/api/news') {
      const obj = await env.BUCKET.get(PUB_KEY);
      if (!obj) {
        return new Response(JSON.stringify({ totalItems: 0, items: [], note: 'not published yet' }), {
          status: 200,
          headers: corsHeaders(origin, { 'Content-Type': 'application/json; charset=utf-8' }),
        });
      }
      const cat = url.searchParams.get('category');
      const limit = Math.min(Number(url.searchParams.get('limit')) || 0, 20000);
      let data = JSON.parse(await obj.text());
      if (cat) data.items = data.items.filter((i) => i.category === cat);
      if (limit > 0) data.items = data.items.slice(0, limit);
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: corsHeaders(origin, {
          'Content-Type': 'application/json; charset=utf-8',
          // Frontend can poll this; 12h max-age keeps it cheap between publishes.
          'Cache-Control': 'public, max-age=43200',
          'Access-Control-Expose-Headers': 'x-generated-at',
          'x-generated-at': obj.httpMetadata?.generatedAt || obj.customMetadata?.generatedAt || '',
        }),
      });
    }

    // Fallback: hand off to a static frontend bucket if configured, else 404.
    if (env.FRONTEND_BUCKET) {
      return await env.FRONTEND_BUCKET.get(url.pathname.replace(/^\//, 'index.html'));
    }
    return new Response('Not found', { status: 404 });
  },
};
