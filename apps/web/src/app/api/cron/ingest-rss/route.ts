import { NextRequest, NextResponse } from 'next/server';
import { runRssNewsIngestion } from '@/lib/server/ingestion';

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
    const result = await runRssNewsIngestion();
    return NextResponse.json({ ok: true, data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'RSS ingestion failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
