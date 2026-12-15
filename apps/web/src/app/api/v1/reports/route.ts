import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';
import { getClientIp, rateLimit } from '@/lib/server/rate-limit';

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = rateLimit(`report:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: { code: 'RATE_LIMITED', message: 'Too many reports. Please try again later.' } }, { status: 429 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database not configured.' } }, { status: 503 });

  try {
    const body = (await request.json()) as { entityType?: string; entityId?: string; reason?: string; details?: string };
    const entityType = String(body.entityType ?? '').trim();
    const entityId = String(body.entityId ?? '').trim();
    const reason = String(body.reason ?? '').trim();
    const details = String(body.details ?? '').trim().slice(0, 2000) || null;
    const allowed = new Set(['post', 'article', 'user', 'community']);
    if (!allowed.has(entityType)) return NextResponse.json({ error: { code: 'INVALID', message: 'Invalid entity type.' } }, { status: 400 });
    if (!entityId) return NextResponse.json({ error: { code: 'INVALID', message: 'Entity id is required.' } }, { status: 400 });
    if (!reason || reason.length < 3) return NextResponse.json({ error: { code: 'INVALID', message: 'Reason is required.' } }, { status: 400 });

    const rows = await dbQuery<{ id: string }>(
      `insert into public.reports (reporter_user_id, entity_type, entity_id, reason, details)
       values ($1::uuid, $2, $3, $4, $5) returning id`,
      [user.id, entityType, entityId, reason.slice(0, 200), details],
    );
    return NextResponse.json({ data: { id: rows[0]?.id }, message: 'Report submitted. Thank you.' }, { status: 201 });
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Could not submit report.' } }, { status: 500 });
  }
}
