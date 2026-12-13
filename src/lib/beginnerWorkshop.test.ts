import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextBeginnerStep, readBeginnerWorkshop } from './beginnerWorkshop';

test('resumes the first unfinished step, even when later steps are complete', () => {
  assert.equal(nextBeginnerStep(['idea', 'scope', 'design'], ['design', 'idea']), 'scope');
  assert.equal(nextBeginnerStep(['idea'], ['idea']), null);
});

test('rejects malformed records and only restores known checkpoints and bounded strings', () => {
  assert.equal(readBeginnerWorkshop('{bad json', ['idea']), null);
  assert.equal(readBeginnerWorkshop('{"context":null,"completed":[]}', ['idea']), null);
  assert.equal(readBeginnerWorkshop('{"context":[],"completed":["idea"]}', ['idea']), null);
  const restored = readBeginnerWorkshop(JSON.stringify({
    context: { idea: 'x'.repeat(250), stack: 5, status: 'تحققنا من الفكرة' },
    completed: ['idea', 'unknown', 'idea'],
  }), ['idea', 'scope']);
  assert.deepEqual(restored, {
    context: { idea: 'x'.repeat(240), stack: '', status: 'تحققنا من الفكرة' },
    completed: ['idea'],
  });
});
