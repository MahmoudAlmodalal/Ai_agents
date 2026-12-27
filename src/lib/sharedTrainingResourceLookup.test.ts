import test from 'node:test';
import assert from 'node:assert/strict';
import { matchSharedTrainingResource } from '@/src/utils/searchUtils';
import { COURSE_NEXT_ACTION_RESOURCE, LOCAL_LAB_LOG_RESOURCE } from '@/src/data/sharedTrainingResources';

test('only exact authored common training resource filenames and archive paths match', () => {
  for (const resource of [COURSE_NEXT_ACTION_RESOURCE, LOCAL_LAB_LOG_RESOURCE]) {
    for (const input of [resource.filename, resource.path, '«' + resource.filename.toUpperCase() + '»،', '\u200e' + resource.path + '\u200f']) {
      assert.deepEqual(matchSharedTrainingResource(input), resource);
    }
    for (const input of [resource.filename.split('.')[0], resource.filename + '.bak', '/' + resource.path, 'some/' + resource.filename, 'https://example.test/' + resource.filename, resource.filename + '?download=1']) {
      assert.equal(matchSharedTrainingResource(input), null, input);
    }
  }
  assert.equal(matchSharedTrainingResource('qa-evidence.md'), null);
});
