import { bootstrapSporteefiedDatabase, shouldAttemptBootstrap } from '@/lib/server/bootstrap-db';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

type SportResponse = {
  id: string;
  slug: string;
  name: string;
  category: string;
  isActive: boolean;
};

type SportsPayload = {
  data: SportResponse[];
  nextCursor: string | null;
  source?: string;
};

const sampleSports: SportResponse[] = [
  { id: 'sport-football', slug: 'football', name: 'Football', category: 'team', isActive: true },
  { id: 'sport-basketball', slug: 'basketball', name: 'Basketball', category: 'team', isActive: true },
  { id: 'sport-cricket', slug: 'cricket', name: 'Cricket', category: 'bat-and-ball', isActive: true },
  { id: 'sport-tennis', slug: 'tennis', name: 'Tennis', category: 'racket', isActive: true },
  { id: 'sport-rugby', slug: 'rugby', name: 'Rugby', category: 'team', isActive: true },
  { id: 'sport-american-football', slug: 'american-football', name: 'American Football', category: 'team', isActive: true },
  { id: 'sport-baseball', slug: 'baseball', name: 'Baseball', category: 'bat-and-ball', isActive: true },
  { id: 'sport-ice-hockey', slug: 'ice-hockey', name: 'Ice Hockey', category: 'team', isActive: true },
  { id: 'sport-formula-1', slug: 'formula-1', name: 'Formula 1', category: 'motorsport', isActive: true },
  { id: 'sport-motogp', slug: 'motogp', name: 'MotoGP', category: 'motorsport', isActive: true },
  { id: 'sport-boxing', slug: 'boxing', name: 'Boxing', category: 'combat', isActive: true },
  { id: 'sport-mma', slug: 'mma', name: 'MMA', category: 'combat', isActive: true },
  { id: 'sport-athletics', slug: 'athletics', name: 'Athletics', category: 'athletics', isActive: true },
  { id: 'sport-golf', slug: 'golf', name: 'Golf', category: 'individual', isActive: true },
  { id: 'sport-cycling', slug: 'cycling', name: 'Cycling', category: 'individual', isActive: true },
  { id: 'sport-swimming', slug: 'swimming', name: 'Swimming', category: 'aquatic', isActive: true },
  { id: 'sport-esports', slug: 'esports', name: 'Esports', category: 'mind', isActive: true },
];

async function readSportsFromInternalApi(origin: string): Promise<SportsPayload | null> {
  try {
    const response = await fetch(`${origin}/api/v1/sports`, {
      cache: 'no-store',
      headers: { accept: 'application/json' },
      next: { revalidate: 0 },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as SportsPayload;
    if (!Array.isArray(payload?.data)) return null;
    return payload;
  } catch {
    return null;
  }
}

type DbReadResult =
  | { ok: true; data: SportResponse[] }
  | { ok: false; reason: string };

async function querySports(): Promise<SportResponse[]> {
  const rows = await dbQuery<{
    id: string;
    slug: string;
    name: string;
    category: string;
    is_active: boolean;
  }>(
    `select id, slug, name, category, is_active
     from public.sports
     where is_active = true
     order by name asc`,
  );
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    isActive: Boolean(row.is_active),
  }));
}

async function readSportsFromDatabase(): Promise<DbReadResult> {
  if (!isDatabaseConfigured()) return { ok: false, reason: 'not_configured' };

  try {
    const data = await querySports();
    if (data.length === 0) return { ok: false, reason: 'empty' };
    return { ok: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    // Self-heal on first deploy: if schema hasn't been applied yet, bootstrap and retry once.
    if (shouldAttemptBootstrap(message)) {
      const bootstrap = await bootstrapSporteefiedDatabase();
      if (bootstrap.ok && !bootstrap.skipped) {
        try {
          const data = await querySports();
          if (data.length === 0) return { ok: false, reason: 'empty_after_bootstrap' };
          return { ok: true, data };
        } catch (retryErr) {
          const retryMessage = retryErr instanceof Error ? retryErr.message : String(retryErr);
          return { ok: false, reason: `db_error_after_bootstrap:${safeReason(retryMessage)}` };
        }
      }
      if (!bootstrap.ok) {
        return { ok: false, reason: `bootstrap_failed:${safeReason(bootstrap.error)}` };
      }
    }

    return { ok: false, reason: `db_error:${safeReason(message)}` };
  }
}

function safeReason(message: string): string {
  return message
    .replace(/postgres(ql)?:\/\/[^\s]+/g, '[redacted-db-url]')
    .replace(/https?:\/\/[^\s]+/g, '[url]')
    .slice(0, 120);
}

export async function GET() {
  const internalApiOrigin = process.env.SPORT_API_INTERNAL_URL;
  if (internalApiOrigin) {
    const internal = await readSportsFromInternalApi(internalApiOrigin);
    if (internal && internal.source !== 'sample') {
      return Response.json(internal);
    }
    // Prefer a direct DB read over a sample-only internal API.
    if (internal?.source === 'sample') {
      const dbResult = await readSportsFromDatabase();
      if (dbResult.ok) {
        return Response.json({ data: dbResult.data, nextCursor: null, source: 'database' });
      }
      return Response.json({ ...internal, diagnostics: { database: dbResult.reason } });
    }
  }

  const dbResult = await readSportsFromDatabase();
  if (dbResult.ok) {
    return Response.json({
      data: dbResult.data,
      nextCursor: null,
      source: 'database',
    });
  }

  return Response.json({
    data: sampleSports,
    nextCursor: null,
    source: 'sample',
    diagnostics: {
      databaseConfigured: isDatabaseConfigured(),
      database: dbResult.reason,
    },
  });
}
