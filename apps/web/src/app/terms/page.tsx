export const metadata = { title: 'Terms of Service — Sporteefied' };

export default function TermsPage() {
  return (
    <main className="page-container content-page">
      <header className="page-intro">
        <p className="eyebrow">LEGAL</p>
        <h1>Terms of Service</h1>
        <p>The basic rules for using Sporteefied.</p>
      </header>
      <section className="page-panel" style={{ display: 'grid', gap: 12 }}>
        <p><strong>Service.</strong> Sporteefied provides sports news links, scores/schedules, and fan community features. Some data is sourced from third-party providers and may be delayed or unavailable.</p>
        <p><strong>Accounts.</strong> You are responsible for your account credentials and activity. Do not impersonate others or abuse the service.</p>
        <p><strong>Content.</strong> External news items link to original publishers. Sporteefied does not republish full external articles. User-generated content must follow community rules and applicable law.</p>
        <p><strong>Acceptable use.</strong> Do not attempt to disrupt the service, scrape abusively, or post illegal/abusive content.</p>
        <p><strong>Availability.</strong> The service is provided as-is and may change. Live scores and schedules depend on configured data sources.</p>
        <p><strong>Contact.</strong> For terms questions, contact the Sporteefied team via official project channels.</p>
        <p className="provenance-line">Baseline terms for launch readiness; review with legal counsel before production scale-up.</p>
      </section>
    </main>
  );
}
