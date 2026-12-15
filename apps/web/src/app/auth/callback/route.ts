import { NextRequest, NextResponse } from 'next/server';

// Supabase auth callbacks removed. Redirect to sign-in.
export async function GET(request: NextRequest) {
  return NextResponse.redirect(new URL('/auth', request.url));
}
