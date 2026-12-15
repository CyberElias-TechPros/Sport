import type { Pool } from 'pg';
import type { SportsDataProvider, ProviderFetchParams } from './provider.js';
import { normalizeProviderEvent } from './normalize.js';
import { upsertNormalizedEvents, type UpsertResult } from './store.js';

export type IngestionRunResult = {
  provider: string;
  startedAt: string;
  finishedAt: string;
  fetched: number;
  result: UpsertResult;
};

export async function runIngestion(
  pool: Pool,
  provider: SportsDataProvider,
  params: ProviderFetchParams = {},
): Promise<IngestionRunResult> {
  const startedAt = new Date().toISOString();
  const raw = await provider.fetchEvents(params);
  const normalized = raw.map(normalizeProviderEvent);
  const result = await upsertNormalizedEvents(pool, normalized);
  const finishedAt = new Date().toISOString();

  console.log(
    JSON.stringify({
      level: 'info',
      event: 'ingestion_run_completed',
      provider: provider.key,
      fetched: raw.length,
      inserted: result.inserted,
      updated: result.updated,
      skipped: result.skipped,
    }),
  );

  return { provider: provider.key, startedAt, finishedAt, fetched: raw.length, result };
}
