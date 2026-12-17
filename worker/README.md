# Sporteefied News Pipeline — Cloudflare Workers

Fully automated pipeline: fetches 65 RSS feeds every 12 hours, rewrites new items into
simple English via a key-less AI gateway, and publishes the merged JSON to R2 for the
frontend to read at `/api/news`.

## Architecture

```
wrangler-cron.toml  (12h cron)
  src/cron.js
    → fetch all 65 feeds in parallel
    → SHA-1 guid for each item
    → diff against D1.articles.guid (new items only)
    → sendBatch to queue "sporteefied-news" (batches of 200)

wrangler.toml  (queue consumer + API)
  src/consumer.js
    → queue consumer: takes ≤8 msgs per invocation, rewrites in parallel (8 concurrent)
      failover: Kilo nemotron-ultra → Kilo nemotron-lightning → Kilo nemotron-super-vl → OVH
    → upsert into D1.articles (status: rewritten | unavailable)
    → republish full D1 dataset to R2/news-rewrites.json
    → GET /api/news  streams R2 JSON  (Cache-Control: 12h)
    → GET /api/health  returns 200
```

## Prerequisites

- Node.js 22+ (for the `node:sqlite` seed script)
- `npx wrangler` logged in (`npx wrangler login`)
- A Cloudflare account with a zone (any zone works; the Worker is account-scoped)

## First-time setup (one time)

```bash
cd Sport/worker

# 1. Create the D1 database (returns a database_id in the output)
npx wrangler d1 create sporteefied-news
# → copy the "database_id" value from the terminal

# 2. Paste that database_id into BOTH wrangler.toml and wrangler-cron.toml
#    (replace "PASTE_AFTER_CREATING")

# 3. Run the schema migration (both workers share the same D1 DB)
npx wrangler d1 execute sporteefied-news --remote --file migrations/0001_init.sql

# 4. Create the R2 bucket (same name as the binding value)
npx wrangler r2 bucket create sporteefied-news

# 5. (Optional but recommended) Seed D1 with your existing 2,025 items
#    so the frontend is populated immediately on first deploy:
node scripts/seed-d1.mjs
npx wrangler d1 import sporteefied-news db/sporteefied-news.sqlite

# 6. Deploy both workers
npx wrangler deploy --config wrangler.toml
npx wrangler deploy --config wrangler-cron.toml
```

## After setup

- The 12h cron fires automatically (00:00 and 12:00 UTC).
- Each fire: fetches all feeds, enqueues new items only (no reprocessing of existing ones).
- The queue consumer rewrites up to 8 items per invocation; overflow is retried up to 4 times.
- `GET /api/news` always serves the latest published R2 snapshot.
- To force a re-fetch immediately: `npx wrangler trigger sporteefied-cron` (manual trigger).

## Tuning

| Variable | Where | Default | What it controls |
|---|---|---|---|
| `MAX_PER_RUN` | `wrangler.toml` vars | `8` | rewrites per queue invocation |
| `REWRITE_CONCURRENCY` | `wrangler.toml` vars | `8` | parallel LLM calls inside one invocation |
| `MAX_RETRIES` | `wrangler.toml` vars | `4` | queue retry ceiling before overflow is dropped |
| `LLM_MODELS` | `wrangler.toml` vars | 3 Kilo free models + OVH fallback | comma-separated failover chain |
| Cron interval | `wrangler-cron.toml` `[triggers]` | `0 */12 * * *` | change to `*/6` for 6-hour cadence |

## Frontend usage

```js
// In the Sporteefied frontend:
const res = await fetch('https://<your-worker>.<account>.workers.dev/api/news');
const { items } = await res.json();
// items = [{ id, title, sourceName, sourceUrl, publishedAt, category,
//            imageUrl, simpleTitle, simpleText } or
//           { ..., status: 'unavailable', note: '...' }]
```

Filter by category: `/api/news?category=football`
Limit results: `/api/news?limit=50`

## File map

| File | Purpose |
|---|---|
| `src/feeds.js` | 65 direct-publisher feed URLs (Google News excluded by design) |
| `src/lib.js` | RSS parse + key-less LLM rewrite (model failover + JSON extraction) |
| `src/cron.js` | Cron entrypoint: fetch → diff D1 → enqueue |
| `src/consumer.js` | Queue consumer + HTTP API (`/api/news`, `/api/health`) |
| `wrangler.toml` | Main worker config (queue consumer + API) |
| `wrangler-cron.toml` | Cron worker config (12h schedule + producer) |
| `migrations/0001_init.sql` | D1 schema (articles + seen tables) |
| `scripts/seed-d1.mjs` | One-time seed: local `news-rewrites.json` → SQLite → D1 import |
