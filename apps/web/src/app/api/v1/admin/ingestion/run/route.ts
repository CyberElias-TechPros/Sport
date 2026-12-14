import { NextResponse } from 'next/server';
import { isCurrentUserAdmin, runMockIngestion, MOCK_PROVIDER } from '@/lib/server/ingestion';

export async function POST() {
  const admin = await isCurrentUserAdmin();
  if (!admin) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  }
  try {
    const result = await runMockIngestion();
    return NextResponse.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Ingestion failed';
    return NextResponse.json({ error: { code: 'INGESTION_FAILED', message } }, { status: 500 });
  }
}
