import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';

export async function POST(_request: NextRequest, { params }: { params: { slug: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const rows = await dbQuery<{ id: string }>(`select id from public.communities where slug = $1 and is_active = true limit 1`, [params.slug]);
  const community = rows[0];
  if (!community) return NextResponse.json({ error: 'Community not found.' }, { status: 404 });
  await dbQuery(
    `insert into public.community_members (community_id, user_id, role) values ($1, $2::uuid, 'member') on conflict do nothing`,
    [community.id, user.id],
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: { params: { slug: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  await dbQuery(
    `delete from public.community_members m using public.communities c
     where m.community_id = c.id and c.slug = $1 and m.user_id = $2::uuid and m.role <> 'owner'`,
    [params.slug, user.id],
  );
  return NextResponse.json({ ok: true });
}
