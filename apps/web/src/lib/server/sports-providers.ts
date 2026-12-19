import 'server-only';

export type NormalizedEvent = {
  providerKey: string;
  providerEventId: string;
  sportSlug: string;
  competitionSlug: string | null;
  competitionName: string | null;
  startTimeUtc: string;
  venue: string | null;
  status: 'scheduled' | 'live' | 'completed' | 'postponed' | 'cancelled' | 'delayed';
  round: string | null;
  participants: Array<{ name: string; shortName: string | null; side: 'home' | 'away' | 'neutral'; score: number | null }>;
  sportSpecificData: Record<string, unknown>;
};

type EspnLeague = {
  espnSport: string;
  espnLeague: string;
  sportSlug: string;
  competitionName: string;
  competitionSlug: string;
};

// Keyless public ESPN scoreboard JSON endpoints (factual score/schedule data).
// Attribution: source is ESPN public scoreboard endpoint; we store normalized facts + linkless IDs.
const ESPN_LEAGUES: EspnLeague[] = [
  { espnSport: 'football', espnLeague: 'nfl', sportSlug: 'american-football', competitionName: 'NFL', competitionSlug: 'nfl' },
  { espnSport: 'basketball', espnLeague: 'nba', sportSlug: 'basketball', competitionName: 'NBA', competitionSlug: 'nba' },
  { espnSport: 'baseball', espnLeague: 'mlb', sportSlug: 'baseball', competitionName: 'MLB', competitionSlug: 'mlb' },
  { espnSport: 'hockey', espnLeague: 'nhl', sportSlug: 'ice-hockey', competitionName: 'NHL', competitionSlug: 'nhl' },
  { espnSport: 'soccer', espnLeague: 'eng.1', sportSlug: 'football', competitionName: 'English Premier League', competitionSlug: 'english-premier-league' },
  { espnSport: 'soccer', espnLeague: 'esp.1', sportSlug: 'football', competitionName: 'La Liga', competitionSlug: 'la-liga' },
  { espnSport: 'soccer', espnLeague: 'ger.1', sportSlug: 'football', competitionName: 'Bundesliga', competitionSlug: 'bundesliga' },
  { espnSport: 'soccer', espnLeague: 'ita.1', sportSlug: 'football', competitionName: 'Serie A', competitionSlug: 'serie-a' },
  { espnSport: 'soccer', espnLeague: 'fra.1', sportSlug: 'football', competitionName: 'Ligue 1', competitionSlug: 'ligue-1' },
  { espnSport: 'soccer', espnLeague: 'uefa.champions', sportSlug: 'football', competitionName: 'UEFA Champions League', competitionSlug: 'uefa-champions-league' },
  { espnSport: 'soccer', espnLeague: 'usa.1', sportSlug: 'football', competitionName: 'MLS', competitionSlug: 'mls' },
  { espnSport: 'racing', espnLeague: 'f1', sportSlug: 'formula-1', competitionName: 'Formula 1', competitionSlug: 'formula-1-world-championship' },
  { espnSport: 'tennis', espnLeague: 'atp', sportSlug: 'tennis', competitionName: 'ATP Tennis', competitionSlug: 'atp-tour' },
  { espnSport: 'tennis', espnLeague: 'wta', sportSlug: 'tennis', competitionName: 'WTA Tennis', competitionSlug: 'wta-tour' },
  { espnSport: 'golf', espnLeague: 'pga', sportSlug: 'golf', competitionName: 'PGA Tour', competitionSlug: 'pga-tour' },
  { espnSport: 'mma', espnLeague: 'ufc', sportSlug: 'mma', competitionName: 'UFC', competitionSlug: 'ufc' },
  { espnSport: 'football', espnLeague: 'college-football', sportSlug: 'american-football', competitionName: 'NCAA Football', competitionSlug: 'ncaa-football' },
  { espnSport: 'basketball', espnLeague: 'mens-college-basketball', sportSlug: 'basketball', competitionName: "NCAA Men's Basketball", competitionSlug: 'ncaa-mens-basketball' },
  { espnSport: 'basketball', espnLeague: 'wnba', sportSlug: 'basketball', competitionName: 'WNBA', competitionSlug: 'wnba' },
  { espnSport: 'basketball', espnLeague: 'womens-college-basketball', sportSlug: 'basketball', competitionName: "NCAA Women's Basketball", competitionSlug: 'ncaa-womens-basketball' },
  { espnSport: 'soccer', espnLeague: 'uefa.europa', sportSlug: 'football', competitionName: 'UEFA Europa League', competitionSlug: 'uefa-europa-league' },
  { espnSport: 'soccer', espnLeague: 'eng.2', sportSlug: 'football', competitionName: 'EFL Championship', competitionSlug: 'efl-championship' },
  { espnSport: 'soccer', espnLeague: 'eng.fa', sportSlug: 'football', competitionName: 'FA Cup', competitionSlug: 'fa-cup' },
  { espnSport: 'soccer', espnLeague: 'ned.1', sportSlug: 'football', competitionName: 'Eredivisie', competitionSlug: 'eredivisie' },
  { espnSport: 'soccer', espnLeague: 'por.1', sportSlug: 'football', competitionName: 'Primeira Liga', competitionSlug: 'primeira-liga' },
  { espnSport: 'soccer', espnLeague: 'mex.1', sportSlug: 'football', competitionName: 'Liga MX', competitionSlug: 'liga-mx' },
  { espnSport: 'soccer', espnLeague: 'sco.1', sportSlug: 'football', competitionName: 'Scottish Premiership', competitionSlug: 'scottish-premiership' },
  { espnSport: 'racing', espnLeague: 'irl', sportSlug: 'motorsport', competitionName: 'IndyCar', competitionSlug: 'indycar-series' },
];

