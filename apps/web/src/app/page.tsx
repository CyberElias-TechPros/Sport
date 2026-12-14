import Link from 'next/link';
import { ApiStatus } from './api-status';
import { DataState } from './data-state';

const sports = ['Football', 'Cricket', 'Basketball', 'Tennis', 'Formula 1', 'Athletics'];

export default function HomePage() {
  return (
    <main className="page-container home-page">
      <div className="home-top-grid">
        <section className="brand-hero" aria-labelledby="home-heading">
          <div className="brand-hero__orb brand-hero__orb--one" aria-hidden="true" />
          <div className="brand-hero__orb brand-hero__orb--two" aria-hidden="true" />
          <div className="brand-hero__copy">
            <p className="eyebrow">GLOBAL SPORTS MEDIA &amp; FAN COMMUNITY</p>
            <h1 id="home-heading">
              Every Sport.
              <br />
              Every Story.
              <br />
              <span>Every Fan.</span>
            </h1>
            <p className="brand-hero__lead">
              Follow the sports you care about, find trustworthy coverage, and join fan communities
              as they become available.
            </p>
            <div className="button-row">
              <Link className="button-primary" href="/sports">
                Explore sports <span aria-hidden="true">→</span>
              </Link>
              <Link className="button-secondary" href="/news">
                Browse coverage
              </Link>
            </div>
          </div>
          <div className="brand-hero__signature" aria-hidden="true">
            S
          </div>
        </section>

        <section className="surface-card home-live-card" aria-labelledby="home-live-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">LIVE SCORES</p>
              <h2 id="home-live-heading">Live now</h2>
            </div>
            <span className="status-pill status-pill--warning">Not connected</span>
          </div>
          <DataState
            title="Live data unavailable"
            description="No rights-cleared score provider is connected, so Sporteefied is not showing live scores or invented results."
            tone="warning"
          />
          <Link className="text-link" href="/live">
            Open live hub <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>

      <div className="home-content-grid">
        <section className="home-stories" aria-labelledby="stories-heading">
          <div className="section-heading section-heading--bottom">
            <div>
              <p className="eyebrow">EDITORIAL &amp; EXTERNAL COVERAGE</p>
              <h2 id="stories-heading">Top stories</h2>
            </div>
            <Link className="text-link" href="/news">
              News desk <span aria-hidden="true">→</span>
            </Link>
          </div>

          <nav className="sport-chip-list" aria-label="Browse by sport">
            {sports.map((sport) => (
              <Link className="sport-chip" href="/sports" key={sport}>
                {sport}
              </Link>
            ))}
          </nav>

          <DataState
            title="Stories will appear here"
            description="External publishers are not enabled until source rights are verified. When available, coverage will show a permitted excerpt, publisher attribution, freshness, and a link to the original."
            tone="warning"
          />
        </section>

        <aside className="home-rail" aria-label="Sports updates and community">
          <section className="surface-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SCHEDULE</p>
                <h2>Upcoming fixtures</h2>
              </div>
              <span className="status-pill">Unavailable</span>
            </div>
            <DataState
              title="Fixture schedule unavailable"
              description="Fixtures will appear after an approved schedule source is configured."
            />
            <Link className="text-link" href="/fixtures">
              Browse fixtures <span aria-hidden="true">→</span>
            </Link>
          </section>

          <section className="surface-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">FAN COMMUNITY</p>
                <h2>Join the conversation</h2>
              </div>
            </div>
            <DataState
              title="Community features are not open yet"
              description="Community publishing and moderation rules are still being finalized. Public content remains available to browse."
            />
            <Link className="text-link" href="/communities">
              Community status <span aria-hidden="true">→</span>
            </Link>
          </section>
        </aside>
      </div>

      <ApiStatus />
    </main>
  );
}
