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
    ],
  });
}
