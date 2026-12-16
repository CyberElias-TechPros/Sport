import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { bootstrapSporteefiedDatabase } from '@/lib/server/bootstrap-db';
import { SportDetailClient, type SportEventItem, type SportArticleItem } from './sport-detail-client';

type Sport = { id: string; slug: string; name: string; category: string; is_active: boolean };

async function loadSport(slug: string): Promise<Sport | null> {
  if (!isDatabaseConfigured()) return null;
  const rows = await dbQuery<Sport>(
    `select id, slug, name, category, is_active from public.sports where slug = $1 and is_active = true limit 1`,
    [slug],
  ).catch(() => [] as Sport[]);
  return rows[0] ?? null;
}

async function loadEvents(slug: string): Promise<SportEventItem[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await dbQuery<SportEventItem>(
      `select e.id, e.start_time_utc as "startTimeUtc", e.venue, e.status, e.round,
              s.slug as "sportSlug", s.name as "sportName",
              c.slug as "competitionSlug", c.name as "competitionName",
              coalesce(json_agg(json_build_object('name', ep.name, 'shortName', ep.short_name, 'side', ep.side, 'score', ep.score))
                filter (where ep.id is not null), '[]'::json) as participants
       from public.events e
       join public.sports s on s.id = e.sport_id
       left join public.competitions c on c.id = e.competition_id
       left join public.event_participants ep on ep.event_id = e.id
       where s.slug = $1
       group by e.id, s.slug, s.name, c.slug, c.name
       order by case when e.status = 'live' then 0 when e.status = 'scheduled' then 1 else 2 end,
                case when e.status = 'completed' then -extract(epoch from e.start_time_utc) else extract(epoch from e.start_time_utc) end
       limit 20`,
      [slug],
    );
  } catch {
    return [];
  }
}

async function loadArticles(sportName: string): Promise<SportArticleItem[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const q = `%${sportName}%`;
    return await dbQuery<SportArticleItem>(
      `select id, title, slug, summary, source_name, image_url, published_at, created_at, type
       from public.articles
       where status = 'published' and (title ilike $1 or coalesce(summary,'') ilike $1 or coalesce(source_name,'') ilike $1)
       order by coalesce(published_at, created_at) desc
       limit 12`,
      [q],
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const sport = await loadSport(params.slug);
  if (!sport) return { title: 'Sport not found' };
  const title = `${sport.name} scores, schedules & news`;
  const description = `Follow ${sport.name} on Sporteefied. Get ${sport.name.toLowerCase()} scores, fixtures, results, and the latest news in one place.`;
  return {
    title,
    description,
    alternates: { canonical: `/sports/${sport.slug}` },
    openGraph: { title, description, url: `/sports/${sport.slug}`, type: 'website' },
    twitter: { card: 'summary', title, description },
  };
}

export default async function SportDetailPage({ params }: { params: { slug: string } }) {
  if (isDatabaseConfigured()) {
    try { await bootstrapSporteefiedDatabase(); } catch { /* best-effort */ }
  }
  const sport = await loadSport(params.slug);
  // If DB not configured, fall back to a basic render with the slug.
  const fallbackName = params.slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  if (isDatabaseConfigured() && !sport) notFound();

  const name = sport?.name ?? fallbackName;
  const category = sport?.category ?? 'sport';
  const [events, articles] = await Promise.all([
    loadEvents(params.slug),
    loadArticles(name),
  ]);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${name} on Sporteefied`,
    description: `${name} scores, schedules, and news on Sporteefied.`,
    url: `${siteUrl}/sports/${params.slug}`,
    about: { '@type': 'SportsOrganization', name, sport: name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SportDetailClient
        slug={params.slug}
        sportName={name}
        sportCategory={category}
        initialEvents={events}
        initialArticles={articles}
      />
    </>
  );
}
