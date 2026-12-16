import { NextRequest, NextResponse } from 'next/server';
import {
  isCurrentUserAdmin,
  runMockIngestion,
  runRssNewsIngestion,
  runEspnSportsIngestion,
  runEspnNewsIngestion,
  runRedditNewsIngestion,
  runMatchReportGeneration,
  runAllFreeIngestion,
} from '@/lib/server/ingestion';
import { assertSameOrigin } from '@/lib/server/request-security';

export async function POST(request: NextRequest) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  const admin = await isCurrentUserAdmin();
  if (!admin) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as { kind?: string };
    const kind = body.kind ?? 'all';

    if (kind === 'free' || kind === 'all-free' || kind === 'all') {
      return NextResponse.json({ data: await runAllFreeIngestion() });
    }

    const out: Record<string, unknown> = {};
    if (kind === 'mock-sports') {
      out.mockSports = await runMockIngestion();
    }
    if (kind === 'rss-news') {
      out.rssNews = await runRssNewsIngestion();
    }
    if (kind === 'espn-sports' || kind === 'sports') {
      out.espnSports = await runEspnSportsIngestion();
    }
    if (kind === 'espn-news') {
      out.espnNews = await runEspnNewsIngestion();
    }
    if (kind === 'reddit-news' || kind === 'reddit') {
      out.redditNews = await runRedditNewsIngestion();
    }
    if (kind === 'match-reports' || kind === 'reports') {
      out.matchReports = await runMatchReportGeneration();
    }
    if (Object.keys(out).length === 0) {
      return NextResponse.json({ error: { code: 'BAD_REQUEST', message: `Unknown ingestion kind: ${kind}` } }, { status: 400 });
    }
    return NextResponse.json({ data: out });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Ingestion failed';
    return NextResponse.json({ error: { code: 'INGESTION_FAILED', message } }, { status: 500 });
  }
}
