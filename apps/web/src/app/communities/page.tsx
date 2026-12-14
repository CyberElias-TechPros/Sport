import Link from 'next/link';
import { DataState } from '../data-state';

export default function CommunitiesPage() {
  return (
    <main className="page-container content-page communities-page">
      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">FAN COMMUNITIES</p>
          <h1>Find your people</h1>
          <p>Fan spaces are being prepared with safety and moderation built in from day one.</p>
        </div>
        <span className="status-pill status-pill--warning">Not open yet</span>
      </header>

      <section className="communities-feature-panel" aria-label="Community availability">
        <div className="communities-feature-mark" aria-hidden="true">
          ◎
        </div>
        <div>
          <p className="eyebrow">COMMUNITY STATUS</p>
          <h2>Good conversations start with clear rules.</h2>
          <p>
            Community publishing, membership, and moderation workflows are not enabled yet. We are
            finalizing the rules and reporting tools before opening fan spaces.
          </p>
          <div className="communities-principles" aria-label="Community principles">
            <span>Respectful discussion</span>
            <span>Clear reporting</span>
            <span>Active moderation</span>
          </div>
        </div>
      </section>

      <DataState
        eyebrow="DIRECTORY STATUS"
        title="No communities are listed yet"
        description="There are no live community feeds or member counts to display. Public sport and news content remains available to browse without an account."
      />
      <p className="communities-rules-note">
        When communities open, their participation and moderation rules will be published here
        before joining is enabled.
      </p>
      <Link className="text-link" href="/sports">
        Browse sports instead <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
