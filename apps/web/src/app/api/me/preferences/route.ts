import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ data: null });
  const rows = await dbQuery<{ email_enabled: boolean; push_enabled: boolean; product_updates: boolean; followed_events: boolean }>(
    `select email_enabled, push_enabled, product_updates, followed_events from public.notification_preferences where user_id = $1::uuid limit 1`,
    [user.id],
  );
  const row = rows[0];
  return NextResponse.json({ data: row ?? { email_enabled: false, push_enabled: false, product_updates: true, followed_events: true } });
}

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const email = Boolean(body.email_enabled);
  const push = Boolean(body.push_enabled);
  const product = body.product_updates !== false;
  const followed = body.followed_events !== false;
  await dbQuery(
    `insert into public.notification_preferences (user_id, email_enabled, push_enabled, product_updates, followed_events, updated_at)
     values ($1::uuid,$2,$3,$4,$5, now())
     on conflict (user_id) do update set email_enabled=excluded.email_enabled, push_enabled=excluded.push_enabled, product_updates=excluded.product_updates, followed_events=excluded.followed_events, updated_at=now()`,
    [user.id, email, push, product, followed],
  );
  return NextResponse.json({ ok: true });
}
