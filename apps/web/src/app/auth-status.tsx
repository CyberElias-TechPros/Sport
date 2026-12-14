'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type MeResponse = { data: { id: string; email: string; displayName: string | null } | null };

export function AuthStatus() {
  const [user, setUser] = useState<{ email: string; displayName: string | null } | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json() as Promise<MeResponse>)
      .then((body) => {
        if (!cancelled) setUser(body.data ? { email: body.data.email, displayName: body.data.displayName } : null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => { cancelled = true; };
  }, []);

  if (!loaded) {
    return <span className="nav-auth nav-auth--ghost" aria-hidden="true">…</span>;
  }

  if (!user) {
    return <Link className="nav-auth" href="/auth">Sign in</Link>;
  }

  const label = user.displayName?.trim() || user.email.split('@')[0] || 'Account';
  return (
    <Link className="nav-auth nav-auth--signed" href="/account" title={user.email}>
      <span className="nav-auth__dot" aria-hidden="true" />
      <span className="nav-auth__label">{label}</span>
    </Link>
  );
}
