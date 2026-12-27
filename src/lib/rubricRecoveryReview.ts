import type { PracticalAssessment, PracticalAssessmentRecord } from '@/src/types/learning';

export function rubricRecoveryReview(record: PracticalAssessmentRecord | null | undefined, assessment: PracticalAssessment) {
  if (record === undefined) return { context: 'تعذرت القراءة الحالية؛ النسخة المحفوظة غير مؤكّدة.', rows: [] };
  if (record === null) return { context: 'لا يوجد سجل محفوظ لهذا الموضوع في القراءة الحالية.', rows: [] };
  const sameEdition = record.assessmentId === assessment.id && record.assessmentVersion === assessment.version
    && record.scaleId === assessment.scale.id && record.scaleVersion === assessment.scale.version;
  const context = `التقييم: ${record.assessmentId} v${record.assessmentVersion} | السلم: ${record.scaleId} v${record.scaleVersion} | وقت السجل: ${record.updatedAt}`;
  const rows = record.criteria.map(criterion => {
    const authored = sameEdition ? assessment.criteria.find(item => item.id === criterion.criterionId && item.version === criterion.criterionVersion) : undefined;
    const rating = record.ratings.find(item => item.criterionId === criterion.criterionId && item.criterionVersion === criterion.criterionVersion);
    const level = authored && rating ? assessment.scale.levels.find(item => item.id === rating.ratingId) : undefined;
    return {
      id: `${criterion.criterionId} v${criterion.criterionVersion}`,
      name: authored?.name,
      ratingId: rating?.ratingId,
      label: rating ? level?.label ?? 'حكم بمعرّفه فقط' : 'لا حكم مسجّل في هذه النسخة',
      ratedAt: rating?.ratedAt,
    };
  });
  return { context: sameEdition ? context : context + ' — إصدار مختلف؛ لا نفسّر أحكامه بالسلم الحالي.', rows };
}

export function rubricRecoveryNote(session: PracticalAssessmentRecord, stored: PracticalAssessmentRecord | null | undefined, assessment: PracticalAssessment) {
  const lines = ['# ملاحظة خاصة لمراجعة تعارض التقييم الذاتي', '', `الموضوع: ${session.topicSlug}`,
    'اختيارات الجلسة غير مؤكّدة الحفظ. النص للمراجعة اليدوية فقط، وليس نسخة استعادة ولا دليل إتقان. لا تشاركه بدل المواد العامة.',
    'لا يشمل سجل الأحكام التاريخي أو سجلات مواضيع أخرى.'];
  for (const [label, record] of [['اختيارات الجلسة (غير مؤكّدة الحفظ)', session], ['قراءة النسخة المحفوظة', stored]] as const) {
    const review = rubricRecoveryReview(record, assessment);
    lines.push('', '## ' + label, review.context);
    for (const row of review.rows) {
      lines.push(`- ${row.id}${row.name ? ' — ' + row.name : ''}: ${row.label}${row.ratingId ? ' [الحكم: ' + row.ratingId + '؛ وقت الحكم: ' + row.ratedAt + ']' : ''}`);
    }
  }
  return lines.join('\n') + '\n';
}
