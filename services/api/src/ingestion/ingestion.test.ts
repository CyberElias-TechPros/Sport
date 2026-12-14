import test from 'node:test';
import assert from 'node:assert/strict';
import { MockSportsProvider } from './mock-provider.js';
import { normalizeProviderEvent } from './normalize.js';

test('mock provider returns demo events with required fields', async () => {
  const provider = new MockSportsProvider();
  const events = await provider.fetchEvents({});
  assert.ok(events.length >= 1);
  for (const event of events) {
    assert.equal(event.providerKey, 'mock');
    assert.ok(event.providerEventId);
    assert.ok(event.sportSlug);
    assert.ok(event.startTimeUtc);
    assert.ok(['scheduled', 'live', 'completed', 'postponed', 'cancelled', 'delayed'].includes(event.status));
  }
});

test('normalizeProviderEvent normalizes and validates fields', () => {
  const normalized = normalizeProviderEvent({
    providerKey: 'mock',
    providerEventId: 'evt-1',
    sportSlug: 'Football',
    competitionSlug: ' Demo-League ',
    competitionName: ' Demo League ',
    startTimeUtc: '2026-12-14T12:00:00.000Z',
    venue: '  Stadium  ',
    status: 'scheduled',
    round: ' R1 ',
    home: { name: 'Home FC', shortName: 'HOM', score: null },
    away: { name: 'Away FC', shortName: 'AWY', score: null },
    metadata: { source: 'mock' },
  });

  assert.equal(normalized.sportSlug, 'football');
  assert.equal(normalized.competitionSlug, 'Demo-League');
  assert.equal(normalized.competitionName, 'Demo League');
  assert.equal(normalized.venue, 'Stadium');
  assert.equal(normalized.round, 'R1');
  assert.equal(normalized.participants.length, 2);
  assert.equal(normalized.participants[0]?.side, 'home');
  assert.equal(normalized.participants[1]?.side, 'away');
});

test('normalizeProviderEvent rejects invalid dates', () => {
  assert.throws(() =>
    normalizeProviderEvent({
      providerKey: 'mock',
      providerEventId: 'evt-bad',
      sportSlug: 'football',
      startTimeUtc: 'not-a-date',
      status: 'scheduled',
    }),
  );
});
