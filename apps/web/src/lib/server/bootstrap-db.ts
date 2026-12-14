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
