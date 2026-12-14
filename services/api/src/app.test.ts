import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from './app';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

test('GET /health returns ok', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string; service: string };
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'sporteefied-api');
  });
});

test('GET /api/v1 returns foundation payload', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { version: string; status: string };
    assert.equal(body.version, 'v1');
    assert.equal(body.status, 'foundation');
  });
});

test('GET /api/v1/sports returns seed sports list', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/sports`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { data: Array<{ slug: string }> };
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.some((s) => s.slug === 'football'));
  });
});

test('unknown route returns 404 error shape', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/nope`);
    assert.equal(res.status, 404);
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'NOT_FOUND');
  });
});
