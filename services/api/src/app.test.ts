import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import express from 'express';
import type { AuthService } from './auth/auth-service';
import { createRequireAuth, createRequireRole } from './middleware/require-auth';
import { errorHandler } from './middleware/error-handler';
import { createApp } from './app';

async function withServer(fn: (baseUrl: string) => Promise<void>, app = createApp()) {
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

const testAuthService: AuthService = {
  async getUser(accessToken) {
    return accessToken === 'valid-token' || accessToken === 'admin-token'
      ? {
          id: accessToken === 'admin-token' ? 'admin-user' : 'test-user',
          email: 'fan@example.test',
        }
      : null;
  },
  async hasRole(accessToken, roleName) {
    return accessToken === 'admin-token' && roleName === 'admin';
  },
};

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
    const body = (await res.json()) as { data: Array<{ slug: string }>; source: string };
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.some((sport) => sport.slug === 'football'));
    assert.equal(body.source, 'sample');
  });
});

test('GET /api/v1/me rejects missing and malformed bearer tokens', async () => {
  await withServer(async (baseUrl) => {
    const missing = await fetch(`${baseUrl}/api/v1/me`);
    assert.equal(missing.status, 401);
    const missingBody = (await missing.json()) as { error: { code: string } };
    assert.equal(missingBody.error.code, 'AUTH_REQUIRED');

    const malformed = await fetch(`${baseUrl}/api/v1/me`, {
      headers: { Authorization: 'Basic not-a-bearer-token' },
    });
    assert.equal(malformed.status, 401);
    const malformedBody = (await malformed.json()) as { error: { code: string } };
    assert.equal(malformedBody.error.code, 'AUTH_REQUIRED');
  });
});

test('GET /api/v1/me returns the verified user from the auth service', async () => {
  await withServer(
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/v1/me`, {
        headers: { Authorization: 'Bearer valid-token' },
      });
      assert.equal(res.status, 200);
      const body = (await res.json()) as { data: { id: string; email: string } };
      assert.equal(body.data.id, 'test-user');
      assert.equal(body.data.email, 'fan@example.test');
      assert.equal(res.headers.get('cache-control'), 'private, no-store');
    },
    createApp({ authService: testAuthService }),
  );
});

test('role middleware denies an authenticated user without the required role', async () => {
  const app = express();
  app.get(
    '/admin',
    createRequireAuth(testAuthService),
    createRequireRole(testAuthService, 'admin'),
    (_req, res) => res.json({ ok: true }),
  );
  app.use(errorHandler);

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/admin`, {
      headers: { Authorization: 'Bearer valid-token' },
    });
    assert.equal(res.status, 403);
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'FORBIDDEN');
  }, app);
});

test('role middleware allows an authenticated user with the required role', async () => {
  const app = express();
  app.get(
    '/admin',
    createRequireAuth(testAuthService),
    createRequireRole(testAuthService, 'admin'),
    (_req, res) => res.json({ ok: true }),
  );
  app.use(errorHandler);

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/admin`, {
      headers: { Authorization: 'Bearer admin-token' },
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  }, app);
});

test('unknown route returns 404 error shape and a request correlation id', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/nope`);
    assert.equal(res.status, 404);
    assert.ok(res.headers.get('x-request-id'));
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'NOT_FOUND');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });
});

test('API CORS allows configured web origins and rejects other browser origins', async () => {
  const app = createApp({ allowedOrigins: ['https://app.example.test'] });

  await withServer(async (baseUrl) => {
    const allowed = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://app.example.test' },
    });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://app.example.test');

    const denied = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://other.example.test' },
    });
    assert.equal(denied.status, 403);
    const body = (await denied.json()) as { error: { code: string; message: string } };
    assert.equal(body.error.code, 'CORS_ORIGIN_DENIED');
    assert.equal(body.error.message, 'This origin is not allowed.');
  }, app);
});

test('API normalizes malformed JSON into a safe client error', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/nope`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { error: { code: string; message: string } };
    assert.equal(body.error.code, 'INVALID_JSON');
    assert.equal(body.error.message, 'The request body must contain valid JSON.');
    assert.equal(body.error.message.includes('Unexpected'), false);
  });
});

test('API rejects oversized JSON bodies before route handlers run', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/nope`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload: 'x'.repeat(1_048_576) }),
    });
    assert.equal(res.status, 413);
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'PAYLOAD_TOO_LARGE');
  });
});

test('unexpected server errors never expose internal exception messages', async () => {
  const app = express();
  app.get('/failure', () => {
    throw new Error('secret internal connection detail');
  });
  app.use(errorHandler);

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/failure`);
    assert.equal(res.status, 500);
    const body = (await res.json()) as { error: { code: string; message: string } };
    assert.equal(body.error.code, 'INTERNAL_SERVER_ERROR');
    assert.equal(body.error.message, 'An unexpected error occurred.');
    assert.equal(JSON.stringify(body).includes('secret internal connection detail'), false);
  }, app);
});
