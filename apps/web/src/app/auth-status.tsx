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
    return <div className="nav-auth" aria-hidden="true" style={{ width: 72, height: 36 }} />;
  }

  if (!user) {
    return (
      <div className="nav-auth">
        <Link className="nav-auth__link nav-auth__link--primary" href="/auth">Sign in</Link>
      </div>
    );
  }

  const label = user.displayName?.trim() || user.email.split('@')[0] || 'Account';
  const initial = (label[0] || 'S').toUpperCase();
  return (
    <div className="nav-auth">
      <Link className="nav-auth__user" href="/account" title={user.email}>
        <span className="nav-auth__avatar" aria-hidden="true">{initial}</span>
        <span>{label}</span>
      </Link>
    </div>
  );
}
