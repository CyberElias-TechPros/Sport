'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const body = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(body.error || 'Could not send reset email.');
        return;
      }
      setMessage(body.message || 'If an account exists for that email, a reset link has been sent.');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="forgot-password-title">
        <Link className="auth-brand" href="/" aria-label="Sporteefied home">
          Sportee<span>fied</span>
        </Link>
        <p className="auth-eyebrow">ACCOUNT SECURITY</p>
        <h1 id="forgot-password-title">Reset your password</h1>
        <p className="auth-intro">Enter your email and we’ll send a password reset link.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="forgot-email">Email address</label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        {message && <p className="auth-message" role="status">{message}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <p style={{ marginTop: 16 }}>
          <Link className="text-link" href="/auth">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
