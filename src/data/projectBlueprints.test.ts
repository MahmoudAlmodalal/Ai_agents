import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { launchSteps } from './launchPrompts';
import { studioTemplates } from './studioTemplates';
import { instantiateBlueprint, projectBlueprints } from './projectBlueprints';
import { getTopicBySlug } from '../lib/topicRegistry';
import { parseProject } from '../lib/workspace/schema';

test('blueprint identities, lessons, workshop steps, templates and licensed examples stay reachable', () => {
  assert.deepEqual(projectBlueprints.map(item => item.id), ['homework-v1', 'booking-v1']);
  for (const item of projectBlueprints) {
    const source = readFileSync('public' + item.file, 'utf8');
    assert.match(source, /MIT License/);
    for (const stage of item.stages) {
      const step = launchSteps(item.kind).find(candidate => candidate.id === stage.step);
      assert.ok(step);
      assert.ok(getTopicBySlug(step.lesson));
      assert.ok(studioTemplates.some(template => template.id === stage.template));
    }
  }
});

test('copies start without confirmed results, never sharing state or altering the original', () => {
  for (const item of projectBlueprints) {
    const base = structuredClone(item);
    const first = instantiateBlueprint(item);
    const second = instantiateBlueprint(item);
    assert.notEqual(first.id, second.id);
    assert.equal(parseProject(first).ok, true);
    assert.deepEqual(first.launch.results, []);
    first.title = 'مشروع شخصي';
    first.launch.results.push('جرّبت');
    first.decisions.blueprint = 'تغيير';
    assert.equal(second.title, base.title);
    assert.deepEqual(second.launch.results, []);
    assert.equal(second.decisions.blueprint, base.id);
    assert.deepEqual(item, base);
  }
});

test('a shared booking always starts on the server route without changing the homework route', () => {
  const [homework, booking] = projectBlueprints.map(instantiateBlueprint);
  assert.equal(booking.kind, 'server');
  assert.equal(booking.launch.hosting, 'server');
  assert.equal(homework.launch.hosting, 'static');
  assert.equal(launchSteps(booking.kind).find(step => step.id === 'host')?.lesson, 'backend-database-deployment');
});
