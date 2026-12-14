import test from 'node:test';
import assert from 'node:assert/strict';
import {
  eventStatusSchema,
  paginationQuerySchema,
  parseBearerToken,
  slugSchema,
  sportCategorySlugSchema,
  toValidationDetails,
  uuidSchema,
} from './index';

test('bearer token parsing accepts a single bearer credential without retaining whitespace', () => {
  assert.equal(parseBearerToken('Bearer example.access-token'), 'example.access-token');
  assert.equal(parseBearerToken('bEaReR\texample.access-token'), 'example.access-token');
});

test('bearer token parsing rejects missing, malformed, and multiline credentials', () => {
  for (const header of [
    undefined,
    null,
    '',
    'Basic password',
    'Bearer ',
    'Bearer token\nInjected',
  ]) {
    assert.equal(parseBearerToken(header), null);
  }
});

test('pagination schema defaults the page size and enforces bounded integer input', () => {
  assert.deepEqual(paginationQuerySchema.parse({}), { limit: 20 });
  assert.deepEqual(paginationQuerySchema.parse({ limit: '50', cursor: 'next-page' }), {
    limit: 50,
    cursor: 'next-page',
  });
  for (const limit of ['0', '101', '-1', '1.5', 'NaN', ['10']]) {
    assert.equal(paginationQuerySchema.safeParse({ limit }).success, false);
  }
  assert.equal(
    paginationQuerySchema.safeParse({ limit: '10', unexpected: 'value' }).success,
    false,
  );
});

test('catalogue schemas accept canonical values and reject malformed ones', () => {
  assert.equal(uuidSchema.safeParse('56f71d36-3a10-44bb-9c33-6cd7f8f03fe1').success, true);
  assert.equal(uuidSchema.safeParse('sport-football').success, false);
  assert.equal(slugSchema.parse('  formula-1  '), 'formula-1');
  assert.equal(slugSchema.safeParse('Formula 1').success, false);
  assert.equal(sportCategorySlugSchema.safeParse('bat-and-ball').success, true);
  assert.equal(sportCategorySlugSchema.safeParse('unknown').success, false);
  assert.equal(eventStatusSchema.safeParse('postponed').success, true);
  assert.equal(eventStatusSchema.safeParse('unknown').success, false);
});

test('validation issues are converted to the public API detail shape', () => {
  const parsed = paginationQuerySchema.safeParse({ limit: '101' });
  assert.equal(parsed.success, false);
  if (parsed.success) return;
  assert.deepEqual(toValidationDetails(parsed.error), [
    { field: 'limit', issue: 'Number must be less than or equal to 100' },
  ]);
});
