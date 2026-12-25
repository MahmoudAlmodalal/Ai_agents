import type { TopicLearningContent } from '@/src/types/learning';

type TopicIdentity = { slug: string; title: string };

/** Authored criteria only. No ratings, records, timestamps or user fields are
 * read or passed into this formatter. The learner fills their own local copy.
 */
export function rubricEvidenceWorksheet(topic: TopicIdentity, content: TopicLearningContent | undefined) {
  if (!content || content.topicSlug !== topic.slug || !/^[a-z0-9-]+$/.test(topic.slug)) return null;
  const assessment = content.practicalAssessment;
  if (!assessment.criteria.length || !assessment.outputs.length) return null;
  const outputs = new Map(assessment.outputs.map(output => [output.id, output.description]));
  if (assessment.criteria.some(criterion => !outputs.has(criterion.outputId))) return null;
  const filename = `rubric-evidence-${topic.slug}.md`;
  const text = [
    '# ورقة دليل التقييم الذاتي — نسخة فارغة',
    '',
    'الموضوع: ' + topic.title,
    'معرّف الموضوع: ' + topic.slug,
    'إصدار محتوى الدرس: ' + content.contentVersion,
    'معرّف التقييم وإصداره: ' + assessment.id + ' · ' + assessment.version,
    'معرّف السلم وإصداره: ' + assessment.scale.id + ' · ' + assessment.scale.version,
    '',
    'هذه ورقة تدريب فارغة من معايير الدرس، مستقلة عن اختيارات التقييم المحفوظة في المتصفح. لا تستورد نتائج أو تحفظ تقدّمًا في الموقع. التقييم الذاتي تقدير شخصي وليس تحققًا مستقلاً أو قرار إتقان أو شهادة. لا تضع أسرارًا أو بيانات مستخدمين؛ احتفظ بمرجع دليل آمن ومسموح بدل نسخ ملف خاص.',
    '',
    '## سياق المحاولة',
    '',
    '- نسخة مشروعك أو معرّف الوثيقة:',
    '- بيئة المراجعة أو الاختبار وتاريخ المحاولة:',
    '- نطاق المراجعة ومصدر القاعدة المعتمدة:',
    '',
    '## مستويات التقييم الوصفية (اختَر بعد مراجعة دليلك)',
    '',
    ...assessment.scale.levels.map(level => '- ' + level.label + ': ' + level.description),
    '',
    ...assessment.criteria.flatMap((criterion,index) => [
      `## المعيار ${index + 1}: ${criterion.name}`,
      '',
      'معرّف المعيار وإصداره: ' + criterion.id + ' · ' + criterion.version,
      'المخرج المتوقع: ' + outputs.get(criterion.outputId),
      'وصف المعيار: ' + criterion.description,
      'سؤال الدليل: ' + criterion.evidencePrompt,
      '',
      '- ما المتوقع حسب المعيار؟',
      '- الحالة الأولية أو الجزء الذي سأراجعه:',
      '- ما راجعته أو اختبرته فعلاً: [لم يُفحص بعد]',
      '- ما شاهدته فعلاً (اتركه فارغًا حتى الفحص):',
      '- مرجع الدليل الآمن ونسخته:',
      '- الفرق أو السؤال غير المحسوم:',
      '- حدود الدليل وما لم يُفحص:',
      '- تقييمي الذاتي بعد الفحص: [لم أحدد تقييمًا]',
      '- الإجراء التالي أو سبب تعذّر الفحص:',
      '',
    ]),
    'احتفظ بالمحاولة السابقة إذا راجعت نسخة جديدة أو غيّرت المعيار. طابق نسخة المصدر والمعيار والدليل قبل نقل حكمك. نسخ الورقة أو اختيار درجة في الموقع لا يثبت تنفيذ المخرج.',
    '',
  ].join('\n');
  return {
    filename,
    path: `course/topics/${topic.slug}/${filename}`,
    topicSlug: topic.slug,
    contentVersion: content.contentVersion,
    assessmentVersion: assessment.version,
    criteria: assessment.criteria.length,
    scope: 'blank-authored-rubric-evidence' as const,
    text,
  };
}
