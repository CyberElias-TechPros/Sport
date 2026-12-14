import { Router } from 'express';
import { createSupabaseAuthService, type AuthService } from '../../auth/auth-service';
import { createRequireAuth } from '../../middleware/require-auth';
import type { AuthenticatedUser } from '../../auth/auth-service';

type SportRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  is_active: boolean;
};

const sampleSports = [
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

type PgPool = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
};

let pool: PgPool | null = null;

function getDatabaseUrl(env: NodeJS.ProcessEnv): string | null {
  return env.POSTGRES_URL_NON_POOLING || env.SUPABASE_DB_URL || env.POSTGRES_URL || env.DATABASE_URL || null;
}

function cleanConnectionString(connectionString: string): string {
  return connectionString.replace(/([?&])sslmode=[^&]*(&?)/g, (_, p1, p2) => (p2 ? p1 : ''));
}

async function getPool(env: NodeJS.ProcessEnv): Promise<PgPool | null> {
  if (pool) return pool;
  const connectionString = getDatabaseUrl(env);
  if (!connectionString) return null;
  const pgMod = await import('pg');
  const PoolClass = (pgMod.default?.Pool ?? (pgMod as unknown as { Pool: unknown }).Pool) as new (config: {
    connectionString: string;
    ssl?: { rejectUnauthorized: boolean };
    max?: number;
    idleTimeoutMillis?: number;
    connectionTimeoutMillis?: number;
  }) => PgPool;
  pool = new PoolClass({
    connectionString: cleanConnectionString(connectionString),
    ssl: { rejectUnauthorized: false },
    max: 2,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
  return pool;
}

async function readSportsFromDatabase(env: NodeJS.ProcessEnv) {
  const db = await getPool(env);
  if (!db) return null;

  const result = await db.query(
    `select id, slug, name, category, is_active
     from public.sports
     where is_active = true
     order by name asc`,
  );

  const data = result.rows as unknown as SportRow[];
  if (!data || data.length === 0) return null;

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    isActive: row.is_active,
  }));
}

// P1/P2 transition routes. DB-backed sports are used when a Postgres DB is configured;
// news/events remain unavailable until their P2/P3 data paths are implemented.
export function createV1Router(authService: AuthService = createSupabaseAuthService()) {
  const v1Router = Router();

  v1Router.get('/', (_req, res) => {
    res.json({
      name: 'Sporteefied API',
      version: 'v1',
      status: 'foundation',
      message:
        'Sporteefied API v1 foundation is running. DB-backed sports are enabled when a database is configured.',
      links: {
        health: '/health',
        sports: '/api/v1/sports',
        news: '/api/v1/news',
        events: '/api/v1/events',
        me: '/api/v1/me',
      },
    });
  });

  v1Router.get('/me', createRequireAuth(authService), (_req, res) => {
    const user = res.locals.authenticatedUser as AuthenticatedUser;
    res.json({ data: { id: user.id, email: user.email } });
  });

  v1Router.get('/sports', async (_req, res, next) => {
    try {
      const dbSports = await readSportsFromDatabase(process.env);
      if (dbSports) {
        res.json({ data: dbSports, nextCursor: null, source: 'database' });
        return;
      }

      res.json({ data: sampleSports, nextCursor: null, source: 'sample' });
    } catch (error) {
      next(error);
    }
  });

  v1Router.get('/news', (_req, res) => {
    // P3-09: replace with DB-backed editorial/external-link articles.
    res.json({ data: [], nextCursor: null });
  });

  v1Router.get('/events', (_req, res) => {
    // P2-12: replace with DB-backed events.
    res.json({ data: [], nextCursor: null });
  });

  return v1Router;
}
