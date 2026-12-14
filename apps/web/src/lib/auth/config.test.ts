import assert from 'node:assert/strict';
import test from 'node:test';
import { parseOAuthProviders, safeRedirectPath } from './config';

test('parseOAuthProviders accepts known providers, trims values, and removes duplicates', () => {
  assert.deepEqual(parseOAuthProviders(' Google, github,google, unsupported '), [
    'google',
    'github',
  ]);
});

test('parseOAuthProviders returns no providers when unset', () => {
  assert.deepEqual(parseOAuthProviders(undefined), []);
});

test('safeRedirectPath preserves same-origin paths and query strings', () => {
  assert.equal(safeRedirectPath('/account?tab=profile#details'), '/account?tab=profile#details');
});

test('safeRedirectPath rejects external and malformed redirects', () => {
  for (const value of ['https://evil.example', '//evil.example', '/\\\\evil.example', null, '']) {
    assert.equal(safeRedirectPath(value), '/');
  }
});
