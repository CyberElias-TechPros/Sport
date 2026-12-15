import { NextRequest, NextResponse } from 'next/server';
import { isCurrentUserAdmin, runMockIngestion, runRssNewsIngestion, runEspnSportsIngestion, runAllFreeIngestion } from '@/lib/server/ingestion';

export async function POST(request: NextRequest) {
  const admin = await isCurrentUserAdmin();
  if (!admin) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as { kind?: string };
    const kind = body.kind ?? 'all';

    if (kind === 'free' || kind === 'all-free') {
      return NextResponse.json({ data: await runAllFreeIngestion() });
    }

    const out: Record<string, unknown> = {};
    if (kind === 'all' || kind === 'mock-sports') {
      out.mockSports = await runMockIngestion();
    }
    if (kind === 'all' || kind === 'rss-news') {
      out.rssNews = await runRssNewsIngestion();
    }
    if (kind === 'all' || kind === 'espn-sports' || kind === 'sports') {
      out.espnSports = await runEspnSportsIngestion();
    }
    return NextResponse.json({ data: out });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Ingestion failed';
    return NextResponse.json({ error: { code: 'INGESTION_FAILED', message } }, { status: 500 });
  }
}
