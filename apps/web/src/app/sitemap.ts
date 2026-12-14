import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = ['', '/news', '/live', '/scores', '/fixtures', '/sports', '/communities', '/search', '/privacy', '/terms', '/auth/sign-in', '/auth/sign-up'];
  return routes.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/news' || path === '/live' ? 'hourly' : 'daily',
    priority: path === '' ? 1 : 0.7,
  }));
}
