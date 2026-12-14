import type { EmailOtpType } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { safeRedirectPath } from '@/lib/auth/config';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email',
  'email_change',
]);

function authFailure(request: NextRequest) {
  return NextResponse.redirect(new URL('/auth?callback=failed', request.url));
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return authFailure(request);

  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const rawType = params.get('type');
  const next = safeRedirectPath(params.get('next'));
  const supabase = createSupabaseServerClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return authFailure(request);
    return NextResponse.redirect(new URL(next, request.url));
  }

  if (tokenHash && rawType && OTP_TYPES.has(rawType as EmailOtpType)) {
    const type = rawType as EmailOtpType;
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return authFailure(request);
    return NextResponse.redirect(
      new URL(type === 'recovery' ? '/auth/reset-password' : next, request.url),
    );
  }

  return authFailure(request);
}
