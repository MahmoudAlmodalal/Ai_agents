import assert from 'node:assert/strict';
import test from 'node:test';
import { nextAction } from './nextAction';
import type { Task } from './workspace/schema';

const today = '2026-09-20';
const card = { key: 'a', version: '1', dueDay: today, level: 0 };
const lesson = { href: '/learn/project-idea-mvp', title: 'فكرة', stage: '01', minutes: 30 };
const plan = { remaining: [lesson] };
const tasks: Task[] = [
  { id: 'a', title: 'ثانٍ', dependsOn: ['b'], status: 'todo' },
  { id: 'b', title: 'أول', dependsOn: [], status: 'todo' },
];

test('next action prioritizes due cards, then unfinished lessons, then available tasks', () => {
  assert.equal(nextAction(plan, [{ ...card, key: 'b' }, card], { tasks }, today).id, 'a');
  assert.equal(nextAction(plan, [{ ...card, dueDay: '2026-09-21' }], { tasks }, today).href, lesson.href);
  assert.equal(nextAction({ remaining: [] }, [], { tasks }, today).id, 'b');
  assert.equal(nextAction(null, [], { tasks }, today).href, '/projects#project-task-2');
  assert.equal(nextAction(null, [], { tasks: [...tasks, { ...tasks[1], id: 'c', status: 'doing' }] }, today).id, 'c');
  assert.equal(tasks[0].status, 'todo');
});

test('unavailable, archived, complete and cyclic task lists never produce a blocked suggestion', () => {
  assert.equal(nextAction(null, [], null, today).type, 'start');
  assert.equal(nextAction(null, [], { tasks, archived: true }, today).type, 'start');
  assert.equal(nextAction(null, [], { tasks: tasks.map(t => ({ ...t, status: 'done' })) }, today).type, 'start');
  assert.equal(nextAction(null, [], { tasks: [tasks[0], { ...tasks[1], dependsOn: ['a'] }] }, today).type, 'start');
});
