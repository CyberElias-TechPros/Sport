import 'server-only';
import { NextRequest, NextResponse } from 'next/server';

function normalizeHost(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    // value may be a full origin or a host
    const url = value.includes('://') ? new URL(value) : new URL(`https://${value}`);
    return url.host.toLowerCase();
  } catch {
    return null;
  }
}

export function assertSameOrigin(request: NextRequest): NextResponse | null {
  // Allow non-browser / server-to-server calls (no Origin header).
  const origin = request.headers.get('origin');
  if (!origin) return null;

  const originHost = normalizeHost(origin);
  const host = normalizeHost(request.headers.get('x-forwarded-host') || request.headers.get('host'));
  const siteHost = normalizeHost(process.env.NEXT_PUBLIC_SITE_URL);

  const allowed = new Set<string>();
  if (host) allowed.add(host);
  if (siteHost) allowed.add(siteHost);
  // Allow localhost dev.
  allowed.add('localhost:3000');
  allowed.add('127.0.0.1:3000');

  if (!originHost || !allowed.has(originHost)) {
    return NextResponse.json({ error: { code: 'FORBIDDEN_ORIGIN', message: 'Invalid request origin.' } }, { status: 403 });
  }
  return null;
}
