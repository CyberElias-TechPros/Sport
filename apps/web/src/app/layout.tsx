import type { Metadata } from 'next';
import './globals.css';
import { SiteShell } from './site-shell';

export const metadata: Metadata = {
  title: 'Sporteefied — Every Sport. Every Story. Every Fan.',
  description:
    'Sporteefied is a global multi-sport media and fan-community platform. Follow sports, stories, and conversations in one place.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
