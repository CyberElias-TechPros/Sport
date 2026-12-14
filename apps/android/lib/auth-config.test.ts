import assert from 'node:assert/strict';
import test from 'node:test';
import { parseOAuthProviders } from './auth-config';

test('Android auth configuration accepts only known, unique OAuth providers', () => {
  assert.deepEqual(parseOAuthProviders('google, github,google,unknown'), ['google', 'github']);
});

test('Android auth configuration supports no social providers when unset', () => {
  assert.deepEqual(parseOAuthProviders(undefined), []);
});
