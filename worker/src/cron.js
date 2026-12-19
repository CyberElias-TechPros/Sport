// CRON worker: two independent schedules, selected by the cron expression that fired.
//   - News pipeline  (0 */12 * * *): fetch 65 feeds, diff against D1, enqueue new items
//     for the main worker to rewrite/persist/republish.
//   - Sports sync    (*/15 * * * *): fire the proven Vercel sports ingestion endpoint
//     (runSportsIngestion -> ESPN scoreboard -> Supabase + match reports). The schedule
//     lives on Cloudflare (no daily-cron limit); execution reuses the tested Vercel code
//     so there is no re-implementation risk. Vercel still runs ~96 lightweight calls/day.
import { FEEDS } from './feeds.js';
import { fetchRssFeed, makeGuid } from './lib.js';

async function triggerSportsSync(env, ctx) {
  const url = env.SPORTS_SYNC_URL;
  const secret = env.CRON_SECRET;
  if (!url) {
    ctx.log?.('sports-sync skipped: SPORTS_SYNC_URL not set');
    return;
  }
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { authorization: `Bearer ${secret}` },
      redirect: 'follow',
    });
    const body = await res.text();
    ctx.log?.(`sports-sync status=${res.status} body=${body.slice(0, 300)}`);
  } catch (e) {
    ctx.log?.(`sports-sync failed: ${e.message}`);
  }
}

async function runNewsPipeline(event, env, ctx) {
  const db = env.DB;
  const queue = env.QUEUE;

  // 1) Fetch every feed in parallel, bounded timeouts already inside fetchRssFeed.
  const results = await Promise.all(FEEDS.map((f) => fetchRssFeed(f).catch(() => [])));
  const items = results.flat();
  const seen = new Map(); // guid -> item (dedup within this batch too)
  for (const it of items) {
    const guid = await makeGuid(it);
    if (!seen.has(guid)) seen.set(guid, { ...it, guid });
  }
  const candidates = [...seen.values()];

  // 2) Diff against D1 (articles.guid): only guids not yet stored are new.
  //    Already-stored rows include 'unavailable' ones, so genuinely unresolvable
  //    items are not re-enqueued forever.
  const CHUNK = 400;
  const newItems = [];
  for (let i = 0; i < candidates.length; i += CHUNK) {
    const slice = candidates.slice(i, i + CHUNK);
    const gids = slice.map((c) => c.guid);
    const inClause = gids.map(() => '?').join(',');
    const rows = (
      await db
        .prepare(`SELECT guid FROM articles WHERE guid IN (${inClause})`)
        .bind(...gids)
        .all()
    ).results.map((r) => r.guid);
    const present = new Set(rows);
    for (const c of slice) if (!present.has(c.guid)) newItems.push(c);
  }

  // 3) Enqueue (batch, max 2000) so the cron stays inside the 30s CPU cap.
  //    The queue consumer rewrites + persists + republishes.
  let enqueued = 0;
  const BATCH = 200;
  for (let i = 0; i < newItems.length; i += BATCH) {
    const slice = newItems.slice(i, i + BATCH);
    await queue.sendBatch(
      slice.map((item) => ({
        id: item.guid,
        body: {
          guid: item.guid,
          title: item.title,
          summary: item.summary,
          sourceName: item.sourceName,
          sourceUrl: item.sourceUrl,
          publishedAt: item.publishedAt,
          imageUrl: item.imageUrl,
          category: item.category,
        },
      })),
    );
    enqueued += slice.length;
  }

  ctx.log?.(`news: feeds=${FEEDS.length} items=${items.length} new=${newItems.length} enqueued=${enqueued}`);
}

export default {
  async scheduled(event, env, ctx) {
    const cron = (event.cron ?? '').trim();
    if (cron.includes('*/15')) {
      await triggerSportsSync(env, ctx);
      return;
    }
    // 12h news pipeline (default for any non-sports cron).
    await runNewsPipeline(event, env, ctx);
  },
};
