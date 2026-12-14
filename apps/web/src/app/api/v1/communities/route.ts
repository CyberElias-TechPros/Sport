import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }
  try {
    const rows = await dbQuery<{
      id: string; slug: string; name: string; description: string | null; sport_slug: string | null; visibility: string; is_active: boolean; member_count: string;
    }>(
      `select c.id, c.slug, c.name, c.description, c.sport_slug, c.visibility, c.is_active,
              count(m.user_id)::text as member_count
       from public.communities c
       left join public.community_members m on m.community_id = c.id
       where c.is_active = true and c.visibility = 'public'
       group by c.id
       order by c.name asc`,
    );
    return Response.json({
      data: rows.map((r) => ({
        id: r.id, slug: r.slug, name: r.name, description: r.description,
        sportSlug: r.sport_slug, visibility: r.visibility, isActive: r.is_active,
        memberCount: Number(r.member_count || 0),
      })),
      nextCursor: null,
      source: 'database',
    });
  } catch {
    return Response.json({ data: [], nextCursor: null, source: 'sample' });
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  try {
    const body = (await request.json()) as { name?: string; description?: string; sportSlug?: string; slug?: string };
    const name = String(body.name ?? '').trim();
    if (!name) return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    const slug = (body.slug || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const rows = await dbQuery<{ id: string; slug: string; name: string }>(
      `insert into public.communities (slug, name, description, sport_slug, created_by)
       values ($1,$2,$3,$4,$5::uuid)
       on conflict (slug) do nothing
       returning id, slug, name`,
      [slug, name, body.description?.trim() || null, body.sportSlug?.trim() || null, user.id],
    );
    const row = rows[0];
    if (!row) return NextResponse.json({ error: 'A community with this name already exists.' }, { status: 409 });
    await dbQuery(
      `insert into public.community_members (community_id, user_id, role) values ($1,$2::uuid,'owner') on conflict do nothing`,
      [row.id, user.id],
    );
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (err) {
    console.error('[communities]', err);
    return NextResponse.json({ error: 'Could not create community.' }, { status: 500 });
  }
}
