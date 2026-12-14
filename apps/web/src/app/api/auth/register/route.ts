import { NextRequest, NextResponse } from 'next/server';
import { createUser, createSession, sessionCookieOptions, SESSION_COOKIE_NAME } from '@/lib/server/auth';
import { getClientIp, rateLimit } from '@/lib/server/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json({ error: 'Too many account creation attempts. Please try again later.' }, { status: 429 });
    }

    const body = (await request.json()) as { email?: string; password?: string; displayName?: string };
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const displayName = typeof body.displayName === 'string' ? body.displayName : undefined;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const user = await createUser(email, password, displayName);
    const token = await createSession(user.id, user.email);
    const res = NextResponse.json({ data: { id: user.id, email: user.email, displayName: user.displayName } });
    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message === 'EMAIL_TAKEN') {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }
    console.error('[auth/register]', err);
    return NextResponse.json({ error: 'Could not create account. Please try again.' }, { status: 500 });
  }
}
