import assert from 'node:assert/strict';
import test from 'node:test';
import { initialSearchPractice, searchPracticeReducer, type SearchPracticeAction } from './searchReplyPractice';

const run = (...actions: SearchPracticeAction[]) => actions.reduce(searchPracticeReducer, initialSearchPractice);
const first = { type: 'search', query: 'كام' } as const;
const second = { type: 'search', query: 'كاميرا' } as const;

test('a late success cannot replace the narrower results', () => {
  const state = run(first, second, { type: 'deliver', id: 2, outcome: 'success' }, { type: 'deliver', id: 1, outcome: 'success' });
  assert.deepEqual(state.guarded, { phase: 'success', query: 'كاميرا' });
  assert.deepEqual(state.unguarded, { phase: 'success', query: 'كام' });
});

test('a stale rejection cannot remove loading or overwrite a newer success', () => {
  for (const extra of [[], [{ type: 'deliver', id: 2, outcome: 'success' } as const]]) {
    const state = run(first, second, ...extra, { type: 'deliver', id: 1, outcome: 'error' });
    assert.deepEqual(state.guarded, { phase: extra.length ? 'success' : 'loading', query: 'كاميرا' });
    assert.deepEqual(state.unguarded, { phase: 'error', query: 'كام' });
  }
  assert.deepEqual(run(first, second, { type: 'deliver', id: 2, outcome: 'error' }).guarded, {
    phase: 'error', query: 'كاميرا',
  });
});

test('clear invalidates pending requests even if the same query is typed again', () => {
  const response = { type: 'deliver', id: 1, outcome: 'success' } as const;
  const cleared = run(first, { type: 'clear' }, response);
  assert.equal(cleared.query, '');
  assert.deepEqual(cleared.guarded, { phase: 'idle' });
  const restarted = run(first, { type: 'clear' }, first, response);
  assert.deepEqual(restarted.guarded, { phase: 'loading', query: 'كام' });
  assert.deepEqual(restarted.unguarded, { phase: 'success', query: 'كام' });
  assert.strictEqual(searchPracticeReducer(restarted, response), restarted);
});

test('the simulated reply record keeps the first outcome per request until an explicit reset', () => {
  const state = run(first, second, { type: 'deliver', id: 1, outcome: 'error' }, { type: 'deliver', id: 2, outcome: 'success' }, { type: 'clear' });
  assert.deepEqual(state.requests.map(({ id, outcome }) => [id, outcome]), [[1, 'error'], [2, 'success']]);
  assert.strictEqual(searchPracticeReducer(state, { type: 'deliver', id: 1, outcome: 'success' }), state);
  assert.deepEqual(searchPracticeReducer(state, { type: 'reset' }).requests, []);
});
