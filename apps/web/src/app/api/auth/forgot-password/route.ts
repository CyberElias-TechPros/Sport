import { NextRequest, NextResponse } from 'next/server';
import { createPasswordResetToken } from '@/lib/server/auth';
import { isEmailConfigured, sendEmail } from '@/lib/server/email';
import { getClientIp, rateLimit } from '@/lib/server/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = rateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }
    const body = (await request.json().catch(() => ({}))) as { email?: string };
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
    }

    if (!isEmailConfigured()) {
      return NextResponse.json(
        { error: 'Password reset email is not configured yet. Please contact support.' },
        { status: 503 },
      );
    }

    const result = await createPasswordResetToken(email);

    // Always respond generically when the user doesn't exist or token was rate-limited (empty token).
    if (!result || !result.token) {
      return NextResponse.json({ ok: true, message: 'If an account exists for that email, a reset link has been sent.' });
    }

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app').replace(/\/$/, '');
    const resetUrl = `${siteUrl}/auth/reset-password?token=${encodeURIComponent(result.token)}`;
    const safeName = result.user.displayName || 'there';

    const send = await sendEmail({
      to: [{ email: result.user.email, name: result.user.displayName }],
      subject: 'Reset your Sporteefied password',
      textContent: `Hi ${safeName},\n\nWe received a request to reset your Sporteefied password.\n\nReset your password: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can ignore this email.\n\nSporteefied`,
      htmlContent: `
        <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111;max-width:560px;margin:0 auto;padding:24px">
          <h2 style="margin:0 0 12px">Reset your Sporteefied password</h2>
          <p>Hi ${escapeHtml(safeName)},</p>
          <p>We received a request to reset your Sporteefied password.</p>
          <p style="margin:24px 0">
            <a href="${resetUrl}" style="background:#111;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;display:inline-block">Reset password</a>
          </p>
          <p style="font-size:14px;color:#444">This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
          <p style="font-size:14px;color:#444">If the button doesn't work, copy and paste this link:<br><a href="${resetUrl}">${resetUrl}</a></p>
        </div>
      `,
    });

    if (!send.ok) {
      console.error('[forgot-password] email send failed', { configured: send.configured });
      return NextResponse.json({ error: 'Could not send reset email. Please try again later.' }, { status: 502 });
    }

    return NextResponse.json({ ok: true, message: 'If an account exists for that email, a reset link has been sent.' });
  } catch (err) {
    console.error('[forgot-password]', err);
    return NextResponse.json({ error: 'Could not process password reset request.' }, { status: 500 });
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
