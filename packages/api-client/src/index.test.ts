import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiClientError, createApiClient } from './index';

test('client resolves same-origin API paths and returns typed JSON', async () => {
  const client = createApiClient({
    fetcher: async (input) => {
      assert.equal(input, '/api/v1/sports');
      return Response.json({ data: [{ slug: 'football' }] });
    },
  });

  const response = await client.get<{ data: Array<{ slug: string }> }>('/sports');
  assert.deepEqual(response.data, [{ slug: 'football' }]);
});

test('client attaches an optional access token and omits cookies by default', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.example.test/api/v1',
    getAccessToken: async () => 'token-value',
    fetcher: async (input, init) => {
      assert.equal(input, 'https://api.example.test/api/v1/me');
      const headers = new Headers(init?.headers);
      assert.equal(headers.get('authorization'), 'Bearer token-value');
      assert.equal(init?.credentials, 'omit');
      return Response.json({ data: { id: 'user-1' } });
    },
  });

  const response = await client.get<{ data: { id: string } }>('/me');
  assert.equal(response.data.id, 'user-1');
});

test('client serializes JSON POST bodies and preserves caller headers', async () => {
  const client = createApiClient({
    fetcher: async (_input, init) => {
      const headers = new Headers(init?.headers);
      assert.equal(headers.get('content-type'), 'application/json');
      assert.equal(headers.get('x-correlation-id'), 'request-1');
      assert.deepEqual(JSON.parse(String(init?.body)), { displayName: 'Fan' });
      return Response.json({ data: { saved: true } }, { status: 201 });
    },
  });

  const response = await client.post<{ data: { saved: boolean } }, { displayName: string }>(
    '/profile',
    { displayName: 'Fan' },
    { headers: { 'x-correlation-id': 'request-1' } },
  );
  assert.equal(response.data.saved, true);
});

test('client converts structured API failures to safe typed errors', async () => {
  const client = createApiClient({
    fetcher: async () =>
      Response.json(
        {
          error: {
            code: 'FORBIDDEN',
            message: 'Not allowed.',
            details: [{ issue: 'role required' }],
          },
        },
        { status: 403 },
      ),
  });

  await assert.rejects(client.get('/admin'), (error: unknown) => {
    assert.ok(error instanceof ApiClientError);
    assert.equal(error.status, 403);
    assert.equal(error.code, 'FORBIDDEN');
    assert.equal(error.message, 'Not allowed.');
    assert.deepEqual(error.details, [{ issue: 'role required' }]);
    return true;
  });
});

test('client rejects invalid success payloads and hides network exception details', async () => {
  const invalidJsonClient = createApiClient({
    fetcher: async () => new Response('<html>not json</html>', { status: 200 }),
  });
  await assert.rejects(invalidJsonClient.get('/sports'), (error: unknown) => {
    assert.ok(error instanceof ApiClientError);
    assert.equal(error.code, 'INVALID_RESPONSE');
    return true;
  });

  const networkClient = createApiClient({
    fetcher: async () => {
      throw new Error('secret internal host details');
    },
  });
  await assert.rejects(networkClient.get('/sports'), (error: unknown) => {
    assert.ok(error instanceof ApiClientError);
    assert.equal(error.code, 'NETWORK_ERROR');
    assert.equal(error.message.includes('secret internal host details'), false);
    return true;
  });
});

test('client rejects credential-bearing and unsafe base URLs', () => {
  assert.throws(() => createApiClient({ baseUrl: 'https://user:pass@example.test/api/v1' }));
  assert.throws(() => createApiClient({ baseUrl: 'https://api.example.test/api/v1?key=value' }));
  assert.throws(() => createApiClient({ baseUrl: '//untrusted.example/api' }));
  assert.throws(() => createApiClient({ baseUrl: 'file:///tmp/api' }));
});

test('client rejects absolute and traversal request paths before retrieving or sending a token', async () => {
  let tokenRequested = false;
  let requestSent = false;
  const client = createApiClient({
    baseUrl: 'https://api.example.test/api/v1',
    getAccessToken: () => {
      tokenRequested = true;
      return 'token-value';
    },
    fetcher: async () => {
      requestSent = true;
      return Response.json({});
    },
  });

  await assert.rejects(client.get('https://attacker.example/collect'));
  await assert.rejects(client.get('../admin'));
  await assert.rejects(client.get('/%2e%2e/admin'));
  assert.equal(tokenRequested, false);
  assert.equal(requestSent, false);
});
