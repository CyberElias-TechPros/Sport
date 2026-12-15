import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/server/auth';
import { isCurrentUserAdmin } from '@/lib/server/ingestion';
import { isEmailConfigured, sendEmail } from '@/lib/server/email';

export async function POST(_request: NextRequest) {
  const admin = await isCurrentUserAdmin();
  if (!admin) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  }

  if (!isEmailConfigured()) {
    return NextResponse.json({ error: { code: 'NOT_CONFIGURED', message: 'BREVO_API_KEY is not configured.' } }, { status: 503 });
  }

  const user = await getCurrentUser();
  if (!user?.email) {
    return NextResponse.json({ error: { code: 'NO_EMAIL', message: 'No admin email found.' } }, { status: 400 });
  }

  const result = await sendEmail({
    to: [{ email: user.email, name: user.displayName }],
    subject: 'Sporteefied email test',
    textContent: `This is a test email from Sporteefied.\n\nIf you received this, Brevo email delivery is configured correctly for ${process.env.NEXT_PUBLIC_SITE_URL || 'Sporteefied'}.`,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111;max-width:560px;margin:0 auto;padding:24px">
        <h2 style="margin:0 0 12px">Sporteefied email test</h2>
        <p>This is a test email from Sporteefied.</p>
        <p>If you received this, Brevo email delivery is configured correctly.</p>
      </div>
    `,
  });

  if (!result.ok) {
    return NextResponse.json({ error: { code: 'SEND_FAILED', message: result.error } }, { status: 502 });
  }

  return NextResponse.json({ ok: true, message: `Test email sent to ${user.email}.`, id: result.id ?? null });
}
