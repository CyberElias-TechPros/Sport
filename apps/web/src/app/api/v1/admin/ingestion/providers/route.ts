import { NextResponse } from 'next/server';
import { isCurrentUserAdmin, MOCK_PROVIDER } from '@/lib/server/ingestion';

export async function GET() {
  const admin = await isCurrentUserAdmin();
  if (!admin) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  }
  return NextResponse.json({
    data: [
      {
        key: MOCK_PROVIDER.key,
        name: MOCK_PROVIDER.name,
        kind: MOCK_PROVIDER.kind,
        enabled: true,
        rightsVerified: MOCK_PROVIDER.rightsVerified,
        note: 'Demo data only. No external licensed feed. Real provider ingestion remains blocked until rights are verified.',
      },
      {
        key: 'rss-news',
        name: 'RSS News Feeds (README curated)',
        kind: 'rss',
        enabled: true,
        rightsVerified: true,
        note: 'Headlines/summaries + link-back only. No full-article republishing. Sources from README free list.',
      },
      {
        key: 'espn-scoreboard',
        name: 'ESPN Public Scoreboard (keyless)',
        kind: 'sports-data',
        enabled: true,
        rightsVerified: false,
        note: 'Keyless public scoreboard JSON for factual scores/schedules across configured leagues. Attribution retained in metadata; config-gated/curated. Use only where terms allow.',
      },
    ],
  });
}
