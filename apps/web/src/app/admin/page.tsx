'use client';

import { useEffect, useState } from 'react';
import { DataState } from '../data-state';

type Provider = { key: string; name: string; kind: string; enabled: boolean; rightsVerified: boolean; note: string };

type RunResult = Record<string, unknown>;
type Report = { id: string; entity_type: string; entity_id: string; reason: string; details: string | null; status: string; created_at: string };
type IngestionRun = { id: string; action: string; metadata: unknown; created_at: string };

export default function AdminPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'forbidden' | 'error'>('loading');
  const [running, setRunning] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [runs, setRuns] = useState<IngestionRun[]>([]);
  const [emailMsg, setEmailMsg] = useState<string | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);
  const [articleTitle, setArticleTitle] = useState('');
  const [articleSummary, setArticleSummary] = useState('');
  const [articleBody, setArticleBody] = useState('');
  const [articleImage, setArticleImage] = useState('');
  const [articleSourceName, setArticleSourceName] = useState('Sporteefied Editorial');
  const [articleStatus, setArticleStatus] = useState<'draft' | 'published'>('published');
  const [articleMsg, setArticleMsg] = useState<string | null>(null);
  const [articleBusy, setArticleBusy] = useState(false);

  async function loadReports() {
    try {
      const res = await fetch('/api/v1/admin/reports', { cache: 'no-store' });
      if (!res.ok) return;
      const body = (await res.json()) as { data?: Report[] };
      setReports(Array.isArray(body.data) ? body.data : []);
    } catch { /* ignore */ }
  }

  async function loadRuns() {
    try {
      const res = await fetch('/api/v1/admin/ingestion/runs', { cache: 'no-store' });
      if (!res.ok) return;
      const body = (await res.json()) as { data?: IngestionRun[] };
      setRuns(Array.isArray(body.data) ? body.data : []);
    } catch { /* ignore */ }
  }

  async function loadProviders() {
    setStatus('loading');
    setError(null);
    try {
      const res = await fetch('/api/v1/admin/ingestion/providers', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) { setStatus('forbidden'); return; }
      const body = (await res.json()) as { data?: Provider[]; error?: { message?: string } };
      if (!res.ok) throw new Error(body.error?.message ?? `HTTP ${res.status}`);
      setProviders(Array.isArray(body.data) ? body.data : []);
      setStatus('ready');
      void loadReports();
      void loadRuns();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load providers');
      setStatus('error');
    }
  }

  useEffect(() => { void loadProviders(); }, []);

  async function run(kind: string) {
    setRunning(kind);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/v1/admin/ingestion/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind }),
      });
      const body = (await res.json()) as { data?: RunResult; error?: { message?: string } };
      if (!res.ok) throw new Error(body.error?.message ?? `HTTP ${res.status}`);
      setResult(body.data ?? {});
      void loadRuns();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ingestion failed');
    } finally {
      setRunning(null);
    }
  }

  async function setReportStatus(id: string, reportStatus: string) {
    try {
      const res = await fetch('/api/v1/admin/reports', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, status: reportStatus }),
      });
      if (!res.ok) return;
      void loadReports();
    } catch { /* ignore */ }
  }

  async function sendTestEmail() {
    setEmailBusy(true);
    setEmailMsg(null);
    try {
      const res = await fetch('/api/v1/admin/email-test', { method: 'POST' });
      const body = (await res.json().catch(() => ({}))) as { message?: string; error?: { message?: string } | string };
      if (!res.ok) {
        const msg = typeof body.error === 'string' ? body.error : body.error?.message;
        setEmailMsg(msg || `Email test failed (HTTP ${res.status}).`);
        return;
      }
      setEmailMsg(body.message || 'Test email sent.');
    } catch (e) {
      setEmailMsg(e instanceof Error ? e.message : 'Email test failed.');
    } finally {
      setEmailBusy(false);
    }
  }

  async function createEditorialArticle(e: React.FormEvent) {
    e.preventDefault();
    setArticleBusy(true);
    setArticleMsg(null);
    try {
      const res = await fetch('/api/v1/admin/articles', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title: articleTitle,
          summary: articleSummary,
          body: articleBody,
          imageUrl: articleImage,
          sourceName: articleSourceName,
          status: articleStatus,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { data?: { slug?: string }; error?: { message?: string } };
      if (!res.ok) {
        setArticleMsg(body.error?.message || `Failed to create article (HTTP ${res.status}).`);
        return;
      }
      const slug = body.data?.slug;
      setArticleMsg(slug ? `Article ${articleStatus}: /news/${slug}` : 'Article created.');
      setArticleTitle('');
      setArticleSummary('');
      setArticleBody('');
      setArticleImage('');
    } catch (err) {
      setArticleMsg(err instanceof Error ? err.message : 'Failed to create article.');
    } finally {
      setArticleBusy(false);
    }
  }

  async function seedStarterEditorial() {
    setArticleBusy(true);
    setArticleMsg(null);
    const starter = [
      {
        title: 'Welcome to Sporteefied: Every Sport. Every Story. Every Fan.',
        summary: 'Sporteefied brings live scores, trusted sports headlines, and original editorial together in one place built for fans.',
        body: `Sporteefied is built for fans who want sports to feel alive, clear, and connected.

On Sporteefied, you can follow the latest headlines from trusted publishers, track fixtures and scores across sports, and read original Sporteefied editorial in one clean experience.

How Sporteefied works
Sporteefied combines three things: real sports data, curated news, and fan community.

Live scores and fixtures are powered by configured sports data providers. News headlines are collected from trusted RSS and news sources with source attribution and a direct link to the original publisher. Sporteefied editorial stories are published directly by our desk for full on-platform reading.

Our content promise
When a story comes from an external publisher, Sporteefied shows the headline, summary, and source, then links you to the full report at the original outlet. When a story is published by Sporteefied, you can read the full article right here.

What to do next
Explore the Newsroom for the latest headlines. Visit Live and Fixtures for upcoming matches and results. Join Communities to talk with other fans. Follow the sports you care about and make Sporteefied your home for the game.`,
        imageUrl: '',
        sourceName: 'Sporteefied Editorial',
        status: 'published',
      },
      {
        title: 'How to use Sporteefied on matchday',
        summary: 'A quick guide to following live action, catching the biggest headlines, and joining the conversation on Sporteefied.',
        body: `Matchday moves fast. Sporteefied is designed to keep you close to the action without the noise.

Start with Live
The Live page shows events that are in progress or recently updated. When provider data is available, you can see scores, status, and key matchup details.

Check Fixtures before kickoff
Use Fixtures to see what is coming up across leagues and sports. Open any event for matchup details, timing, and status.

Read the Newsroom
The Newsroom brings together trusted headlines from major sports publishers and Google News feeds. Each external story includes attribution and a link to the original source so you can read the full report where it was published.

Follow your sports
Use Sports pages to focus on the competitions and games you care about most. As Sporteefied grows, your follows and preferences will shape a more personal feed.

Join the conversation
Communities are where fans react, debate, and celebrate together. Keep it respectful, keep it passionate, and bring your perspective.`,
        imageUrl: '',
        sourceName: 'Sporteefied Editorial',
        status: 'published',
      },
      {
        title: 'The Sporteefied editorial standard',
        summary: 'How Sporteefied handles sources, attribution, and original reporting as we grow into a global sports destination.',
        body: `Trust matters in sports media. Sporteefied is built around a simple standard: be clear about where information comes from.

Source attribution
External headlines and summaries shown on Sporteefied are credited to their publishers. We link to the original article so readers can access the full report at the source.

Original Sporteefied content
When Sporteefied publishes an editorial article, the full story is available on-platform. These stories are labeled as Sporteefied Editorial.

Live data
Scores, schedules, and event details are factual data provided by configured sources. We show status and timing clearly, and we avoid presenting unavailable data as if it is confirmed.

Community standards
Fans make sports better. We expect respectful conversation, honest debate, and zero tolerance for abuse or misinformation.

Sporteefied is growing. As we add more sources, sports, and editorial coverage, this standard stays the same: every story should be easy to trust.`,
        imageUrl: '',
        sourceName: 'Sporteefied Editorial',
        status: 'published',
      },
    ];
    let created = 0;
    for (const item of starter) {
      const res = await fetch('/api/v1/admin/articles', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (res.ok) created++;
    }
    setArticleMsg(created > 0 ? `Published ${created} starter editorial articles.` : 'No starter articles were created (they may already exist or the request failed).');
  }

  return (
    <main className="page-container content-page">
      <header className="page-intro">
        <p className="eyebrow">OPERATIONS</p>
        <h1>Admin</h1>
        <p>Manage ingestion providers and operational checks. Admin role required.</p>
      </header>

      {status === 'loading' && <DataState title="Checking admin access" description="Verifying your session and loading providers." />}
      {status === 'forbidden' && (
        <DataState
          title="Admin access required"
          description="Sign in with an admin-configured account (ADMIN_EMAILS). If you just registered with the admin email, sign out and back in to refresh the session."
          tone="warning"
        />
      )}
      {status === 'error' && <DataState title="Could not load admin data" description={error ?? 'Unknown error'} tone="warning" />}

      {status === 'ready' && (
        <>
          <section className="page-panel" aria-label="Ingestion providers">
            <div className="section-heading">
              <div>
                <p className="eyebrow">INGESTION</p>
                <h2>Providers</h2>
              </div>
              <button type="button" className="event-sport-filter is-active" onClick={() => void loadProviders()} disabled={running !== null}>
                Refresh
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
              {providers.map((p) => (
                <div key={p.key} className="page-panel" style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <strong>{p.name}</strong> <span style={{ opacity: 0.7 }}>({p.key})</span>
                    </div>
                    <span className={`status-pill ${p.enabled ? 'status-pill--positive' : 'status-pill--warning'}`}>{p.enabled ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  <p style={{ margin: '8px 0 0', opacity: 0.85 }}>{p.note}</p>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <button type="button" className="event-sport-filter is-active" disabled={running !== null} onClick={() => void run('all-free')}>
                {running === 'all-free' ? 'Running…' : 'Run all free ingestion (RSS + ESPN news + Reddit + scores)'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('rss-news')}>
                {running === 'rss-news' ? 'Running…' : 'Run RSS news'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('espn-news')}>
                {running === 'espn-news' ? 'Running…' : 'Run ESPN news'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('reddit-news')}>
                {running === 'reddit-news' ? 'Running…' : 'Run Reddit news'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('espn-sports')}>
                {running === 'espn-sports' ? 'Running…' : 'Run ESPN scores/fixtures'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('match-reports')}>
                {running === 'match-reports' ? 'Running…' : 'Generate match reports (factual)'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('mock-sports')}>
                {running === 'mock-sports' ? 'Running…' : 'Run mock sports (demo)'}
              </button>
            </div>
            <p style={{ marginTop: 10, fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
              Sources (all keyless/public, attribution kept, no full-article copying): 95 RSS/Google News feeds, 18 ESPN news JSON endpoints, 15 curated Reddit sport communities (link posts only), 28 ESPN scoreboard leagues. External items are stored as headline/summary/link-out only. Match reports are generated as Sporteefied-owned factual summaries from synced event data (no fabricated play-by-play).
            </p>

            {error && <p style={{ marginTop: 12, color: '#ffb4b4' }}>Error: {error}</p>}
            {result && (
              <pre style={{ marginTop: 12, padding: 12, overflow: 'auto', background: 'rgba(0,0,0,0.25)', borderRadius: 8, fontSize: 12 }}>
                {JSON.stringify(result, null, 2)}
              </pre>
            )}
          </section>

          <section className="page-panel" aria-label="Editorial article composer" style={{ marginTop: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">EDITORIAL CMS</p>
                <h2>Publish a Sporteefied article</h2>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="status-pill status-pill--positive">First-party content</span>
                <button type="button" className="btn btn-secondary" disabled={articleBusy} onClick={() => void seedStarterEditorial()}>
                  {articleBusy ? 'Working…' : 'Publish starter editorial pack'}
                </button>
              </div>
            </div>
            <p style={{ marginTop: 8, opacity: 0.85, lineHeight: 1.7 }}>
              Publish original Sporteefied stories here (match reports, analysis, previews, community updates). This is full on-platform content you own. External RSS/news items remain headline + summary + source link-out.
            </p>
            <form onSubmit={createEditorialArticle} style={{ display: 'grid', gap: 12, marginTop: 14 }}>
              <label className="form-field">
                <span className="form-field__label">Title *</span>
                <input value={articleTitle} onChange={(e) => setArticleTitle(e.target.value)} required placeholder="Match report: ..." />
              </label>
              <label className="form-field">
                <span className="form-field__label">Summary / dek</span>
                <textarea value={articleSummary} onChange={(e) => setArticleSummary(e.target.value)} rows={3} placeholder="A short summary shown on cards and at the top of the article." />
              </label>
              <label className="form-field">
                <span className="form-field__label">Full article body</span>
                <textarea value={articleBody} onChange={(e) => setArticleBody(e.target.value)} rows={14} placeholder="Write the full Sporteefied article here. Use blank lines between paragraphs." />
              </label>
              <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                <label className="form-field">
                  <span className="form-field__label">Image URL (optional)</span>
                  <input value={articleImage} onChange={(e) => setArticleImage(e.target.value)} placeholder="https://..." />
                </label>
                <label className="form-field">
                  <span className="form-field__label">Author / source label</span>
                  <input value={articleSourceName} onChange={(e) => setArticleSourceName(e.target.value)} placeholder="Sporteefied Editorial" />
                </label>
                <label className="form-field">
                  <span className="form-field__label">Status</span>
                  <select value={articleStatus} onChange={(e) => setArticleStatus(e.target.value as 'draft' | 'published')}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </label>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary" disabled={articleBusy}>
                  {articleBusy ? 'Publishing…' : articleStatus === 'published' ? 'Publish article' : 'Save draft'}
                </button>
                {articleMsg ? <span className="auth-message">{articleMsg}</span> : null}
              </div>
            </form>
          </section>

          <section className="page-panel" aria-label="Email" style={{ marginTop: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">EMAIL (BREVO)</p>
                <h2>Email delivery</h2>
              </div>
              <span className="status-pill status-pill--positive">Configured via env</span>
            </div>
            <p style={{ marginTop: 8, opacity: 0.85 }}>Brevo is used for password reset emails (and future notifications). Send a test to your admin account email.</p>
            <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="event-sport-filter is-active" disabled={emailBusy} onClick={() => void sendTestEmail()}>
                {emailBusy ? 'Sending…' : 'Send test email'}
              </button>
              {emailMsg ? <span className="auth-message">{emailMsg}</span> : null}
            </div>
          </section>

          <section className="page-panel" aria-label="Reports" style={{ marginTop: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">MODERATION</p>
                <h2>Reports</h2>
              </div>
              <button type="button" className="event-sport-filter" onClick={() => void loadReports()}>Refresh</button>
            </div>
            {reports.length === 0 ? (
              <p style={{ marginTop: 8, opacity: 0.8 }}>No reports.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
                {reports.map((r) => (
                  <div key={r.id} className="page-panel" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{r.entity_type}: {r.entity_id}</strong>
                      <span className="status-pill">{r.status}</span>
                    </div>
                    <p style={{ margin: '6px 0' }}>{r.reason}</p>
                    {r.details ? <p style={{ margin: '0 0 8px', opacity: 0.8 }}>{r.details}</p> : null}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {['reviewing','resolved','dismissed'].map((s) => (
                        <button key={s} type="button" className="event-sport-filter" onClick={() => void setReportStatus(r.id, s)}>{s}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="page-panel" aria-label="Recent ingestion runs" style={{ marginTop: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">INGESTION HISTORY</p>
                <h2>Recent runs</h2>
              </div>
              <button type="button" className="event-sport-filter" onClick={() => void loadRuns()}>Refresh</button>
            </div>
            {runs.length === 0 ? (
              <p style={{ marginTop: 8, opacity: 0.8 }}>No ingestion runs logged yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
                {runs.map((r) => (
                  <div key={r.id} className="page-panel" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{r.action}</strong>
                      <span style={{ opacity: 0.8, fontSize: 13 }}>{new Date(r.created_at).toLocaleString()}</span>
                    </div>
                    <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap', fontSize: 12, opacity: 0.85 }}>{JSON.stringify(r.metadata)}</pre>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="page-panel" aria-label="Ops notes" style={{ marginTop: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">NOTES</p>
                <h2>Operational notes</h2>
              </div>
            </div>
            <ul style={{ marginTop: 8, lineHeight: 1.7 }}>
              <li><strong>RSS/Google News ingestion:</strong> pulls headlines + short summaries + source links from 80+ configured free feeds (BBC, Sky, Guardian, ESPN, Yahoo, CBS, and Google News topic/league feeds). Full third-party articles are never copied; every external story links to the original publisher.</li>
              <li><strong>ESPN scoreboard ingestion:</strong> pulls factual schedules/scores from keyless public ESPN scoreboard endpoints (NFL, NBA, MLB, NHL, top soccer leagues, F1, tennis, golf, UFC, NCAA). Attribution is stored in event metadata.</li>
              <li><strong>Editorial CMS:</strong> publish original full-length Sporteefied articles above. This is the right place for on-platform stories you own.</li>
              <li>Vercel Cron calls <code>/api/cron/ingest-rss</code> daily (requires <code>CRON_SECRET</code>). You can also run ingestion manually here any time.</li>
              <li>Real licensed providers / push / OAuth remain config-gated until keys are added.</li>
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
