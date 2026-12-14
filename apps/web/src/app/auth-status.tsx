'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type MeResponse = { data: { id: string; email: string; displayName: string | null } | null };

export function AuthStatus() {
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json() as Promise<MeResponse>)
      .then((body) => {
        if (!cancelled) setEmail(body.data?.email ?? null);
      })
      .catch(() => {
        if (!cancelled) setEmail(null);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error('logout failed');
      setEmail(null);
      window.location.assign('/');
    } catch {
      setError('Sign-out did not complete. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) {
    return <span className="nav-auth" aria-hidden="true">…</span>;
  }

  if (!email) {
    return (
      <Link className="nav-auth" href="/auth">
        Sign in
      </Link>
    );
  }

  return (
    <div className="nav-account">
      <span className="nav-account-email" title={email}>
        {email}
      </span>
      <button className="nav-auth" type="button" onClick={() => void signOut()} disabled={busy}>
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
      {error && (
        <span className="nav-auth-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
