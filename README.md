# Sport
Sport
Building a free sports app is entirely possible if you mix keyless sports APIs (for scores/stats) with RSS feeds (for news headlines). The main catch is copyright: most free APIs and RSS feeds let you show headlines, short summaries, and links, but republishing full articles or images usually requires a paid license (FIFA, for example, allows editorial use only, and NewsAPI restricts full content on free tiers). With that in mind, here is a massive list of sources you can use to build a 100+ source pipeline.

🛠️ Free Sports APIs (Keyless & No-Credit-Card)

These APIs work instantly or with a free signup, making them perfect for a prototype or a free app.

⚡ Works Instantly – No API Key, No Signup
These sources are the easiest to integrate right now:

· ESPN (Unofficial): 20+ sports, scores and news (can break).
· TheSportsDB: Multi-sport database (40+ sports, test key auto).
· NHL Web API: Official but undocumented, very stable.
· MLB Stats API: Official, undocumented, covers MiLB.
· Jolpica F1 / OpenF1: Formula 1 historical and live telemetry data.
· OpenLigaDB: German football (Bundesliga focus).
· NCAA API: College sports (5 req/s limit).
· SportSRC: Football, basketball, MMA, and streams.
· Lichess & Chess.com: Chess data and puzzles.
· Squiggle: AFL (Australian Football League).
· MotoGP & Formula E: Unofficial feeds (can break).
· NASCAR: Unofficial CDN feeds.
· OpenDota: Dota 2 analytics (60 req/min).
· Sleeper: NFL fantasy data (~1000 req/min).
· EuroLeague: Keyless basketball feeds.
· Football-Data.co.uk: Historical CSV results and odds (25+ leagues).
· sportsdata-mcp: Exposes no-key endpoints for Premier League, La Liga, Serie A, MLB, OpenF1, and Cricket Australia.
· Football-Mania.com: Backend for live scores/fixtures via SportScore (1000+ leagues).
· betbetter: Win probabilities and fair odds for 18 leagues (CC BY 4.0 license, requires attribution).
· ESPN RSS (espn-rss): Auto-generated RSS from the ESPN API for 36 leagues.

🔑 Free Tier (Signup Required, No Credit Card)
These offer generous free quotas for development:

· API-Football: Soccer (960+ leagues) – 100 req/day.
· API-Sports: 9 sports – 100 req/day/sport.
· football-data.org: Soccer (12 leagues) – 10 req/min.
· BallDontLie: NBA, NFL, MLB, NHL – Basic tier.
· PandaScore: Esports (13 titles) – 1000 req/hr.
· API-Tennis: ATP/WTA/ITF – 100 req/day.
· CricketData & Entity Sport: Cricket – 100 req/day / free plan.
· Sportmonks: Soccer – 3000 req/hr.
· SportsDataIO: 9 sports – 1000 req/mo.
· The Odds API: 70+ sports odds – 500 req/mo.
· Fighting Tomatoes (MMA): 200 req/mo.
· Live Golf API: PGA/DP World – free tier.
· iSportsAPI: Football/Basketball (Asia).
· Big Balls Sports Data API: 9 sports – 1,000 req/day (2,000 with GitHub signup).
· SportScore: Football, basketball, cricket, tennis – ~10,000 req/24h per IP.

📰 RSS Feeds for News & Headlines (100+ Sources)

RSS feeds are the standard way to pull headlines and summaries for free. You can combine feeds from major broadcasters and league-specific sites.

🌍 Major General Sports Feeds
These cover multiple sports and are essential for a broad news feed:

· BBC Sport: https://feeds.bbci.co.uk/sport/rss.xml
· Yahoo Sports: https://sports.yahoo.com/rss/ (plus league-specific: /nfl/rss/, /nba/rss/, /soccer/rss/)
· CBS Sports Headlines: https://www.cbssports.com/rss/headlines/
· The Guardian Sport: https://www.theguardian.com/sport/rss
· Sky Sports: https://www.skysports.com/rss/12040 (Football: .../rss/11095)
· Fox Sports: https://www.foxsports.com/rss
· The Athletic: https://www.nytimes.com/athletic/rss/news/
· ESPN (RSS): https://www.espn.com/espn/rss/news (plus /nfl/news, /nba/news, /mlb/news, /nhl/news)
· Bleacher Report, Defector, SB Nation, LA Times Sports, NYT Sports, BuzzFeed Sports.

⚽ League-Specific & Niche Feeds (to build up to 100+)
You can multiply your sources by tapping into league and team feeds. Most major leagues offer RSS at predictable URL patterns:

· NBA: CBS (/rss/headlines/nba/), The Athletic (/athletic/rss/nba/), ESPN (/nba/news), Yahoo (/nba/rss/).
· NFL: CBS (/rss/headlines/nfl/), The Athletic (/athletic/rss/nfl/), ESPN (/nfl/news), Yahoo (/nfl/rss/).
· MLB: CBS (/rss/headlines/mlb/), The Athletic (/athletic/rss/mlb/), ESPN (/mlb/news), MLB.com official RSS.
· NHL: CBS (/rss/headlines/nhl/), The Athletic (/athletic/rss/nhl/), ESPN (/nhl/news).
· Soccer (Football): The Athletic (/athletic/rss/football/), Premier League (/athletic/rss/premier-league/), Sky Sports (specific league IDs), ESPN Soccer.
· College Sports: The Athletic (/athletic/rss/college-football/), NCAA feeds.
· Formula 1: The Athletic F1 feed, plus official F1 RSS.
· RotoBaller: Fantasy player news for NFL, MLB, NBA, MMA, CFB (XML/RSS/JSON).

💡 Pro Tip for Infinite Feeds: Google News RSS
You can generate an RSS feed for any sports query by using Google News. For example: https://news.google.com/rss/search?q=NBA+when:7d&hl=en-US&gl=US&ceid=US:en. This lets you create feeds for specific teams, players, or niche sports instantly. The sports-skills library also explicitly supports Google News queries.

⚠️ Critical: Copyright & Reposting Rules

Before you repost content, you must understand the licensing. "Free API" does not mean "free to republish full articles."

· Headlines & Summaries are Usually Safe: Most news APIs and RSS feeds permit displaying titles, short descriptions, publisher names, authors, and timestamps, provided you link back to the original source. NewsData.io, for instance, explicitly permits these fields while excluding images and full article content from republication.
· Full Text & Images are Restricted: Republishing full articles or images almost always requires a commercial license. FIFA allows text for non-commercial editorial use only with clear attribution, but strictly forbids using their images or logos.
· Data vs. Editorial: Sports data APIs (scores, stats) usually allow display within your app, but you cannot resell the raw feed as a standalone data product. Attribution is a standard requirement for commercial licenses.
· CC BY 4.0 Sources: Some APIs like betbetter and TheSportsDB use Creative Commons licenses, which allow commercial use as long as you give appropriate credit (e.g., "Data provided by Bet Better").

Bottom line for your app: Use keyless APIs (ESPN, TheSportsDB, MLB) for scores and stats. Use RSS feeds (BBC, CBS, Yahoo, The Athletic) to aggregate headlines with links back to the source. Always check the "Terms" or "License" page of any API before you monetize or republish full content.

To build a truly comprehensive free sports news pipeline, you need to mix keyless data APIs (for scores/stats), free-tier news APIs (for broader coverage), and RSS feeds (the most reliable way to aggregate headlines). The key is that most of these allow you to display headlines, summaries, and links—republishing full articles or images almost always requires a paid license.

Here is a massive list of 100+ free sources you can use to build your app, broken down by type.

⚡ Keyless Sports Data APIs (No Key, No Signup)

These work instantly for scores, stats, and sometimes news snippets.

· ESPN (Unofficial): 20+ sports, scores, and news (can break).
· TheSportsDB: 40+ sports, multi-sport database (test key auto).
· NHL Web API: Official but undocumented, very stable.
· MLB Stats API: Official, undocumented, covers MLB/MiLB.
· Jolpica F1: Formula 1 historical data (Ergast replacement).
· OpenF1: F1 live telemetry (race weekends only).
· OpenLigaDB: German football (Bundesliga focus).
· NCAA API: College sports (5 req/s limit).
· SportSRC: Football, basketball, MMA, and streams.
· Lichess & Chess.com: Chess data and puzzles.
· Squiggle: AFL (Australian Football League).
· MotoGP & Formula E: Unofficial feeds (can break).
· NASCAR: Unofficial CDN feeds.
· OpenDota: Dota 2 analytics (60 req/min).
· Sleeper: NFL fantasy data (~1000 req/min).
· EuroLeague: Keyless basketball feeds.
· Football-Data.co.uk: Historical CSV results and odds (25+ leagues).
· sportsdata-mcp: No-key endpoints for Premier League, La Liga, Serie A, MLB, OpenF1, Cricket Australia.
· Football-Mania.com: Backend for live scores/fixtures via SportScore (1000+ leagues).

🔑 Free-Tier APIs (Signup Required, No Credit Card)

These offer generous quotas for development.

· API-Football: Soccer (960+ leagues) – 100 req/day.
· API-Sports: 9 sports – 100 req/day/sport.
· football-data.org: Soccer (12 leagues) – 10 req/min.
· BallDontLie: NBA, NFL, MLB, NHL – Basic tier.
· PandaScore: Esports (13 titles) – 1000 req/hr.
· API-Tennis: ATP/WTA/ITF – 100 req/day.
· CricketData: Cricket – 100 req/day.
· Entity Sport: Cricket (250+ comps) – Free plan.
· Sportmonks: Soccer – 3000 req/hr.
· SportsDataIO: 9 sports – 1000 req/mo.
· The Odds API: 70+ sports odds – 500 req/mo.
· Odds-API.io: 34 sports odds – Free account.
· Fighting Tomatoes (MMA): 200 req/mo.
· Live Golf API: PGA/DP World – free tier.
· iSportsAPI: Football/Basketball (Asia) – free tier.
· GNews: Sports headlines from 80,000+ sources – 100 req/day (no credit card).
· NewsAPI: Sports category available – 100 requests/day.
· MediaStack: Live news from 7,500+ sources (includes sports) – 500 calls/month.
· The Guardian Open Platform: Guardian articles (sports section) – 12 calls/sec.
· New York Times API: NYT articles (sports desk) – 500 calls/day.
· Live Football API: 500 free credits instantly, no card required.

📰 RSS Feeds for News & Headlines (The Backbone of a Free News App)

RSS feeds are the standard for pulling headlines and summaries for free. You can easily combine 50+ feeds.

🌍 Major General Sports Feeds

· BBC Sport: https://feeds.bbci.co.uk/sport/rss.xml
· The Guardian Sport: https://www.theguardian.com/sport/rss
· Yahoo Sports: https://sports.yahoo.com/rss/
· Sky Sports: https://www.skysports.com/rss/12040
· Fox Sports: https://www.foxsports.com/rss
· The Athletic: https://www.nytimes.com/athletic/rss/news/
· CBS Sports: https://www.cbssports.com/rss/headlines/
· Bleacher Report: Feeds available
· ESPN (Top Headlines): https://www.espn.com/espn/rss/news
· Sky News Sports: https://feeds.skynews.com/feeds/rss/sports.xml
· Sports Illustrated: Active RSS feed
· FourFourTwo: Football feed
· Cricinfo: Cricket feed
· Planet Rugby: Rugby union feed
· Cycling Weekly: https://www.cyclingweekly.com/feeds/all

⚽ League-Specific & Team Feeds (Multiply Your Sources)
Most leagues and teams follow predictable RSS URL patterns, letting you build dozens of feeds instantly.

· The Athletic (League/Team Patterns) :
  · Soccer: .../rss/football/
  · Premier League: .../rss/premier-league/
  · NFL: .../rss/nfl/
  · NBA: .../rss/nba/
  · MLB: .../rss/mlb/
  · NHL: .../rss/nhl/
  · College Football: .../rss/college-football/
· Sky Sports (League/Team Patterns) :
  · Football: .../rss/11095
  · Premier League: .../rss/11661
  · Formula 1: .../rss/12433
  · Cricket: .../rss/12123
  · Tennis: .../rss/12110
  · Golf: .../rss/12176
  · Boxing: .../rss/12183
  · Rugby Union: .../rss/12321
  · NFL: .../rss/12118
  · Club feed (e.g., Man Utd): .../rss/11667
· BBC Sport (Sport/League Patterns) :
  · Football: https://feeds.bbci.co.uk/sport/football/rss.xml
  · Many more on their dedicated RSS page

💡 Pro Tip: Google News RSS for Infinite Feeds
You can generate an RSS feed for any sports query instantly using Google News. For example: https://news.google.com/rss/search?q=NBA+when:7d&hl=en-US&gl=US&ceid=US:en. This lets you create feeds for specific teams, players, or niche sports on the fly.

🐙 GitHub Repositories for Aggregation & Tools

These open-source projects provide the code, lists, or tools you need to aggregate news from the sources above.

· spinov001-art/awesome-free-apis-2026: 300+ free APIs, including a dedicated sports section (ESPN, Football-Data, TheSportsDB, NHL, F1).
· sports-skills (machina-sports): Open-source agent skills wrapping ESPN, RSS, and Google News for news and scores. Zero API keys.
· mcp-sports-hub: Unified MCP server aggregating 42 sports API providers and 410 tools across 70+ sports.
· sports-leader-mcp: Free MCP server for live scores and news across 17 sports and 139 leagues.
· Software-Med/News: Full-stack aggregator for real-time sports, tech, and entertainment news (Next.js).
· philly-sports-news: Python/Flask content aggregator for Philadelphia sports news using BeautifulSoup.
· open-news-api: Python library that turns a source URL or topic (including "sports") into structured article dictionaries.
· VNEWS (bep40/VNEWS): FastAPI backend for livescore and news aggregation from VnExpress, BBC, and others.
· espn (Go package): Library for ESPN's unofficial public API, includes a ListNews function.
· espn-mcp: MCP server giving access to live ESPN data and news headlines across 21 leagues.
· public-apis/public-apis: The classic collective list of free APIs, which includes a sports & fitness section.
· awesome-sports-ai: Curated list of sports AI tools, datasets, APIs, and feeds.
· Pipeworx / mcp-sports-feeds: MCP server aggregating sports RSS feeds (e.g., Cycling Weekly).
· Cricket MCP Server: MCP server for fetching cricket news and stats from Cricbuzz.
· sportsdata-mcp: Exposes no-key endpoints for Premier League, La Liga, Serie A, and more.
· football-data (sports-skills): Open-source skill for football data from ESPN, FPL, Transfermarkt.
· swar/nba_api: Python client for NBA.com stats.
· roclark/sportsipy: A free sports API written for Python.
· coreyjs/nhl-api-py: Python client for NHL API.
· panzarino/mlbgame: Python API for MLB GameDay data.
· mkreiser/ESPN-Fantasy-Football-API: JS client for ESPN fantasy football API.

⚠️ Critical: Copyright & Reposting Rules

Before you build, keep this in mind: "Free API" does not mean "free to republish full articles."

· Headlines & Summaries are Usually Safe: Most RSS feeds and news APIs permit displaying titles, short descriptions, publisher names, authors, and timestamps, provided you link back to the original source.
· Full Text & Images are Restricted: Republishing full articles or images almost always requires a commercial license. Always check the "Terms" or "License" page of your source.
· Data vs. Editorial: Sports data APIs (scores, stats) usually allow display within your app, but you cannot resell the raw feed as a standalone data product. Attribution is a standard requirement.
· Use a Mix: Rely on keyless APIs (ESPN, TheSportsDB, MLB) for scores, and RSS feeds (BBC, CBS, Yahoo, The Athletic) to aggregate headlines with links back to the source. This is the safest and most sustainable model for a free app.

