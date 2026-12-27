import assert from 'node:assert/strict';
import test from 'node:test';
import { compareSavedContentVersion } from './savedContentVersion';

test('compares known positive content versions directionally', () => {
  assert.equal(compareSavedContentVersion(2, 3), 'opened-newer');
  assert.equal(compareSavedContentVersion(3, 2), 'opened-older');
  assert.equal(compareSavedContentVersion(3, 3), 'same');
  for (const invalid of [undefined, null, 0, -1, 1.5, Infinity, NaN]) {
    assert.equal(compareSavedContentVersion(invalid, 2), 'unknown');
    assert.equal(compareSavedContentVersion(2, invalid), 'unknown');
  }
});
