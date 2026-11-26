import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldRestorePosition, MIN_RESTORE_DEPTH } from '@/src/lib/readingPosition.ts';

test('restores on a plain fresh visit with a meaningful saved depth', () => {
  assert.equal(shouldRestorePosition({ savedPosition: 1500, hash: '', navigationType: 'navigate', currentScrollY: 0 }), true);
  assert.equal(shouldRestorePosition({ savedPosition: 1500, hash: '', navigationType: 'reload', currentScrollY: 0 }), true);
  assert.equal(shouldRestorePosition({ savedPosition: 1500, hash: '', navigationType: null, currentScrollY: 0 }), true);
});

test('yields to explicit hash/deep links', () => {
  assert.equal(shouldRestorePosition({ savedPosition: 1500, hash: '#foundation', navigationType: 'navigate', currentScrollY: 0 }), false);
});

test('yields to browser back/forward scroll restoration', () => {
  assert.equal(shouldRestorePosition({ savedPosition: 1500, hash: '', navigationType: 'back_forward', currentScrollY: 0 }), false);
});

test('yields when the visitor already scrolled', () => {
  assert.equal(shouldRestorePosition({ savedPosition: 1500, hash: '', navigationType: 'navigate', currentScrollY: 120 }), false);
});

test('does not restore trivial depths', () => {
  assert.equal(shouldRestorePosition({ savedPosition: MIN_RESTORE_DEPTH, hash: '', navigationType: 'navigate', currentScrollY: 0 }), false);
  assert.equal(shouldRestorePosition({ savedPosition: 0, hash: '', navigationType: 'navigate', currentScrollY: 0 }), false);
});
