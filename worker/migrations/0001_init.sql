-- D1 schema for the Sporteefied news pipeline.
-- One table is the source of truth; R2 only ever mirrors its serialized form.
CREATE TABLE IF NOT EXISTS articles (
  guid          TEXT PRIMARY KEY,          -- SHA-1 of source|link (stable)
  title         TEXT NOT NULL,
  source_name   TEXT,
  source_url    TEXT,
  image_url     TEXT,
  published_at  TEXT,
  category      TEXT,
  simple_title  TEXT,                      -- set when status = 'rewritten'
  simple_text   TEXT,
  status        TEXT NOT NULL DEFAULT 'pending', -- pending | rewritten | unavailable
  model         TEXT,                      -- which LLM produced the rewrite
  created_at    TEXT NOT NULL,
  rewritten_at  TEXT
);

CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC);

-- Dedup: mark rows that share the same source_url + title as the same story.
CREATE TABLE IF NOT EXISTS seen (
  guid         TEXT PRIMARY KEY,
  source_url   TEXT,
  first_seen   TEXT NOT NULL
);
