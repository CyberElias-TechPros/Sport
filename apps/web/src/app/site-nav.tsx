'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthStatus } from './auth-status';

const items = [
  { href: '/', label: 'Home' },
  { href: '/news', label: 'News' },
  { href: '/live', label: 'Live' },
  { href: '/scores', label: 'Scores' },
  { href: '/fixtures', label: 'Fixtures' },
  { href: '/sports', label: 'Sports' },
  { href: '/communities', label: 'Communities' },
  { href: '/admin', label: 'Admin' },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-brand" href="/" aria-label="Sporteefied home">
          <span className="site-brand__mark" aria-hidden="true">
            S
          </span>
          <span>Sporteefied</span>
        </Link>

        <nav className="site-nav-links" aria-label="Primary navigation">
          {items.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : item.href === '/live'
                  ? pathname.startsWith('/live') || pathname.startsWith('/events/')
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={active ? 'site-nav-link is-active' : 'site-nav-link'}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="site-header__actions">
          <form className="site-search" action="/search" role="search">
            <label className="visually-hidden" htmlFor="site-search-input">
              Search sports
            </label>
            <input id="site-search-input" name="q" type="search" placeholder="Search sports…" />
            <button type="submit" aria-label="Search">
              ⌕
            </button>
          </form>
          <AuthStatus />
        </div>
      </div>
    </header>
  );
}
