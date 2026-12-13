import type { ISODateTimeString, Provenance, UUID } from './common';

export type ArticleType = 'external' | 'editorial';
export type ArticleStatus = 'draft' | 'in_review' | 'scheduled' | 'published' | 'archived';

export interface Article {
  id: UUID;
  type: ArticleType;
  title: string;
  slug: string;
  summary?: string;
  body?: string; // editorial only; external should use summary + sourceUrl
  status: ArticleStatus;
  authorName?: string;
  sourceName?: string;
  sourceUrl?: string;
  canonicalUrl?: string;
  imageUrl?: string; // only when rights permit
  sportSlugs: string[];
  tags: string[];
  publishedAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
  provenance?: Provenance;
}

export interface ContentSource {
  id: UUID;
  name: string;
  type: 'rss' | 'api' | 'manual';
  homepageUrl?: string;
  termsUrl?: string;
  attributionText?: string;
  isActive: boolean;
}
