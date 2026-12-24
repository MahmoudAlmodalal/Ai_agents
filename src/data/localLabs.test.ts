import assert from 'node:assert/strict';
import test from 'node:test';
import { LOCAL_LABS, LOCAL_LAB_STARTING_QUESTIONS, includedLocalLabs, localLabStartingQuestions } from './localLabs';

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

test('local directory keeps distinct topic targets and excludes absent lesson anchors', () => {
  assert.equal(new Set(LOCAL_LABS.map(item => item.slug)).size, LOCAL_LABS.length);
  assert.equal(new Set(LOCAL_LABS.map(item => item.anchor)).size, LOCAL_LABS.length);
  const labs = includedLocalLabs([
    { slug: 'full-stack-journey-testing', number: '46', htmlContent: '<h4 id="test-rejection-snapshot-proof">example</h4>' },
    { slug: 'project-portfolio-entry', number: '58', htmlContent: '<h4 id="not-the-lab">example</h4>' },
  ]);
  assert.deepEqual(labs.map(({ slug, number, anchor, path }) => ({ slug, number, anchor, path })), [{
    slug: 'full-stack-journey-testing', number: '46', anchor: 'test-rejection-snapshot-proof',
    path: 'course/topics/full-stack-journey-testing/lesson.html',
  }]);
});
