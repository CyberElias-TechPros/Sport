import type { ProviderEvent } from './provider.js';

export type NormalizedEvent = {
  providerKey: string;
  providerEventId: string;
  sportSlug: string;
  competitionSlug: string | null;
  competitionName: string | null;
  startTimeUtc: string;
  venue: string | null;
  status: ProviderEvent['status'];
  round: string | null;
  participants: Array<{
    name: string;
    shortName: string | null;
    side: 'home' | 'away';
    score: number | null;
  }>;
  sportSpecificData: Record<string, unknown>;
};

function cleanString(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeProviderEvent(event: ProviderEvent): NormalizedEvent {
  const start = new Date(event.startTimeUtc);
  if (Number.isNaN(start.getTime())) {
    throw new Error(`Invalid startTimeUtc for provider event ${event.providerKey}:${event.providerEventId}`);
  }

  const participants: NormalizedEvent['participants'] = [];
  if (event.home?.name) {
    participants.push({
      name: event.home.name.trim(),
      shortName: cleanString(event.home.shortName),
      side: 'home',
      score: typeof event.home.score === 'number' ? event.home.score : null,
    });
  }
  if (event.away?.name) {
    participants.push({
      name: event.away.name.trim(),
      shortName: cleanString(event.away.shortName),
      side: 'away',
      score: typeof event.away.score === 'number' ? event.away.score : null,
    });
  }

  return {
    providerKey: event.providerKey,
    providerEventId: event.providerEventId,
    sportSlug: event.sportSlug.trim().toLowerCase(),
    competitionSlug: cleanString(event.competitionSlug),
    competitionName: cleanString(event.competitionName),
    startTimeUtc: start.toISOString(),
    venue: cleanString(event.venue),
    status: event.status,
    round: cleanString(event.round),
    participants,
    sportSpecificData: {
      ...(event.metadata ?? {}),
      providerKey: event.providerKey,
      providerEventId: event.providerEventId,
    },
  };
}
