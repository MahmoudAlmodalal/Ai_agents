import assert from 'node:assert/strict';
import test from 'node:test';
import { changeDependency, linked, moveTask, prerequisites } from './tasks';
import { invalidTaskPath, type Task } from './schema';

const tasks: Task[] = ['A', 'B', 'C'].map((id, i, a) => ({
  id, title: id, status: 'todo', dependsOn: i ? [a[i - 1]] : [],
}));

test('A → B → C rejects cycles, self-dependency, progress while blocked and linked removal', () => {
  assert.throws(() => changeDependency(tasks, 'A', 'C', true));
  assert.throws(() => changeDependency(tasks, 'A', 'A', true));
  assert.throws(() => moveTask(tasks, 'C', 'doing'));
  assert.throws(() => moveTask(tasks, 'B', 'done'));
  assert.deepEqual(prerequisites(tasks, tasks[2]), [tasks[1]]);
  assert.ok(tasks.every(t => linked(tasks, t)));
  const next = changeDependency(tasks, 'C', 'B', false);
  assert.ok(!linked(next, next[2]));
});

test('reopening the middle or root computes a valid atomic revision without mutating the original', () => {
  const finished = tasks.reduce((list, t) => moveTask(list, t.id, 'done').next, tasks);
  assert.equal(invalidTaskPath(finished), null);
  const middle = moveTask(finished, 'B', 'doing');
  assert.deepEqual(middle.affected, [finished[2]]);
  assert.deepEqual(middle.next.map(t => t.status), ['done', 'doing', 'todo']);
  assert.equal(invalidTaskPath(middle.next), null);
  assert.deepEqual(moveTask(finished, 'A', 'todo').affected, finished.slice(1));
  assert.ok(finished.every(t => t.status === 'done'));
});
