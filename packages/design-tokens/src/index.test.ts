import test from 'node:test';
import assert from 'node:assert/strict';
import { colors, designTokens, radii, spacing, typography } from './index';

test('design token exports retain the agreed Sporteefied palette and type scale', () => {
  assert.equal(colors.background, '#0B0F14');
  assert.equal(colors.accent, '#3DDC97');
  assert.equal(colors.accentBlue, '#4EA1FF');
  assert.equal(typography.family.display, 'Plus Jakarta Sans');
  assert.ok(typography.size.display > typography.size.md);
  assert.ok(spacing['2xl'] > spacing.xl);
  assert.ok(radii.pill > radii.xl);
  assert.equal(designTokens.colors, colors);
});
