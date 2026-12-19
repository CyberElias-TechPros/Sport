import { NextRequest, NextResponse } from 'next/server';
import { runSportsIngestion } from '@/lib/server/ingestion';

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get('authorization');
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // If no CRON_SECRET is configured, allow only in non-production to avoid accidental public triggers.
  if (!secret && process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 503 });
  }

  try {
    // Sports-only scheduled path. News ingestion is owned by the Cloudflare
    // Worker (12h cron) and is intentionally NOT re-run here.
    const result = await runSportsIngestion();
    return NextResponse.json({ ok: true, data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Ingestion failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
