import { NextRequest, NextResponse } from 'next/server';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { getCurrentUser } from '@/lib/server/auth';
import { getClientIp, rateLimit } from '@/lib/server/rate-limit';

export async function GET(_request: NextRequest, { params }: { params: { slug: string } }) {
  if (!isDatabaseConfigured()) return Response.json({ data: [], source: 'sample' });
  try {
    const community = await dbQuery<{ id: string }>(
      `select id from public.communities where slug = $1 and is_active = true limit 1`,
      [params.slug],
    );
    const communityId = community[0]?.id;
    if (!communityId) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Community not found.' } }, { status: 404 });

    const rows = await dbQuery<{
      id: string; title: string | null; body: string; created_at: string; author_name: string | null;
    }>(
      `select p.id, p.title, p.body, p.created_at, u.display_name as author_name
       from public.community_posts p
       left join public.app_users u on u.id = p.author_id
       where p.community_id = $1 and p.status = 'visible'
       order by p.created_at desc
       limit 50`,
      [communityId],
    );

    return Response.json({
      data: rows.map((r) => ({
        id: r.id,
        title: r.title,
        body: r.body,
        createdAt: r.created_at,
        authorName: r.author_name || 'Member',
      })),
      source: 'database',
    });
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Failed to load posts.' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
  const ip = getClientIp(request);
  const rl = rateLimit(`post:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: { code: 'RATE_LIMITED', message: 'Too many posts. Please slow down.' } }, { status: 429 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database not configured.' } }, { status: 503 });

  try {
    const body = (await request.json()) as { title?: string; body?: string };
    const text = String(body.body ?? '').trim();
    const title = String(body.title ?? '').trim().slice(0, 120) || null;
    if (!text) return NextResponse.json({ error: { code: 'INVALID', message: 'Post body is required.' } }, { status: 400 });
    if (text.length > 5000) return NextResponse.json({ error: { code: 'INVALID', message: 'Post is too long (max 5000 chars).' } }, { status: 400 });

    const community = await dbQuery<{ id: string }>(
      `select id from public.communities where slug = $1 and is_active = true limit 1`,
      [params.slug],
    );
    const communityId = community[0]?.id;
    if (!communityId) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Community not found.' } }, { status: 404 });

    // Require membership to post.
    const mem = await dbQuery<{ user_id: string }>(
      `select user_id from public.community_members where community_id = $1 and user_id = $2::uuid limit 1`,
      [communityId, user.id],
    );
    if (!mem[0]) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Join the community before posting.' } }, { status: 403 });
    }

    const rows = await dbQuery<{ id: string; created_at: string }>(
      `insert into public.community_posts (community_id, author_id, title, body, status)
       values ($1, $2::uuid, $3, $4, 'visible')
       returning id, created_at`,
      [communityId, user.id, title, text],
    );
    return NextResponse.json({ data: rows[0] }, { status: 201 });
  } catch (err) {
    console.error('[community-posts]', err);
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Could not create post.' } }, { status: 500 });
  }
}
