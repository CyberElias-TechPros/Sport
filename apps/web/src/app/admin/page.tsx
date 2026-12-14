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
                {running === 'all-free' ? 'Running…' : 'Run all free ingestion (RSS + ESPN)'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('rss-news')}>
                {running === 'rss-news' ? 'Running…' : 'Run RSS news'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('espn-sports')}>
                {running === 'espn-sports' ? 'Running…' : 'Run ESPN sports'}
              </button>
              <button type="button" className="event-sport-filter" disabled={running !== null} onClick={() => void run('mock-sports')}>
                {running === 'mock-sports' ? 'Running…' : 'Run mock sports (demo)'}
              </button>
            </div>

            {error && <p style={{ marginTop: 12, color: '#ffb4b4' }}>Error: {error}</p>}
            {result && (
              <pre style={{ marginTop: 12, padding: 12, overflow: 'auto', background: 'rgba(0,0,0,0.25)', borderRadius: 8, fontSize: 12 }}>
                {JSON.stringify(result, null, 2)}
              </pre>
            )}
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
              <li>RSS news ingestion uses README-curated free feeds (headlines/summaries + link-back only).</li>
              <li>ESPN scoreboard ingestion uses keyless public endpoints for factual scores/schedules; attribution is stored in event metadata.</li>
              <li>Vercel Cron calls <code>/api/cron/ingest-rss</code> daily (requires <code>CRON_SECRET</code> in production).</li>
              <li>Real licensed providers / email / push / OAuth remain config-gated until keys are added.</li>
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
