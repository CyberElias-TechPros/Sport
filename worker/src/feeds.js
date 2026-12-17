// 65 direct-publisher feeds, mirrored from Sport/apps/web/src/lib/server/rss.ts.
// The 20 Google News aggregator feeds are intentionally excluded:
//  - their encrypted link tokens cannot be resolved by plain HTTP (429 "automated queries"),
//  - every story they aggregate is already carried by the direct publisher feeds above.
export const FEEDS = [
  // --- BBC (public RSS) ---
  { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml', category: 'general' },
  { name: 'BBC Football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', category: 'football' },
  { name: 'BBC Cricket', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml', category: 'cricket' },
  { name: 'BBC Rugby Union', url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml', category: 'rugby' },
  { name: 'BBC Tennis', url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml', category: 'tennis' },
  { name: 'BBC Formula 1', url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml', category: 'formula-1' },
  { name: 'BBC Golf', url: 'https://feeds.bbci.co.uk/sport/golf/rss.xml', category: 'golf' },
  { name: 'BBC Boxing', url: 'https://feeds.bbci.co.uk/sport/boxing/rss.xml', category: 'boxing' },
  { name: 'BBC Athletics', url: 'https://feeds.bbci.co.uk/sport/athletics/rss.xml', category: 'athletics' },
  { name: 'BBC American Football', url: 'https://feeds.bbci.co.uk/sport/american-football/rss.xml', category: 'american-football' },
  { name: 'BBC Basketball', url: 'https://feeds.bbci.co.uk/sport/basketball/rss.xml', category: 'basketball' },

  // --- Sky Sports (public RSS) ---
  { name: 'Sky Sports', url: 'https://www.skysports.com/rss/12040', category: 'general' },
  { name: 'Sky Sports Football', url: 'https://www.skysports.com/rss/11095', category: 'football' },
  { name: 'Sky Sports Premier League', url: 'https://www.skysports.com/rss/11661', category: 'football' },
  { name: 'Sky Sports F1', url: 'https://www.skysports.com/rss/12433', category: 'formula-1' },
  { name: 'Sky Sports Cricket', url: 'https://www.skysports.com/rss/12123', category: 'cricket' },
  { name: 'Sky Sports Tennis', url: 'https://www.skysports.com/rss/12110', category: 'tennis' },
  { name: 'Sky Sports Golf', url: 'https://www.skysports.com/rss/12176', category: 'golf' },
  { name: 'Sky Sports Boxing', url: 'https://www.skysports.com/rss/12183', category: 'boxing' },
  { name: 'Sky Sports Rugby Union', url: 'https://www.skysports.com/rss/12321', category: 'rugby' },
  { name: 'Sky Sports NFL', url: 'https://www.skysports.com/rss/12118', category: 'american-football' },
  { name: 'Sky Sports NBA', url: 'https://www.skysports.com/rss/27118', category: 'basketball' },
  { name: 'Sky Sports Transfer News', url: 'https://www.skysports.com/rss/11095', category: 'football' },

  // --- Guardian (public RSS) ---
  { name: 'Guardian Sport', url: 'https://www.theguardian.com/sport/rss', category: 'general' },
  { name: 'Guardian Football', url: 'https://www.theguardian.com/football/rss', category: 'football' },
  { name: 'Guardian Cricket', url: 'https://www.theguardian.com/sport/cricket/rss', category: 'cricket' },
  { name: 'Guardian Tennis', url: 'https://www.theguardian.com/sport/tennis/rss', category: 'tennis' },
  { name: 'Guardian F1', url: 'https://www.theguardian.com/sport/formulaone/rss', category: 'formula-1' },
  { name: 'Guardian Rugby Union', url: 'https://www.theguardian.com/sport/rugby-union/rss', category: 'rugby' },
  { name: 'Guardian Golf', url: 'https://www.theguardian.com/sport/golf/rss', category: 'golf' },
  { name: 'Guardian Boxing', url: 'https://www.theguardian.com/sport/boxing/rss', category: 'boxing' },
  { name: 'Guardian US Sport', url: 'https://www.theguardian.com/sport/us-sport/rss', category: 'general' },

  // --- ESPN (public RSS) ---
  { name: 'ESPN Top Headlines', url: 'https://www.espn.com/espn/rss/news', category: 'general' },
  { name: 'ESPN NFL', url: 'https://www.espn.com/espn/rss/nfl/news', category: 'american-football' },
  { name: 'ESPN NBA', url: 'https://www.espn.com/espn/rss/nba/news', category: 'basketball' },
  { name: 'ESPN MLB', url: 'https://www.espn.com/espn/rss/mlb/news', category: 'baseball' },
  { name: 'ESPN NHL', url: 'https://www.espn.com/espn/rss/nhl/news', category: 'ice-hockey' },
  { name: 'ESPN Soccer', url: 'https://www.espn.com/espn/rss/soccer/news', category: 'football' },
  { name: 'ESPN MMA', url: 'https://www.espn.com/espn/rss/mma/news', category: 'mma' },
  { name: 'ESPN Tennis', url: 'https://www.espn.com/espn/rss/tennis/news', category: 'tennis' },
  { name: 'ESPN Golf', url: 'https://www.espn.com/espn/rss/golf/news', category: 'golf' },
  { name: 'ESPN F1', url: 'https://www.espn.com/espn/rss/rpm/news', category: 'formula-1' },
  { name: 'ESPN Boxing', url: 'https://www.espn.com/espn/rss/boxing/news', category: 'boxing' },
  { name: 'ESPN College Football', url: 'https://www.espn.com/espn/rss/ncf/news', category: 'american-football' },
  { name: 'ESPN College Basketball', url: 'https://www.espn.com/espn/rss/ncb/news', category: 'basketball' },

  // --- Yahoo Sports (public RSS) ---
  { name: 'Yahoo Sports', url: 'https://sports.yahoo.com/rss/', category: 'general' },
  { name: 'Yahoo NFL', url: 'https://sports.yahoo.com/nfl/rss/', category: 'american-football' },
  { name: 'Yahoo NBA', url: 'https://sports.yahoo.com/nba/rss/', category: 'basketball' },
  { name: 'Yahoo MLB', url: 'https://sports.yahoo.com/mlb/rss/', category: 'baseball' },
  { name: 'Yahoo NHL', url: 'https://sports.yahoo.com/nhl/rss/', category: 'ice-hockey' },
  { name: 'Yahoo Soccer', url: 'https://sports.yahoo.com/soccer/rss/', category: 'football' },
  { name: 'Yahoo MMA', url: 'https://sports.yahoo.com/mma/rss/', category: 'mma' },
  { name: 'Yahoo Golf', url: 'https://sports.yahoo.com/golf/rss/', category: 'golf' },
  { name: 'Yahoo Tennis', url: 'https://sports.yahoo.com/tennis/rss/', category: 'tennis' },

  // --- CBS Sports (public RSS) ---
  { name: 'CBS Sports', url: 'https://www.cbssports.com/rss/headlines/', category: 'general' },
  { name: 'CBS Sports NFL', url: 'https://www.cbssports.com/rss/headlines/nfl/', category: 'american-football' },
  { name: 'CBS Sports NBA', url: 'https://www.cbssports.com/rss/headlines/nba/', category: 'basketball' },
  { name: 'CBS Sports MLB', url: 'https://www.cbssports.com/rss/headlines/mlb/', category: 'baseball' },
  { name: 'CBS Sports NHL', url: 'https://www.cbssports.com/rss/headlines/nhl/', category: 'ice-hockey' },
  { name: 'CBS Sports Soccer', url: 'https://www.cbssports.com/rss/headlines/soccer/', category: 'football' },
  { name: 'CBS Sports College Football', url: 'https://www.cbssports.com/rss/headlines/college-football/', category: 'american-football' },
  { name: 'CBS Sports College Basketball', url: 'https://www.cbssports.com/rss/headlines/college-basketball/', category: 'basketball' },
  { name: 'CBS Sports Golf', url: 'https://www.cbssports.com/rss/headlines/golf/', category: 'golf' },
  { name: 'CBS Sports Tennis', url: 'https://www.cbssports.com/rss/headlines/tennis/', category: 'tennis' },
  { name: 'CBS Sports UFC', url: 'https://www.cbssports.com/rss/headlines/mma/', category: 'mma' },
];
