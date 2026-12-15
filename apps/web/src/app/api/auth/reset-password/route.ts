import { NextRequest, NextResponse } from 'next/server';
import { resetPasswordWithToken } from '@/lib/server/auth';
import { getClientIp, rateLimit } from '@/lib/server/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = rateLimit(`reset:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }
    const body = (await request.json().catch(() => ({}))) as { token?: string; password?: string };
    const token = String(body.token ?? '').trim();
    const password = String(body.password ?? '');

    if (!token) {
      return NextResponse.json({ error: 'Reset token is required.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const ok = await resetPasswordWithToken(token, password);
    if (!ok) {
      return NextResponse.json({ error: 'This reset link is invalid or has expired. Please request a new one.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true, message: 'Password updated. You can now sign in.' });
  } catch (err) {
    console.error('[reset-password]', err);
    return NextResponse.json({ error: 'Could not reset password.' }, { status: 500 });
  }
}
