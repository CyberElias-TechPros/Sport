'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Prefs = { email_enabled: boolean; push_enabled: boolean; product_updates: boolean; followed_events: boolean };

export default function AccountPage() {
  const [me, setMe] = useState<{ email: string; displayName: string | null } | null>(null);
  const [prefs, setPrefs] = useState<Prefs>({ email_enabled: false, push_enabled: false, product_updates: true, followed_events: true });
  const [follows, setFollows] = useState<Array<{ entity_type: string; entity_id: string }>>([]);
  const [bookmarks, setBookmarks] = useState<Array<{ entity_type: string; entity_id: string }>>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
        const meBody = (await meRes.json()) as { data: { email: string; displayName: string | null } | null };
        if (cancelled) return;
        setMe(meBody.data);
        if (meBody.data) {
          const [pRes, fRes, bRes] = await Promise.all([
            fetch('/api/me/preferences', { cache: 'no-store' }),
            fetch('/api/me/follows', { cache: 'no-store' }),
            fetch('/api/me/bookmarks', { cache: 'no-store' }),
          ]);
          const p = (await pRes.json()) as { data?: Prefs };
          const f = (await fRes.json()) as { data?: Array<{ entity_type: string; entity_id: string }> };
          const b = (await bRes.json()) as { data?: Array<{ entity_type: string; entity_id: string }> };
          if (!cancelled) {
            if (p.data) setPrefs(p.data);
            setFollows(Array.isArray(f.data) ? f.data : []);
            setBookmarks(Array.isArray(b.data) ? b.data : []);
          }
        }
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  async function savePrefs(e: React.FormEvent) {
    e.preventDefault();
    setMsg(''); setErr('');
    const r = await fetch('/api/me/preferences', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(prefs) });
    if (!r.ok) { setErr('Could not save preferences.'); return; }
    setMsg('Preferences saved.');
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.assign('/');
    }
  }

  if (!loaded) return <main className="page-container content-page"><p>Loading…</p></main>;

  if (!me) {
    return (
      <main className="page-container content-page">
        <header className="page-intro">
          <p className="eyebrow">ACCOUNT</p>
          <h1>Sign in to Sporteefied</h1>
          <p>Manage your follows, bookmarks, and notification preferences.</p>
        </header>
        <Link className="btn btn-primary" href="/auth?next=/account">Sign in</Link>
      </main>
    );
  }

  return (
    <main className="page-container content-page">
      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">ACCOUNT</p>
          <h1>Your account</h1>
          <p>{me.displayName ? `${me.displayName} · ` : ''}{me.email}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => void signOut()} disabled={signingOut}>
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </header>

      <section className="page-panel" style={{ padding: 16, marginBottom: 16 }}>
        <h2>Notification preferences</h2>
        <form onSubmit={savePrefs} style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
          <label><input type="checkbox" checked={prefs.product_updates} onChange={(e) => setPrefs({ ...prefs, product_updates: e.target.checked })} /> Product updates</label>
          <label><input type="checkbox" checked={prefs.followed_events} onChange={(e) => setPrefs({ ...prefs, followed_events: e.target.checked })} /> Followed events</label>
          <label><input type="checkbox" checked={prefs.email_enabled} onChange={(e) => setPrefs({ ...prefs, email_enabled: e.target.checked })} /> Email notifications (requires email provider)</label>
          <label><input type="checkbox" checked={prefs.push_enabled} onChange={(e) => setPrefs({ ...prefs, push_enabled: e.target.checked })} /> Push notifications (requires push provider)</label>
          <button className="btn btn-primary" type="submit">Save preferences</button>
        </form>
        {msg && <p className="auth-message" role="status">{msg}</p>}
        {err && <p className="auth-error" role="alert">{err}</p>}
      </section>

      <section className="page-panel" style={{ padding: 16, marginBottom: 16 }}>
        <h2>Following</h2>
        {follows.length === 0 ? <p style={{ opacity: 0.8 }}>You are not following anything yet.</p> : (
          <ul>{follows.map((f, i) => <li key={i}>{f.entity_type}: {f.entity_id}</li>)}</ul>
        )}
      </section>

      <section className="page-panel" style={{ padding: 16 }}>
        <h2>Bookmarks</h2>
        {bookmarks.length === 0 ? <p style={{ opacity: 0.8 }}>No bookmarks yet.</p> : (
          <ul>{bookmarks.map((b, i) => <li key={i}>{b.entity_type}: {b.entity_id}</li>)}</ul>
        )}
      </section>
    </main>
  );
}
