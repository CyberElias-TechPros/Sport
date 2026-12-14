const sampleSports = [
  { id: 'sport-football', slug: 'football', name: 'Football', category: 'team', isActive: true },
  {
    id: 'sport-basketball',
    slug: 'basketball',
    name: 'Basketball',
    category: 'team',
    isActive: true,
  },
  {
    id: 'sport-cricket',
    slug: 'cricket',
    name: 'Cricket',
    category: 'bat-and-ball',
    isActive: true,
  },
  { id: 'sport-tennis', slug: 'tennis', name: 'Tennis', category: 'racket', isActive: true },
  {
    id: 'sport-formula-1',
    slug: 'formula-1',
    name: 'Formula 1',
    category: 'motorsport',
    isActive: true,
  },
  {
    id: 'sport-athletics',
    slug: 'athletics',
    name: 'Athletics',
    category: 'athletics',
    isActive: true,
  },
];

export const dynamic = 'force-dynamic';

export async function GET() {
  const internalApiOrigin = process.env.SPORT_API_INTERNAL_URL;

  if (internalApiOrigin) {
    try {
      const upstreamUrl = new URL('/api/v1/sports', internalApiOrigin);
      const upstream = await fetch(upstreamUrl, { cache: 'no-store' });
      if (upstream.ok) {
        const body = (await upstream.json()) as {
          data?: unknown[];
          nextCursor?: string | null;
          source?: string;
        };
        if (Array.isArray(body.data)) {
          return Response.json({
            ...body,
            source: body.source === 'sample' ? 'sample' : 'express-api',
          });
        }
      }
    } catch {
      // Fall back to clearly labeled sample data if the optional API is offline.
    }
  }

  return Response.json({
    data: sampleSports,
    nextCursor: null,
    source: 'sample',
  });
}
