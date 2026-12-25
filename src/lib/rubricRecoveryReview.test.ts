import assert from 'node:assert/strict';
import test from 'node:test';
import { getTopicLearningContent } from './learningContent';
import { rubricRecoveryNote, rubricRecoveryReview } from './rubricRecoveryReview';
import type { PracticalAssessmentRecord } from '@/src/types/learning';

const assessment = getTopicLearningContent('project-idea-mvp')!.practicalAssessment;
const [criterion, other] = assessment.criteria;
const level = assessment.scale.levels[0];
const record: PracticalAssessmentRecord = {
  topicSlug: 'project-idea-mvp', assessmentId: assessment.id, assessmentVersion: assessment.version,
  scaleId: assessment.scale.id, scaleVersion: assessment.scale.version,
  criteria: assessment.criteria.map(c => ({ criterionId: c.id, criterionVersion: c.version })),
  ratings: [{ criterionId: criterion.id, criterionVersion: criterion.version, scaleId: assessment.scale.id,
    scaleVersion: assessment.scale.version, ratingId: level.id, ratedAt: '2026-12-25T21:40:00Z' }],
  history: [{ criterionId: 'PRIVATE-HISTORICAL-TEST', criterionVersion: 1, scaleId: assessment.scale.id,
    scaleVersion: assessment.scale.version, ratingId: level.id, ratedAt: '2026-12-25T20:40:00Z' }],
  updatedAt: '2026-12-25T21:40:00Z', selfAssessment: true, previewOnly: true,
};

test('review keeps a missing disk snapshot distinct from an empty one and includes explicit empty judgments', () => {
  const current = rubricRecoveryReview(record, assessment);
  assert.equal(current.rows[0].name, criterion.name);
  assert.equal(current.rows[0].label, level.label);
  assert.equal(current.rows[1].id, other.id + ' v' + other.version);
  assert.equal(current.rows[1].label, 'لا حكم مسجّل في هذه النسخة');
  assert.match(rubricRecoveryReview(undefined, assessment).context, /غير مؤكّدة/);
  assert.match(rubricRecoveryReview(null, assessment).context, /لا يوجد سجل محفوظ/);
  assert.equal(rubricRecoveryReview(undefined, assessment).rows.length, 0);
  const older = { ...record, assessmentVersion: record.assessmentVersion - 1 };
  const saved = rubricRecoveryReview(older, assessment);
  assert.match(saved.context, /إصدار مختلف/);
  assert.equal(saved.rows[0].name, undefined);
  assert.equal(saved.rows[0].ratingId, level.id);
  assert.equal(saved.rows[0].label, 'حكم بمعرّفه فقط');
  const note = rubricRecoveryNote(record, older, assessment);
  assert.match(note, /ليس نسخة استعادة/);
  assert.match(note, /إصدار مختلف/);
  assert.doesNotMatch(note, /PRIVATE-HISTORICAL-TEST/);
  assert.match(note, /اختيارات الجلسة \(غير مؤكّدة الحفظ\)/);
  assert.match(note, /قراءة النسخة المحفوظة/);
  assert.match(rubricRecoveryNote(record, undefined, assessment), /تعذرت القراءة الحالية/);
});
