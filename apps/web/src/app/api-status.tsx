'use client';

import { useEffect, useState } from 'react';

type Health = { status: string; service: string; version: string; timestamp: string };
type SportsResponse = {
  data: Array<{ slug: string; name: string; category: string }>;
  source?: 'express-api' | 'sample';
};

export function ApiStatus() {
  const [health, setHealth] = useState<Health | null>(null);
  const [sportsCount, setSportsCount] = useState<number | null>(null);
  const [source, setSource] = useState<SportsResponse['source']>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [healthRes, sportsRes] = await Promise.all([
          fetch('/api/health'),
          fetch('/api/v1/sports'),
        ]);
        if (!healthRes.ok) throw new Error(`Health HTTP ${healthRes.status}`);
        if (!sportsRes.ok) throw new Error(`Sports HTTP ${sportsRes.status}`);
        const healthBody = (await healthRes.json()) as Health;
        const sportsBody = (await sportsRes.json()) as SportsResponse;
        if (!cancelled) {
          setHealth(healthBody);
          setSportsCount(sportsBody.data.length);
          setSource(sportsBody.source ?? 'express-api');
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'API unavailable');
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="status-bar" style={{ marginTop: 16 }}>
      <strong>Web API status:</strong>{' '}
      {health ? (
        <>
          <span className="status-ok">{health.status}</span> — {health.service} v{health.version} ·{' '}
          {sportsCount ?? 0} sports loaded ({source === 'sample' ? 'sample data' : 'API scaffold'})
        </>
      ) : error ? (
        <>
          <span style={{ color: '#ffb454', fontWeight: 700 }}>not connected</span> — {error}
        </>
      ) : (
        <span style={{ color: '#a7b3c2' }}>checking the same-origin API…</span>
      )}
    </div>
  );
}
