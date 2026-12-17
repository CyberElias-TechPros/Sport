// Shared logic for the Sporteefied news Worker. Plain ESM, no dependencies
// (Workers free tier), uses the global fetch + crypto.

// The exact model chain verified key-less on Kilo Gateway (2026-12).
// Each returns clean JSON content; latency/quality notes in the probe.
export const LLM_MODELS = [
  'nvidia/nemotron-3-ultra-550b-a55b:free', // ~2s, clean JSON  (primary)
  'nvidia/nemotron-3.5-lightning:free', // ~3s, clean JSON
  'nvidia/nemotron-3.5-super-vl:free', // ~5s, clean JSON
];

export const KILo_BASE = 'https://ai-gateway.kilo.ai/api/v1';
export const OVH_BASE = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1';

// Copyright-safe rewrite prompt (matches the local batch output style).
export const SYSTEM_PROMPT = `Rewrite this sports news item into very simple English for a general-audience news app.
Rules:
- Short sentences. Everyday words. No jargon; explain specialist terms simply.
- Keep every fact, number, name and date accurate. Do not invent anything.
- The input is only the headline plus a short excerpt, so do NOT claim details that are not in it.
- Output ONLY a JSON object, no markdown, no code fences, with exactly these two keys:
  {"simpleTitle": string, "simpleText": string}
- simpleTitle: one plain-English headline.
- simpleText: 4-8 plain-English sentences in the original meaning, based only on the given text.`;

export function buildUserPrompt(item) {
  const body = (item.summary || '').trim();
  return [
    `TITLE: ${item.title}`,
    `SOURCE: ${item.sourceName}`,
    `DATE: ${item.publishedAt || 'unknown'}`,
    `CATEGORY: ${item.category || 'general'}`,
    '',
    'EXCERPT:',
    body.slice(0, 1500) || '(no excerpt available)',
  ].join('\n');
}

// Tolerant JSON extraction: strip fences, then pull the first {...}.
export function parseJsonReply(raw) {
  if (!raw) return null;
  let t = String(raw).trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const o = JSON.parse(t.slice(start, end + 1));
    if (typeof o.simpleTitle === 'string' && typeof o.simpleText === 'string') {
      return { simpleTitle: o.simpleTitle.trim(), simpleText: o.simpleText.trim() };
    }
  } catch (_) {}
  return null;
}

// One rewrite attempt against a single OpenAI-compatible endpoint.
async function callEndpoint(base, model, userPrompt, opts) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs || 45000);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(opts.auth ? { Authorization: `Bearer ${opts.auth}` } : {}),
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: opts.maxTokens || 380,
        ...(opts.reasoningOff ? { reasoning: { enabled: false, effort: 'none' } } : {}),
      }),
      signal: controller.signal,
    });
    if (res.status === 429) {
      const e = new Error('rate limited');
      e.rateLimited = true;
      throw e;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    const content = j.choices?.[0]?.message?.content;
    const parsed = parseJsonReply(content);
    if (!parsed) throw new Error('no usable JSON in reply');
    parsed.model = model;
    return parsed;
  } finally {
    clearTimeout(timer);
  }
}

// Failover across Kilo free models, then key-less OVH. Returns rewrite or null.
export async function rewriteItem(item, env) {
  const userPrompt = buildUserPrompt(item);
  const models = (env.LLM_MODELS || LLM_MODELS.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
  for (const model of models) {
    try {
      const out = await callEndpoint(KILo_BASE, model, userPrompt, { reasoningOff: true, timeoutMs: 45000, maxTokens: 380 });
      out.provider = 'kilo';
      return out;
    } catch (e) {
      if (e.rateLimited) continue; // try the next free model
      // non-rate errors: still fall through to next model for robustness
    }
  }
  // Last resort: OVH gpt-oss-20b (no key). Very slow (2 req/min) — used only if Kilo is exhausted.
  try {
    const out = await callEndpoint(OVH_BASE, 'gpt-oss-20b', userPrompt, { maxTokens: 380 });
    out.provider = 'ovh';
    return out;
  } catch (_) {
    return null;
  }
}

// Stable, deterministic content id from the item (async SHA-1, hex).
export async function makeGuid(item) {
  const basis = `${item.sourceName}|${(item.link || item.sourceUrl || item.title).trim()}`;
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(basis));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---- RSS parsing: JS port of Sport/apps/web/src/lib/server/rss.ts ----
function decodeEntities(v) {
  return v
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function extractTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  if (!m?.[1]) return null;
  return decodeEntities(m[1]) || null;
}
function extractAtomLink(block) {
  const m = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  return m?.[1] ? decodeEntities(m[1]) : null;
}
function extractImage(block) {
  const media = block.match(/<media:(?:thumbnail|content)[^>]+url=["']([^"']+)["'][^>]*>/i);
  if (media?.[1]) return media[1];
  const m2 = block.match(/<media:content[^>]+url=["']([^"']+)["']/i);
  if (m2?.[1]) return m2[1];
  const enc = block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*(?:type=["']image\/[^"']+["'])?/i);
  if (enc?.[1] && /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(enc[1])) return enc[1];
  const enc2 = block.match(/<enclosure[^>]+type=["']image\/[^"']+["'][^>]+url=["']([^"']+)["']/i);
  if (enc2?.[1]) return enc2[1];
  const img = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  return img?.[1] || null;
}
function extractPublisher(block) {
  const m = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);
  return m?.[1] ? decodeEntities(m[1]) : null;
}
function parseDate(v) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// Returns normalized items (copyright-safe: headline + short excerpt + source link).
export function parseRssFeed(xml, source) {
  const items = [];
  const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) ?? [];
  for (const block of blocks.slice(0, 30)) {
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link') || extractAtomLink(block);
    if (!title || !link) continue;
    const rawSummary =
      extractTag(block, 'description') ||
      extractTag(block, 'summary') ||
      extractTag(block, 'content:encoded') ||
      null;
    const publishedAt = parseDate(
      extractTag(block, 'pubDate') || extractTag(block, 'published') || extractTag(block, 'updated') || extractTag(block, 'dc:date'),
    );
    items.push({
      title: title.slice(0, 300),
      link,
      summary: rawSummary ? rawSummary.slice(0, 700) : null,
      sourceName: source.name,
      publisherName: extractPublisher(block),
      sourceUrl: link,
      publishedAt,
      imageUrl: extractImage(block),
      category: source.category ?? null,
    });
  }
  return items;
}

export async function fetchRssFeed(source, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
        'user-agent': 'SporteefiedBot/1.0 (RSS headline aggregator; links to original)',
      },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return parseRssFeed(await res.text(), source);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
