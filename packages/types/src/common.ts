export type UUID = string;
export type ISODateTimeString = string;
export type ISODateString = string;

export type EntityStatus = 'active' | 'inactive' | 'archived';

export interface PaginationParams {
  cursor?: string;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  total?: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Array<{ field?: string; issue: string }>;
}

export interface ApiErrorResponse {
  error: ApiError;
}

export type DataSourceType = 'api' | 'rss' | 'dataset' | 'manual';

export interface Provenance {
  providerId?: UUID;
  sourceName?: string;
  sourceUrl?: string;
  externalId?: string;
  lastSyncedAt?: ISODateTimeString;
}
