'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page-container content-page">
      <section className="page-panel" style={{ padding: 32, textAlign: 'center' }}>
        <p className="eyebrow">SOMETHING WENT WRONG</p>
        <h1 style={{ marginTop: 8 }}>We couldn’t load this page</h1>
        <p style={{ marginTop: 12, opacity: 0.85 }}>Please try again. If the problem continues, it may be a temporary service issue.</p>
        <div style={{ marginTop: 20 }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>Try again</button>
        </div>
      </section>
    </main>
  );
}
