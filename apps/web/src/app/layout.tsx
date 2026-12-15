import type { Metadata } from 'next';
import './globals.css';
import { SiteShell } from './site-shell';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Sporteefied — Every Sport. Every Story. Every Fan.',
    template: '%s — Sporteefied',
  },
  description:
    'Sporteefied is a global multi-sport media and fan-community platform. Follow sports, scores, schedules, news, and conversations in one place.',
  openGraph: {
    title: 'Sporteefied',
    description: 'Every Sport. Every Story. Every Fan.',
    url: siteUrl,
    siteName: 'Sporteefied',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sporteefied',
    description: 'Every Sport. Every Story. Every Fan.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="visually-hidden" href="#main-content">Skip to content</a>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
