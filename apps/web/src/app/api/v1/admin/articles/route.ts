import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin } from '@/lib/server/request-security';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { isCurrentUserAdmin } from '@/lib/server/ingestion';

function slugify(input: string): string {
  return input.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 90);
}

export async function GET() {
  const admin = await isCurrentUserAdmin();
  if (!admin) return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  if (!isDatabaseConfigured()) return NextResponse.json({ data: [] });
  const rows = await dbQuery(
    `select id, title, slug, type, status, source_name, published_at, created_at
     from public.articles order by created_at desc limit 50`,
  );
  return NextResponse.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  const admin = await isCurrentUserAdmin();
  if (!admin) return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required.' } }, { status: 403 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database not configured.' } }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as {
    title?: string; summary?: string; body?: string; status?: string; sourceName?: string; sourceUrl?: string; imageUrl?: string;
  };
  const title = String(body.title ?? '').trim();
  if (!title) return NextResponse.json({ error: { code: 'INVALID', message: 'Title is required.' } }, { status: 400 });
  const summary = String(body.summary ?? '').trim() || null;
  const articleBody = String(body.body ?? '').trim() || null;
  const status = body.status === 'published' ? 'published' : 'draft';
  const sourceName = String(body.sourceName ?? '').trim() || 'Sporteefied';
  const sourceUrl = String(body.sourceUrl ?? '').trim() || null;
  const imageUrl = String(body.imageUrl ?? '').trim() || null;
  const baseSlug = slugify(title) || `article-${Date.now()}`;
  const existing = await dbQuery<{ id: string }>(`select id from public.articles where slug = $1 limit 1`, [baseSlug]);
  const slug = existing[0] ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;
  const publishedAt = status === 'published' ? new Date().toISOString() : null;

  const rows = await dbQuery<{ id: string; slug: string }>(
    `insert into public.articles (type, title, slug, summary, body, status, source_name, source_url, image_url, published_at)
     values ('editorial', $1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz)
     returning id, slug`,
    [title, slug, summary, articleBody, status, sourceName, sourceUrl, imageUrl, publishedAt],
  );
  return NextResponse.json({ data: rows[0] }, { status: 201 });
}
