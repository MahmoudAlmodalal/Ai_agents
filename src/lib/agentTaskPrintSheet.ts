import {
  AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_STEPS, AGENT_TASK_REVIEW_QUESTION,
} from '@/src/data/agentTaskReview';
import { STUDENT_PRINT_STYLE, escapePrintText, printBidiText, printWritingField } from './studentPrintLayout';

export const AGENT_TASK_PRINT_FILENAME = 'agent-task-review-student-print.html';

const evidenceFields = [
  ['الملاحظة التي أستند إليها', 2],
  ['ماذا تثبت هذه الملاحظة؟', 2],
  ['ماذا لا تثبت؟', 2],
  ['الفحص أو القراءة التالية المطلوبة', 2],
] as const;

const decisionFields = [
  ['دليل واحد مؤيد', 2],
  ['الأمر الناقص الأول', 1],
  ['الأمر الناقص الثاني', 1],
  ['الأمر الناقص الثالث', 1],
  ['قراري وسببه', 2],
  ['الفحص التالي', 2],
  ['بعد مراجعة المفتاح المنفصل: ماذا أحتاج أن أصحح؟', 1],
] as const;

function masthead(page: number) {
  return `<header class="masthead"><span><bdi dir="ltr">Ai_agents</bdi> | سلاح العصر</span><span class="eyebrow">مراجعة مهمة وكيل · <bdi dir="ltr">${page}/4</bdi></span></header>`;
}

const footer = '<footer class="footer">حالة تدريبية فقط · احتفظ بإجابتك لنفسك، ولا تسجلها كدليل تشغيل لمشروعك.</footer>';

// Deliberately serialize only the given observations and questions, never the key.
export function renderAgentTaskPrintSheet(): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>مراجعة مهمة وكيل | ورقة الطالب للطباعة</title>
${STUDENT_PRINT_STYLE}</head>
<body><main>
<div class="screen-help"><strong>نسخة الطالب للطباعة</strong><p>افتح قائمة الطباعة في المتصفح واختر ورق A4: صفحة لكل شاهد وصفحة للقرار. راجع المعاينة واطبع لتكتب بقلمك. لا توجد حقول إرسال أو إجابات مخفية.</p></div>
${AGENT_TASK_REVIEW_STEPS.map((step, index) => `<section class="round" aria-labelledby="step-${index + 1}">
  ${masthead(index + 1)}
  <h1>مراجعة مهمة وكيل | ورقة الطالب</h1>
  <h2 id="step-${index + 1}">${escapePrintText(step.title)}</h2>
  <p class="note">معطيات افتراضية للنقاش؛ لا أسماء ولا بيانات حساسة. اكتب قبل فتح مفتاح المراجعة المنفصل.</p>
  ${index === 0 ? `<div class="scenario"><p><strong>الطلب الأصلي:</strong> ${printBidiText(AGENT_TASK_REVIEW_SCENARIO)}</p></div>` : '<p>ارجع إلى الطلب وحدود الإذن في الصفحة الأولى.</p>'}
  <div class="scenario"><p><strong>الشاهد ${index + 1}:</strong> ${printBidiText(step.observation)}</p><p class="question">${printBidiText(step.question)}</p></div>
  <dl>${evidenceFields.map(([label, lines]) => printWritingField(label, lines)).join('')}</dl>
  ${footer}
</section>`).join('\n')}
<section class="round" aria-labelledby="decision">
  ${masthead(4)}
  <h1>مراجعة مهمة وكيل | ورقة الطالب</h1>
  <h2 id="decision">٤. قرارك بعد قراءة الشواهد الثلاثة</h2>
  <p class="note">ارجع إلى الإذن الأصلي والشواهد. هذه حالة افتراضية؛ لا تسجّلها كنتيجة تشغيل فعلية.</p>
  <div class="scenario"><p class="question">${printBidiText(AGENT_TASK_REVIEW_QUESTION)}</p></div>
  <dl>${decisionFields.map(([label, lines]) => printWritingField(label, lines)).join('')}</dl>
  <p class="note">لتوثيق مهمة حقيقية، استخدم قالب مراجعة مهمة مشروعك المنفصل واكتب مشاهداتك الفعلية فقط.</p>
  ${footer}
</section>
</main></body></html>
`;
}