function mapEspnStatus(state: unknown, name: unknown): NormalizedEvent['status'] {
  const n = String(name ?? '').toLowerCase();
  if (n.includes('postponed')) return 'postponed';
  if (n.includes('canceled') || n.includes('cancelled')) return 'cancelled';
  if (n.includes('delayed')) return 'delayed';
  const s = String(state ?? '').toLowerCase();
  if (s === 'in') return 'live';
  if (s === 'post') return 'completed';
  return 'scheduled';
}

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function parseScore(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

async function fetchJson(url: string, timeoutMs = 10000): Promise<{ data: unknown; httpStatus: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: 'application/json',
        // ESPN blocks non-browser UAs with 403. Use a standard Chrome UA.
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      cache: 'no-store',
    });
    if (!res.ok) return { data: null, httpStatus: res.status };
    return { data: await res.json(), httpStatus: res.status };
  } catch {
    return { data: null, httpStatus: 0 };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeEspnEvent(event: unknown, league: EspnLeague): NormalizedEvent | null {
  const e = asRecord(event);
  if (!e) return null;
  const id = e.id ?? e.uid;
  const date = typeof e.date === 'string' ? e.date : null;
  if (!id || !date) return null;
  const dt = new Date(date);
  if (Number.isNaN(dt.getTime())) return null;

  const competitions = asArray(e.competitions);
  const comp = asRecord(competitions[0]);
  const competitors = asArray(comp?.competitors);
  const statusObj = asRecord(comp?.status) ?? asRecord(e.status);
  const statusType = asRecord(statusObj?.type);
  const status = mapEspnStatus(statusType?.state, statusType?.name ?? statusType?.description);

  const venueObj = asRecord(comp?.venue);
  const venue = typeof venueObj?.fullName === 'string' ? venueObj.fullName : null;

  const participants: NormalizedEvent['participants'] = [];
  for (const c of competitors) {
    const cr = asRecord(c);
    if (!cr) continue;
    const team = asRecord(cr.team) ?? asRecord(cr.athlete);
    const name = (typeof team?.displayName === 'string' && team.displayName)
      || (typeof team?.shortDisplayName === 'string' && team.shortDisplayName)
      || (typeof cr.name === 'string' && cr.name)
      || null;
    if (!name) continue;
    const shortName = (typeof team?.abbreviation === 'string' && team.abbreviation)
      || (typeof team?.shortDisplayName === 'string' && team.shortDisplayName)
      || null;
    const homeAway = cr.homeAway === 'home' ? 'home' : cr.homeAway === 'away' ? 'away' : 'neutral';
    const score = parseScore(cr.score);
    participants.push({ name, shortName, side: homeAway, score });
  }

  // Need at least one participant for a meaningful event; allow 1 for motorsport-ish cases.
  if (participants.length === 0) {
    // For F1/racing scoreboard, competitors may be in a different shape; fall back to event name.
    const name = typeof e.name === 'string' ? e.name : typeof e.shortName === 'string' ? e.shortName : null;
    if (!name) return null;
    participants.push({ name, shortName: null, side: 'neutral', score: null });
  }

  const roundObj = asRecord(comp?.type);
  const round = (typeof roundObj?.abbreviation === 'string' && roundObj.abbreviation)
    || (typeof roundObj?.text === 'string' && roundObj.text)
    || (typeof e.season === 'object' && typeof asRecord(e.season)?.type === 'object' && typeof asRecord(asRecord(e.season)?.type)?.name === 'string' ? String(asRecord(asRecord(e.season)?.type)?.name) : null)
    || null;

  return {
    providerKey: 'espn',
    providerEventId: `espn:${league.espnSport}:${league.espnLeague}:${String(id)}`,
    sportSlug: league.sportSlug,
    competitionSlug: league.competitionSlug,
    competitionName: league.competitionName,
    startTimeUtc: dt.toISOString(),
    venue,
    status,
    round,
    participants,
    sportSpecificData: {
      source: 'espn-scoreboard',
      providerKey: 'espn',
      providerEventId: `espn:${league.espnSport}:${league.espnLeague}:${String(id)}`,
      espnSport: league.espnSport,
      espnLeague: league.espnLeague,
      espnEventId: String(id),
      attribution: 'Factual score/schedule data from ESPN public scoreboard endpoint.',
    },
  };
}

export async function fetchEspnScoreboardEvents(): Promise<{ events: NormalizedEvent[]; leaguesFetched: number; leaguesFailed: number; errors: string[] }> {
  const events: NormalizedEvent[] = [];
  let leaguesFetched = 0;
  let leaguesFailed = 0;
  const errors: string[] = [];

  // Fetch in small batches to be polite.
  const batchSize = 4;
  for (let i = 0; i < ESPN_LEAGUES.length; i += batchSize) {
    const batch = ESPN_LEAGUES.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(async (league) => {
      const url = `https://site.api.espn.com/apis/site/v2/sports/${encodeURIComponent(league.espnSport)}/${encodeURIComponent(league.espnLeague)}/scoreboard`;
      const { data: json, httpStatus } = await fetchJson(url);
      if (httpStatus === 0) {
        // Network failure / timeout.
        errors.push(`${league.espnSport}/${league.espnLeague}: network error`);
        return { league, list: [] as unknown[], httpStatus };
      }
      if (httpStatus !== 200) {
        errors.push(`${league.espnSport}/${league.espnLeague}: HTTP ${httpStatus}`);
        return { league, list: [] as unknown[], httpStatus };
      }
      const root = asRecord(json);
      const list = asArray(root?.events);
      return { league, list, httpStatus };
    }));

    for (const r of results) {
      if (r.status === 'rejected') {
        leaguesFailed++;
        continue;
      }
      const { league, list, httpStatus } = r.value;
      if (httpStatus !== 200) {
        leaguesFailed++;
        continue;
      }
      leaguesFetched++;
      for (const item of list) {
        const normalized = normalizeEspnEvent(item, league);
        if (normalized) events.push(normalized);
      }
    }
  }

  return { events, leaguesFetched, leaguesFailed, errors };
}
