export const metadata = { title: 'Privacy Policy — Sporteefied' };

export default function PrivacyPage() {
  return (
    <main className="page-container content-page">
      <header className="page-intro">
        <p className="eyebrow">LEGAL</p>
        <h1>Privacy Policy</h1>
        <p>How Sporteefied handles account and usage data.</p>
      </header>
      <section className="page-panel" style={{ display: 'grid', gap: 12 }}>
        <p><strong>Summary.</strong> Sporteefied collects the minimum data needed to operate accounts, personalize sports follows, and keep the service secure.</p>
        <p><strong>Account data.</strong> If you create an account, we store your email address, a password hash (scrypt), and basic profile details you provide.</p>
        <p><strong>Usage data.</strong> We may store follows, bookmarks, and preferences you choose to save. Server logs may include technical request metadata for security and reliability.</p>
        <p><strong>Cookies.</strong> We use a session cookie to keep you signed in. It is HTTP-only and used only for authentication.</p>
        <p><strong>Third-party services.</strong> When configured, Sporteefied may use infrastructure providers (hosting/database) and optional delivery providers (email/push). Those services process data only as needed to provide the feature.</p>
        <p><strong>Data retention.</strong> Account data is retained while your account is active. You can request deletion by contacting support.</p>
        <p><strong>Contact.</strong> For privacy requests, contact the Sporteefied team via the official project channels.</p>
        <p className="provenance-line">This is a baseline policy for launch readiness; review with legal counsel before production scale-up.</p>
      </section>
    </main>
  );
}
