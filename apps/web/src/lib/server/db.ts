import 'server-only';

type QueryResultRow = Record<string, unknown>;

type PgPool = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: QueryResultRow[] }>;
};

let pool: PgPool | null = null;

function getDatabaseUrl(): string | null {
  return (
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    null
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

function cleanConnectionString(connectionString: string): string {
  // Strip sslmode so explicit ssl config is not overridden by pg-connection-string.
  return connectionString.replace(/([?&])sslmode=[^&]*(&?)/g, (_, p1, p2) => (p2 ? p1 : ''));
}

async function getPool(): Promise<PgPool> {
  if (pool) return pool;

  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error('Database is not configured.');
  }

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
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

  return pool;
}

export async function dbQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<T[]> {
  const db = await getPool();
  const result = await db.query(text, values);
  return (result.rows ?? []) as T[];
}
