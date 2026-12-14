import type { ISODateTimeString, Provenance, UUID } from './common';

export type SportCategorySlug =
  | 'team'
  | 'bat-and-ball'
  | 'racket'
  | 'motorsport'
  | 'combat'
  | 'athletics'
  | 'aquatic'
  | 'winter'
  | 'individual'
  | 'mind'
  | 'other';

export interface Sport {
  id: UUID;
  slug: string;
  name: string;
  category: SportCategorySlug;
  isActive: boolean;
}

export interface Competition {
  id: UUID;
  sportId: UUID;
  countryCode?: string;
  name: string;
  slug: string;
  level?: string;
  isActive: boolean;
}

export interface Season {
  id: UUID;
  competitionId: UUID;
  name: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
}

export interface Team {
  id: UUID;
  sportId: UUID;
  name: string;
  shortName?: string;
  slug: string;
  countryCode?: string;
  logoUrl?: string;
  isActive: boolean;
}

export interface Player {
  id: UUID;
  sportId: UUID;
  fullName: string;
  shortName?: string;
  slug: string;
  countryCode?: string;
  photoUrl?: string;
  isActive: boolean;
}

export type EventStatus =
  'scheduled' | 'live' | 'completed' | 'postponed' | 'cancelled' | 'delayed';

export interface EventParticipant {
  id: UUID;
  eventId: UUID;
  participantType: 'team' | 'player' | 'entrant';
  teamId?: UUID;
  playerId?: UUID;
  name: string;
  shortName?: string;
  side?: 'home' | 'away' | 'neutral';
  score?: number | string | null;
}

export interface EventScore {
  participantId: UUID;
  scoreType: string;
  value: number | string | null;
  period?: string;
}

export interface EventStat {
  participantId?: UUID;
  playerId?: UUID;
  key: string;
  value: number | string | null;
  unit?: string;
  period?: string;
}

export interface SportEvent {
  id: UUID;
  sportId: UUID;
  competitionId?: UUID;
  seasonId?: UUID;
  startTimeUtc: ISODateTimeString;
  venue?: string;
  status: EventStatus;
  round?: string;
  participants: EventParticipant[];
  scores?: EventScore[];
  stats?: EventStat[];
  sportSpecificData?: Record<string, unknown>;
  provenance?: Provenance;
  lastSyncedAt?: ISODateTimeString;
}

export interface StandingRow {
  participantId: UUID;
  participantName: string;
  rank: number;
  played: number;
  won?: number;
  lost?: number;
  drawn?: number;
  points?: number;
  stats?: Record<string, number | string | null>;
}
