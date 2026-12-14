import type { Metadata } from 'next';
import Link from 'next/link';
import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';
import { DataState } from '../data-state';

export const metadata: Metadata = {
  title: 'Sports',
  description: 'Browse all sports on Sporteefied. Follow football, basketball, cricket, tennis, F1, and more with scores, schedules, and news.',
  alternates: { canonical: '/sports' },
};

type Sport = { id: string; slug: string; name: string; category: string; is_active: boolean };

const icons: Record<string, string> = {
  football: '⚽', basketball: '🏀', cricket: '🏏', tennis: '🎾', rugby: '🏉',
  'american-football': '🏈', baseball: '⚾', 'ice-hockey': '🏒', 'formula-1': '🏁',
  motogp: '🏍️', boxing: '🥊', mma: '🥋', athletics: '🏃', golf: '⛳', cycling: '🚴', swimming: '🏊', esports: '🎮',
};

async function loadSports(q: string): Promise<Sport[]> {
  if (!isDatabaseConfigured()) return [];
  const values: unknown[] = [];
  let where = 'where is_active = true';
  if (q) { values.push(`%${q}%`); where += ` and (name ilike $${values.length} or category ilike $${values.length} or slug ilike $${values.length})`; }
  return dbQuery<Sport>(
    `select id, slug, name, category, is_active from public.sports ${where} order by name asc`,
    values,
  ).catch(() => []);
}

export default async function SportsPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q ?? '').trim().slice(0, 80);
  const sports = await loadSports(q);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Sports on Sporteefied',
    description: 'Browse all sports covered on Sporteefied.',
    url: `${siteUrl}/sports`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: sports.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${siteUrl}/sports/${s.slug}` })),
    },
  };

  return (
    <main className="page-container content-page sports-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="page-intro">
        <p className="eyebrow">FIND YOUR GAME</p>
        <h1>Explore sports</h1>
        <p>Browse every sport on Sporteefied. Follow your favorites, see schedules and scores, and read the latest coverage.</p>
      </header>

      <section className="page-panel" aria-label="Sports directory">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SPORTS DIRECTORY</p>
            <h2>{q ? `Results for "${q}"` : 'All sports'}</h2>
          </div>
          <span className="status-pill">{sports.length} sports</span>
        </div>

        <form action="/sports" method="get" style={{ marginTop: 12, marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="visually-hidden" htmlFor="sports-q">Search sports</label>
          <input id="sports-q" name="q" type="search" defaultValue={q} placeholder="Search sports…" />
          <button type="submit" className="btn btn-secondary">Search</button>
          {q ? <Link className="text-link" href="/sports">Clear</Link> : null}
        </form>

        {sports.length === 0 && !q && (
          <DataState title="Sports catalog is not available yet" description="The sports directory could not be loaded right now." tone="warning" />
        )}
        {sports.length === 0 && q && (
          <DataState title="No sports matched that search" description="Try another term." />
        )}
        {sports.length > 0 && (
          <div className="sports-grid">
            {sports.map((sport) => (
              <Link className="sport-card" href={`/sports/${sport.slug}`} key={sport.id}>
                <div className="sport-card__header">
                  <div>
                    <p className="eyebrow">SPORT</p>
                    <h2>{sport.name}</h2>
                  </div>
                  <span className="sport-card__icon" aria-hidden="true">{icons[sport.slug] || '◈'}</span>
                </div>
                <div className="sport-card__footer">
                  <span>{sport.category.replaceAll('-', ' ')}</span>
                  <span>Explore →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
