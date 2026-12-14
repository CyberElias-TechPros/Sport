import type { MetadataRoute } from 'next';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/about',
    '/news',
    '/live',
    '/scores',
    '/fixtures',
    '/sports',
    '/communities',
    '/search',
    '/privacy',
    '/terms',
    '/auth',
  ].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/news' || path === '/live' ? 'hourly' : 'daily',
    priority: path === '' ? 1 : path === '/news' || path === '/sports' ? 0.9 : 0.7,
  }));

  if (!isDatabaseConfigured()) return staticRoutes;

  try {
    const [sports, events, communities, articles] = await Promise.all([
      dbQuery<{ slug: string; updated_at: string | null }>(
        `select slug, updated_at from public.sports where is_active = true order by name asc limit 200`,
      ).catch(() => []),
      dbQuery<{ id: string; start_time_utc: string; updated_at: string | null }>(
        `select id, start_time_utc, updated_at from public.events order by start_time_utc desc limit 500`,
      ).catch(() => []),
      dbQuery<{ slug: string; updated_at: string | null }>(
        `select slug, updated_at from public.communities where is_active = true and visibility = 'public' order by updated_at desc limit 200`,
      ).catch(() => []),
      dbQuery<{ slug: string; published_at: string | null; created_at: string }>(
        `select slug, published_at, created_at from public.articles where status = 'published' order by coalesce(published_at, created_at) desc limit 500`,
      ).catch(() => []),
    ]);

    const sportEntries: MetadataRoute.Sitemap = sports.map((s) => ({
      url: `${BASE}/sports/${s.slug}`,
      lastModified: s.updated_at ? new Date(s.updated_at) : now,
      changeFrequency: 'daily',
      priority: 0.8,
    }));

    const eventEntries: MetadataRoute.Sitemap = events.map((e) => ({
      url: `${BASE}/events/${e.id}`,
      lastModified: e.updated_at ? new Date(e.updated_at) : new Date(e.start_time_utc),
      changeFrequency: 'hourly',
      priority: 0.6,
    }));

    const communityEntries: MetadataRoute.Sitemap = communities.map((c) => ({
      url: `${BASE}/communities/${c.slug}`,
      lastModified: c.updated_at ? new Date(c.updated_at) : now,
      changeFrequency: 'daily',
      priority: 0.6,
    }));

    // Only editorial/internal articles get a local detail URL; external ones are link-outs but still useful to list if we have a page.
    const articleEntries: MetadataRoute.Sitemap = articles.map((a) => ({
      url: `${BASE}/news/${a.slug}`,
      lastModified: new Date(a.published_at ?? a.created_at),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    return [...staticRoutes, ...sportEntries, ...communityEntries, ...eventEntries, ...articleEntries];
  } catch {
    return staticRoutes;
  }
}
