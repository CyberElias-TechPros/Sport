import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';
import { assertSameOrigin } from '@/lib/server/request-security';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ data: [] });
  const rows = await dbQuery<{ entity_type: string; entity_id: string; created_at: string }>(
    `select entity_type, entity_id, created_at from public.follows where user_id = $1::uuid order by created_at desc limit 200`,
    [user.id],
  );
  return NextResponse.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { entityType?: string; entityId?: string };
  if (!body.entityType || !body.entityId) return NextResponse.json({ error: 'entityType and entityId required.' }, { status: 400 });
  await dbQuery(
    `insert into public.follows (user_id, entity_type, entity_id) values ($1::uuid,$2,$3) on conflict do nothing`,
    [user.id, body.entityType, body.entityId],
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { entityType?: string; entityId?: string };
  if (!body.entityType || !body.entityId) return NextResponse.json({ error: 'entityType and entityId required.' }, { status: 400 });
  await dbQuery(`delete from public.follows where user_id=$1::uuid and entity_type=$2 and entity_id=$3`, [user.id, body.entityType, body.entityId]);
  return NextResponse.json({ ok: true });
}
