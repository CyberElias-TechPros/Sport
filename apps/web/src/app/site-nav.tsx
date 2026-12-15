'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthStatus } from './auth-status';

const items = [
  { href: '/news', label: 'News' },
  { href: '/live', label: 'Live Scores', live: true },
  { href: '/fixtures', label: 'Fixtures' },
  { href: '/sports', label: 'Sports' },
  { href: '/communities', label: 'Communities' },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-brand" href="/" aria-label="Sporteefied home">
          <span className="site-brand__mark" aria-hidden="true">S</span>
          <span>Sporteefied</span>
        </Link>

        <nav className="site-nav-links" aria-label="Primary navigation">
          {items.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : item.href === '/live'
                  ? pathname.startsWith('/live') || pathname.startsWith('/scores') || pathname.startsWith('/events/')
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={active ? 'site-nav-link is-active' : 'site-nav-link'}
              >
                {item.live ? <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#ff3b3b', display: 'inline-block', marginRight: 8, flex: '0 0 auto' }} aria-hidden="true" /> : null}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="site-header__actions">
          <form className="site-search" action="/search" role="search">
            <label className="visually-hidden" htmlFor="site-search-input">Search Sporteefied</label>
            <input id="site-search-input" name="q" type="search" placeholder="Search" />
            <button type="submit" aria-label="Search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
          </form>
          <AuthStatus />
        </div>
      </div>
    </header>
  );
}
