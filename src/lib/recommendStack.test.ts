import assert from 'node:assert/strict';
import test from 'node:test';
import { questions, recommendStack, type StackAnswers } from './recommendStack';

const page = { keep: false, shared: false, accounts: false, secrets: false, runtime: false };

test('persistence alone does not require server hosting', () => {
  assert.equal(recommendStack(page).hosting, 'static');
  assert.match(recommendStack({ ...page, keep: true }).reasons[0], /تخزين محلي/);
  assert.equal(recommendStack({ ...page, keep: true }).hosting, 'static');
});

for (const feature of ['shared', 'accounts', 'secrets', 'runtime']) {
  test(feature + ' needs a server and explains a conflicting static choice', () => {
    const answers = { ...page, [feature]: true };
    const suggestion = recommendStack(answers, 'static');
    assert.equal(suggestion.hosting, 'server');
    assert.ok(suggestion.conflict.includes(suggestion.reasons[0]));
    assert.equal(recommendStack(answers, 'server').conflict, '');
  });
}

test('incomplete answers return the next question and never silently select a path', () => {
  for (const key of Object.keys(questions) as Array<keyof StackAnswers>) {
    const result = recommendStack({ ...page, [key]: undefined });
    assert.equal(result.hosting, 'undecided');
    assert.equal(result.question, questions[key]);
  }
  assert.ok(recommendStack({ secrets: true }, 'static').conflict);
});
