import type { ProviderEvent, ProviderFetchParams, SportsDataProvider } from './provider.js';

/**
 * Mock provider for development/tests and interface validation.
 * This is NOT a real external feed and must not be treated as licensed sports data.
 */
export class MockSportsProvider implements SportsDataProvider {
  readonly key = 'mock';
  readonly name = 'Sporteefied Mock Provider';
  readonly kind = 'mock' as const;

  async fetchEvents(_params: ProviderFetchParams): Promise<ProviderEvent[]> {
    return [
      {
        providerKey: this.key,
        providerEventId: 'mock-football-001',
        sportSlug: 'football',
        competitionSlug: 'demo-premier-league',
        competitionName: 'Demo Premier League',
        startTimeUtc: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        venue: 'Demo Stadium',
        status: 'scheduled',
        round: 'Matchday 1',
        home: { name: 'Northbridge FC', shortName: 'NOR', score: null },
        away: { name: 'Eastvale United', shortName: 'EAS', score: null },
        metadata: { source: 'mock', note: 'Demo data only' },
      },
      {
        providerKey: this.key,
        providerEventId: 'mock-basketball-001',
        sportSlug: 'basketball',
        competitionSlug: 'demo-basketball-league',
        competitionName: 'Demo Basketball League',
        startTimeUtc: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        venue: 'Demo Arena',
        status: 'live',
        round: 'Game 5',
        home: { name: 'Metro Hoops', shortName: 'MET', score: 54 },
        away: { name: 'Coastal Kings', shortName: 'COA', score: 51 },
        metadata: { source: 'mock', note: 'Demo data only' },
      },
    ];
  }
}
