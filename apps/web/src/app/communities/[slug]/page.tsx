'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DataState } from '../../data-state';

type Community = {
  id: string; slug: string; name: string; description: string | null; sportSlug: string | null;
  visibility: string; memberCount: number; isMember: boolean; isOwner: boolean;
};
type Post = { id: string; title: string | null; body: string; createdAt: string; authorName: string };

export default function CommunityDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [body, setBody] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function load() {
    setError('');
    try {
      const [cRes, pRes] = await Promise.all([
        fetch(`/api/v1/communities/${encodeURIComponent(slug)}`, { cache: 'no-store' }),
        fetch(`/api/v1/communities/${encodeURIComponent(slug)}/posts`, { cache: 'no-store' }),
      ]);
      const cBody = (await cRes.json()) as { data?: Community; error?: { message?: string } };
      const pBody = (await pRes.json()) as { data?: Post[] };
      if (!cRes.ok) { setError(cBody.error?.message ?? 'Community not found.'); setCommunity(null); }
      else setCommunity(cBody.data ?? null);
      setPosts(Array.isArray(pBody.data) ? pBody.data : []);
    } catch {
      setError('Could not load community.');
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => { void load(); }, [slug]);

  async function toggleJoin() {
    if (!community) return;
    setBusy(true); setMsg('');
    try {
      const method = community.isMember ? 'DELETE' : 'POST';
      const res = await fetch(`/api/v1/communities/${encodeURIComponent(slug)}/join`, { method });
      if (res.status === 401) { setMsg('Sign in to join communities.'); return; }
      if (!res.ok) { const b = (await res.json().catch(() => ({}))) as { error?: string; message?: string }; setMsg(b.error || b.message || 'Action failed.'); return; }
      await load();
    } finally { setBusy(false); }
  }

  async function submitPost(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      const res = await fetch(`/api/v1/communities/${encodeURIComponent(slug)}/posts`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title: title.trim() || undefined, body }),
      });
      const b = (await res.json().catch(() => ({}))) as { error?: { message?: string } | string };
      if (!res.ok) {
        const m = typeof b.error === 'string' ? b.error : b.error?.message;
        setMsg(m || 'Could not post. Sign in and join the community first.');
        return;
      }
      setTitle(''); setBody(''); setMsg('Post published.');
      await load();
    } finally { setBusy(false); }
  }

  if (!loaded) return <main className="page-container content-page"><DataState title="Loading community" description="Fetching community details." /></main>;
  if (error || !community) {
    return (
      <main className="page-container content-page">
        <DataState title="Community unavailable" description={error || 'This community was not found.'} tone="warning" />
        <Link className="text-link" href="/communities">Back to communities <span aria-hidden="true">→</span></Link>
      </main>
    );
  }

  return (
    <main className="page-container content-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/communities">Communities</Link>
        <span aria-hidden="true">/</span>
        <span>{community.name}</span>
      </nav>

      <header className="page-intro page-intro--spread">
        <div>
          <p className="eyebrow">FAN COMMUNITY{community.sportSlug ? ` · ${community.sportSlug}` : ''}</p>
          <h1>{community.name}</h1>
          <p>{community.description || 'A Sporteefied fan community.'}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="status-pill">{community.memberCount} members</span>
          <button type="button" className="btn btn-primary" onClick={() => void toggleJoin()} disabled={busy}>
            {community.isMember ? 'Leave' : 'Join'}
          </button>
        </div>
      </header>

      <section className="page-panel" aria-label="Create post" style={{ padding: 16, marginBottom: 16 }}>
        <p className="eyebrow">POST</p>
        <h2 style={{ marginTop: 0 }}>Start a conversation</h2>
        {community.isMember ? (
          <form onSubmit={submitPost} style={{ display: 'grid', gap: 10, maxWidth: 700 }}>
            <label htmlFor="post-title">Title (optional)</label>
            <input id="post-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
            <label htmlFor="post-body">Message</label>
            <textarea id="post-body" value={body} onChange={(e) => setBody(e.target.value)} required maxLength={5000} rows={4} />
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Posting…' : 'Post'}</button>
          </form>
        ) : (
          <p style={{ opacity: 0.85 }}>Join this community to post. <Link className="text-link" href="/auth">Sign in</Link> if needed.</p>
        )}
        {msg && <p className="auth-message" role="status" style={{ marginTop: 10 }}>{msg}</p>}
      </section>

      <section className="page-panel" aria-label="Posts" style={{ padding: 16 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">COMMUNITY FEED</p>
            <h2>Latest posts</h2>
          </div>
          <span className="status-pill">{posts.length} posts</span>
        </div>
        {posts.length === 0 && <DataState title="No posts yet" description="Be the first to start a conversation in this community." />}
        {posts.length > 0 && (
          <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
            {posts.map((p) => (
              <article key={p.id} className="page-panel" style={{ padding: 14 }}>
                {p.title && <h3 style={{ marginTop: 0, marginBottom: 6 }}>{p.title}</h3>}
                <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{p.body}</p>
                <p className="provenance-line" style={{ marginTop: 10, marginBottom: 0 }}>
                  {p.authorName} · {new Date(p.createdAt).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
