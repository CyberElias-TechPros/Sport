export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({
    status: 'ok',
    service: 'sporteefied-web-bff',
    version: 'v1',
    timestamp: new Date().toISOString(),
  });
}
