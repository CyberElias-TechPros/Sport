export type ProviderEventStatus =
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'postponed'
  | 'cancelled'
  | 'delayed';

export type ProviderEvent = {
  providerKey: string;
  providerEventId: string;
  sportSlug: string;
  competitionSlug?: string | null;
  competitionName?: string | null;
  startTimeUtc: string;
  venue?: string | null;
  status: ProviderEventStatus;
  round?: string | null;
  home?: { name: string; shortName?: string | null; score?: number | null } | null;
  away?: { name: string; shortName?: string | null; score?: number | null } | null;
  metadata?: Record<string, unknown>;
};

export type ProviderFetchParams = {
  since?: string;
  until?: string;
  sportSlug?: string;
};

export interface SportsDataProvider {
  readonly key: string;
  readonly name: string;
  readonly kind: 'mock' | 'licensed' | 'internal';
  fetchEvents(params: ProviderFetchParams): Promise<ProviderEvent[]>;
}
