import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { SportDetailClient } from './sport-detail-client';

type Sport = { id: string; slug: string; name: string; category: string; is_active: boolean };

async function loadSport(slug: string): Promise<Sport | null> {
  if (!isDatabaseConfigured()) return null;
  const rows = await dbQuery<Sport>(
    `select id, slug, name, category, is_active from public.sports where slug = $1 and is_active = true limit 1`,
    [slug],
  ).catch(() => []);
  return rows[0] ?? null;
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
  const sport = await loadSport(params.slug);
  // If DB not configured, fall back to a basic render with the slug.
  const fallbackName = params.slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  if (isDatabaseConfigured() && !sport) notFound();

  const name = sport?.name ?? fallbackName;
  const category = sport?.category ?? 'sport';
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
      <SportDetailClient slug={params.slug} sportName={name} sportCategory={category} />
    </>
  );
}
