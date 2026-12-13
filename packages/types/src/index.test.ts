import test from 'node:test';
import assert from 'node:assert/strict';
import type { Article, SportEvent } from './index';

test('types package exports compile', () => {
  const article: Article = {
    id: 'a1',
    type: 'external',
    title: 'Test',
    slug: 'test',
    status: 'published',
    sportSlugs: ['football'],
    tags: [],
  };
  assert.equal(article.type, 'external');

  const event: SportEvent = {
    id: 'e1',
    sportId: 'sport-football',
    startTimeUtc: new Date().toISOString(),
    status: 'scheduled',
    participants: [],
  };
  assert.equal(event.status, 'scheduled');
});
