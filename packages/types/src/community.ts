import type { ISODateTimeString, UUID } from './common';

export type CommunityVisibility = 'public' | 'restricted' | 'private';
export type ModerationStatus = 'visible' | 'pending' | 'hidden' | 'removed';
export type ReportStatus = 'open' | 'in_review' | 'actioned' | 'dismissed';
export type ModerationActionType =
  | 'dismiss'
  | 'remove_content'
  | 'restrict_content'
  | 'warn_user'
  | 'suspend_user'
  | 'ban_user';

export interface Community {
  id: UUID;
  slug: string;
  name: string;
  description?: string;
  sportId?: UUID;
  teamId?: UUID;
  competitionId?: UUID;
  visibility: CommunityVisibility;
}

export interface Post {
  id: UUID;
  communityId: UUID;
  authorUserId: UUID;
  title?: string;
  body: string;
  status: ModerationStatus;
  createdAt: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface Comment {
  id: UUID;
  postId?: UUID;
  articleId?: UUID;
  parentCommentId?: UUID;
  authorUserId: UUID;
  body: string;
  status: ModerationStatus;
  createdAt: ISODateTimeString;
}

export interface ContentReport {
  id: UUID;
  reporterUserId: UUID;
  targetType: 'post' | 'comment' | 'article' | 'user';
  targetId: UUID;
  reason: string;
  details?: string;
  status: ReportStatus;
  createdAt: ISODateTimeString;
}