Bottom line: You have well over 100 sources here. Start with a handful of reliable RSS feeds for news (BBC, Guardian, Yahoo, The Athletic) and a keyless API for live scores (ESPN or TheSportsDB). As you grow, add more league-specific feeds and free-tier APIs for deeper coverage.

Great — Sporteefied can be built as a single web codebase + Android wrapper for MVP, then native later if needed. The fastest path is:

Next.js PWA (web) + Supabase/Postgres + Cloudflare Worker cron ingestion + Android TWA via Bubblewrap

That gives you a web app and an installable Android app from one codebase, with a backend that aggregates 100+ RSS/API sources without exposing keys or violating rate limits.

1. Recommended architecture

```text
RSS feeds + free sports APIs
        ↓
Cloudflare Worker cron / ingestion jobs
  - fetch
  - parse
  - normalize
  - dedupe
  - enforce rate limits / conditional GET
        ↓
Supabase Postgres
  - articles
  - sources registry
  - source health
  - bookmarks
        ↓
Next.js API routes / server components
        ↓
Web PWA  +  Android TWA (Bubblewrap)
```

Why this stack:

· Next.js gives you web + PWA + API routes in one repo.
· Supabase free tier gives Postgres, auth, and row-level security.
· Cloudflare Workers free cron triggers can fetch RSS every 5–15 minutes.
· Bubblewrap wraps your PWA as a Trusted Web Activity for Play Store.
· You can later add Expo/React Native or Flutter if you need deeper native features.

2. MVP features for Sporteefied

Start small and legal:

· News feed with headline, 1–2 sentence summary, source name, timestamp, link out
· Filters: sport, league, source, date
· Search
· Bookmarks / “My teams”
· Dark mode
· Source attribution page
· Optional: live scores from keyless APIs with 30–60s cache
· No full article republishing, no image scraping in MVP
· No comments/UGC in MVP — avoids Play Store moderation headaches

3. Source registry: your 100+ source engine

Do not hardcode feeds in the app. Build a sources table/JSON with 100+ entries and enable only the reliable ones at launch.

Example seed:

```json
[
  {
    "id": "bbc-sport",
    "name": "BBC Sport",
    "type": "rss",
    "url": "https://feeds.bbci.co.uk/sport/rss.xml",
    "sport": "multi",
    "league": null,
    "license": "link-out-only",
    "attribution": "BBC Sport",
    "enabled": true,
    "interval_sec": 600
  },
  {
    "id": "guardian-sport",
    "name": "The Guardian Sport",
    "type": "rss",
    "url": "https://www.theguardian.com/sport/rss",
    "sport": "multi",
    "license": "link-out-only",
    "attribution": "The Guardian",
    "enabled": true,
    "interval_sec": 600
  },
  {
    "id": "espn-top",
    "name": "ESPN Top Headlines",
    "type": "rss",
    "url": "https://www.espn.com/espn/rss/news",
    "sport": "multi",
    "license": "link-out-only",
    "attribution": "ESPN",
    "enabled": true,
    "interval_sec": 600
  },
  {
    "id": "google-nba",
    "name": "Google News NBA",
    "type": "rss",
    "url": "https://news.google.com/rss/search?q=NBA+when:7d&hl=en-US&gl=US&ceid=US:en",
    "sport": "basketball",
    "league": "NBA",
    "license": "link-out-only",
    "attribution": "Google News",
    "enabled": true,
    "interval_sec": 900
  }
]
```

Add fields for health:

```sql
sources (
  id text primary key,
  name text,
  type text, -- rss | api
  url text,
  sport text,
  league text,
  license text,
  attribution text,
  enabled boolean,
  interval_sec int,
  etag text,
  last_modified text,
  last_success_at timestamptz,
  error_count int default 0
)
```

Rules: disable a source after 5 consecutive failures, back off, and show a source-health dashboard.

4. Article schema and ingestion rules

```sql
articles (
  id uuid primary key default gen_random_uuid(),
  source_id text references sources(id),
  title text not null,
  summary text, -- max ~280 chars, stripped HTML
  url text not null,
  canonical_url text,
  published_at timestamptz,
  fetched_at timestamptz default now(),
  sport text,
  league text,
  teams text[],
  dedupe_hash text unique
)
```

Ingestion worker pseudocode:

```ts
for (const source of dueSources) {
  const res = await fetch(source.url, {
    headers: {
      "User-Agent": "SporteefiedBot/1.0 (+https://sporteefied.app/about)",
      "If-None-Match": source.etag ?? "",
      "If-Modified-Since": source.last_modified ?? ""
    }
  });

  if (res.status === 304) continue;

  const feed = await parseRss(await res.text());

  for (const item of feed.items) {
    const title = clean(item.title);
    const summary = stripHtml(item.contentSnippet || item.description).slice(0, 280);
    const url = canonicalize(item.link);
    const hash = sha256(`${source.id}:${url}:${title}`);

    await upsertArticle({
      source_id: source.id,
      title,
      summary,
      url,
      canonical_url: url,
      published_at: item.pubDate,
      sport: source.sport,
      league: source.league,
      dedupe_hash: hash
    });
  }

  await markSourceSuccess(source.id, res.headers);
}
```

Do not store full article bodies. Do not scrape article pages. Link out.

5. API endpoints for Sporteefied

```text
GET /api/news?sport=football&league=premier-league&q=&cursor=
GET /api/news/:id
GET /api/sources
GET /api/scores?sport=nba&date=2026-12-13
GET /api/health/sources
```

For scores, use a server-side proxy with cache:

```text
Client → /api/scores → Cloudflare Worker cache 30–60s → ESPN/TheSportsDB/MLB/NHL
```

Never call third-party APIs directly from the Android app.

6. Web + Android packaging

Web: Next.js App Router + Tailwind + shadcn/ui. Make it installable PWA with manifest.json and service worker. Cache the app shell and last feed for offline.

Android: Use Bubblewrap to generate a TWA:

```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://sporteefied.app/manifest.json
bubblewrap build
```

You’ll need:

· assetlinks.json on your domain for Digital Asset Links
· Play Store listing
· Privacy policy
· Content rating
· Data safety form
· App signing key

If push notifications become important, either use Web Push in the PWA or move to a native wrapper with Firebase Cloud Messaging.

7. Legal and Play Store guardrails

For a free sports news app, this is non-negotiable:

· Show headlines, short summaries, source name, author if available, timestamp, and link.
· Never republish full articles or scrape images.
· Add an Attribution / Sources page generated from your registry.
· Respect RSS/API terms, robots, rate limits, and conditional GET.
· Use a clear bot user agent and contact email.
· Do not use league logos or team crests without permission.
· Include privacy policy, terms, DMCA/contact page, and content disclaimer.
· In Play Store data safety, declare network access, bookmarks, and any analytics.

8. Repo structure

```text
sporteefied/
  apps/web/                 # Next.js PWA
  workers/ingest/           # Cloudflare Worker cron
  packages/shared/          # types, source registry, normalizers
  supabase/migrations/      # SQL schema
  android/                  # Bubblewrap TWA config
  data/sources.json         # 100+ source registry
```

9. Practical 4-week roadmap

Week 1: Create sources.json with 100+ entries, enable 15 reliable feeds, build ingestion worker, normalize/dedupe into Supabase.
Week 2: Build Next.js feed, filters, search, article detail with link-out, attribution page.
Week 3: Add PWA manifest, offline cache, bookmarks, source health dashboard. Wrap with Bubblewrap.
Week 4: Add 1–2 score sources with caching, privacy/terms, Play Store assets, deploy web, internal-test Android.

10. Launch source mix

Enable these first, then expand:

· BBC Sport, Guardian Sport, ESPN Top, Yahoo Sports, CBS Sports, Sky Sports, The Athletic
· Google News RSS per league: NBA, NFL, MLB, NHL, Premier League, Champions League, F1, Tennis
· TheSportsDB + ESPN unofficial for scores
· MLB Stats API, NHL API for baseball/hockey
· API-Football / football-data.org free tiers later

Name check: before you commit, search trademarks, sporteefied.com/.app, Play Store, and package name. Use something like app.sporteefied or com.sporteefied.app.

If you want, next I can draft the actual sources.json starter with 100+ entries, the Supabase schema, and the Cloudflare ingestion worker skeleton.

Worked for 24s

### 100+ free sports APIs, sports-news sources and RSS feeds for building your sports app

If you're building a free sports application, I recommend combining multiple providers instead of depending on one API.

You can build an app that covers:

* Football/soccer news, scores, fixtures, tables and transfers.

* Basketball, NBA, WNBA and college basketball.

* Cricket, IPL, international cricket and live scores.

* Tennis, Formula 1, athletics, rugby, boxing and MMA.

* Breaking sports news, match reports, transfer rumours and analysis.

* Team profiles, player profiles, statistics and historical results.

* Match highlights and video links, where licensing permits.

There is one important distinction:

* Sports APIs: structured data such as scores, fixtures, standings and player statistics.

* Sports-news APIs: headlines, summaries, articles and images.

* RSS feeds: publishers' news updates that your backend can collect.

* Open datasets: historical sports data that can power statistics and analysis.

A free API is not necessarily free for commercial redistribution. In particular, copying entire news articles, photographs or videos into your app can require separate permission.

### 1\. Best free sports APIs to start with

These are the providers I'd investigate first.

| API/provider        | Coverage                                 | Free access                        |
| ------------------- | ---------------------------------------- | ---------------------------------- |
| TheSportsDB         | Multiple sports, teams, players, artwork | Yes                                |
| API-Football        | Football, leagues, fixtures, scores      | Yes, limited                       |
| Football-Data.org   | Football competitions and results        | Yes                                |
| ESPN endpoints      | Multiple sports                          | Unofficial endpoints; restrictions |
| BALLDONTLIE         | NBA and other sports                     | Limited free access                |
| TheSports           | Sports data                              | Check current access               |
| Sportmonks          | Football, cricket and other sports       | Limited free access                |
| SportsDataIO        | American sports and more                 | Free trial/sandbox                 |
| The Odds API        | Sports odds                              | Free monthly allowance             |
| Highlightly         | Football and multiple sports             | Free tier                          |
| OpenF1              | Formula 1                                | Free data                          |
| Jolpica F1          | Formula 1 history                        | Free                               |
| StatsBomb Open Data | Football event statistics                | Free selected datasets             |
| nflverse            | NFL statistics                           | Free                               |
| CricketData         | Cricket scores and fixtures              | Free allowance                     |

Some current free-tier examples include API-Football's 100 daily requests, TheSportsDB's free key with a 30-request-per-minute limit, and football-data.org's free competition access. Check the individual plans before production deployment. sportsjournalism.org +1

### 2\. More sports data APIs and specialist providers

These are additional providers worth investigating. Some have genuinely free access, some offer limited tiers, and others are free historical datasets or unofficial endpoints.

| #   | Provider              | Main coverage                   |
| --- | --------------------- | ------------------------------- |
| 16  | OpenLigaDB            | German football results         |
| 17  | Football Web Pages    | English football                |
| 18  | Understat             | Football xG and shot statistics |
| 19  | FBref                 | Football statistics             |
| 20  | CollegeFootballData   | American college football       |
| 21  | MLB Stats API         | Baseball                        |
| 22  | NHL Stats             | Ice hockey                      |
| 23  | NCAA                  | College sports                  |
| 24  | Riot Games API        | Esports                         |
| 25  | Steam Web API         | Gaming and esports              |
| 26  | Riot Developer Portal | League of Legends, Valorant     |
| 27  | PandaScore            | Esports                         |
| 28  | FACEIT                | Competitive esports             |
| 29  | Liquipedia            | Esports tournaments             |
| 30  | Sleeper               | Fantasy football and basketball |
| 31  | MLB.com               | Baseball scores and data        |
| 32  | NBA                   | Basketball                      |
| 33  | NHL                   | Hockey                          |
| 34  | Formula 1             | F1 data and news                |
| 35  | Cricbuzz              | Cricket                         |
| 36  | ESPNcricinfo          | Cricket                         |
| 37  | CricAPI               | Cricket API                     |
| 38  | ScoreBat              | Football video highlights       |
| 39  | SportDevs             | Multi-sport data                |
| 40  | EntitySport           | Cricket and multi-sport data    |
| 41  | MySportsFeeds         | North American sports           |
| 42  | API-NBA               | Basketball                      |
| 43  | API-Baseball          | Baseball                        |
| 44  | API-American Football | American football               |
| 45  | API-Volleyball        | Volleyball                      |
| 46  | API-Handball          | Handball                        |
| 47  | The Odds API          | Sports odds                     |
| 48  | SportsDataIO          | Multi-sport statistics          |
| 49  | Sportmonks            | Football and cricket            |
| 50  | Sportradar            | Multi-sport data                |

Important: Numbers 21–50 are a discovery shortlist, not a promise that every service offers a free, redistributable production API. Some have restricted or undocumented endpoints, and some require commercial agreements.

