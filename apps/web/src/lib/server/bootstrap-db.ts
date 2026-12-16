import 'server-only';

import { FOUNDATION_SQL, AUTH_RLS_SQL, APP_AUTH_SQL, APP_FEATURES_SQL, SPORTS_SEED_SQL } from './schema-sql';

type PgClient = {
  query: (sql: string) => Promise<unknown>;
  end: () => Promise<void>;
};

type BootstrapResult =
  | { ok: true; skipped: false; sportsCount: number }
  | { ok: true; skipped: true; reason: string }
  | { ok: false; error: string };

let lastAttemptAt = 0;
let lastResult: BootstrapResult | null = null;
const ATTEMPT_COOLDOWN_MS = 30_000;

function getDatabaseUrl(): string | null {
  return (
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL ||
    null
  );
}

function isMissingTableError(message: string | undefined): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    (lower.includes('relation') && lower.includes('does not exist')) ||
    lower.includes('schema cache') ||
    lower.includes('42p01')
  );
}

export function shouldAttemptBootstrap(errorMessage: string | undefined): boolean {
  if (!isMissingTableError(errorMessage)) return false;
  if (!getDatabaseUrl()) return false;
  if (lastResult?.ok === true && !lastResult.skipped) return false;
  if (Date.now() - lastAttemptAt < ATTEMPT_COOLDOWN_MS) return false;
  return true;
}

