import Link from 'next/link';
import { SiteNav } from './site-nav';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <div id="main-content" className="site-content" tabIndex={-1}>{children}</div>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <p>Sporteefied · Every Sport. Every Story. Every Fan.</p>
          <nav aria-label="Footer links">
            <Link href="/about">About</Link>
            <Link href="/news">News</Link>
            <Link href="/sports">Sports</Link>
            <Link href="/communities">Communities</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/account">Account</Link>
            <Link href="/admin">Admin</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
