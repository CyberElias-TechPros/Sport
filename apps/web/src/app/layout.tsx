import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sportified — Every Sport. Every Story. Every Fan.',
  description:
    'Sportified is a global multi-sport media and fan-community platform. Follow sports, stories, and conversations in one place.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
