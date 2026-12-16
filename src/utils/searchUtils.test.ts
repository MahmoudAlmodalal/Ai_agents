import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prioritizeExactTopicMatches } from './searchUtils';

test('exact normalized title or slug precedes other matches, retaining their original order', () => {
  const first = { title: 'رحلة المستخدم', slug: 'user-flow' };
  const second = { title: 'مخاطِط الحالة (State Diagram)', slug: 'state-diagram' };
  const third = { title: 'أمثلة للنمذجة', slug: 'diagram-examples' };
  const matches = [first, third, second];
  assert.deepEqual(prioritizeExactTopicMatches('STATE-DIAGRAM', matches), [second, first, third]);
  assert.deepEqual(prioritizeExactTopicMatches('مخاطط الحالة (State Diagram)', matches), [second, first, third]);
  assert.equal(prioritizeExactTopicMatches('state', matches), matches);
  assert.equal(prioritizeExactTopicMatches('', matches), matches);
});
