'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DataState } from '../data-state';

type Community = { id: string; slug: string; name: string; description: string | null; sportSlug: string | null; memberCount: number };

export default function CommunitiesPage() {
  const [items, setItems] = useState<Community[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const r = await fetch('/api/v1/communities', { cache: 'no-store' });
      const b = (await r.json()) as { data?: Community[] };
      setItems(Array.isArray(b.data) ? b.data : []);
    } catch { setItems([]); } finally { setLoaded(true); }
  }

  useEffect(() => { void load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setErr(''); setMsg(''); setBusy(true);
    try {
      const r = await fetch('/api/v1/communities', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, description }) });
      const b = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) { setErr(b.error || 'Could not create community. Sign in first.'); return; }
      setName(''); setDescription(''); setMsg('Community created.');
      await load();
    } catch { setErr('Could not create community.'); } finally { setBusy(false); }
  }

  return (
    <main className="page-container content-page communities-page">
      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">FAN COMMUNITIES</p>
          <h1>Find your people</h1>
          <p>Public communities for sports fans. Sign in to create or join.</p>
        </div>
        <span className="status-pill">{items.length} communities</span>
      </header>

      <section className="page-panel" aria-label="Communities" style={{ padding: 16, marginBottom: 16 }}>
        {!loaded && <DataState title="Loading communities" description="Fetching communities." tone="neutral" />}
        {loaded && items.length === 0 && (
          <DataState
            eyebrow="COMMUNITIES"
            title="No communities yet"
            description="Be the first to create a public community for your sport."
          />
        )}
        {loaded && items.length > 0 && (
          <div style={{ display: 'grid', gap: 12 }}>
            {items.map((c) => (
              <Link key={c.id} href={`/communities/${c.slug}`} className="page-panel" style={{ display: 'block', padding: 16, textDecoration: 'none', color: 'inherit' }}>
                <h3 style={{ margin: 0 }}>{c.name}</h3>
                {c.description && <p style={{ margin: '8px 0', opacity: 0.85 }}>{c.description}</p>}
                <p className="provenance-line" style={{ margin: 0 }}>{c.memberCount} members{c.sportSlug ? ` · ${c.sportSlug}` : ''}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="page-panel" aria-label="Create community" style={{ padding: 16 }}>
        <p className="eyebrow">CREATE A COMMUNITY</p>
        <h2 style={{ marginTop: 0 }}>Start a fan space</h2>
        <form onSubmit={create} style={{ display: 'grid', gap: 10, maxWidth: 520 }}>
          <label htmlFor="community-name">Community name</label>
          <input id="community-name" value={name} onChange={(e) => setName(e.target.value)} required />
          <label htmlFor="community-desc">Description (optional)</label>
          <input id="community-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create community'}</button>
        </form>
        {msg && <p className="auth-message" role="status">{msg}</p>}
        {err && <p className="auth-error" role="alert">{err}</p>}
        <p style={{ marginTop: 12, opacity: 0.8, fontSize: 14 }}>You need to be signed in. <Link href="/auth">Sign in</Link></p>
      </section>
    </main>
  );
}
