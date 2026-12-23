import assert from 'node:assert/strict';
import test from 'node:test';
import { LOCAL_LABS, LOCAL_LAB_STARTING_QUESTIONS, localLabStartingQuestions } from './localLabs';

test('problem-first shortcuts resolve one existing lab each and respect partial materials', () => {
  const all = localLabStartingQuestions(LOCAL_LABS);
  assert.equal(all.length, 8);
  assert.equal(new Set(all.map(item => item.lab.slug)).size, all.length);
  assert.equal(new Set(all.map(item => item.question)).size, all.length);
  assert.deepEqual(all.map(item => item.lab.slug), LOCAL_LAB_STARTING_QUESTIONS.map(item => item.slug));
  const included = LOCAL_LABS.filter(lab => ['auth-permissions', 'services-selectors', 'github-docs-collaboration'].includes(lab.slug));
  assert.deepEqual(localLabStartingQuestions(included).map(item => item.lab.slug), ['github-docs-collaboration', 'auth-permissions']);
  assert.deepEqual(localLabStartingQuestions([]), []);
});
