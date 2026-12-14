import type { Metadata } from 'next';
import { SearchResults } from './search-results';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search sports, news, events, and communities on Sporteefied.',
  alternates: { canonical: '/search' },
};

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = typeof searchParams.q === 'string' ? searchParams.q.trim() : '';

  return (
    <main className="page-container content-page search-page">
      <header className="page-intro">
        <p className="eyebrow">DISCOVER SPORTEEFIED</p>
        <h1>Search</h1>
        <p>Find sports, news, events, and communities across Sporteefied.</p>
      </header>
      <form className="global-search-form" action="/search" role="search">
        <label className="visually-hidden" htmlFor="global-search-query">
          Search sports, news, events, or communities
        </label>
        <input
          id="global-search-query"
          name="q"
          type="search"
          placeholder="Search sports, news, events, communities…"
          defaultValue={query}
        />
        <button className="button-primary" type="submit">Search</button>
      </form>
      <SearchResults query={query} />
    </main>
  );
}
