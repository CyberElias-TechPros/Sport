'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { getProviderLabel, parseOAuthProviders } from '@/lib/auth/config';
import { safeRedirectPath } from '@/lib/auth/config';

type AuthMode = 'sign-in' | 'sign-up' | 'email-link' | 'recovery';

const oauthProviders = parseOAuthProviders(process.env.NEXT_PUBLIC_SUPABASE_OAUTH_PROVIDERS);

function getReturnPath() {
  if (typeof window === 'undefined') return '/';
  return safeRedirectPath(new URLSearchParams(window.location.search).get('next'));
}

function getCallbackUrl(next: string) {
  const callback = new URL('/auth/callback', window.location.origin);
  if (next !== '/') callback.searchParams.set('next', next);
  return callback.toString();
}

export default function AuthPage() {
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('callback') === 'failed') {
      setError('That sign-in link could not be verified. Request a new link and try again.');
    }
  }, []);

  function selectMode(nextMode: AuthMode) {
    setMode(nextMode);
    setOtpSent(false);
    setOtpCode('');
    setMessage('');
    setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    if (!configured) {
      setError('Authentication is not configured for this deployment yet.');
      return;
    }
    if (mode === 'sign-up' && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const next = getReturnPath();
      const emailRedirectTo = getCallbackUrl(next);

      if (mode === 'sign-in') {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        window.location.assign(next);
      } else if (mode === 'sign-up') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo },
        });
        if (signUpError) throw signUpError;
        if (data.session) window.location.assign(next);
        else
          setMessage(
            'Account created. Check your email to confirm your address before signing in.',
          );
      } else if (mode === 'email-link' && !otpSent) {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo },
        });
        if (otpError) throw otpError;
        setOtpSent(true);
        setMessage(
          'Check your email for a sign-in link. If your email template includes a numeric code, enter it below.',
        );
      } else if (mode === 'email-link') {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          email,
          token: otpCode,
          type: 'email',
        });
        if (verifyError) throw verifyError;
        window.location.assign(getReturnPath());
      } else {
        const recoveryRedirect = getCallbackUrl('/auth/reset-password');
        const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: recoveryRedirect,
        });
        if (recoveryError) throw recoveryError;
        setMessage(
          'If an account exists for that address, password recovery instructions are on the way.',
        );
      }
    } catch {
      setError(
        mode === 'sign-in'
          ? 'Sign-in failed. Check your email and password, then try again.'
          : 'We could not complete that request. Check your details or try again later.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: (typeof oauthProviders)[number]) {
    setMessage('');
    setError('');
    if (!configured) {
      setError('Authentication is not configured for this deployment yet.');
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: getCallbackUrl(getReturnPath()) },
      });
      if (oauthError) throw oauthError;
    } catch {
      setError(`Could not start ${getProviderLabel(provider)} sign-in. Try another method.`);
      setBusy(false);
    }
  }

  const needsPassword = mode === 'sign-in' || mode === 'sign-up';
  const submitLabel =
    mode === 'sign-in'
      ? 'Sign in'
      : mode === 'sign-up'
        ? 'Create account'
        : mode === 'email-link'
          ? otpSent
            ? 'Verify email code'
            : 'Send sign-in link'
          : 'Send recovery email';

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/" aria-label="Sporteefied home">
          Sportee<span>fied</span>
        </Link>
        <p className="auth-eyebrow">YOUR SPORTS, YOUR COMMUNITY</p>
        <h1 id="auth-title">
          {mode === 'recovery' ? 'Reset your password' : 'Welcome to Sporteefied'}
        </h1>
        <p className="auth-intro">
          Public content is available to everyone. Sign in to save interests and use account
          features.
        </p>

        {!configured && (
          <p className="auth-notice" role="status">
            Auth is not connected in this environment. You can continue browsing while project setup
            is pending.
          </p>
        )}

        {mode !== 'recovery' && (
          <div className="auth-tabs" role="tablist" aria-label="Sign-in options">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'sign-in'}
              className={mode === 'sign-in' ? 'auth-tab active' : 'auth-tab'}
              onClick={() => selectMode('sign-in')}
            >
              Password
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
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'email-link'}
              className={mode === 'email-link' ? 'auth-tab active' : 'auth-tab'}
              onClick={() => selectMode('email-link')}
            >
              Email link / code
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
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
          {mode === 'email-link' && otpSent && (
            <>
              <label htmlFor="auth-otp">One-time email code</label>
              <input
                id="auth-otp"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otpCode}
                onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </>
          )}
          {needsPassword && (
            <>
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
            </>
          )}
          {mode === 'sign-in' && (
            <button
              className="auth-inline-link"
              type="button"
              onClick={() => selectMode('recovery')}
            >
              Forgot your password?
            </button>
          )}
          <button
            className="btn btn-primary auth-submit"
            type="submit"
            disabled={busy || !configured}
          >
            {busy ? 'Please wait…' : submitLabel}
          </button>
        </form>

        {mode !== 'recovery' && oauthProviders.length > 0 && (
          <div className="auth-oauth">
            <div className="auth-divider">
              <span>or continue with</span>
            </div>
            <div className="auth-provider-list">
              {oauthProviders.map((provider) => (
                <button
                  className="btn btn-secondary auth-submit"
                  key={provider}
                  type="button"
                  disabled={busy || !configured}
                  onClick={() => void handleOAuth(provider)}
                >
                  Continue with {getProviderLabel(provider)}
                </button>
              ))}
            </div>
          </div>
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

        {mode === 'recovery' ? (
          <button className="auth-inline-link" type="button" onClick={() => selectMode('sign-in')}>
            Back to sign in
          </button>
        ) : (
          <Link className="auth-guest-link" href="/">
            Continue as guest — browse public content
          </Link>
        )}

        {oauthProviders.length === 0 && mode !== 'recovery' && (
          <p className="auth-provider-hint">
            Social sign-in options appear when a provider is configured in Supabase and listed in
            the deployment environment.
          </p>
        )}
      </section>
    </main>
  );
}
