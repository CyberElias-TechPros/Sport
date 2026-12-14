import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { isCurrentUserAdmin } from '@/lib/server/ingestion';

export async function GET() {
  const admin = await isCurrentUserAdmin();
  if (!admin) return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  if (!isDatabaseConfigured()) return NextResponse.json({ data: [], source: 'sample' });
  const rows = await dbQuery<{
    id: string; entity_type: string; entity_id: string; reason: string; details: string | null; status: string; created_at: string;
  }>(
    `select id, entity_type, entity_id, reason, details, status, created_at
     from public.reports order by created_at desc limit 100`,
  );
  return NextResponse.json({ data: rows });
}

export async function PATCH(request: NextRequest) {
  const admin = await isCurrentUserAdmin();
  if (!admin) return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database not configured.' } }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { id?: string; status?: string };
  const id = String(body.id ?? '');
  const status = String(body.status ?? '');
  const allowed = new Set(['open', 'reviewing', 'resolved', 'dismissed']);
  if (!id || !allowed.has(status)) return NextResponse.json({ error: { code: 'INVALID', message: 'Invalid id or status.' } }, { status: 400 });
  await dbQuery(`update public.reports set status = $2, updated_at = now() where id = $1`, [id, status]);
  return NextResponse.json({ ok: true });
}
