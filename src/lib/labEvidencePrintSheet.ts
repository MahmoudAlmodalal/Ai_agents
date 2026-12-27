import { LAB_EVIDENCE_ROUNDS } from '@/src/data/labEvidenceActivity';
import { STUDENT_PRINT_STYLE, escapePrintText, printBidiText, printWritingField } from './studentPrintLayout';

export const LAB_EVIDENCE_PRINT_FILENAME = 'lab-evidence-auction-student-print.html';

const fields = [
  { label: 'المعلومة المحددة من الحالة التي أستند إليها', lines: 2 },
  { label: 'ادّعائي المدعوم', lines: 2 },
  { label: 'حدّ الدليل: ما الذي لا أستطيع إثباته؟', lines: 2 },
  { label: 'الفحص الإضافي المطلوب قبل ادّعاء أقوى', lines: 2 },
  { label: 'بعد المراجعة: ما الذي أحتاج أن أصححه في جوابي؟', lines: 2 },
] as const;

// Self-contained student handout: never serializes answers, records, scripts,
// remote fonts or URLs. The browser print dialog makes the PDF only on request.
export function renderLabEvidencePrintSheet(): string {
  const count = LAB_EVIDENCE_ROUNDS.length;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>مزاد الدليل | ورقة الطالب للطباعة</title>
${STUDENT_PRINT_STYLE}</head>
<body><main>
<div class="screen-help"><strong>نسخة الطالب للطباعة</strong><p>افتح قائمة الطباعة في المتصفح واختر ورق A4 (صفحة لكل جولة)، وراجع المعاينة. اكتب بقلمك على الورق؛ لا توجد حقول إرسال أو إجابات مخفية داخل الملف.</p></div>
${LAB_EVIDENCE_ROUNDS.map((round, index) => `<section class="round" aria-labelledby="${round.printAnchor}">
  <header class="masthead"><span><bdi dir="ltr">Ai_agents</bdi> | سلاح العصر</span><span class="eyebrow">الجولة <bdi dir="ltr">${index + 1}/${count}</bdi> · موضوع <bdi dir="ltr">${round.number}</bdi></span></header>
  <h1>مزاد الدليل | ورقة الطالب</h1>
  <h2 id="${round.printAnchor}" tabindex="-1">${escapePrintText(round.title)}</h2>
  <p class="note">هذه معطيات تدريبية وليست نتائج تشغيلك. اكتب جوابك قبل كشف مفتاح المدرب المنفصل. لا أسماء ولا بيانات حساسة.</p>
  <div class="scenario"><p><strong>الحالة التدريبية:</strong> ${printBidiText(round.situation)}</p><p class="question">${printBidiText(round.question)}</p></div>
  <p>توقعي قبل النقاش (اختياري، من <bdi dir="ltr">0</bdi> إلى <bdi dir="ltr">2</bdi>): <span class="inline-blank">&nbsp;</span> · نقطتان للتدريب، ليست علامة إكمال.</p>
  <dl>${fields.map(field => printWritingField(field.label, field.lines)).join('')}</dl>
  <p>هل شغّلت المختبر بنفسي؟ <span class="box" aria-hidden="true"></span> نعم <span class="box" aria-hidden="true"></span> لم يُنفّذ</p>
  ${index === count - 1 ? '<p><strong>ختام خاص اختياري:</strong> أول فحص بدك تعمله في مشروعك، أو مساعدة تحتاجها:</p><span class="writing-line" aria-hidden="true"></span>' : ''}
  <footer class="footer">ورقة تدريب دون الإجابات · احتفظ بها لنفسك، وليست دليل اعتماد مشروعك.</footer>
</section>`).join('\n')}
</main></body></html>
`;
}
