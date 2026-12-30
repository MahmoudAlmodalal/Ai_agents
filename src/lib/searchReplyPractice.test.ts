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

test('latest empty success remains distinct from stale rows, loading, error and idle', () => {
  const empty = {type:'deliver',id:2,outcome:'empty'} as const;
  const state = run(first,second,empty,{type:'deliver',id:1,outcome:'success'});
  assert.deepEqual(state.guarded,{phase:'empty',query:'كاميرا'});
  assert.deepEqual(state.unguarded,{phase:'success',query:'كام'});
  assert.deepEqual(state.requests.map(row=>[row.id,row.outcome,row.arrivalOrder,row.appliedWhenDelivered]),
    [[1,'success',2,false],[2,'empty',1,true]]);
  assert.strictEqual(searchPracticeReducer(state,{type:'deliver',id:2,outcome:'error'}),state);
  assert.deepEqual(run(first,second,{type:'deliver',id:1,outcome:'empty'}).guarded,{phase:'loading',query:'كاميرا'});
  assert.deepEqual(run(first,{type:'clear'},{type:'deliver',id:1,outcome:'empty'}).guarded,{phase:'idle'});
});

test('stale empty success with identical query cannot erase the current successful rows', () => {
  const state = run(first,second,first,{type:'deliver',id:3,outcome:'success'},{type:'deliver',id:1,outcome:'empty'});
  assert.deepEqual(state.guarded,{phase:'success',query:'كام'});
  assert.deepEqual(state.unguarded,{phase:'empty',query:'كام'});
  assert.equal(state.requests[0].appliedWhenDelivered,false);
  assert.equal(state.requests[2].appliedWhenDelivered,true);
  assert.equal(state.requests[1].outcome,null);
});