async function createClient(): Promise<PgClient & { connect: () => Promise<void> }> {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error('No database URL configured for bootstrap.');
  }

  const pgMod = await import('pg');
  const PgClientClass = (pgMod.default?.Client ??
    (pgMod as unknown as Record<string, unknown>).Client) as unknown as new (config: {
    connectionString: string;
    ssl?: { rejectUnauthorized: boolean };
  }) => PgClient & { connect: () => Promise<void> };

  // Strip sslmode from the URL so our explicit ssl config is not overridden by
  // pg-connection-string's sslmode=require -> verify-full mapping.
  const cleanUrl = connectionString.replace(/([?&])sslmode=[^&]*(&?)/g, (_, p1, p2) =>
    p2 ? p1 : '',
  );
  const client = new PgClientClass({
    connectionString: cleanUrl,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  return client;
}

export async function bootstrapSporteefiedDatabase(): Promise<BootstrapResult> {
  const now = Date.now();
  if (lastResult?.ok === true && !lastResult.skipped) return lastResult;
  if (now - lastAttemptAt < ATTEMPT_COOLDOWN_MS && lastResult) return lastResult;
  lastAttemptAt = now;

  const dbUrl = getDatabaseUrl();
  if (!dbUrl) {
    lastResult = { ok: true, skipped: true, reason: 'no_database_url' };
    return lastResult;
  }

  let client: PgClient | null = null;
  try {
    client = await createClient();

    // Idempotent SQL (IF NOT EXISTS / ON CONFLICT DO NOTHING / DROP POLICY IF EXISTS).
    await client.query(FOUNDATION_SQL);
    // Supabase-specific RLS/auth SQL (references auth.users/auth.uid()). Skip gracefully on plain Postgres.
    try {
      await client.query(AUTH_RLS_SQL);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn(JSON.stringify({ level: 'warn', event: 'db_bootstrap_auth_rls_skipped', message: msg.slice(0, 200) }));
    }
    // App-native auth tables (no Supabase dependency).
    await client.query(APP_AUTH_SQL);
    await client.query(APP_FEATURES_SQL);
    await client.query(SPORTS_SEED_SQL);

    // Seed owned Sporteefied editorial starter content (idempotent, full on-platform articles).
    // Only when no published editorial articles exist, so admins can manage content freely afterward.
    await client.query(`
      INSERT INTO public.articles (type, title, slug, summary, body, status, author_name, source_name, image_url, published_at)
      SELECT * FROM (VALUES
        (
          'editorial',
          'Welcome to Sporteefied: Every Sport. Every Story. Every Fan.',
          'sporteefied-editorial-welcome-to-sporteefied',
          'Sporteefied brings live scores, trusted sports headlines, and original editorial together in one place built for fans.',
          $BODY$Sporteefied is built for fans who want sports to feel alive, clear, and connected.

On Sporteefied, you can follow the latest headlines from trusted publishers, track fixtures and scores across sports, and read original Sporteefied editorial in one clean experience.

How Sporteefied works
Sporteefied combines three things: real sports data, curated news, and fan community.

Live scores and fixtures are powered by configured sports data providers. News headlines are collected from trusted RSS and news sources with source attribution and a direct link to the original publisher. Sporteefied editorial stories are published directly by our desk for full on-platform reading.

Our content promise
When a story comes from an external publisher, Sporteefied shows the headline, summary, and source, then links you to the full report at the original outlet. When a story is published by Sporteefied, you can read the full article right here.

What to do next
Explore the Newsroom for the latest headlines. Visit Live and Fixtures for upcoming matches and results. Join Communities to talk with other fans. Follow the sports you care about and make Sporteefied your home for the game.$BODY$,
          'published',
          'Sporteefied Desk',
          'Sporteefied Editorial',
          NULL,
          NOW()
        ),
        (
          'editorial',
          'How to use Sporteefied on matchday',
          'sporteefied-editorial-how-to-use-sporteefied-on-matchday',
          'A quick guide to following live action, catching the biggest headlines, and joining the conversation on Sporteefied.',
          $BODY$Matchday moves fast. Sporteefied is designed to keep you close to the action without the noise.

Start with Live
The Live page shows events that are in progress or recently updated. When provider data is available, you can see scores, status, and key matchup details.

Check Fixtures before kickoff
Use Fixtures to see what is coming up across leagues and sports. Open any event for matchup details, timing, and status.

Read the Newsroom
The Newsroom brings together trusted headlines from major sports publishers and Google News feeds. Each external story includes attribution and a link to the original source so you can read the full report where it was published.

Follow your sports
Use Sports pages to focus on the competitions and games you care about most. As Sporteefied grows, your follows and preferences will shape a more personal feed.

Join the conversation
Communities are where fans react, debate, and celebrate together. Keep it respectful, keep it passionate, and bring your perspective.$BODY$,
          'published',
          'Sporteefied Desk',
          'Sporteefied Editorial',
          NULL,
          NOW() - INTERVAL '1 hour'
        ),
        (
          'editorial',
          'The Sporteefied editorial standard',
          'sporteefied-editorial-the-sporteefied-editorial-standard',
          'How Sporteefied handles sources, attribution, and original reporting as we grow into a global sports destination.',
          $BODY$Trust matters in sports media. Sporteefied is built around a simple standard: be clear about where information comes from.

Source attribution
External headlines and summaries shown on Sporteefied are credited to their publishers. We link to the original article so readers can access the full report at the source.

Original Sporteefied content
When Sporteefied publishes an editorial article, the full story is available on-platform. These stories are labeled as Sporteefied Editorial.

Live data
Scores, schedules, and event details are factual data provided by configured sources. We show status and timing clearly, and we avoid presenting unavailable data as if it is confirmed.

Community standards
Fans make sports better. We expect respectful conversation, honest debate, and zero tolerance for abuse or misinformation.

Sporteefied is growing. As we add more sources, sports, and editorial coverage, this standard stays the same: every story should be easy to trust.$BODY$,
          'published',
          'Sporteefied Desk',
          'Sporteefied Editorial',
          NULL,
          NOW() - INTERVAL '2 hours'
        ),
        (
          'editorial',
          'Inside the Sporteefied newsroom: how we cover every sport',
          'sporteefied-editorial-inside-the-sporteefied-newsroom',
          'From football and basketball to F1, tennis, and combat sports — here is how Sporteefied plans to serve every fan with context that matters.',
          $BODY$Sports never stop, and neither does the conversation around them. Sporteefied was created to bring that conversation into one place that feels fast, trustworthy, and genuinely global.

A newsroom built for breadth
Football may be the world's game, but a real sports home cannot stop there. Sporteefied covers the full spectrum: football, basketball, American football, baseball, ice hockey, tennis, cricket, rugby, motorsport, boxing, MMA, golf, athletics, and more. The goal is simple — if fans care about it, Sporteefied should make it easy to follow.

What "full coverage" means
Coverage is not just a scoreline. It is the fixture before kickoff, the live moment when the game turns, the result after the final whistle, and the story that explains why it mattered. Sporteefied combines live data, trusted source headlines, and original editorial so fans can move from "what happened" to "what it means" without leaving the platform.

Built for local and global fans
A fan in Lagos, London, New York, or Nairobi should feel at home. That means respecting local passions — from the Premier League and NPFL to the NBA, NFL, AFCON, and beyond — while keeping the experience clean and easy to use on any device.

What comes next
We are expanding source coverage, improving match centers, and building smarter ways to follow the teams and sports you love. The newsroom will grow with the community. If you love sport, you are in the right place.$BODY$,
          'published',
          'Sporteefied Desk',
          'Sporteefied Editorial',
          NULL,
          NOW() - INTERVAL '3 hours'
        ),
        (
          'editorial',
          'What makes a great sports fan community',
          'sporteefied-editorial-what-makes-a-great-sports-fan-community',
          'The best sports communities are passionate, informed, and respectful. That is the culture Sporteefied is building.',
          $BODY$Sport is better when it is shared. The roar of a goal, the tension of a final lap, the argument over a lineup — those moments mean more when fans have a place to react together.

Passion with respect
Great communities are loud, not hostile. Sporteefied welcomes strong opinions, rivalries, and debates, but draws a clear line against abuse, harassment, and hate. Fans should feel safe bringing their voice.

Knowledge makes the conversation better
The best fan talk mixes emotion with insight. That is why Sporteefied pairs community spaces with real scores, fixtures, and trusted news. When everyone can see the facts, the debate gets better.

Room for every sport
A football fan, an F1 fan, and a cricket fan should all find their people here. Sporteefied communities are being built around sports, teams, and moments so every fan has a home.

Join in
Start by following the sports you care about, read the latest headlines, and jump into Communities. The game is on — and your take belongs here.$BODY$,
          'published',
          'Sporteefied Desk',
          'Sporteefied Editorial',
          NULL,
          NOW() - INTERVAL '4 hours'
        )
      ) AS v(type, title, slug, summary, body, status, author_name, source_name, image_url, published_at)
      WHERE NOT EXISTS (
        SELECT 1 FROM public.articles WHERE type = 'editorial' AND status = 'published'
      )
      ON CONFLICT (slug) DO NOTHING;
    `);

    const countResult = (await client.query(
      'select count(*)::int as count from public.sports where is_active = true',
    )) as { rows?: Array<{ count?: number | string }> };
    const countValue = countResult.rows?.[0]?.count ?? 0;
    const sportsCount =
      typeof countValue === 'string' ? parseInt(countValue, 10) : Number(countValue);

    lastResult = { ok: true, skipped: false, sportsCount };
    return lastResult;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown bootstrap error';
    // Never surface credentials; pg errors may include connection details.
    const safeMessage = message.replace(/postgres(ql)?:\/\/[^\s]+/g, '[redacted-db-url]');
    console.error(
      JSON.stringify({ level: 'error', event: 'db_bootstrap_failed', message: safeMessage }),
    );
    lastResult = { ok: false, error: safeMessage };
    return lastResult;
  } finally {
    if (client) {
      try {
        await client.end();
      } catch {
        // ignore close errors
      }
    }
  }
}

export function getLastBootstrapResult(): BootstrapResult | null {
  return lastResult;
}
