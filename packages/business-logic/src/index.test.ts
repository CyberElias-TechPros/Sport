import test from 'node:test';
import assert from 'node:assert/strict';
import { filterActiveSports } from './index';

const sports = [
  {
    id: 'football',
    slug: 'association-football',
    name: 'Football',
    category: 'team',
    isActive: true,
  },
  { id: 'cricket', slug: 'cricket', name: 'Cricket', category: 'bat-and-ball', isActive: true },
  {
    id: 'retired',
    slug: 'retired-sport',
    name: 'Retired Sport',
    category: 'other',
    isActive: false,
  },
];

test('sport directory filtering excludes inactive entries and matches case-insensitively', () => {
  assert.deepEqual(
    filterActiveSports(sports, '  FOOT  ').map((sport) => sport.id),
    ['football'],
  );
  assert.deepEqual(
    filterActiveSports(sports, 'BAT-AND-BALL').map((sport) => sport.id),
    ['cricket'],
  );
  assert.deepEqual(filterActiveSports(sports, ''), sports.slice(0, 2));
  assert.deepEqual(filterActiveSports(sports, 'not-a-sport'), []);
});
