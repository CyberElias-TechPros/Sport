import { SearchResults } from './search-results';

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = typeof searchParams.q === 'string' ? searchParams.q.trim() : '';

  return (
    <main className="page-container content-page search-page">
      <header className="page-intro">
        <p className="eyebrow">DISCOVER SPORTEEFIED</p>
        <h1>Search</h1>
        <p>
          Find sports in the current directory. News and community search will be available when
          those sources are connected.
        </p>
      </header>
      <form className="global-search-form" action="/search" role="search">
        <label className="visually-hidden" htmlFor="global-search-query">
          Search sports, teams, news, or communities
        </label>
        <input
          id="global-search-query"
          name="q"
          type="search"
          placeholder="Search sports, teams, news…"
          defaultValue={query}
        />
        <button className="button-primary" type="submit">
          Search
        </button>
      </form>
      <div className="search-categories" aria-label="Search categories">
        <span className="search-category search-category--active" aria-current="true">
          Sports
        </span>
        <span className="search-category search-category--disabled" aria-disabled="true">
          News · unavailable
        </span>
        <span className="search-category search-category--disabled" aria-disabled="true">
          Communities · unavailable
        </span>
      </div>
      <SearchResults query={query} />
    </main>
  );
}
