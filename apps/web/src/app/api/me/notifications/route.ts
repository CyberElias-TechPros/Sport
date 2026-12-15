import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ data: [], source: 'sample' });
  try {
    const rows = await dbQuery<{
      id: string; kind: string; title: string; body: string | null; href: string | null; is_read: boolean; created_at: string;
    }>(
      `select id, kind, title, body, href, is_read, created_at
       from public.notifications
       where user_id = $1::uuid
       order by created_at desc
       limit 50`,
      [user.id],
    );
    return NextResponse.json({ data: rows });
  } catch {
    return NextResponse.json({ data: [] });
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database not configured.' } }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { id?: string; markAllRead?: boolean };
  if (body.markAllRead) {
    await dbQuery(`update public.notifications set is_read = true where user_id = $1::uuid and is_read = false`, [user.id]);
    return NextResponse.json({ ok: true });
  }
  const id = String(body.id ?? '');
  if (!id) return NextResponse.json({ error: { code: 'INVALID', message: 'Missing id.' } }, { status: 400 });
  await dbQuery(`update public.notifications set is_read = true where id = $1 and user_id = $2::uuid`, [id, user.id]);
  return NextResponse.json({ ok: true });
}
