import { NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { isCurrentUserAdmin } from '@/lib/server/ingestion';

export async function GET() {
  const admin = await isCurrentUserAdmin();
  if (!admin) return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  if (!isDatabaseConfigured()) return NextResponse.json({ data: [] });
  try {
    const rows = await dbQuery<{ id: string; action: string; metadata: unknown; created_at: string }>(
      `select id, action, metadata, created_at
       from public.audit_logs
       where entity_type = 'ingestion'
       order by created_at desc
       limit 20`,
    );
    return NextResponse.json({ data: rows });
  } catch {
    return NextResponse.json({ data: [] });
  }
}
