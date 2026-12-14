import { dbQuery, isDatabaseConfigured } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const checks: Record<string, unknown> = {
    service: 'sporteefied-web-bff',
    version: 'v1',
    timestamp: new Date().toISOString(),
    database: { configured: isDatabaseConfigured() },
  };

  if (isDatabaseConfigured()) {
    try {
      await dbQuery('select 1 as ok');
      (checks.database as Record<string, unknown>).ok = true;
    } catch {
      (checks.database as Record<string, unknown>).ok = false;
      return Response.json({ status: 'degraded', ...checks }, { status: 503 });
    }
  }

  return Response.json({ status: 'ok', ...checks });
}
