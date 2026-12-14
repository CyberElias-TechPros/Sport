import Link from 'next/link';
import { DataState } from '../../data-state';

export default function EventDetailPage() {
  return (
    <main className="page-container content-page event-detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/live">Live hub</Link>
        <span aria-hidden="true">/</span>
        <span>Event details</span>
      </nav>

      <header className="page-intro">
        <p className="eyebrow">EVENT CENTER</p>
        <h1>Event details</h1>
        <p>
          Verified event information is shown here when it is available from an approved source.
        </p>
      </header>

      <section className="event-detail-summary" aria-label="Event summary">
        <DataState
          eyebrow="EVENT NOT AVAILABLE"
          title="This event is not in the verified feed"
          description="The event could not be matched to a current, rights-cleared schedule. No teams, scores, venue, or start time are inferred from the URL."
          tone="warning"
        />
      </section>

      <div className="event-detail-grid">
        <section className="surface-card">
          <p className="eyebrow">KEY EVENTS</p>
          <h2>Event timeline</h2>
          <DataState
            title="Timeline unavailable"
            description="Verified event updates are not connected."
          />
        </section>
        <section className="surface-card">
          <p className="eyebrow">MATCH CENTER</p>
          <h2>Stats &amp; lineups</h2>
          <DataState
            title="Match data unavailable"
            description="Stats and lineups will appear only when supplied by an approved source."
          />
        </section>
      </div>

      <Link className="text-link" href="/live">
        Back to live hub <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
