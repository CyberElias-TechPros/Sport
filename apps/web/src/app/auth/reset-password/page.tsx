'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function ResetPasswordPage() {
  const configured = isSupabaseConfigured();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (!configured) {
      setError('Authentication is not configured for this deployment yet.');
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage('Your password was updated. You can now return to Sporteefied.');
      setPassword('');
      setConfirmPassword('');
    } catch {
      setError('We could not update your password. Request a new recovery link and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="reset-password-title">
        <Link className="auth-brand" href="/" aria-label="Sporteefied home">
          Sportee<span>fied</span>
        </Link>
        <p className="auth-eyebrow">ACCOUNT SECURITY</p>
        <h1 id="reset-password-title">Choose a new password</h1>
        <p className="auth-intro">
          Use at least eight characters and avoid reusing a password from another site.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <label htmlFor="confirm-password">Confirm new password</label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          <button
            className="btn btn-primary auth-submit"
            type="submit"
            disabled={busy || !configured}
          >
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
        {!configured && (
          <p className="auth-notice" role="status">
            Supabase Auth is not configured here yet.
          </p>
        )}
        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <Link className="auth-guest-link" href="/">
          Return to public content
        </Link>
      </section>
    </main>
  );
}
