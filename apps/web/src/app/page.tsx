import { ApiStatus } from './api-status';

const pillars = [
  {
    label: 'Media',
    title: 'Sports news & stories',
    description:
      'Headlines, reports, analysis, and editorial coverage across every sport — with source attribution and link-out to original publishers.',
  },
  {
    label: 'Live',
    title: 'Scores & events',
    description:
      'Fixtures, live scores, results, standings, and match details where verified data is available, with clear freshness and provenance.',
  },
  {
    label: 'Community',
    title: 'Fans & conversations',
    description:
      'Sport and team communities for discussions, polls, and fan voice — built with moderation and safety from day one.',
  },
  {
    label: 'Personal',
    title: 'Follow what you love',
    description:
      'Follow sports, teams, players, and competitions to build a feed that feels like your world of sports.',
  },
];

const navItems = ['News', 'Live', 'Sports', 'Communities', 'Search'];

export default function HomePage() {
  return (
    <>
      <header className="nav">
        <div className="brand">
          <div className="brand-mark">
            Sportee<span>fied</span>
          </div>
          <div className="tagline">Every Sport. Every Story. Every Fan.</div>
        </div>
        <nav className="nav-links" aria-label="Primary">
          {navItems.map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`}>
              {item}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow">Global sports media & fan community</div>
          <h1>Every game. Every fan. Every conversation.</h1>
          <p>
            Sporteefied brings sports news, live action, statistics, and fan communities into one
            place. Follow the sports you care about, discover what&apos;s happening everywhere else,
            and join the conversation.
          </p>
          <div className="cta-row">
            <a className="btn btn-primary" href="#news">
              Explore Sporteefied
            </a>
            <a className="btn btn-secondary" href="https://github.com/CyberElias-TechPros/Sport">
              Project repository
            </a>
          </div>

          <div className="grid" aria-label="Product pillars">
            {pillars.map((pillar) => (
              <article className="card" key={pillar.title}>
                <div className="pill">{pillar.label}</div>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </article>
            ))}
          </div>

          <div className="status-bar" role="status" aria-label="Foundation status">
            <strong>Foundation status:</strong> Phase 0 approved. P1 engineering foundation in
            progress. <span className="status-ok">Web app shell running.</span> Data sources will be
            connected only after rights/licence verification ($0-compliant, link-out first).
          </div>
          <ApiStatus />
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>© 2026 Sporteefied. All rights reserved.</div>
          <div>Built for fans. Source attribution &amp; original links for external content.</div>
        </div>
      </footer>
    </>
  );
}
