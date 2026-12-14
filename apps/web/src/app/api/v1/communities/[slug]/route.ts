import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';

export async function GET(_request: NextRequest, { params }: { params: { slug: string } }) {
  if (!isDatabaseConfigured()) return Response.json({ data: null, source: 'sample' }, { status: 503 });
  try {
    const rows = await dbQuery<{
      id: string; slug: string; name: string; description: string | null; sport_slug: string | null; visibility: string; is_active: boolean; member_count: string;
    }>(
      `select c.id, c.slug, c.name, c.description, c.sport_slug, c.visibility, c.is_active,
              count(m.user_id)::text as member_count
       from public.communities c
       left join public.community_members m on m.community_id = c.id
       where c.slug = $1 and c.is_active = true
       group by c.id
       limit 1`,
      [params.slug],
    );
    const row = rows[0];
    if (!row) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Community not found.' } }, { status: 404 });

    const user = await getCurrentUser();
    let isMember = false;
    let isOwner = false;
    if (user) {
      const mem = await dbQuery<{ role: string }>(
        `select role from public.community_members where community_id = $1 and user_id = $2::uuid limit 1`,
        [row.id, user.id],
      );
      isMember = mem.length > 0;
      isOwner = mem[0]?.role === 'owner';
    }

    return Response.json({
      data: {
        id: row.id,
        slug: row.slug,
        name: row.name,
        description: row.description,
        sportSlug: row.sport_slug,
        visibility: row.visibility,
        isActive: row.is_active,
        memberCount: Number(row.member_count || 0),
        isMember,
        isOwner,
      },
      source: 'database',
    });
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Failed to load community.' } }, { status: 500 });
  }
}
