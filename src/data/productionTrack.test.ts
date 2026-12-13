import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTION_AGENDA, PRODUCTION_EXAMPLES, PRODUCTION_LESSONS, PRODUCTION_LAYERS, formatPortfolioEvidenceSheet, productionLessonPath } from './productionTrack';

test('production track matches all seven instructor lectures in order', () => {
  assert.deepEqual(PRODUCTION_LESSONS.map(lesson => lesson.number), [14, 15, 16, 17, 18, 19, 20]);
  assert.deepEqual(PRODUCTION_LESSONS.map(lesson => lesson.slides), [35, 40, 35, 40, 35, 30, 20]);
  assert.equal(PRODUCTION_AGENDA.reduce((total, slot) => total + slot.minutes, 0), 120);
  assert.deepEqual(PRODUCTION_LAYERS, ['واجهة المستخدم', 'منطق التطبيق', 'تخزين البيانات', 'بيئة التشغيل']);
});

test('each lesson has a scenario, example, lab, evidence gate and unique output', () => {
  const outputs = new Set<string>();
  for (const lesson of PRODUCTION_LESSONS) {
    assert.ok(lesson.question && lesson.scenario && lesson.next);
    assert.equal(lesson.concepts.length, 3);
    assert.equal(lesson.lab.length, 3);
    assert.equal(lesson.gate.length, 3);
    assert.ok(PRODUCTION_EXAMPLES[lesson.number].flow.length >= 3);
    assert.ok(PRODUCTION_EXAMPLES[lesson.number].evidence);
    assert.ok(lesson.artifactSummary.length >= 25);
    assert.match(lesson.artifact, /^[a-z-]+\.md$/);
    assert.ok(!outputs.has(lesson.artifact));
    outputs.add(lesson.artifact);
    assert.equal(productionLessonPath(lesson.number), `/learn/production/${lesson.number}`);
  }
});

test('the portfolio sheet references every lesson artifact, with nothing marked tested', () => {
  const sheet = formatPortfolioEvidenceSheet();
  const artifactLines = sheet.split('\n').filter(line => line.startsWith('- الملف: '));
  assert.deepEqual(artifactLines, PRODUCTION_LESSONS.map(lesson => `- الملف: \`${lesson.artifact}\``));
  assert.equal(sheet.split('\n').filter(line => line.endsWith(': لم يُشغّل')).length, PRODUCTION_LESSONS.length);
});
