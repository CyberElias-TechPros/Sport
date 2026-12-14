'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { safeRedirectPath } from '@/lib/auth/config';

type AuthMode = 'sign-in' | 'sign-up';

function getReturnPath() {
  if (typeof window === 'undefined') return '/';
  return safeRedirectPath(new URLSearchParams(window.location.search).get('next'));
}

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function selectMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage('');
    setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    if (mode === 'sign-up' && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (mode === 'sign-up' && password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setBusy(true);
    try {
      const endpoint = mode === 'sign-in' ? '/api/auth/login' : '/api/auth/register';
      const payload: Record<string, string> = { email, password };
      if (mode === 'sign-up' && displayName.trim()) payload.displayName = displayName.trim();

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(body.error || (mode === 'sign-in' ? 'Sign-in failed. Check your details and try again.' : 'Could not create account. Try again.'));
        return;
      }

      window.location.assign(getReturnPath());
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/" aria-label="Sporteefied home">
          Sportee<span>fied</span>
        </Link>
        <p className="auth-eyebrow">YOUR SPORTS, YOUR COMMUNITY</p>
        <h1 id="auth-title">{mode === 'sign-in' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="auth-intro">
          Public content is available to everyone. Sign in to save interests and use account features.
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Sign-in options">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'sign-in'}
            className={mode === 'sign-in' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => selectMode('sign-in')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'sign-up'}
            className={mode === 'sign-up' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => selectMode('sign-up')}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'sign-up' && (
            <>
              <label htmlFor="auth-display-name">Display name (optional)</label>
              <input
                id="auth-display-name"
                name="displayName"
                type="text"
                autoComplete="nickname"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            </>
          )}
          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
            minLength={mode === 'sign-up' ? 8 : undefined}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {mode === 'sign-in' && (
            <p style={{ marginTop: 8 }}>
              <Link className="text-link" href="/auth/forgot-password">Forgot password?</Link>
            </p>
          )}
          {mode === 'sign-up' && (
            <>
              <label htmlFor="auth-confirm-password">Confirm password</label>
              <input
                id="auth-confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </>
          )}
          <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {message && <p className="auth-message" role="status">{message}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <p className="auth-notice" role="status">
          Social sign-in and email-link sign-in are not configured yet. Password recovery is available by email when the mail provider is configured.
        </p>

        <Link className="auth-guest-link" href="/">
          Continue as guest
        </Link>
      </section>
    </main>
  );
}
