import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Sporteefied',
  description: 'Learn what Sporteefied is, where scores and news come from, and how to follow your favorite sports and communities.',
  alternates: { canonical: '/about' },
};

const faqs = [
  {
    q: 'What is Sporteefied?',
    a: 'Sporteefied is a global multi-sport media and fan-community platform. It brings together live scores, schedules, sports news, and fan communities in one place.',
  },
  {
    q: 'Which sports does Sporteefied cover?',
    a: 'Sporteefied covers football, basketball, cricket, tennis, rugby, American football, baseball, ice hockey, Formula 1, MotoGP, boxing, MMA, athletics, golf, cycling, swimming, esports, and more as the catalog grows.',
  },
  {
    q: 'Where do scores and schedules come from?',
    a: 'Scores and schedules come from configured data providers. Sporteefied uses keyless public sources for factual score/schedule data where available and can connect licensed providers when credentials are configured. Data may be delayed or unavailable.',
  },
  {
    q: 'Where does news come from?',
    a: 'News includes headlines and summaries from verified RSS sources and Sporteefied editorial content. External stories show attribution and link to the original publisher for the full article.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. Public content is available without an account. You can create a free account to follow sports, join communities, post, save bookmarks, and manage notification preferences.',
  },
  {
    q: 'How do I follow a sport or join a community?',
    a: 'Open a sport page and click “Follow sport”, or open a community and click “Join”. You need to be signed in to follow or join.',
  },
  {
    q: 'How do I reset my password?',
    a: 'Go to the sign-in page and click “Forgot password?” You’ll receive a reset link by email if your account exists and email delivery is configured.',
  },
];

export default function AboutPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Sporteefied',
    url: siteUrl,
    description: 'A global multi-sport media and fan-community platform.',
  };

  return (
    <main className="page-container content-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />

      <header className="page-intro">
        <p className="eyebrow">ABOUT</p>
        <h1>Every Sport. Every Story. Every Fan.</h1>
        <p>Sporteefied is a global multi-sport media and fan-community platform built for fans who follow more than one game.</p>
      </header>

      <section className="page-panel" style={{ padding: 20, marginBottom: 16 }}>
        <h2>What you can do on Sporteefied</h2>
        <ul style={{ marginTop: 12, lineHeight: 1.8 }}>
          <li><strong>Follow sports:</strong> browse the sports directory and follow the sports you care about.</li>
          <li><strong>Track events:</strong> see live, upcoming, and completed scores and schedules.</li>
          <li><strong>Read news:</strong> get headlines from verified sources with attribution and original links.</li>
          <li><strong>Join communities:</strong> discuss matches and stories with other fans.</li>
          <li><strong>Personalize:</strong> save follows, bookmarks, and notification preferences.</li>
        </ul>
        <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" href="/sports">Explore sports</Link>
          <Link className="btn btn-secondary" href="/news">Read news</Link>
          <Link className="btn btn-secondary" href="/communities">Join communities</Link>
        </div>
      </section>

      <section className="page-panel" style={{ padding: 20 }} aria-label="Frequently asked questions">
        <p className="eyebrow">FAQ</p>
        <h2 style={{ marginTop: 4 }}>Frequently asked questions</h2>
        <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
          {faqs.map((f) => (
            <details key={f.q} className="page-panel" style={{ padding: 14 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{f.q}</summary>
              <p style={{ marginTop: 10, opacity: 0.9, lineHeight: 1.7 }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
