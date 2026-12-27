import assert from 'node:assert/strict';
import test from 'node:test';
import { recommendStack, stackQuestions, type StackAnswers } from './stack';

const page: StackAnswers = { persist: false, shared: false, accounts: false, secrets: false, runtime: false };

test('recommendations follow the actual requirements even when a different path was selected', () => {
  const cases = [
    [page, 'static', /دون حفظ/],
    [{ ...page, persist: true }, 'static', /متصفح واحد/],
    [{ ...page, shared: true }, 'server', /مشتركة/],
    [{ ...page, accounts: true }, 'server', /الهوية/],
    [{ ...page, secrets: true }, 'server', /المفتاح/],
    [{ ...page, runtime: true }, 'server', /طلب/],
    [{ ...page, persist: true, shared: true }, 'server', /مشتركة/],
    [{ ...page, hosting: 'server' }, 'static', /دون حفظ/],
  ] as const;
  for (const [input, expected, reason] of cases) {
    const result = recommendStack(input);
    assert.equal(result.hosting, expected);
    assert.equal(result.question, null);
    assert.match(result.reasons[0], reason);
    assert.ok(result.limit);
  }
});

test('ask about the first missing requirement and do not infer no from silence', () => {
  assert.equal(recommendStack({}).question, stackQuestions.persist);
  const partial = recommendStack({ ...page, accounts: undefined });
  assert.equal(partial.hosting, 'undecided');
  assert.equal(partial.question, stackQuestions.accounts);
});

test('explain a conflicting static preference without changing the choice', () => {
  const selected = { ...page, hosting: 'static', accounts: true, secrets: true } as const;
  const result = recommendStack(selected);
  assert.equal(result.hosting, 'server');
  assert.equal(selected.hosting, 'static');
  assert.match(result.conflict ?? '', /الهوية/);
  assert.equal(result.reasons.length, 2);
  assert.equal(recommendStack({ ...selected, hosting: 'server' }).conflict, null);
});
