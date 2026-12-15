import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-container content-page">
      <section className="page-panel" style={{ padding: 32, textAlign: 'center' }}>
        <p className="eyebrow">404</p>
        <h1 style={{ marginTop: 8 }}>Page not found</h1>
        <p style={{ marginTop: 12, opacity: 0.85 }}>The page you’re looking for doesn’t exist or has moved.</p>
        <div style={{ marginTop: 20, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" href="/">Go home</Link>
          <Link className="btn btn-secondary" href="/sports">Browse sports</Link>
          <Link className="btn btn-secondary" href="/news">Read news</Link>
        </div>
      </section>
    </main>
  );
}
