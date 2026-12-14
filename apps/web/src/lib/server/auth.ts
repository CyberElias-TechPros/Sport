import 'server-only';

import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { dbQuery, isDatabaseConfigured } from './db';
import { bootstrapSporteefiedDatabase, shouldAttemptBootstrap } from './bootstrap-db';

export const SESSION_COOKIE_NAME = 'sporteefied_session';
const SESSION_TTL_DAYS = 30;

export type AppUser = { id: string; email: string; displayName: string | null };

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

function createSessionToken() {
  const token = randomBytes(32).toString('base64url');
  return { token, tokenHash: hashToken(token) };
}

async function ensureAuthTables() {
  // bootstrapSporteefiedDatabase() is idempotent and also creates app auth tables.
  await bootstrapSporteefiedDatabase();
}

export async function createUser(email: string, password: string, displayName?: string): Promise<AppUser> {
  if (!isDatabaseConfigured()) throw new Error('Database is not configured.');
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);

  try {
    const rows = await dbQuery<AppUser & { display_name: string | null }>(
      `insert into public.app_users (email, password_hash, display_name)
       values ($1, $2, $3)
       returning id, email, display_name`,
      [normalizedEmail, passwordHash, displayName?.trim() || null],
    );
    const row = rows[0];
    if (!row) throw new Error('Could not create account.');
    return { id: row.id, email: row.email, displayName: row.display_name };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (shouldAttemptBootstrap(message) || message.toLowerCase().includes('app_users')) {
      await ensureAuthTables();
      const rows = await dbQuery<AppUser & { display_name: string | null }>(
        `insert into public.app_users (email, password_hash, display_name)
         values ($1, $2, $3)
         on conflict (email) do nothing
         returning id, email, display_name`,
        [normalizedEmail, passwordHash, displayName?.trim() || null],
      );
      const row = rows[0];
      if (!row) throw new Error('EMAIL_TAKEN');
      return { id: row.id, email: row.email, displayName: row.display_name };
    }
    if (message.includes('duplicate') || message.includes('unique')) {
      throw new Error('EMAIL_TAKEN');
    }
    throw err;
  }
}

export async function authenticateUser(email: string, password: string): Promise<AppUser | null> {
  if (!isDatabaseConfigured()) throw new Error('Database is not configured.');
  const normalizedEmail = email.trim().toLowerCase();

  const rows = await dbQuery<{ id: string; email: string; display_name: string | null; password_hash: string; is_active: boolean }>(
    `select id, email, display_name, password_hash, is_active
     from public.app_users
     where email = $1
     limit 1`,
    [normalizedEmail],
  );
  const row = rows[0];
  if (!row || !row.is_active) return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  return { id: row.id, email: row.email, displayName: row.display_name };
}

async function ensureAdminRole(email: string, userId: string) {
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
  if (!adminEmails.includes(email.trim().toLowerCase())) return;
  try {
    await dbQuery(
      `insert into public.app_user_roles (user_id, role_name)
       values ($1, 'admin')
       on conflict (user_id, role_name) do nothing`,
      [userId],
    );
  } catch {
    // role table may not exist yet; ignore
  }
}

export async function createSession(userId: string, email?: string): Promise<string> {
  if (email) await ensureAdminRole(email, userId);
  const { token, tokenHash } = createSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await dbQuery(
    `insert into public.app_sessions (user_id, token_hash, expires_at)
     values ($1, $2, $3::timestamptz)`,
    [userId, tokenHash, expiresAt],
  );
  return token;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  if (!isDatabaseConfigured()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const tokenHash = hashToken(token);

  try {
    const rows = await dbQuery<{ id: string; email: string; display_name: string | null }>(
      `select u.id, u.email, u.display_name
       from public.app_sessions s
       join public.app_users u on u.id = s.user_id
       where s.token_hash = $1
         and s.expires_at > now()
         and u.is_active = true
       limit 1`,
      [tokenHash],
    );
    const row = rows[0];
    if (!row) return null;
    return { id: row.id, email: row.email, displayName: row.display_name };
  } catch {
    return null;
  }
}

export async function clearCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token && isDatabaseConfigured()) {
    const tokenHash = hashToken(token);
    try {
      await dbQuery(`delete from public.app_sessions where token_hash = $1`, [tokenHash]);
    } catch {
      // ignore
    }
  }
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  };
}

export async function createPasswordResetToken(email: string): Promise<{ token: string; user: AppUser } | null> {
  if (!isDatabaseConfigured()) throw new Error('Database is not configured.');
  const normalizedEmail = email.trim().toLowerCase();
  const rows = await dbQuery<{ id: string; email: string; display_name: string | null; is_active: boolean }>(
    `select id, email, display_name, is_active from public.app_users where email = $1 limit 1`,
    [normalizedEmail],
  );
  const row = rows[0];
  if (!row || !row.is_active) return null;

  // Basic cooldown: don't create more than one token per 5 minutes.
  const recent = await dbQuery<{ id: string }>(
    `select id from public.password_reset_tokens
     where user_id = $1 and created_at > now() - interval '5 minutes' and used_at is null
     limit 1`,
    [row.id],
  );
  if (recent[0]) {
    // Still return null-like signal? Better to silently behave the same to avoid enumeration.
    // But we can skip creating a new token; caller will still show generic success.
    return { token: '', user: { id: row.id, email: row.email, displayName: row.display_name } };
  }

  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
  await dbQuery(
    `insert into public.password_reset_tokens (user_id, token_hash, expires_at)
     values ($1, $2, $3::timestamptz)`,
    [row.id, tokenHash, expiresAt],
  );
  return { token, user: { id: row.id, email: row.email, displayName: row.display_name } };
}

export async function resetPasswordWithToken(token: string, newPassword: string): Promise<boolean> {
  if (!isDatabaseConfigured()) throw new Error('Database is not configured.');
  const tokenHash = hashToken(token);
  const rows = await dbQuery<{ id: string; user_id: string }>(
    `select id, user_id from public.password_reset_tokens
     where token_hash = $1 and used_at is null and expires_at > now()
     limit 1`,
    [tokenHash],
  );
  const row = rows[0];
  if (!row) return false;

  const passwordHash = hashPassword(newPassword);
  await dbQuery(`update public.app_users set password_hash = $2, updated_at = now() where id = $1`, [row.user_id, passwordHash]);
  await dbQuery(`update public.password_reset_tokens set used_at = now() where id = $1`, [row.id]);
  // Revoke all sessions for safety.
  await dbQuery(`delete from public.app_sessions where user_id = $1`, [row.user_id]);
  return true;
}
