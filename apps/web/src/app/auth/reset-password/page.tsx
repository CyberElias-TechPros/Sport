import Link from 'next/link';

export default function ResetPasswordPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="reset-password-title">
        <Link className="auth-brand" href="/" aria-label="Sporteefied home">
          Sportee<span>fied</span>
        </Link>
        <p className="auth-eyebrow">ACCOUNT SECURITY</p>
        <h1 id="reset-password-title">Password recovery</h1>
        <p className="auth-intro">
          Password recovery is temporarily unavailable while Sporteefied runs on its new standalone backend.
          Please sign in with your existing password or create a new account.
        </p>
        <div className="auth-actions" style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <Link className="btn btn-primary" href="/auth">Go to sign in</Link>
          <Link className="btn btn-secondary" href="/">Return home</Link>
        </div>
      </section>
    </main>
  );
}
