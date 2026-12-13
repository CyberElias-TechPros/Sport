import type { ISODateTimeString, UUID } from './common';

export type UserRole =
  | 'visitor'
  | 'registered'
  | 'contributor'
  | 'editor'
  | 'moderator'
  | 'admin'
  | 'system_service';

export interface UserProfile {
  id: UUID;
  displayName?: string;
  handle?: string;
  avatarUrl?: string;
  bio?: string;
  countryCode?: string;
  timezone?: string;
  roles: UserRole[];
  createdAt: ISODateTimeString;
}

export interface Follow {
  id: UUID;
  userId: UUID;
  entityType: 'sport' | 'team' | 'player' | 'competition' | 'community';
  entityId: UUID;
  createdAt: ISODateTimeString;
}

export interface Notification {
  id: UUID;
  userId: UUID;
  type: string;
  title: string;
  body?: string;
  targetType?: string;
  targetId?: UUID;
  readAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
}