For a much larger catalogue, see [103 sports API providers](https://www.apisports.net/apis?utm_source=chatgpt.com). You can filter by free tier, sport, live data and commercial-use support. apisports.net +1

### 3\. Free sports news APIs

These are particularly important because you want a sports news application, not just a scoreboard.

| #   | Provider           | What it offers                              | Free access                      |
| --- | ------------------ | ------------------------------------------- | -------------------------------- |
| 1   | Noozra Sports News | Sports headlines from multiple publications | 100 requests/day, non-commercial |
| 2   | NewsAPI            | News articles and headlines                 | Developer plan restrictions      |
| 3   | GNews              | Global news search                          | Limited free tier                |
| 4   | NewsData.io        | News from worldwide publishers              | Free allowance                   |
| 5   | Mediastack         | News aggregation                            | Free allowance                   |
| 6   | Currents API       | News headlines and search                   | Free allowance                   |
| 7   | NewsCatcher        | News search and aggregation                 | Trial/limited access             |
| 8   | Event Registry     | Global news and event monitoring            | Limited access                   |
| 9   | TheNewsAPI         | News search and headlines                   | Free allowance                   |
| 10  | World News API     | International news                          | Free allowance                   |
| 11  | AYLIEN             | News intelligence                           | Trial/enterprise                 |
| 12  | Webz.io            | News and web content monitoring             | Trial/limited access             |

Noozra is particularly interesting: it aggregates sports headlines from 16 feeds and returns the original publisher's URL, headline and description. Its free allowance is explicitly non-commercial, so you would need permission or a suitable commercial plan before monetizing it. Noozra

### 4\. Sports RSS feeds – direct integration

This is where you can obtain a substantial number of additional news sources without paying for a conventional news API.

Your backend can periodically retrieve RSS/XML feeds, normalize the entries and display them in your app.

### BBC Sport

Publisher: BBC

| #   | Feed       | RSS URL                                            |
| --- | ---------- | -------------------------------------------------- |
| 1   | All sports | https://feeds.bbci.co.uk/sport/rss.xml             |
| 2   | Football   | https://feeds.bbci.co.uk/sport/football/rss.xml    |
| 3   | Cricket    | https://feeds.bbci.co.uk/sport/cricket/rss.xml     |
| 4   | Rugby      | https://feeds.bbci.co.uk/sport/rugby-union/rss.xml |
| 5   | Tennis     | https://feeds.bbci.co.uk/sport/tennis/rss.xml      |
| 6   | Formula 1  | https://feeds.bbci.co.uk/sport/formula1/rss.xml    |

### Sky Sports

Publisher: Sky Sports

| #   | Feed              | RSS URL                             |
| --- | ----------------- | ----------------------------------- |
| 7   | All sports        | https://www.skysports.com/rss/12040 |
| 8   | Football          | https://www.skysports.com/rss/11095 |
| 9   | Premier League    | https://www.skysports.com/rss/11661 |
| 10  | Formula 1         | https://www.skysports.com/rss/12433 |
| 11  | Cricket           | https://www.skysports.com/rss/12123 |
| 12  | Tennis            | https://www.skysports.com/rss/12110 |
| 13  | Golf              | https://www.skysports.com/rss/12176 |
| 14  | Boxing            | https://www.skysports.com/rss/12183 |
| 15  | Rugby             | https://www.skysports.com/rss/12321 |
| 16  | NFL               | https://www.skysports.com/rss/12118 |
| 17  | Manchester United | https://www.skysports.com/rss/11667 |

### The Athletic

Publisher: The Athletic / New York Times

| #   | Feed             | RSS URL                                                |
| --- | ---------------- | ------------------------------------------------------ |
| 18  | All sports       | https://www.nytimes.com/athletic/rss/news/             |
| 19  | Football         | https://www.nytimes.com/athletic/rss/football/         |
| 20  | Premier League   | https://www.nytimes.com/athletic/rss/premier-league/   |
| 21  | NFL              | https://www.nytimes.com/athletic/rss/nfl/              |
| 22  | NBA              | https://www.nytimes.com/athletic/rss/nba/              |
| 23  | MLB              | https://www.nytimes.com/athletic/rss/mlb/              |
| 24  | NHL              | https://www.nytimes.com/athletic/rss/nhl/              |
| 25  | College football | https://www.nytimes.com/athletic/rss/college-football/ |
| 26  | Arsenal          | https://www.nytimes.com/athletic/rss/football/arsenal/ |

### CBS Sports

| #   | Feed               | RSS URL                                                     |
| --- | ------------------ | ----------------------------------------------------------- |
| 27  | All sports         | https://www.cbssports.com/rss/headlines/                    |
| 28  | NFL                | https://www.cbssports.com/rss/headlines/nfl/                |
| 29  | NBA                | https://www.cbssports.com/rss/headlines/nba/                |
| 30  | MLB                | https://www.cbssports.com/rss/headlines/mlb/                |
| 31  | NHL                | https://www.cbssports.com/rss/headlines/nhl/                |
| 32  | College football   | https://www.cbssports.com/rss/headlines/college-football/   |
| 33  | College basketball | https://www.cbssports.com/rss/headlines/college-basketball/ |
| 34  | Soccer             | https://www.cbssports.com/rss/headlines/soccer/             |

### Other publishers and sports sources

| #   | Publisher          | RSS URL                                                                                                        |
| --- | ------------------ | -------------------------------------------------------------------------------------------------------------- |
| 35  | Bleacher Report    | https://feeds.bleacherreport.com/articles                                                                      |
| 36  | ESPN top stories   | https://www.espn.com/espn/rss/news                                                                             |
| 37  | ESPN soccer        | https://www.espn.com/espn/rss/soccer/news                                                                      |
| 38  | ESPN NBA           | https://www.espn.com/espn/rss/nba/news                                                                         |
| 39  | ESPN NFL           | https://www.espn.com/espn/rss/nfl/news                                                                         |
| 40  | ESPNcricinfo       | https://www.cricinfo.com/rss/content/story/feeds/0.xml                                                         |
| 41  | Formula 1          | https://www.formula1.com/en/latest/all.xml                                                                     |
| 42  | MLB                | https://www.mlb.com/feeds/news/rss.xml                                                                         |
| 43  | Sky News Sport     | https://feeds.skynews.com/feeds/rss/sports.xml                                                                 |
| 44  | The Race           | https://www.the-race.com/feed/                                                                                 |
| 45  | Autosport          | https://www.autosport.com/rss/feed/all                                                                         |
| 46  | Fox Sports         | https://api.foxsports.com/v2/content/optimized-rss?partnerKey=MB0Wehpmuj2lUhuRhQaafhBjAJqaPU244mlTDK1i&size=30 |
| 47  | The Guardian Sport | https://www.theguardian.com/uk/sport/rss                                                                       |
| 48  | SB Nation          | https://www.sbnation.com/rss/index.xml                                                                         |
| 49  | Yahoo Sports       | https://sports.yahoo.com/rss/                                                                                  |

The feeds above are drawn from publisher feed directories and recent feed checks. Some ESPN feeds have intermittent availability, so treat them as optional sources rather than guaranteed production feeds. Feeder – RSS Feed Reader +3

### 5\. Google News RSS – potentially hundreds of additional sports feeds

This is one of the most useful tricks for your application.

Google News lets you generate RSS feeds for specific sports, teams, competitions and even individual players.

You don't need to manually find an RSS feed for every publication.

Here are some ready-made examples:

| #   | Category          | RSS feed  |
| --- | ----------------- | --------- |
| 50  | All sports news   | Open feed |
| 51  | Premier League    | Open feed |
| 52  | Champions League  | Open feed |
| 53  | La Liga           | Open feed |
| 54  | Serie A           | Open feed |
| 55  | Bundesliga        | Open feed |
| 56  | AFCON             | Open feed |
| 57  | Nigerian football | Open feed |
| 58  | Super Eagles      | Open feed |
| 59  | NBA               | Open feed |
| 60  | Cricket           | Open feed |
| 61  | Formula 1         | Open feed |
| 62  | Tennis            | Open feed |
| 63  | UFC               | Open feed |
| 64  | Boxing            | Open feed |
| 65  | Transfers         | Open feed |

You can generate hundreds more using the same format:

```text
https://news.google.com/rss/search?q=YOUR+SEARCH+TERM&hl=en&gl=US&ceid=US:en
```

For example, you could create feeds for Arsenal, Chelsea, Real Madrid, Barcelona, Manchester City, Victor Osimhen, Kylian Mbappé, and virtually any competition or athlete.

Note that Google News is an aggregation and discovery mechanism, not a licence to republish the publishers' articles.

### 6\. My recommended combination for your sports app

I wouldn't integrate all 100+ sources immediately. I'd build a multi-provider system that can accommodate them.

### Suggested sports app architecture

Your Sports App

Android · iOS · Web

Unified Sports Backend

API gateway · News aggregator · RSS processor · Caching · Deduplication

News engine

RSS, Noozra, news APIs, Google News

Scores engine

TheSportsDB, API-Football, OpenF1

Statistics engine

StatsBomb, FBref, league datasets

Media engine

Licensed highlights, official video links

Unified Sports Database

PostgreSQL · Redis cache · Search index · User preferences

### Features I'd build

| Screen        | Functionality                            |
| ------------- | ---------------------------------------- |
| Home          | Personalized sports news                 |
| Live          | Live matches and scores                  |
| Football      | Fixtures, tables, transfers              |
| Cricket       | Scores, tournaments, statistics          |
| Basketball    | NBA, WNBA, fixtures                      |
| Other sports  | Tennis, F1, rugby, boxing, MMA           |
| News          | Aggregated news from multiple publishers |
| Videos        | Official highlights and video links      |
| Teams         | Profiles, results and news               |
| Players       | Profiles, statistics and news            |
| Following     | Follow teams, players and competitions   |
| Notifications | Goals, match results and breaking news   |
| Search        | Search across sports, teams and stories  |

### 7\. Important: how to repost sports news legally

Since you mentioned reposting, this is something to design correctly from the beginning.

There are three different approaches:

| Approach           | What you display                       | Permission considerations                    |
| ------------------ | -------------------------------------- | -------------------------------------------- |
| News aggregation   | Headline, publisher, date and link     | Check feed and publisher terms               |
| News syndication   | Full article and photographs           | Obtain redistribution rights                 |
| Original reporting | Your own written coverage and analysis | Use properly licensed factual data and media |

My recommendation is to build an aggregator initially.

* Show the headline.

* Show a short permitted description.

* Show the publisher's name.

* Link to the original article.

* Use images only when appropriately licensed.

* Write your own original match reports and analysis.

Do not assume that attribution alone makes copying an entire article lawful.

### 8\. Where I'd start

Recommended starter stack

| Purpose                      | First choice                     |
| ---------------------------- | -------------------------------- |
| Football data                | API-Football                     |
| Alternative football data    | Football-Data.org                |
| Multi-sport database         | TheSportsDB                      |
| F1                           | OpenF1 + Jolpica                 |
| NBA                          | BALLDONTLIE                      |
| Historical football analysis | StatsBomb                        |
| Sports news                  | RSS aggregation                  |
| News discovery               | Google News RSS                  |
| Cricket                      | CricAPI                          |
| Video highlights             | ScoreBat, subject to its licence |

For the RSS backend, use a server-side feed parser rather than making hundreds of browser requests. Cache results, remove duplicate stories and respect each publisher's update and usage policies. Also check CORS and API-key restrictions.

### 9\. One important question about the app

I can take this much further and turn the research into an actual integration directory containing 100+ sources, with API documentation, endpoints, authentication, free limits, sports covered, licensing, and integration examples.

But I need to establish one thing first:

What kind of sports app are you building?

1\. Sports coverage

All sports worldwide

Football-first, then expand to other sports

African sports first, with global coverage

2\. Business model

Completely free, including commercial use if possible

Free for non-commercial use initially

Free APIs initially, with paid upgrades if necessary

3\. Platforms

Android app

Web app

Android and web app

Submit and build my integration directory

My goal would be to help you build a sports platform with as much coverage as possible without accumulating unnecessary API costs or building the entire app on sources that could suddenly stop working.
### Sporteefied — The home of sports, fans and conversations.

I like Sporteefied for this direction. It communicates a broad sports experience rather than limiting the product to football or news.

Let's establish Sporteefied as the product identity and use it consistently throughout the product brief, architecture, UI/UX, database, API integrations and development roadmap.

### 1\. Sporteefied — Product identity

### Sporteefied

### Every game. Every fan. Every conversation.

Your world of sports, all in one place.

SPORTS NEWSLIVE SCORESFAN COMMUNITY

Brand positioning

A global sports media and fan community platform connecting sports news, live action, statistics, entertainment and conversations.

Suggested tagline:

Sporteefied — Where sports fans belong.

Other possible taglines:

* Every Sport. Every Story. Every Fan.

* More Than Sports. It's a Community.

* Your Game. Your People. Your Sporteefied.

### 2\. What Sporteefied will contain

I recommend these primary navigation destinations.

### Sporteefied application structure

![Sports App Design by Sahin Mia for Pixelean on Dribbble](https://images.openai.com/static-rsc-4/PwP3lR1eowp-5Jt6Kai94ij63IOMHl6x7EwLb8oNeYr_2bKSHS3Ivak-I_z2uvDU4VqMERZEmpz9O1I1hpS2OVILpbbACYeJqipgG1j3oXctmVC1FDUbmxzpGkw1oN5mM0X66aX6O10imO1HruBRMUFN4LjB5SS1HUmJS62Cz4CxfDnxc2vvQjQd8_xloXvu?purpose=fullsize)

Home

Personalized news, trending stories and updates.

![Sports Mobile App – Live Scores & Sportify UI by Jahid Hasan  on Dribbble](https://images.openai.com/static-rsc-4/6bP9-JQgYzTnVyJQKUFxtqRl0vuqW0dMYQ8DBYY3kaNv_ulMl13V083czdIUMTBNCinMq3cjOO9oQm6jCHTvDqVtKslC82el4opPs6Gp2TlWv8Lxc8dZTYrt5w7O6bbkHLCInEoIWzl3OsVUoKF1Be5_RKGzLybsPExuF0y1hXxmZxaqWMeQc0pWKc5Qv2GH?purpose=fullsize)

Live

Live scores, match events and fixtures.

![Sports Event : Schools Team App by Caliber design on Dribbble](https://images.openai.com/static-rsc-4/oxQtRycxIUhejRwvXYCmrrANPiqW5Qk6jR4mq8fzO5y6SOYN0Q4cXiEwWzwyMqB2GHJwJUMiPK3yCFdL7wZOI1AUmCMyfJlURxsGotMlshMngU8LoYt9Ftr6EEmbidqnDt2FR_BFjcTpvXN1sLl0LR0t8yccR1WryZAnAdIwmX7tO-QNKDG3TakWupJHZiDL?purpose=fullsize)

Community

Fan posts, discussions, polls and reactions.

![Sports App by Syed Akif on Dribbble](https://images.openai.com/static-rsc-4/63BoZG1W2cZ8R2gn2GPrr-i_mqZrSmn7lzivuWe5KoXsAeoMHo4xuIx1Ek8mHKVi4JeDj6i_6CiTf2FnXgKL3alhICOlK2GoppkLrT7ND1FaaKioOqwXOerlIJHBwUb8mLz76ggB5u6Dr7ciXn1ZuVt5vudOgeZh8psWU1L_WhPA1EN5NHvUj-xUu0m6cR_4?purpose=fullsize)

Discover

Sports, clubs, athletes and competitions.

![Football Evolved](https://images.openai.com/static-rsc-4/i5eU7hKsBwIrNb3nq5C7noEuU3PPtypdAVvOEz-wpWOncFaoJuH0Ipor1_uPjMtXWMyLZfH6awTvTAbBSGLTrunfeVzMDCGw2DwpZrKpTu5a5ACdAaZJJ5fX2AMYJ33bcspaeBdmBkWRO_pNoAU0ODKsdoVhwXoKAF_kZ7N9co9S53V8KeXawspq8pnuaMbD?purpose=fullsize)

Statistics

Standings, player statistics and analytics.

![FotMob 免費 App 即時追蹤世足賽比分賽況，支援 iPhone 14 Pro 永遠顯示與動態島顯示 | LINE購物](https://images.openai.com/static-rsc-4/LWiV3XlDu18MpYbTocOtVL2-u5bxImtEAuRAPAuID7GvGadyDnrNzHGNydAOYb1rKuqWOCxOyG1bWcdCv6CguLMWReXNT3VIzHqgzccxE1YFeI8Yb_muieLo24KQKFOiOfLTTZIvhsqyi4ywFw7vCBZbtQZ7TiztNwFCXrEXr_Lg3OVFi6MNmHiRvwFrb6a4?purpose=fullsize)

Profile

Your activity, following, saved stories and settings.

### 3\. Recommended technology stack

I recommend a shared web and Android application architecture.

| Layer               | Recommended technology                             |
| ------------------- | -------------------------------------------------- |
| Web frontend        | Next.js + React + TypeScript                       |
| Android application | React Native + Expo                                |
| UI styling          | Tailwind CSS / NativeWind                          |
| Backend             | Supabase initially                                 |
| Database            | PostgreSQL                                         |
| Authentication      | Supabase Auth                                      |
| Realtime            | Supabase Realtime                                  |
| News collection     | RSS ingestion + API adapters                       |
| Background jobs     | Scheduled workers                                  |
| Notifications       | Firebase Cloud Messaging                           |
| Search              | PostgreSQL initially; Meilisearch later            |
| Image storage       | Supabase Storage                                   |
| Hosting             | Existing deployment environment, to be established |

The web and Android apps should share TypeScript types, API contracts, validation schemas and business logic. They should have platform-appropriate interfaces rather than forcing the exact same UI onto both platforms.

### 4\. Sporteefied's main technical architecture

SPORTEEFIED CLIENTS

Web application · Android application

API AND APPLICATION BACKEND

Authentication · Profiles · Content · Community · Search

Sports engine

Fixtures, scores, standings, players, teams

News engine

RSS, news APIs, editorial publishing

Community engine

Posts, comments, reactions, moderation

Engagement engine

Polls, predictions, notifications

SPORTEEFIED DATA PLATFORM

PostgreSQL · Media storage · Cache · Search · Analytics

EXTERNAL PROVIDERS

Sports APIs · News sources · RSS · Licensed media

### 5\. Development roadmap

I would organize implementation into these stages:

| Phase | Deliverable                              | Priority |
| ----- | ---------------------------------------- | -------- |
| 0     | Product requirements and technical audit | Critical |
| 1     | Brand system and UX/UI design            | Critical |
| 2     | Database, authentication and backend     | Critical |
| 3     | Sports news aggregation engine           | Critical |
| 4     | Sports data and live scores              | High     |
| 5     | Community and social features            | Critical |
| 6     | Notifications and personalization        | High     |
| 7     | Web application                          | Critical |
| 8     | Android application                      | Critical |
| 9     | Administration and moderation console    | Critical |
| 10    | Testing, security and performance        | Critical |
| 11    | Deployment and launch                    | Critical |

One important rule: we should not start coding blindly. First establish the existing development environment, deployment preference, any existing repositories and the actual free API permissions.

### 6\. Let's establish Sporteefied's product requirements

There are four decisions that will materially affect the architecture.

1\. Who is Sporteefied for?

Global audience from day one

Africa-first, then global expansion

Nigeria-first, then Africa and global

2\. Which sports should launch with the app?

All major sports from launch

Football first, then expand

Football, basketball and cricket first

3\. What is the business model?

Completely free for users, supported by advertising

Free core app with optional premium features

Free, without advertising initially

4\. What is the current development status?

Completely new project, build from scratch

I already have a codebase or project

Some parts have been developed, others remain

Proposed tagline

Where sports fans belong.

Every Sport. Every Story. Every Fan.

Your Game. Your People. Your Sporteefied.

Confirm Sporteefied's direction

Once these are established, we can create Sporteefied's master product specification and a granular, implementation-ready roadmap that a coding agent can execute phase by phase.
Establish the Sporteefied product specification and execution roadmap using these confirmed decisions: Audience: global. Sports: all. Monetization: free. Development status: new. Tagline: Every Sport. Every Story. Every Fan.. Preserve the Sporteefied name. Produce detailed web and Android requirements, architecture, database design, integrations, UI/UX plan, security, moderation, and phased implementation tasks. Do not invent requirements.### Sporteefied — Product Specification & Execution Roadmap

### SPORTEEFIED

### Every Sport. Every Story. Every Fan.

New projectGlobal audienceWeb + AndroidAll sportsFree access

![Hier, aujourd’hui, demain : le sport qui change le rythme de la saison](https://images.openai.com/static-rsc-4/XG20UTjnmqiBCtyhwbLcqvxy1fqXVnkDguw_bE8OPHS-UHIoAm2qlrlu0WBcYyR2lP4jmw7OYy1EpgPfHD6P3kTMkZgkjVy3y7WEoAFvljoJBwMQY2YpbEnXsuPAdQgykgHXOVhfFmpfO1MCp7ov1wuL_ft26fZBrh85RPQPgwNNxUTam2HYNyqhxEQzHCrf?purpose=fullsize)

Product foundation · Version 1.0 · 13 December 2026

### 1\. Executive product definition

Sporteefied is a global, multi-sport digital media and fan-community platform. It brings sports information, live coverage, statistics, editorial content and fan interaction into one connected experience.

It is not simply a sports-news website, live-score application or social network. Its intended product direction combines these capabilities into a single platform.

The product's central proposition:

A fan should be able to follow the sports they care about, discover what is happening across other sports, understand the stories behind events, and participate in communities with other fans.

### Confirmed product decisions

| Decision           | Confirmed direction                  |
| ------------------ | ------------------------------------ |
| Product name       | Sporteefied                           |
| Tagline            | Every Sport. Every Story. Every Fan. |
| Audience           | Global                               |
| Sports coverage    | All sports                           |
| Monetization       | Free                                 |
| Platforms          | Web and Android                      |
| Development status | New project                          |
| Product category   | Sports media and community platform  |

### What is not yet confirmed

These decisions must remain open rather than being silently turned into requirements:

* Whether advertising will be permitted.

* Whether registration is required to read content.

* Whether users can publish independently or need approval.

* Whether private messaging, live chat and group conversations are required.

* Whether predictions involve points, leaderboards or prizes.

* Which languages are required at launch.

* Which sports data providers and publishers may legally supply content.

* Whether live video, audio commentary or streaming rights are in scope.

* Whether the platform will launch with an editorial team.

* Whether there will be a dedicated administration team and its staffing model.

The architecture below allows these decisions to be made later without rebuilding the foundations.

### 2\. Product vision and scope

### 2.1 Product pillars

![Andrea Segura, la narradora de la Premier que rompe barreras - Entrevistas Radioestadio - Radioestadio | Onda Cero Radio](https://images.openai.com/static-rsc-4/rrj7Ta1gRT_D23nEHDBD7Qk7NBDJKZ82OWSshBnBrIUlOEbj5YnGdDNyhDQnbg8VM2Fxbak00MLskZZHD7H59bRG6WoDXfSjQFqJWta_hJe3-BwViq1T0P0GjMTUYJCKgkVjJhuk0jmqzAXOn7qFAUko6u7IJQH7x7fcW8oPtRYnJE_oM6_ChlOgGn5zplt6?purpose=fullsize)

1\. Sports media

News, articles, match reports, features, interviews, transfers, analysis and editorial coverage.

![Bayern Munich Finds Its Escalation Gear](https://images.openai.com/static-rsc-4/NBZX6YH4_gx9Vqnji08yvh4jD48-vyR28aN4DogI3jXgMFRxrKBhwBwMZL4qENs0m91RkLfTTQNIwBgbvKyIYXB1pcDdDSqLi2Y9utHC0y1KKFaA0Th7XP6NLOE7GHK68K65EnU7qhicwRJpxVPFDRocsxM6T2Xz82rtG5UNiQxbbzkxWnCguYcJybDivp30?purpose=fullsize)

2\. Live sports and data

Fixtures, live scores where available, results, tables, standings, player statistics and match information.

![Multiracial group of friends watching basketball game](https://images.openai.com/static-rsc-4/x2clUx0VcKgd6PdVU9MrLEsy6-4sDR9v0XJ7--mDl2Id18oMVBWx9XQH-EkBinU-zvpHHpZ2QmE5T4XxW0VLuaZzhlfYz4kPo8V80XNojJzqNmZZ28KhR5NElsZmPnAHIbCVYCKifQ2xmLKuzgjRS0ARkJ2qWzWdq5WEcYov1YL7q47iz6BFRJDpEkvOHA6O?purpose=fullsize)

3\. Fan communities

Sport-specific, team-specific and event-specific discussions, comments, polls and fan participation.

![Starting today, the new Team Feed experience will begin rolling out to Yahoo Sports App - bringing deeper content and personalization to the app, to your homescreen, and to your favorite teams. | Ryan Spoon | 12 comments](https://images.openai.com/static-rsc-4/cYm8ZE2-Kwa6kVOAezkpge2PRkMQAy57NYe0ja_qV2y74DM1t_QG4Fh5edgXyfS9tnrwCqayrhlabbpnHTwjm_oc-t22zRJUywx7Vdwma8RTubqDQlLOydQzE8lbAFfS8MeTNtSlTkqYCDIDxNy5HQ-Q9-w72P9sHVlQ4ovWiCQggLKH_FnBJLsvmPQT8mQN?purpose=fullsize)

4\. Personalization

Followed sports, teams, players, competitions and topics, with a personalized feed.

![England’s FA Increases fan engagement | Cognizant](https://images.openai.com/static-rsc-4/sSaZqh3ZTUePmwf-l3KIuxPdyGdTSGYjT6Jwx5UWki1GvpJ3IB1J3tyAMEI2Nq653wH1V5leMYo4zh0B3ex7I19dq4ZUrBqjiA1zD7yn0gr7-NVZ6J0TLf8DrujniTKQe30s8Z9TH90-CgoX0aiqSO2Q6hicfzR_vR71ajy7I-87u_L7SmDD-X4v8wuNRREE?purpose=fullsize)

5\. Multimedia and discovery

Video links, permitted highlights, images, interviews and content discovery.

![Best eSIM for Serie A in Italy | Yoho Mobile Football Travel](https://images.openai.com/static-rsc-4/UTkRsDaagY9as3HHPx2-ItYOfcfkEKyMv5ZS9rWE4fdV_h4WxXCB0YTdMI5tDMAyBL25zqUOds_NXvoli_S7i8OXb9YNTO8k7H6PiiiMTjFC1OB90sH0AZXAKAA2Pj3lqMKoEuq9r3ATuJBr9PdXHqjalZUgNdHQRpfXqURt3UmZJ2h08nVKIz2f3-8AUr_X?purpose=fullsize)

6\. Engagement

Notifications, polls, quizzes, predictions and community participation.

These pillars describe the product direction. They do not imply that every feature must be available in the first release.

### 2.2 Supported sports

"All sports" is a product-level commitment to a broad, extensible sports catalogue. It should not be interpreted as a promise that every sport will have complete live data from day one.

The system must support an extensible sports taxonomy rather than hardcoding football or any other single sport.

Examples of sports and disciplines the catalogue should be capable of representing:

| Category          | Examples                                                  |
| ----------------- | --------------------------------------------------------- |
| Team sports       | Football, basketball, rugby, volleyball, handball, hockey |
| Bat-and-ball      | Cricket, baseball, softball                               |
| Racket sports     | Tennis, badminton, table tennis, squash                   |
| Motorsport        | Formula 1, MotoGP, NASCAR, rally                          |
| Combat sports     | Boxing, MMA, wrestling, judo                              |
| Athletics         | Track and field, marathon, road running                   |
| Aquatic           | Swimming, diving, water polo, surfing                     |
| Winter sports     | Skiing, snowboarding, ice hockey, skating                 |
| Individual sports | Golf, cycling, gymnastics, weightlifting                  |
| Mind sports       | Chess, esports                                            |
| Other disciplines | Any additional sport or recognised discipline             |

Important implementation rule: A sport must be able to exist in the system even if no live-data provider currently supports it. Editorial content and community features should not depend on the existence of a live-score API.

### 2.3 Product scope by capability

| Capability     | Product requirement                                                     |
| -------------- | ----------------------------------------------------------------------- |
| News           | Publish and discover sports-related stories                             |
| Scores         | Display supported live and completed results                            |
| Fixtures       | Display scheduled events                                                |
| Competitions   | Display competition details and standings                               |
| Teams          | Team profiles and related information                                   |
| Players        | Player profiles and available statistics                                |
| Statistics     | Sport-specific statistical information                                  |
| Transfers      | Transfer-related editorial coverage and structured data where available |
| Communities    | Fan discussions and participation                                       |
| Comments       | User responses to permitted content                                     |
| Polls          | Community voting                                                        |
| Predictions    | Optional engagement feature requiring further definition                |
| Video          | Display permitted video content or links                                |
| Search         | Search across supported Sporteefied content                              |
| Notifications  | Deliver relevant updates                                                |
| Administration | Manage content, users, integrations and moderation                      |

### 3\. User types and permissions

The application should separate ordinary users, editorial users, moderators and administrators.

These are proposed permission categories, not assumptions about the number of people who will occupy each role.

| Role            | Responsibilities                                               |
| --------------- | -------------------------------------------------------------- |
| Visitor         | Browse publicly available content                              |
| Registered user | Manage profile, follow interests and participate               |
| Contributor     | Submit or publish content if granted permission                |
| Editor          | Create, edit, review and publish editorial content             |
| Moderator       | Review reports and enforce community rules                     |
| Administrator   | Manage users, platform configuration and operations            |
| System service  | Perform scheduled ingestion, synchronization and notifications |

### Permission principles

* Visitors should not receive unnecessary access to private user information.

* Registered users should only modify their own profiles and content, subject to moderation.

* Editors should not automatically have access to platform security settings.

* Moderators should have moderation tools without unrestricted database access.

* Administrators should use stronger authentication and auditable actions.

* Background services should use dedicated credentials and narrowly scoped permissions.

### 4\. Detailed web application requirements

The web application is both the public-facing sports destination and the desktop experience for the platform.

### 4.1 Main navigation

![News Website designs, themes, templates and downloadable graphic elements on Dribbble](https://images.openai.com/static-rsc-4/Y2VmLnrZgVLtBZtGRD53Y5jzZnpkNOIljgTZTCFQAgLpjpA4tHE143kfkd0ST33amCjOQ6J_hFN3ix-FX_5CTse0KRjEW9VH2EuYuERA1MuMtUvtFhq2aViu1xI9RJTT8-jOgTWT3M5ciT7rivGyVm4OWiHKn6CLRuvAlxzbrR7s1qm1fqvSzTCc9DFwos22?purpose=fullsize)

Proposed navigation:

* Home

* News

* Live

* Scores

* Fixtures

* Sports

* Competitions

* Teams

* Players

* Communities

* Videos

* Search

* Profile

The final navigation should be validated against actual content coverage. For example, a dedicated transfer section should only be enabled when there is a reliable content supply.

### 4.2 Web page requirements

| Page             | Functional requirements                                                          |
| ---------------- | -------------------------------------------------------------------------------- |
| Homepage         | Personalized or general sports feed, featured stories, live events and discovery |
| News             | Article listings, categories, filters and pagination                             |
| Article          | Headline, author, publication date, body, attribution and related content        |
| Live             | Current supported events and status indicators                                   |
| Scores           | Results and historical event information                                         |
| Fixtures         | Upcoming events, date filters and competition filters                            |
| Sport page       | News, events and competitions associated with a sport                            |
| Competition page | Overview, fixtures, results, standings and available statistics                  |
| Team page        | Team profile, events, results, news and squad information where available        |
| Player page      | Player information, statistics and related stories where available               |
| Search           | Search across articles, teams, players, competitions and community content       |
| Community        | Community discovery, posts, discussions and moderation controls                  |
| User profile     | Public profile, followed interests and permitted activity                        |
| Settings         | Account, preferences, privacy and notification settings                          |
| Authentication   | Registration, sign-in, recovery and sign-out                                     |
| Administration   | Content, users, moderation, integrations and system health                       |

### 4.3 Web functional requirements

Content

* Display content in a consistent editorial format.

* Support featured stories and chronological feeds.

* Support categories, tags, authors and related content.

* Support publication scheduling and draft states.

* Display source attribution and original publisher links when required.

* Support pagination or incremental loading.

Sports data

* Display event status: scheduled, live, completed, postponed or cancelled, where the provider supplies the status.

* Support different scoring and statistics formats by sport.

* Show data timestamps and provider provenance.

* Distinguish unavailable data from zero values.

* Display standings and competition information only when available.

Community

* Create, edit and delete permitted user posts.

* Comment on permitted posts and articles.

* React to content if the reaction system is enabled.

* Report inappropriate content.

* Display moderation status where appropriate.

* Prevent unauthorized access to private or restricted content.

Personalization

* Follow and unfollow sports, teams, players and competitions.

* Save or bookmark content.

* Configure notification preferences.

* Build a personalized feed from the user's selected interests.

### 4.4 Web quality requirements

* Responsive layouts for mobile, tablet and desktop.

* Search-engine-friendly public pages.

* Accessible keyboard navigation and readable contrast.

* Optimized images and appropriate image loading.

* Clear loading, empty, unavailable and error states.

* Support for different time zones.

* Consistent formatting of dates, numbers and event times.

* Localization-ready text and date formatting.

### 5\. Detailed Android application requirements

The Android app should provide the same core product capabilities as the web platform, while taking advantage of native mobile functionality.

![Sports App Design by Sahin Mia for Pixelean on Dribbble](https://images.openai.com/static-rsc-4/X9cha34fp29wq_ZJ7Z7sQbFOBhkkrbM-rQ0wHLftew--53rr36qjaMnr3R1u-l7InqCraKZvAa8JdF4HuPkBqAYnuUbH3ALMiFIVxlvCWD0ttPguoVKR0HzqKiRB_VHzcr5v-hiKieQNT0aK5q3w8-Riy4SHWTKJg23CxsJmTcBFysLKjDA0Qey5JQHHujmY?purpose=fullsize)

![Football - Live Score App by Filllo - SaaS Design Agency on Dribbble](https://images.openai.com/static-rsc-4/T172WPkUtnzHNlbqep8AJjkoLScWsp9S4DbcvlUxXv07LUdfBdn6izI1J8Rj_y_Ro8jHK6opgOGdfJczf0kC_rRG17NISkrydwc4jc-D_bN21UlMPBxxM0WykpJAwebL7CyyP66dfMTy8XzUfZ3YXy73Xqq_m4ItMSsx0sZHlAAION50gLcidB5gQtPajzn6?purpose=fullsize)

![Sports Event : Schools Team App by Caliber design on Dribbble](https://images.openai.com/static-rsc-4/oxQtRycxIUhejRwvXYCmrrANPiqW5Qk6jR4mq8fzO5y6SOYN0Q4cXiEwWzwyMqB2GHJwJUMiPK3yCFdL7wZOI1AUmCMyfJlURxsGotMlshMngU8LoYt9Ftr6EEmbidqnDt2FR_BFjcTpvXN1sLl0LR0t8yccR1WryZAnAdIwmX7tO-QNKDG3TakWupJHZiDL?purpose=fullsize)

### 5.1 Main mobile navigation

A proposed bottom navigation:

Home

Live

Discover

Community

Profile

Illustrative navigation structure, not a finalized visual design.

The bottom navigation should remain consistent across primary app screens. Secondary functions can live inside page navigation, profile settings or contextual menus.

### 5.2 Android screen requirements

| Screen              | Requirements                                      |
| ------------------- | ------------------------------------------------- |
| Splash              | Sporteefied identity and app initialization        |
| Onboarding          | Explain the product and allow interest selection  |
| Sign-in             | Secure account access                             |
| Registration        | Account creation                                  |
| Home                | Personalized feed and featured sports content     |
| Live                | Supported live events and current status          |
| Match details       | Score, event information and available statistics |
| News                | Article browsing                                  |
| Article details     | Full permitted article presentation               |
| Discover            | Sports, competitions, teams and players           |
| Sport details       | Sport-specific information                        |
| Competition details | Fixtures, results and standings                   |
| Team details        | Team information and associated content           |
| Player details      | Player information and available statistics       |
| Community           | Discussions and community feeds                   |
| Create post         | User-generated content submission                 |
| Notifications       | Updates and notification history                  |
| Search              | Global content discovery                          |
| Profile             | User information and activity                     |
| Settings            | Preferences, account and privacy controls         |

### 5.3 Mobile-specific requirements

* Push notifications.

* Deep links into articles, matches, teams and communities.

* Share links to external applications.

* Android back-navigation support.

* Responsive behaviour for different screen sizes.

* Graceful handling of intermittent connectivity.

* Secure local storage for authentication credentials.

* Cached content for previously accessed screens where appropriate.

* Notification permission requests at an appropriate point, not unnecessarily at first launch.

Offline access should initially be treated as a resilience feature rather than a promise of complete offline functionality.

### 5.4 Platform parity

The web and Android applications should use the same backend, content records, user identities and business rules.

A user should not have separate accounts or inconsistent follow preferences across platforms.

### 6\. Recommended technical architecture

This is a proposed architecture for a new project. It is not a claim that the technologies have already been selected or deployed.

### 6.1 Recommended technology stack

| Layer                 | Proposed technology               | Reason                                                |
| --------------------- | --------------------------------- | ----------------------------------------------------- |
| Web                   | Next.js + React + TypeScript      | Responsive web application and public content pages   |
| Android               | React Native + Expo + TypeScript  | Shared language and faster cross-platform development |
| Backend API           | TypeScript service layer          | Central business logic and integration control        |
| Database              | PostgreSQL                        | Relational data and strong consistency                |
| Authentication        | Supabase Auth or equivalent       | Managed account infrastructure                        |
| Realtime              | Supabase Realtime or equivalent   | Event and community updates                           |
| File storage          | S3-compatible object storage      | User uploads and approved media                       |
| Background processing | Worker and scheduled jobs         | Data ingestion and notifications                      |
| Push notifications    | Firebase Cloud Messaging          | Android push delivery                                 |
| Search                | PostgreSQL initially              | Search without introducing another dependency         |
| Advanced search       | Meilisearch or Typesense          | Possible future scaling                               |
| Monitoring            | Sentry and structured logs        | Error and operational visibility                      |
| Analytics             | Privacy-conscious event analytics | Product usage measurement                             |

### Important architecture decision

The backend must own the platform's business logic.

The web and Android applications should not communicate directly with sports-data providers using secret API credentials.

Instead:

Sporteefied Web Application

Next.js · React · TypeScript

Sporteefied Android Application

React Native · Expo · TypeScript

Sporteefied Backend / API Layer

Authentication · Business rules · Permissions · API contracts

PostgreSQL

Users · Content · Sports · Community

Storage

Approved media and uploads

Background workers

Ingestion · Sync · Jobs

Realtime / Push

Live updates · Notifications

External providers and content sources

Sports APIs · News feeds · Licensed media · Other integrations

This separation prevents an individual provider from becoming the foundation of the entire application.

### 6.2 Architecture principles

* Provider-independent data models.

* One authoritative Sporteefied database.

* Shared API contracts between web and Android.

* Background processing for external data ingestion.

* Explicit source attribution and licensing records.

* Role-based permissions.

* Auditable administrative and moderation actions.

* Versioned APIs and migration-safe database changes.

* Centralized error handling and observability.

* A modular structure that can grow without requiring a complete rewrite.

### Suggested project structure

```text
sporteefied/
├── apps/
│   ├── web/
│   └── android/
│
├── services/
│   ├── api/
│   ├── ingestion/
│   ├── notifications/
│   └── moderation/
│
├── packages/
│   ├── types/
│   ├── validation/
│   ├── api-client/
│   ├── business-logic/
│   ├── design-tokens/
│   └── config/
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── policies/
│
├── infrastructure/
│   ├── deployment/
│   ├── monitoring/
│   └── scripts/
│
└── documentation/
    ├── product/
    ├── architecture/
    ├── api/
    ├── security/
    └── operations/
```

The shared packages should contain platform-neutral code. Native Android UI and web-specific UI should remain separate.

### 7\. Database design

The database must support multiple sports, competitions, event types, providers and content formats.

A central design risk is assuming all sports have the same structure. Football has goals and cards; tennis has sets and games; cricket has innings and wickets. A rigid universal match table would create problems.

The solution is a shared event model with sport-specific extensions.

### 7.1 Core database domains

Identity and access

* users

* user_profiles

* user_roles

* role_permissions

* user_sessions

* user_preferences

Sports information

* sports

* sport_categories

* countries

* competitions

* seasons

* teams

* players

* team_memberships

* competition_participants

Events and statistics

* events

* event_participants

* event_status_history

* event_scores

* event_statistics

* event_periods

* standings

* sport_specific_event_data

Media and editorial

* articles

* article_versions

* authors

* categories

* tags

* article_tags

* media_assets

* content_sources

* source_licences

* external_content_links

Community

* communities

* community_memberships

* posts

* comments

* reactions

* polls

* poll_options

* poll_votes

* content_reports

* moderation_actions

Personalization

* user_follows

* bookmarks

* notification_preferences

* user_interests

Platform operations

* providers

* provider_credentials

* provider_mappings

* ingestion_jobs

* ingestion_logs

* audit_logs

* notifications

* device_tokens

This is a logical schema proposal. Actual tables and columns should be finalized during detailed design and implementation.

### 7.2 Key relationships

```mermaid
erDiagram
    USERS ||--o{ USER_FOLLOWS : follows
    USERS ||--o{ POSTS : creates
    USERS ||--o{ COMMENTS : writes
    USERS ||--o{ BOOKMARKS : saves

    SPORTS ||--o{ COMPETITIONS : contains
    SPORTS ||--o{ EVENTS : categorizes
    COMPETITIONS ||--o{ SEASONS : has
    SEASONS ||--o{ EVENTS : schedules

    EVENTS ||--o{ EVENT_PARTICIPANTS : includes
    TEAMS ||--o{ EVENT_PARTICIPANTS : participates
    PLAYERS ||--o{ TEAM_MEMBERSHIPS : belongs_to

    ARTICLES ||--o{ ARTICLE_TAGS : has
    TAGS ||--o{ ARTICLE_TAGS : classifies

    COMMUNITIES ||--o{ COMMUNITY_MEMBERSHIPS : contains
    COMMUNITIES ||--o{ POSTS : hosts
    POSTS ||--o{ COMMENTS : receives

    PROVIDERS ||--o{ INGESTION_JOBS : supplies
    PROVIDERS ||--o{ PROVIDER_MAPPINGS : maps
```

### 7.3 Important entity design

Sports

Each sport should have:

* Unique internal ID.

* Name.

* Slug.

* Parent category where relevant.

* Active status.

* Available data capabilities.

* Display configuration.

Events

A general event should contain:

* Internal event ID.

* Sport ID.

* Competition ID, where applicable.

* Season ID, where applicable.

* Start time in UTC.

* Display timezone handled by the application.

* Event status.

* Venue, where available.

* Source provider references.

Event participants

A flexible participant structure is important. Participants may be teams, individual players, pairs or other entities.

Event statistics

Statistics should support:

* Statistic type.

* Value and unit.

* Period or segment.

* Participant association.

* Source provider.

* Timestamp.

* Sport-specific attributes.

Provider mappings

Every imported external entity should be mapped to an internal Sporteefied entity. External IDs should never be used as Sporteefied's primary IDs.

This prevents duplicate teams, competitions and events when multiple data providers are introduced.

### 7.4 Data integrity requirements

* Use unique constraints for provider mappings.

* Use foreign keys for core relationships.

* Use indexes for frequently queried relationships.

* Store timestamps consistently.

* Maintain provider provenance.

* Track when external records were last synchronized.

* Use database migrations for schema changes.

* Avoid deleting historical events or editorial records without an explicit retention policy.

* Keep a record of changes to critical records.

### 8\. Integrations and external resources

Sporteefied will need several categories of integrations. The key is not to connect the largest possible number of APIs. It is to select sources that legally and reliably satisfy actual product requirements.

### 8.1 Integration categories

| Integration        | Purpose                      | Selection requirement                                     |
| ------------------ | ---------------------------- | --------------------------------------------------------- |
| Sports data APIs   | Scores, fixtures, statistics | Coverage, accuracy, rate limits and redistribution rights |
| News feeds         | Discover news                | Publisher permissions and attribution requirements        |
| Editorial CMS      | Manage Sporteefied content    | Drafts, approval and publishing workflows                 |
| Authentication     | Accounts and sessions        | Security and account lifecycle support                    |
| File storage       | Images and uploads           | Access control and file safety                            |
| Push notifications | Android notifications        | Delivery and user preferences                             |
| Search             | Content discovery            | Relevance, indexing and scalability                       |
| Analytics          | Product measurement          | Privacy and data minimization                             |
| Monitoring         | Errors and performance       | Alerting and operational visibility                       |
| Moderation         | Protect communities          | Reporting, review and enforcement tools                   |

### 8.2 Sports data providers to evaluate

These are candidate providers and public resources to investigate, not confirmed integrations or assurances of free commercial use.

| Candidate           | Evaluation focus                            |
| ------------------- | ------------------------------------------- |
| TheSportsDB         | Broad sports and team coverage              |
| football-data.org   | Football competitions and results           |
| API-Football        | Football fixtures, standings and statistics |
| OpenLigaDB          | Football results and fixtures               |
| SportsDataIO        | Professional league coverage                |
| Sportmonks          | Football and other sports data              |
| OpenF1              | Formula 1 data                              |
| Jolpica-F1          | Historical Formula 1 data                   |
| Cricsheet           | Structured cricket data                     |
| StatsBomb Open Data | Selected football event datasets            |
| NFLverse            | American football datasets                  |
| OpenDota            | Dota 2 statistics                           |

Useful official starting points:

* [TheSportsDB](https://www.thesportsdb.com/?utm_source=chatgpt.com)

* [football-data.org](https://www.football-data.org/?utm_source=chatgpt.com)

* [API-Football](https://www.api-football.com/?utm_source=chatgpt.com)

* [OpenLigaDB](https://www.openligadb.de/?utm_source=chatgpt.com)

* [SportsDataIO](https://sportsdata.io/?utm_source=chatgpt.com)

* [Sportmonks](https://www.sportmonks.com/?utm_source=chatgpt.com)

* [OpenF1](https://openf1.org/?utm_source=chatgpt.com)

* [Jolpica-F1](https://github.com/Jolpica/jolpica-f1?utm_source=chatgpt.com)

* [Cricsheet](https://cricsheet.org/?utm_source=chatgpt.com)

* [StatsBomb Open Data](https://github.com/statsbomb/open-data?utm_source=chatgpt.com)

* [NFLverse](https://github.com/nflverse?utm_source=chatgpt.com)

* [OpenDota](https://www.opendota.com/?utm_source=chatgpt.com)

### 8.3 News and editorial sources

Potential sources to investigate:

* [The Guardian Open Platform](https://open-platform.theguardian.com/?utm_source=chatgpt.com)

* [NewsAPI](https://newsapi.org/?utm_source=chatgpt.com)

* [GNews](https://gnews.io/?utm_source=chatgpt.com)

* [NewsData.io](https://newsdata.io/?utm_source=chatgpt.com)

* [BBC Sport](https://www.bbc.com/sport?utm_source=chatgpt.com)

* [ESPN](https://www.espn.com/?utm_source=chatgpt.com)

* [Sky Sports](https://www.skysports.com/?utm_source=chatgpt.com)

* [The Guardian Sport](https://www.theguardian.com/sport?utm_source=chatgpt.com)

A news API returning an article does not automatically grant permission to reproduce the article, its images or its full text.

Sporteefied should distinguish three content classes:

* External content: permitted headlines, metadata, limited excerpts where allowed, attribution and links to original publishers.

* Sporteefied editorial content: original articles written or commissioned for the platform.

* User-generated content: community posts, comments, polls and other permitted contributions.

### 8.4 Integration acceptance checklist

Before connecting any provider, document:

* Supported sports.

* Supported countries and competitions.

* Historical data availability.

* Live-data availability.

* Update frequency.

* API request limits.

* Free-tier restrictions.

* Commercial-use rights.

* Redistribution and display permissions.

* Image and media rights.

* Attribution requirements.

* Rate-limit behaviour.

* Provider reliability.

* Data quality.

* Terms of service and licence version.

* Cost if usage exceeds free limits.

A public GitHub repository is not automatically licensed for commercial redistribution. Likewise, an API described as free may prohibit commercial use or public display.

### 8.5 Provider adapter design

Every integration should implement a common internal interface.

For example:

```ts
interface SportsDataProvider {
  getSports(): Promise<Sport[]>;
  getCompetitions(sportId: string): Promise<Competition[]>;
  getEvents(params: EventQuery): Promise<SportEvent[]>;
  getEventDetails(eventId: string): Promise<EventDetails | null>;
}
```

A provider adapter translates the provider's response into Sporteefied's internal data model.

The ingestion service then:

* Fetches the provider's data.

* Validates the response.

* Maps external IDs to Sporteefied IDs.

* Normalizes the data.

* Checks for duplicates.

* Updates the database.

* Records provenance and synchronization time.

* Logs failures and retries eligible requests.

This structure allows one provider to be replaced without rebuilding the user interface.

### 9\. UI/UX design system

The design should feel like a premium sports destination rather than a generic news template.

### 9.1 Recommended visual direction

![FIFA World Cup Live Match App by MD SAKIB for ILmix Studio | UI/UX Agency on Dribbble](https://images.openai.com/static-rsc-4/g-roIMaD_wru82pv83IzK7RqtmoFq_DmHp4bpKeqp4EsbIyjB-E3BU_9kQxAi8wRnIM0oM--e-UjBMZzzucXgz1HvVCJmGe3wHm2ulvDH19hFlQDaXh9Xe46luJu2dVVkou6uMfvpCXb7xKuwSo5iabZY8d3YrP3DOWVIM3vB0WqaHNuRIrFsWLU-3QVkmNO?purpose=fullsize)

Dark editorial theme

High-contrast sports imagery and strong hierarchy.

![USA Today Redesign Concept Sport by Slava Kornilov for Geex Arts on Dribbble](https://images.openai.com/static-rsc-4/qamEtQwWcll77OPmUE0d9POOEpAPs1AW08R3UK2KK6R77WYhZxuHc53qso0k_OLCMpNPjpy5zthkto6rY6oahkQO3TvCqkV7Csr9GPQ6Axmk8nF5E0_qTwwhZnjT_VeH5mhIe6hm3E6w3RyNRcjKCle-Ym69L-KSeOQjCGS_Vn-PMkuekHAf1UmG80GTXlo2?purpose=fullsize)

Light editorial theme

Clean reading experience and clear information density.

A dark-first visual direction is a reasonable starting proposal, with a light theme available as an option. Final branding, colours, logo and typography still require approval.

### 9.2 Reusable design components

* Navigation bars.

* Sports category selectors.

* News cards.

* Featured story cards.

* Live score cards.

* Match status indicators.

* Competition tables.

* Team and player cards.

* Statistics panels.

* Community post cards.

* Comment sections.

* Poll components.

* Notification items.

* Search bars and filters.

* Loading skeletons.

* Empty states.

* Error and unavailable-data states.

### 9.3 Information hierarchy

The homepage should prioritize:

* Important current sports stories.

* Live or upcoming events relevant to the user.

* Followed sports and competitions.

* Trending or popular discussions.

* Latest news.

* Discovery of other sports and communities.

The precise order should be tested. The platform should not assume that football must always occupy the most prominent position.

### 9.4 Design rules

* Consistent spacing and typography.

* Strong distinction between editorial headlines and data.

* Clearly labelled live and completed events.

* Readable scoreboards on mobile.

* Accessible colours and contrast.

* Consistent team, player and competition imagery.

* No misleading live indicators.

* No fabricated statistics or empty placeholders presented as real data.

* Every screen should have loading, empty, error and success states.

### 10\. Security, privacy and account protection

Security must be built into the foundation rather than added just before launch.

### 10.1 Authentication and authorization

* Secure account creation and login.

* Email verification where applicable.

* Password recovery.

* Secure session management.

* Server-side role validation.

* Strong protection for administrative accounts.

* Rate limits on authentication endpoints.

* Session revocation and account recovery controls.

### 10.2 Database security

* Enforce least-privilege access.

* Apply row-level security where supported.

* Keep private user data inaccessible to public queries.

* Never expose provider secrets in frontend code.

* Restrict administrative operations to authorized roles.

* Use parameterized database queries.

* Validate all user input.

* Use migration reviews before production deployment.

### 10.3 API security

* Authentication for protected endpoints.

* Authorization on every sensitive operation.

* Request validation.

* Rate limiting.

* Abuse detection.

* Safe error messages.

* CORS restrictions.

* Secure secrets management.

* Protection against replay or duplicate webhook processing where applicable.

### 10.4 User privacy

* Collect only necessary information.

* Explain how account data is used.

* Provide account and privacy settings.

* Define data-retention rules.

* Provide an account deletion process.

* Avoid exposing private user activity.

* Document third-party data sharing.

* Establish a privacy policy appropriate to the countries in which the service operates.

Because the audience is global, privacy requirements should be assessed against applicable laws in relevant jurisdictions, including GDPR where applicable and other regional privacy regimes.

### 10.5 Security verification

Before launch:

* Authentication tests.

* Authorization tests.

* Database permission tests.

* API security tests.

* File-upload validation.

* Dependency vulnerability scanning.

* Secret scanning.

* Backup restoration test.

* Abuse and rate-limit tests.

* Administrative access review.

### 11\. Community moderation and safety

A community platform requires moderation infrastructure from its first public release.

### 11.1 Community rules

The platform should establish rules covering:

* Harassment and targeted abuse.

* Threats and intimidation.

* Hate speech.

* Spam and scams.

* Impersonation.

* Illegal content.

* Copyright infringement.

* Personal information exposure.

* Manipulated or deceptive content.

* Repeated disruptive behaviour.

The final policy should be reviewed and published before user-generated content is enabled.

### 11.2 Reporting workflow

User reports content

Report enters moderation queue

Moderator reviews content and context

No violation

Close report

Violation

Take action

Record decision and notify relevant parties

### 11.3 Moderation features

The administration system should support:

* Report queues.

* Report categories.

* Content review.

* Content removal or restriction.

* User warnings.

* Temporary suspensions.

* Account bans.

* Appeals or review requests.

* Moderator notes.

* Action history.

* Audit trails.

Automated moderation can assist with identifying potentially harmful content, but should not be the only mechanism for handling difficult or context-sensitive decisions.

### 11.4 Anti-abuse measures

* Rate limits on posting and commenting.

* Duplicate-content detection.

* Spam filtering.

* Account verification controls.

* Limits on suspicious repeated actions.

* Abuse reporting.

* Moderator escalation.

* Audit logs.

### 12\. Administration dashboard

The administration dashboard is essential to operating the platform.

![FIFA Live Streaming Dashboard | Sports Analytics Admin Panel by Farhan ahmed Jibon on Dribbble](https://images.openai.com/static-rsc-4/Jge1udxZQw_lPezDpX8871tZuXfbtKJRT0x6ZDPbTAN02Ml4vapvI9rNVmMpaQHwCLDtSNbCTBeVG5YvtdBezR_G1ncr45QwxDUwRHNMmHBLwihrjdU-P9olZwyDfFuw0D0h660yRhvAwbYm88ArBakNL5AqJEbePprG75NoPafyAgdlPU1buayYPxhuIp4w?purpose=fullsize)

### Required administration areas

| Module        | Capabilities                                  |
| ------------- | --------------------------------------------- |
| Dashboard     | Platform activity and operational status      |
| Editorial     | Create, review, schedule and publish articles |
| Content       | Manage categories, tags and media             |
| Sports        | Manage sports and competition taxonomy        |
| Events        | Review imported event information             |
| Providers     | Configure integrations and provider mappings  |
| Ingestion     | Monitor synchronization jobs and errors       |
| Users         | Search and manage accounts                    |
| Moderation    | Review reports and enforce community rules    |
| Notifications | Manage supported notification workflows       |
| Audit logs    | Review sensitive administrative activity      |
| Settings      | Manage platform configuration                 |

Administrative functions should be protected by role-based permissions and audited.

### 13\. API and backend requirements

The API should expose stable, documented contracts to both client applications.

Illustrative API routes:

| Method | Endpoint              | Purpose                   |
| ------ | --------------------- | ------------------------- |
| GET    | /api/v1/sports        | Retrieve sports catalogue |
| GET    | /api/v1/news          | Retrieve articles         |
| GET    | /api/v1/news/:id      | Retrieve article          |
| GET    | /api/v1/events        | Retrieve sports events    |
| GET    | /api/v1/events/:id    | Retrieve event details    |
| GET    | /api/v1/competitions  | Retrieve competitions     |
| GET    | /api/v1/teams/:id     | Retrieve team             |
| GET    | /api/v1/players/:id   | Retrieve player           |
| GET    | /api/v1/standings/:id | Retrieve standings        |
| GET    | /api/v1/search        | Search supported content  |
| GET    | /api/v1/communities   | Retrieve communities      |
| POST   | /api/v1/posts         | Create community post     |
| POST   | /api/v1/comments      | Create comment            |
| POST   | /api/v1/reports       | Submit content report     |
| GET    | /api/v1/notifications | Retrieve notifications    |
| POST   | /api/v1/follows       | Follow an entity          |
| DELETE | /api/v1/follows/:id   | Unfollow an entity        |

These are proposed API contracts, not existing endpoints.

All protected operations must verify authentication and permissions server-side.

### 14\. Quality and acceptance requirements

The platform should not be considered complete merely because the screens render.

Each feature must be tested against its expected behaviour.

| Area             | Acceptance condition                                            |
| ---------------- | --------------------------------------------------------------- |
| Authentication   | Users can register, sign in, recover access and sign out        |
| Sports catalogue | Sports can be added without schema redesign                     |
| Event data       | Provider data is validated and mapped correctly                 |
| News             | Articles display correct metadata and attribution               |
| Search           | Users can find supported content                                |
| Personalization  | Followed entities affect relevant feeds                         |
| Community        | Authorized users can create and interact with permitted content |
| Moderation       | Reported content can be reviewed and actioned                   |
| Notifications    | Preferences and delivery are respected                          |
| Web              | Responsive across supported screen sizes                        |
| Android          | Core workflows work on supported Android devices                |
| Security         | Unauthorized access attempts are rejected                       |
| Reliability      | Provider failures do not crash the application                  |
| Operations       | Logs and alerts expose important failures                       |

### Non-functional requirements

These targets should be finalized after deployment environment and expected traffic are established.

* Responsive performance.

* Resilient provider integration.

* Recoverable database backups.

* Secure handling of credentials.

* Observable background jobs.

* Consistent application behaviour.

* Accessible user interfaces.

* Maintainable code.

* Automated testing.

* Versioned API and database changes.

Do not invent a numerical uptime or latency SLA before infrastructure and traffic assumptions are known.

### 15\. Phased execution roadmap

The roadmap below prioritizes establishing a working, verifiable foundation before adding the full range of sports and social capabilities.

### Implementation sequence

* Phase 0 — Discovery and verification

    Establish the requirements, provider rights and technical baseline.

* Phase 1 — Foundation

    Create the monorepo, database, backend and application foundations.

* Phase 2 — Sports data infrastructure

    Implement the sports catalogue, events, provider adapters and ingestion.

* Phase 3 — Media and editorial

    Build the article system, homepage and content administration.

* Phase 4 — Web and Android core applications

    Deliver the primary browsing and discovery experiences.

* Phase 5 — Fan communities

    Implement posts, comments, reporting and moderation.

* Phase 6 — Personalization and engagement

    Implement following, notifications, bookmarks and approved engagement features.

* Phase 7 — Security, testing and launch

    Verify functionality, permissions, operations and deployment readiness.

* Phase 8 — Expansion

    Expand sports, data coverage, languages and capabilities based on evidence.

### Phase 0 — Discovery and verification

First priority

Objective: Remove uncertainty before committing to architecture and implementation.

| ID    | Task                                         | Expected outcome                       |
| ----- | -------------------------------------------- | -------------------------------------- |
| P0-01 | Establish detailed product requirements      | Approved scope document                |
| P0-02 | Define initial user journeys                 | User-flow diagrams                     |
| P0-03 | Define content classes and publishing rights | Content policy                         |
| P0-04 | Build sports coverage matrix                 | Sport-by-sport capability plan         |
| P0-05 | Evaluate sports API providers                | Provider evaluation report             |
| P0-06 | Evaluate news and media sources              | Content rights register                |
| P0-07 | Define database entities                     | Approved data model                    |
| P0-08 | Define web and Android screen maps           | Screen inventory                       |
| P0-09 | Define security and moderation baseline      | Security and moderation specifications |
| P0-10 | Select deployment and development workflow   | Technical decision record              |

Completion criteria: No critical architectural decision depends on an unverified API, licence, product assumption or deployment constraint.

### Phase 1 — Engineering foundation

Objective: Establish a working development environment.

| ID    | Task                                 | Workstream  | Acceptance                                            |
| ----- | ------------------------------------ | ----------- | ----------------------------------------------------- |
| P1-01 | Create Git repository                | Engineering | Version control works                                 |
| P1-02 | Set up monorepo                      | Engineering | Applications and shared packages build                |
| P1-03 | Configure TypeScript                 | Engineering | Strict type checking                                  |
| P1-04 | Set up linting and formatting        | Engineering | Automated checks pass                                 |
| P1-05 | Set up automated tests               | Engineering | Test runner works                                     |
| P1-06 | Create database environment          | Backend     | Database accessible                                   |
| P1-07 | Establish migration workflow         | Backend     | Migrations apply and roll back safely where supported |
| P1-08 | Implement authentication             | Backend     | Account lifecycle works                               |
| P1-09 | Implement role and permission model  | Backend     | Protected operations enforced                         |
| P1-10 | Create API foundation                | Backend     | Versioned API operational                             |
| P1-11 | Establish logging and error handling | Operations  | Errors are observable                                 |
| P1-12 | Configure deployment environments    | Operations  | Development and staging deploy                        |

Completion criteria: The web app and Android app can communicate with the backend and authenticate against the same user system.

### Phase 2 — Sports data infrastructure

Objective: Make the platform capable of representing sports and importing reliable data.

| ID    | Task                                        | Acceptance                              |
| ----- | ------------------------------------------- | --------------------------------------- |
| P2-01 | Create sports taxonomy                      | Sports can be managed dynamically       |
| P2-02 | Create competitions and seasons             | Competition hierarchy works             |
| P2-03 | Create teams and player records             | Entities can be linked                  |
| P2-04 | Create general event model                  | Events can be represented               |
| P2-05 | Create sport-specific event extension model | Different scoring formats are supported |
| P2-06 | Create provider interface                   | Provider adapters follow one contract   |
| P2-07 | Implement first approved provider           | Data imports successfully               |
| P2-08 | Implement provider mapping                  | External IDs map to internal entities   |
| P2-09 | Implement scheduled ingestion               | Data synchronization works              |
| P2-10 | Implement retry and error handling          | Provider outages are isolated           |
| P2-11 | Implement data provenance                   | Imported records identify their source  |
| P2-12 | Build event API endpoints                   | Clients can retrieve event information  |

Completion criteria: At least one legally approved sports-data source works end to end. The architecture must support additional providers without redesigning the event model.

### Phase 3 — Media and editorial

Objective: Build Sporteefied's content publishing and discovery system.

| ID    | Task                                      | Acceptance                                |
| ----- | ----------------------------------------- | ----------------------------------------- |
| P3-01 | Create article database model             | Articles persist correctly                |
| P3-02 | Implement editorial roles                 | Authorized editors can manage content     |
| P3-03 | Implement article creation                | Drafts can be created                     |
| P3-04 | Implement editing and version history     | Changes are traceable                     |
| P3-05 | Implement review and publication workflow | Content can be approved and published     |
| P3-06 | Implement categories and tags             | Content can be classified                 |
| P3-07 | Implement source attribution              | External sources are credited correctly   |
| P3-08 | Implement media management                | Approved images and assets can be managed |
| P3-09 | Build news APIs                           | Applications can retrieve articles        |
| P3-10 | Build homepage content feeds              | Editorial content appears correctly       |

Completion criteria: An authorized editor can create, review, publish and update an article, and both clients can display it.

### Phase 4 — Core applications

Objective: Deliver the primary web and Android experiences.

### Web workstream

| ID    | Task                                   | Acceptance                              |
| ----- | -------------------------------------- | --------------------------------------- |
| W4-01 | Implement design tokens and components | Shared UI foundations                   |
| W4-02 | Implement responsive navigation        | Navigation works at all supported sizes |
| W4-03 | Build homepage                         | Content and event feeds display         |
| W4-04 | Build news listing                     | Filters and pagination work             |
| W4-05 | Build article page                     | Article metadata and content display    |
| W4-06 | Build sports directory                 | Sports can be discovered                |
| W4-07 | Build competition pages                | Competition information displays        |
| W4-08 | Build event pages                      | Event details display                   |
| W4-09 | Build search                           | Supported entities can be searched      |
| W4-10 | Implement SEO foundations              | Public pages have appropriate metadata  |

### Android workstream

| ID    | Task                                | Acceptance                           |
| ----- | ----------------------------------- | ------------------------------------ |
| A4-01 | Set up Expo application             | Android build works                  |
| A4-02 | Implement design foundations        | Shared styling is consistent         |
| A4-03 | Implement authentication screens    | Account lifecycle works              |
| A4-04 | Implement onboarding                | Interests can be selected            |
| A4-05 | Implement bottom navigation         | Primary sections are accessible      |
| A4-06 | Build home feed                     | Content and event data display       |
| A4-07 | Build news screens                  | News browsing works                  |
| A4-08 | Build article details               | Articles render correctly            |
| A4-09 | Build live and fixtures screens     | Event information displays           |
| A4-10 | Build sport and competition screens | Discovery works                      |
| A4-11 | Implement deep links                | Shared links open the correct screen |
| A4-12 | Test Android device compatibility   | Supported devices work               |

Completion criteria: Users can browse the same core Sporteefied content from web and Android.

### Phase 5 — Fan communities

| ID    | Task                            | Acceptance                        |
| ----- | ------------------------------- | --------------------------------- |
| P5-01 | Create community data model     | Communities can be created        |
| P5-02 | Implement community discovery   | Users can browse communities      |
| P5-03 | Implement membership            | Users can join and leave          |
| P5-04 | Implement posts                 | Authorized users can publish      |
| P5-05 | Implement comments              | Authorized users can respond      |
| P5-06 | Implement reactions if approved | Reactions persist correctly       |
| P5-07 | Implement content reporting     | Users can submit reports          |
| P5-08 | Implement moderation queue      | Moderators can review reports     |
| P5-09 | Implement moderation actions    | Actions are permission-controlled |
| P5-10 | Implement audit records         | Decisions can be traced           |

Completion criteria: The platform supports community participation and a working moderation lifecycle.

### Phase 6 — Personalization and engagement

| ID    | Task                                   | Acceptance                                      |
| ----- | -------------------------------------- | ----------------------------------------------- |
| P6-01 | Implement following                    | Users can follow sports and entities            |
| P6-02 | Implement personalized feed            | Followed interests affect content               |
| P6-03 | Implement bookmarks                    | Saved content is accessible                     |
| P6-04 | Implement notification preferences     | Users control eligible updates                  |
| P6-05 | Integrate Android push                 | Notifications reach registered devices          |
| P6-06 | Implement in-app notifications         | Notification history works                      |
| P6-07 | Implement polls                        | Voting and results work                         |
| P6-08 | Evaluate predictions                   | Requirements and legal implications established |
| P6-09 | Implement approved engagement features | Selected workflows are functional               |

### Phase 7 — Security, testing and launch

| ID    | Task                            | Acceptance                     |
| ----- | ------------------------------- | ------------------------------ |
| P7-01 | Execute functional test suite   | Core user journeys pass        |
| P7-02 | Execute permission tests        | Unauthorized operations fail   |
| P7-03 | Execute API security tests      | Security issues addressed      |
| P7-04 | Execute moderation tests        | Reporting and enforcement work |
| P7-05 | Execute provider failure tests  | External failures are isolated |
| P7-06 | Test Android devices            | Supported devices pass         |
| P7-07 | Test web responsiveness         | Supported screen sizes pass    |
| P7-08 | Test performance                | Major bottlenecks addressed    |
| P7-09 | Verify backups                  | Restoration succeeds           |
| P7-10 | Review privacy and terms        | Policies are ready             |
| P7-11 | Configure production monitoring | Alerts and logs work           |
| P7-12 | Conduct release review          | Launch blockers resolved       |

### Phase 8 — Expansion

Expansion should be driven by actual usage, data coverage and operational evidence.

Potential expansion areas:

* Additional sports data providers.

* More leagues and competitions.

* More historical statistics.

* More languages.

* More editorial categories.

* Richer community features.

* More advanced search.

* Advanced personalization.

* Additional Android capabilities.

* More media integrations.

Do not expand merely to increase the number of integrations. Each addition should improve a user journey or address a demonstrated coverage gap.

### 16\. Testing strategy

Testing should be integrated into every phase.

| Test type         | What it verifies                                  |
| ----------------- | ------------------------------------------------- |
| Unit tests        | Individual business rules and functions           |
| Integration tests | Database, APIs and provider adapters              |
| Contract tests    | Data exchanged between services and clients       |
| End-to-end tests  | Complete user journeys                            |
| Security tests    | Authentication, authorization and data protection |
| UI tests          | Rendering and interaction behaviour               |
| Device tests      | Android compatibility                             |
| Performance tests | Application responsiveness                        |
| Resilience tests  | Behaviour during external service failures        |
| Moderation tests  | Reporting, review and enforcement                 |

### Critical end-to-end journeys

* Visitor opens Sporteefied and reads a sports story.

* User registers and selects sports interests.

* User follows a team and sees relevant content.

* User opens an event and views available data.

* User searches for a player or competition.

* User creates a community post.

* Another user comments.

* A user reports inappropriate content.

* A moderator reviews and acts on the report.

* An editor publishes an article that appears on both platforms.

### 17\. Project status and execution tracking

The following is the initial baseline. Since the project is new, no implementation tasks should be marked complete without evidence.

Roadmap tracker

Initial baseline

### 0 / 106

Illustrative task checklist. Check an item only after implementation and verification.

0% of checklist marked complete

P0 · Discovery and verification

0/10

01

02

03

04

05

06

07

08

09

10

P1 · Engineering foundation

0/12

01

02

03

04

05

06

07

08

09

10

11

12

P2 · Sports data infrastructure

0/12

01

02

03

04

05

06

07

08

09

10

11

12

P3 · Media and editorial

0/10

01

02

03

04

05

06

07

08

09

10

P4 · Core applications

0/22

01

02

03

04

05

06

07

08

09

10

11

12

13

14

15

16

17

18

19

20

21

22

P5 · Fan communities

0/10

01

02

03

04

05

06

07

08

09

10

P6 · Personalization and engagement

0/9

01

02

03

04

05

06

07

08

09

P7 · Security, testing and launch

0/12

01

02

03

04

05

06

07

08

09

10

11

12

P8 · Expansion

0/9

01

02

03

04

05

06

07

08

09

Reset checklist

Checklist state is interactive in this view; it is not a persisted project-management system.

### Definition of done for every task

A task is complete only when:

* The intended implementation exists.

* The acceptance criteria pass.

* Relevant automated tests pass.

* Errors and edge cases have been considered.

* Documentation has been updated where necessary.

* Dependencies and integration behaviour are verified.

* The change is committed to version control.

### 18\. Major risks and controls

| Risk                           | Potential consequence                     | Control                                            |
| ------------------------------ | ----------------------------------------- | -------------------------------------------------- |
| Unlicensed news content        | Copyright and legal exposure              | Source rights register and link-first publishing   |
| Sports API restrictions        | Data cannot be displayed or redistributed | Licence checks before integration                  |
| Inconsistent sports models     | Expensive database redesign               | Shared event model with sport-specific extensions  |
| Provider outages               | Missing or stale scores                   | Adapters, caching and retry logic                  |
| Duplicate entities             | Incorrect teams and events                | Provider mappings and deduplication                |
| Community abuse                | Unsafe user experience                    | Reporting and moderation before open participation |
| Excessive feature scope        | Delayed launch                            | Phased delivery and acceptance gates               |
| Poor mobile performance        | User abandonment                          | Device testing and performance monitoring          |
| Weak access controls           | Data exposure or abuse                    | Role-based authorization and security testing      |
| Unclear free-service economics | Unexpected operating costs                | Budget and provider cost review before launch      |

### 19\. Decisions required before implementation

The product direction is established, but a few decisions materially affect the first release. These should be resolved during Phase 0.

| Decision                 | Current status                                                    | Why it matters                                               |
| ------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| Advertising              | Undecided                                                         | Determines advertising technology and privacy considerations |
| Guest browsing           | Proposed, not confirmed                                           | Affects authentication boundaries                            |
| Registration methods     | Undecided                                                         | Determines identity integration                              |
| Initial language support | Undecided                                                         | Affects localization and editorial workflows                 |
| Community publishing     | Undecided                                                         | Determines posting permissions and review model              |
| Messaging                | Undecided                                                         | Changes realtime, privacy and abuse requirements             |
| Predictions              | Undecided                                                         | Changes engagement and potentially regulatory considerations |
| Video hosting            | Undecided                                                         | Has major storage, bandwidth and rights implications         |
| Launch sports coverage   | All sports vision confirmed; initial provider coverage unresolved | Determines launch readiness                                  |
| Deployment environment   | Not specified                                                     | Affects hosting, cost and operational architecture           |

Free monetization interpretation: The platform will be free to access. Whether this also means no advertisements, sponsorships or other revenue mechanisms has not been confirmed. The architecture should not depend on any monetization method.

### 20\. Recommended immediate execution order

The most important thing is not to start building dozens of screens before the underlying data, rights and product boundaries are understood.

I recommend beginning with these five deliverables:

1

Sporteefied Product Requirements Document

A formal specification of features, users, workflows, permissions, exclusions and acceptance criteria.

2

Sports and content provider evaluation matrix

A verified list of sources, endpoints, sports coverage, rate limits, costs and licensing restrictions.

3

Database and API technical specification

Final entity relationships, migration plan, API contracts and provider mapping strategy.

4

Web and Android UI/UX specification

Screen-by-screen layouts, interaction flows, reusable components and responsive behaviour.

5

Implementation-ready engineering backlog

Granular tasks, dependencies, acceptance tests, integration requirements and status tracking.

### Final product direction

Sporteefied should be engineered as a global, multi-sport media and community platform with its own content, identity, data and community infrastructure.

Its most important architectural decision is to keep the platform independent of any one sports-data provider or publisher. Its most important product decision is to make sports and communities extensible from the beginning. Its most important delivery decision is to build and verify the foundations before attempting broad coverage.

The next concrete step should be Phase 0: turn this specification into an implementation-ready PRD, provider verification matrix, database blueprint and engineering backlog. That creates a reliable starting point for a coding agent or development team without pretending that unverified integrations or unfinished features already exist.
I’ll proceed with Sporteefied Phase 0 and turn the product direction into an implementation package: a formal PRD, provider evaluation and licensing register, database and API blueprint, UI/UX requirements, and a dependency-ordered engineering backlog.

I’ll preserve the confirmed decisions: global audience, all sports, free access, new development, web and Android, and the exact Sporteefied name and tagline. Anything not yet decided will be labelled as an open decision rather than treated as a requirement.

The Sporteefied Phase 0 baseline document has been created successfully.

Sporteefied — Phase 0 Product & Engineering Baseline

Word document · Version 0.1

Created

Download the Sporteefied Phase 0 specification

### What's included

* Formal product requirements and scope boundaries.

* Web and Android functional requirements.

* Proposed technical architecture and repository structure.

* Database entities, relationships and data integrity rules.

* Proposed API endpoints and contracts.

* Sports and news provider evaluation, including licensing restrictions.

* UI/UX design requirements.

* Security, privacy and moderation requirements.

* Testing and acceptance criteria.

* A phased engineering backlog with task IDs, dependencies, owners and acceptance conditions.

* Open decisions and project risks.

### Important provider findings

The initial research identified restrictions that materially affect Sporteefied's free-access objective:

* TheSportsDB's free access is for development and testing; publishing an app requires an appropriate paid plan. TheSportsDB.com +1

* OpenLigaDB provides an ODbL-licensed dataset permitting commercial use with attribution, but coverage and API reliability need consideration. OpenLigaDB +1

* Cricsheet provides historical cricket datasets under specified open-data licences. Cricsheet

* NewsAPI and GNews impose restrictions on their free tiers for production/commercial use. News API +2

One outstanding deliverable

Not yet created

The companion Excel workbook containing the filterable provider register, requirements tracker, open-decision register and detailed execution backlog remains unfinished.

Data analysis is temporarily unavailable. It is estimated to become available again in approximately 24 hours, although that is not guaranteed.

My recommendation: Treat Phase 0 as the current project baseline. The first implementation milestone should be the approved technical foundation—not prematurely building the entire application before provider rights, database design and deployment decisions are settled.
Awesome name—Sporteefied is catchy, clean, and works great for both web and mobile.
Since you want to build both a Web app and an Android app powered by 100+ free sports news feeds and open data sources, the smartest move is to use a Shared Backend Architecture. Instead of making your web app and Android app fetch 100 RSS feeds separately (which would slow down users' phones and get blocked), you build one central backend that collects, cleans, and caches the news, and serves it to both apps via a single fast API.
Here is the complete, 100% free blueprint to build Sporteefied from scratch.
1. The Free Tech Stack for "Sporteefied"
| Layer | Best Free Tech Choice | Why It Works for Sporteefied |
|---|---|---|
| Web App | Next.js (React) + Tailwind CSS | Fast, SEO-friendly (great if you want Google traffic to your news snippets), and deploys free on Vercel. |
| Android App | React Native (Expo) or Flutter | If you pick Expo (React Native), you can reuse almost all of your JavaScript/TypeScript logic, types, and API hooks between your Web app and Android app. |
| Central Database | Supabase (PostgreSQL) | Generous free tier (500MB database, 50,000 monthly active users), built-in user auth (for saving favorite teams), and instant REST/GraphQL APIs. |
| News Aggregator (Cron) | Node.js + rss-parser on GitHub Actions | 100% free compute. You can schedule a GitHub Action to run every 15 minutes, fetch 100+ sports RSS/ESPN JSON feeds, deduplicate them, and insert new stories into Supabase. |
2. Core Features to Build for V1 (MVP)
Don't try to build every sport at once. Launch Sporteefied V1 with a tight, fast experience:
 * Unified "For You" & "Latest" Feed: Pulls from your 100+ RSS/JSON sources, sorted chronologically with clean source badges (e.g., ESPN, BBC Sport, Sky Sports, Goal) and category tags (Football, Basketball, F1, Combat Sports).
 * League & Team Filters: Let users filter news by league (Premier League, Champions League, NBA, NFL, F1, Afcon/NPFL) or search by club name.
 * Live Score Ticker at the Top: Powered by the keyless ESPN /scoreboard JSON endpoints so users see live match scores right above the breaking news.
 * In-App Reader / Clean Preview Modal: Show the headline, cover image, 2-sentence summary, and a "Read Full Story" button that opens the original publisher URL in an in-app browser tab (keeping you 100% compliant with copyright and Google Play Store policies).
 * Bookmarks / Saved Articles: Stored locally on the device (or synced via Supabase if logged in).
3. Folder Structure (Monorepo Setup)
If you use Next.js + Expo, you can keep your entire project in one GitHub repository:
sporteefied/
├── apps/
│   ├── web/                 # Next.js web application
│   └── mobile/              # Expo (React Native) Android app
├── packages/
│   └── shared/              # Shared TypeScript types, API client, and team logos
└── scraper/
    ├── sources.json         # Your list of 100+ sports RSS & ESPN JSON URLs
    └── fetch-news.js        # Node.js script triggered every 15 mins via GitHub Actions

4. Important Google Play Store Rule for News Apps
Since you are publishing on Android (Google Play), Google has a strict News Policy you must follow so your app doesn't get rejected during review:
 * Declare as a News App in the Google Play Console.
 * Include a "Contact / Publisher Info" page inside the app (e.g., an About Sporteefied screen with an email address and clear statement that Sporteefied is a news aggregator linking to original publishers).
 * Always credit the original source clearly on every article card and link directly to the original article URL.
Where would you like to start building?
Tell me what you want to tackle first, and I'll generate the exact code for you:
 * The News Aggregator Engine (sources.json + fetch-news.js): A ready-to-run Node.js script with 50–100+ categorized sports RSS/JSON feeds that deduplicates articles and saves them to Supabase or a JSON API.
 * The Database Schema & API Setup: Exact SQL tables for Supabase (articles, categories, bookmarks) + auto-cleanup so your free database never fills up.
 * The Frontend UI Prototype: A sleek, dark-mode Sporteefied web dashboard (Next.js/HTML) with live score tickers, league tabs, and news cards so you can see and test your app immediately.
To pull 100+ sports news sources, live endpoints, and datasets into a free sports app without hitting paid API paywalls, combine curated GitHub meta-repos, keyless public JSON endpoints, open-source scraper/aggregator repos, and unlimited Google News/publisher RSS feeds.
1. Mega-Directory GitHub Repos (100+ APIs & Datasets in One Place)
Instead of hunting one by one, clone or browse these repositories that catalog hundreds of free sports endpoints and open datasets:
 * public-apis/public-apis (Sports & Fitness section): The largest crowd-sourced directory of free APIs on GitHub, featuring a dedicated Sports & Fitness category covering football, basketball, motorsports, cycling, cricket, and esports.
 * moose-lab/awesome-sports-ai: A massive, actively maintained directory of open-source sports APIs, live feeds, reference datasets, and runnable app prototypes across soccer, basketball, American football, tennis, and motorsports.
 * AhmedEH28/Awesome-Sports-Analytics-AI: Curated collection of open sports datasets, leagues, and code repositories across soccer, basketball, NFL, MLB, cricket, tennis, and hockey.
 * openfootball (GitHub Organization): Completely free, public-domain football (soccer) datasets in JSON/CSV format (football.json) for the Premier League, Champions League, World Cup, La Liga, Bundesliga, and more—no API key required.
 * SportsDataverse (GitHub Organization): Open-source ecosystem of free APIs, Python/R packages (sportsdataverse-py), and JSON repositories for NBA, College Football, Women's Basketball, and Soccer.
 * nflverse (GitHub Organization): Open-source NFL data ecosystem with free play-by-play, roster, schedule, and news/transaction feeds.
2. Keyless Public Sports News & Scoreboard JSON Endpoints
Major networks power their own frontends using public JSON endpoints. They require no API key and return clean JSON with headlines, summaries, images, and live scores (cache them on your backend so you don't spam their servers):
 * ESPN Public JSON Endpoints:
   * NFL News: [https://site.api.espn.com/apis/site/v2/sports/football/nfl/news](https://site.api.espn.com/apis/site/v2/sports/football/nfl/news)
   * NBA News: [https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news](https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news)
   * Premier League News: [https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news](https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news)
   * Champions League News: [https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/news](https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/news)
   * La Liga News: [https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/news](https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/news)
   * F1 News: [https://site.api.espn.com/apis/site/v2/sports/racing/f1/news](https://site.api.espn.com/apis/site/v2/sports/racing/f1/news)
     (Tip: Replace /news with /scoreboard or /teams on any of those URLs to get live scores and team rosters in JSON.)
 * Reddit Public Sports JSON Feeds: Append .json to any sports subreddit to get a live, keyless JSON stream of breaking news, highlights, and match threads:
   * [https://www.reddit.com/r/soccer/hot.json](https://www.reddit.com/r/soccer/hot.json)
   * [https://www.reddit.com/r/nba/hot.json](https://www.reddit.com/r/nba/hot.json)
   * [https://www.reddit.com/r/nfl/hot.json](https://www.reddit.com/r/nfl/hot.json)
   * [https://www.reddit.com/r/formula1/hot.json](https://www.reddit.com/r/formula1/hot.json)
   * [https://www.reddit.com/r/MMA/hot.json](https://www.reddit.com/r/MMA/hot.json)
 * TheSportsDB: Free public test key 123 (30 requests/minute) for team badges, player bios, stadium info, and basic fixtures.
3. Open-Source GitHub Repos for Sports APIs & Scrapers
Ready-made repos you can self-host or import directly into your backend:
 * DIYgod/RSSHub: Open-source Node.js feed generator that converts thousands of sports sites (Goal.com, Sky Sports, Transfermarkt, Bleacher Report, BBC, local sports blogs) into clean, unified RSS or JSON feeds.
 * tunjayoff/sofascore_scraper (Python / FastAPI / Docker): Self-hosted HTTP API and scraper for SofaScore match data, lineups, and statistics.
 * rezarahiminia/livescoreFootball (JavaScript): Open-source REST API for live football scores, standings, and fixtures across major leagues.
 * swar/nba_api (Python): Open-source API client for NBA.com stats, player profiles, box scores, and game logs.
 * statsbomb/open-data (JSON): Free, official repository of granular soccer match event data (passes, shots, lineups).
 * FastF1 (Python): Open-source library for Formula 1 timing, telemetry, session schedules, and weather data.
4. Unlimited Free News Feeds (100+ Sources with Zero Rate Limits)
To guarantee 100+ fresh sports articles every hour without API keys or daily quotas, combine Google News RSS queries with direct publisher RSS feeds:
 * Dynamic Google News Sports RSS (Infinite Topics/Teams): Any search query works as a live XML/RSS feed:
   * General Sports: [https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-US&gl=US&ceid=US:en](https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-US&gl=US&ceid=US:en)
   * Custom Team/League Query: [https://news.google.com/rss/search?q=Premier+League+OR+Champions+League&hl=en-GB&gl=GB&ceid=GB:en](https://news.google.com/rss/search?q=Premier+League+OR+Champions+League&hl=en-GB&gl=GB&ceid=GB:en)
 * Direct Major Publisher RSS Feeds:
   * ESPN: [https://www.espn.com/espn/rss/news](https://www.espn.com/espn/rss/news)
   * BBC Sport: [http://feeds.bbci.co.uk/sport/rss.xml](http://feeds.bbci.co.uk/sport/rss.xml)
   * Sky Sports Football: [https://www.skysports.com/rss/12040](https://www.skysports.com/rss/12040)
   * The Guardian Sport: [https://www.theguardian.com/sport/rss](https://www.theguardian.com/sport/rss)
   * CBS Sports: [https://www.cbssports.com/rss/headlines/](https://www.cbssports.com/rss/headlines/)
   * Yahoo Sports: [https://sports.yahoo.com/rss/](https://sports.yahoo.com/rss/)
How to wire this into your app: Run a lightweight cron job (Node.js rss-parser or Python feedparser) every 15–30 minutes to fetch these URLs, deduplicate by link/title, store the headline, excerpt, thumbnail, and source URL in a free database (Supabase, MongoDB Atlas, or SQLite), and serve your app from your own database.
Got it—you want GitHub repositories, open-source datasets, hidden/public JSON endpoints, and directory repos so you can pull 100+ sports news sources, scores, and datasets for free without getting blocked by paid API paywalls.
Here is the ultimate developer toolkit of GitHub repositories, hidden public sports endpoints, and open-source RSS/scraper engines to build a full-featured free sports app.
1. Mega-Directory GitHub Repos (100+ APIs & Datasets in One Place)
Instead of hunting one by one, clone or bookmark these curated GitHub repositories that maintain hundreds of free sports APIs, endpoints, and datasets:
 * public-apis/public-apis (Sports & Fitness section): The largest crowd-sourced directory of free APIs on GitHub, with a dedicated Sports & Fitness category covering football, basketball, motorsports, cycling, cricket, and esports.
 * moose-lab/awesome-sports-ai: A massive, actively maintained directory of open-source sports APIs, live feeds, datasets, and runnable app prototypes across soccer, basketball, American football, tennis, and running.
 * callmeed/public-sports-apis: A developer collection of undocumented/public JSON scoreboard and news endpoints from ESPN, NBA, Bleacher Report, and Yahoo.
 * openfootball (GitHub Organization): Provides completely free, public-domain football (soccer) datasets in JSON/CSV format (football.json) for the Premier League, Champions League, World Cup, La Liga, Bundesliga, and more—no API key required.
 * SportsDataverse (GitHub Organization): A massive open-source organization maintaining free APIs, R/Python packages, and JSON data repositories for NBA (hoopR), College Football (cfbfastR), Women's Basketball (wehoop), and Soccer.
2. Undocumented / Keyless Public Sports News & Score Endpoints
Major sports networks power their own websites using public JSON endpoints. They require no API key, return clean JSON, and include sports news articles, headlines, images, and live scores (note: use a backend cache/proxy so you don't spam their servers):
 * ESPN Public News & Scoreboard Endpoints:
   * NFL News: [https://site.api.espn.com/apis/site/v2/sports/football/nfl/news](https://site.api.espn.com/apis/site/v2/sports/football/nfl/news)
   * NBA News: [https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news](https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news)
   * Premier League News: [https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news](https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news)
   * Champions League News: [https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/news](https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/news)
   * La Liga News: [https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/news](https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/news)
   * F1 News: [https://site.api.espn.com/apis/site/v2/sports/racing/f1/news](https://site.api.espn.com/apis/site/v2/sports/racing/f1/news)
     (Tip: Swap /news for /scoreboard or /teams on any of those URLs to get live scores and team data in JSON!)
 * Reddit Public Sports JSON Feeds: Append .json to any sports subreddit to get a live, keyless JSON feed of breaking sports news, highlights, and discussions:
   * [https://www.reddit.com/r/soccer/hot.json](https://www.reddit.com/r/soccer/hot.json)
   * [https://www.reddit.com/r/nba/hot.json](https://www.reddit.com/r/nba/hot.json)
   * [https://www.reddit.com/r/nfl/hot.json](https://www.reddit.com/r/nfl/hot.json)
   * [https://www.reddit.com/r/formula1/hot.json](https://www.reddit.com/r/formula1/hot.json)
   * [https://www.reddit.com/r/MMA/hot.json](https://www.reddit.com/r/MMA/hot.json)
3. Open-Source GitHub Repos for Sports APIs & Scrapers
If you want ready-made code to self-host your own API or scrape live data cleanly:
 * swar/nba_api (Python): The gold-standard open-source API client for NBA.com—gives you every stat, player profile, box score, and game log for free.
 * tunjayoff/sofascore_scraper (Python / FastAPI / Docker): Self-hosted HTTP API, CLI, and scraper for SofaScore match data, lineups, and statistics.
 * rezarahiminia/livescoreFootball (JavaScript): Open-source REST API for live football scores, standings, and fixtures across major leagues.
 * alfianlosari/XCAFootballStats (JSON / Swift): Open-source database of football leagues, teams, and season schedules in clean JSON.
 * statsbomb/open-data (JSON): Official free, open-source repository of granular soccer match event data (passes, shots, lineups) from StatsBomb.
 * rsshub (DIYgod/RSSHub on GitHub): An open-source Node.js app you can self-host (or use public instances of) that turns thousands of sports sites (BBC, Goal.com, Sky Sports, Transfermarkt, Bleacher Report, local sports blogs) into clean, unified RSS/JSON feeds.
4. How to Combine 100+ Free Sports News Sources into One Feed
If you want 100+ sports news feeds in your app without hitting rate limits:
 * Use an Open-Source Feed Aggregator Repo: Self-host FreshRSS, Miniflux, or RSS-Bridge (all free on GitHub) on a free-tier cloud server (like Render, Railway, or Oracle Cloud).
 * Import an OPML Sports Bundle: Feed 100+ sports RSS URLs (ESPN, BBC Sport, Sky Sports, Goal, Yahoo Sports, CBS Sports, Fox Sports, Bleacher Report, The Guardian Sport, Marca, L'Équipe) into it.
 * Expose One JSON Endpoint to Your App: Both FreshRSS and RSSHub output a single, clean JSON feed that your mobile or web app can consume infinitely with zero rate limits.
Building a free sports app with high-volume news reposting requires separating news/article APIs (for headlines and stories) from scores/stats APIs (for live matches and tables), as very few free providers do both well.
Because free APIs enforce rate limits, the standard architecture to get 100+ stories a day without paying is to use a backend cron job to pull articles in batches, save them to your own database, and serve your users from your cache.
1. Best Free Sports News APIs (High Volume)
These APIs return headlines, summaries, images, and source URLs filtered specifically for sports:
| API Provider | Free Tier Limit | Best For & Key Catch |
|---|---|---|
| NewsData.io | 200 credits/day (~2,000 articles) | Best for volume & production. Allows commercial use on the free tier and returns 10 articles per credit, easily clearing 100+ articles daily. |
| APITube.io | 1,000 requests/day | Best for real-time feeds. Indexes 300k+ sources, tags teams/players automatically, and supports webhooks/streaming. |
| GNews API | 100 requests/day | Best for quick prototypes. Very clean JSON structure for top sports headlines; each request can pull up to 10 articles. |
| NewsAPI.org | 100 requests/day | Localhost/testing only. Great data, but their free tier strictly prohibits deploying to a live public app or website. |
2. Free Unlimited Alternative: Direct RSS Feeds
If you want 100+ articles per hour with zero API keys or rate limits, parse official sports RSS feeds directly on your backend (using libraries like rss-parser in Node.js or feedparser in Python):
 * ESPN: [https://www.espn.com/espn/rss/news](https://www.espn.com/espn/rss/news) (plus league-specific feeds for NFL, NBA, Soccer, etc.)
 * BBC Sport: [http://feeds.bbci.co.uk/sport/rss.xml](http://feeds.bbci.co.uk/sport/rss.xml)
 * Sky Sports: [https://www.skysports.com/rss/12040](https://www.skysports.com/rss/12040) (Football) and [https://www.skysports.com/rss/0,20514,11095,00.xml](https://www.skysports.com/rss/0,20514,11095,00.xml) (General)
 * Yahoo Sports: [https://sports.yahoo.com/rss/](https://sports.yahoo.com/rss/)
3. Best Free Live Scores & Stats APIs
If your app also needs match fixtures, standings, and team logos alongside the news:
 * TheSportsDB: Completely free with public test key 123 (30 requests/minute). Great for team badges, player bios, and basic schedules.
 * API-SPORTS (API-Football, etc.): 100 requests/day per sport forever. Includes live scores, lineups, and standings across 2,000+ competitions.
 * football-data.org: 10 calls/minute forever for major European football leagues (Premier League, La Liga, Champions League, etc.).
 * BALLDONTLIE: 5 requests/minute free across NBA, NFL, MLB, NHL, and major soccer leagues.
Crucial Rules for "Reposting" News Safely
 * Never scrape or repost full article bodies: Full-text reproduction violates copyright and will get your app removed from app stores or hosting providers.
 * Use the "Snippet + Link" model: Repost the headline, 1–2 sentence summary/excerpt, thumbnail image, publication timestamp, and a prominent "Read full story at [Source]" link pointing back to the original publisher.
 * Cache on your backend: Never let your mobile/web app call the news API directly when a user opens the app. Have your server fetch 20–50 articles every couple of hours, store them in a database (like Supabase, Firebase, or MongoDB), and have your app read from there.
