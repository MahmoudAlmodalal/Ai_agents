import test from 'node:test';
import assert from 'node:assert/strict';
import { runCancelRetryTraining } from './cancelRetryTraining';

test('A first exposes an incorrect ready state even though the final request count is one', () => {
  const bad = runCancelRetryTraining(['A', 'B'], 'unguarded');
  assert.deepEqual(bad, [
    { completed: 'A', preparing: false, requests: [], expectedPreparing: true, expectedRequests: [], matches: false },
    { completed: 'B', preparing: false, requests: ['B'], expectedPreparing: false, expectedRequests: ['B'], matches: true },
  ]);
});

test('B first exposes an unauthorized duplicate request from cancelled A', () => {
  const bad = runCancelRetryTraining(['B', 'A'], 'unguarded');
  assert.deepEqual(bad, [
    { completed: 'B', preparing: false, requests: ['B'], expectedPreparing: false, expectedRequests: ['B'], matches: true },
    { completed: 'A', preparing: false, requests: ['B', 'A'], expectedPreparing: false, expectedRequests: ['B'], matches: false },
  ]);
});

test('guarded completion preserves all independent criteria in both orders', () => {
  const first = runCancelRetryTraining(['A', 'B'], 'guarded');
  assert.deepEqual(first, [
    { completed: 'A', preparing: true, requests: [], expectedPreparing: true, expectedRequests: [], matches: true },
    { completed: 'B', preparing: false, requests: ['B'], expectedPreparing: false, expectedRequests: ['B'], matches: true },
  ]);
  const second = runCancelRetryTraining(['B', 'A'], 'guarded');
  assert.deepEqual(second.map(row => [row.preparing, row.requests, row.matches]), [[false, ['B'], true], [false, ['B'], true]]);
});

test('runs start fresh, do not double-deliver a response, and do not mutate input', () => {
  const order = ['B', 'A', 'A'] as const;
  const trace = runCancelRetryTraining(order, 'guarded');
  assert.deepEqual(trace, runCancelRetryTraining(['B', 'A'], 'guarded'));
  assert.deepEqual(order, ['B', 'A', 'A']);
  assert.deepEqual(runCancelRetryTraining([], 'guarded'), []);
  assert.deepEqual(runCancelRetryTraining(order, 'guarded'), trace);
});
