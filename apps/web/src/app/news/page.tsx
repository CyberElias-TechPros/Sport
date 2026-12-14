import { DataState } from '../data-state';

export default function NewsPage() {
  return (
    <main className="page-container content-page news-page">
      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">EDITORIAL &amp; VERIFIED SOURCES</p>
          <h1>Sports news</h1>
          <p>
            The newsroom will bring together first-party coverage and rights-cleared stories from
            verified publishers.
          </p>
        </div>
        <div className="news-sort" aria-label="Story order">
          <button type="button" aria-pressed="true" disabled>
            Latest
          </button>
          <button type="button" aria-pressed="false" disabled>
            Trending
          </button>
        </div>
      </header>

      <section className="news-filter-panel" aria-label="News filters">
        <div className="news-filter-controls">
          <label>
            <span className="visually-hidden">Filter by sport</span>
            <select aria-label="Filter by sport" disabled defaultValue="all-sports">
              <option value="all-sports">All sports</option>
            </select>
          </label>
          <label>
            <span className="visually-hidden">Filter by competition</span>
            <select aria-label="Filter by competition" disabled defaultValue="all-competitions">
              <option value="all-competitions">All competitions</option>
            </select>
          </label>
          <label>
            <span className="visually-hidden">Filter by source</span>
            <select aria-label="Filter by source" disabled defaultValue="all-sources">
              <option value="all-sources">All sources</option>
            </select>
          </label>
          <label>
            <span className="visually-hidden">Filter by date</span>
            <select aria-label="Filter by date" disabled defaultValue="all-dates">
              <option value="all-dates">All dates</option>
            </select>
          </label>
        </div>
        <span className="status-pill">No verified stories</span>
      </section>

      <section className="news-empty" aria-label="News stories">
        <DataState
          eyebrow="SOURCE RIGHTS GATE"
          title="News coverage is not connected yet"
          description="External publishers are not enabled until source rights are verified. When coverage becomes available, Sporteefied will show only permitted summaries, clear publisher attribution, freshness, and a link to the original."
          tone="warning"
        />
      </section>
      <p className="provenance-line">
        External sources: none configured · Last updated: unavailable
      </p>
    </main>
  );
}
