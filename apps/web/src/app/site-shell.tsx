import Link from 'next/link';
import { SiteNav } from './site-nav';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <div className="site-content">{children}</div>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <p>Sporteefied · Every Sport. Every Story. Every Fan.</p>
          <nav aria-label="Footer links">
            <Link href="/news">News coverage</Link>
            <Link href="/communities">Community status</Link>
            <Link href="/auth">Account access</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
