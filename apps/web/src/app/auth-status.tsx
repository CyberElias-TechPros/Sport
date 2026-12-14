'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export function AuthStatus() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!configured) return;

    const supabase = createSupabaseBrowserClient();
    void supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
    });

    return () => data.subscription.unsubscribe();
  }, [configured]);

  async function signOut() {
    if (!configured) return;
    setBusy(true);
    setError('');
    try {
      const { error: signOutError } = await createSupabaseBrowserClient().auth.signOut();
      if (signOutError) throw signOutError;
      setEmail(null);
    } catch {
      setError('Sign-out did not complete. Try again.');
    } finally {
      setBusy(false);
    }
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
