import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export type AuthenticatedUser = {
  id: string;
  email: string | null;
};

export interface AuthService {
  getUser(accessToken: string): Promise<AuthenticatedUser | null>;
  hasRole(accessToken: string, roleName: string): Promise<boolean>;
}

export class AuthConfigurationError extends Error {
  constructor() {
    super('Auth is not configured.');
    this.name = 'AuthConfigurationError';
  }
}

type PgPool = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
};

let pool: PgPool | null = null;

function getDatabaseUrl(env: NodeJS.ProcessEnv): string | null {
  return (
    env.POSTGRES_URL_NON_POOLING ||
    env.SUPABASE_DB_URL ||
    env.POSTGRES_URL ||
    env.DATABASE_URL ||
    null
  );
}

function cleanConnectionString(connectionString: string): string {
  return connectionString.replace(/([?&])sslmode=[^&]*(&?)/g, (_, p1, p2) => (p2 ? p1 : ''));
}

async function getPool(env: NodeJS.ProcessEnv): Promise<PgPool> {
  if (pool) return pool;
  const connectionString = getDatabaseUrl(env);
  if (!connectionString) throw new AuthConfigurationError();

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

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expected] = parts;
  if (!salt || !expected) return false;
  const derived = scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(derived, 'hex');
  const b = Buffer.from(expected, 'hex');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createSessionToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, tokenHash: hashToken(token) };
}

/**
 * DB-backed auth service (no Supabase). Verifies bearer tokens against
 * public.app_sessions and resolves roles from public.app_user_roles.
 */
export function createDbAuthService(env: NodeJS.ProcessEnv = process.env): AuthService {
  return {
    async getUser(accessToken) {
      const db = await getPool(env);
      const tokenHash = hashToken(accessToken);
      const result = await db.query(
        `select u.id, u.email
         from public.app_sessions s
         join public.app_users u on u.id = s.user_id
         where s.token_hash = $1
           and s.expires_at > now()
           and u.is_active = true
         limit 1`,
        [tokenHash],
      );
      const row = result.rows[0];
      if (!row) return null;
      return { id: String(row.id), email: (row.email as string | null) ?? null };
    },

    async hasRole(accessToken, roleName) {
      const db = await getPool(env);
      const tokenHash = hashToken(accessToken);
      const result = await db.query(
        `select 1
         from public.app_sessions s
         join public.app_users u on u.id = s.user_id
         join public.app_user_roles ur on ur.user_id = u.id
         where s.token_hash = $1
           and s.expires_at > now()
           and u.is_active = true
           and ur.role_name = $2
         limit 1`,
        [tokenHash, roleName],
      );
      return result.rows.length > 0;
    },
  };
}

/**
 * Backward-compatible name. Supabase SDK removed; uses DB-backed auth.
 */
export function createSupabaseAuthService(env: NodeJS.ProcessEnv = process.env): AuthService {
  return createDbAuthService(env);
}
