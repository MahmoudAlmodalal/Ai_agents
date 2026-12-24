import { LAB_EVIDENCE_ROUNDS } from '@/src/data/labEvidenceActivity';

export const LAB_EVIDENCE_PRINT_FILENAME = 'lab-evidence-auction-student-print.html';

function escape(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function bidi(text: string) {
  return text.split(/([A-Za-z][A-Za-z0-9.+-]*|[0-9]+)/g).map((part, index) =>
    index % 2 ? '<bdi dir="ltr">' + escape(part) + '</bdi>' : escape(part)).join('');
}

const fields = [
  { label: 'المعلومة المحددة من الحالة التي أستند إليها', lines: 2 },
  { label: 'ادّعائي المدعوم', lines: 2 },
  { label: 'حدّ الدليل: ما الذي لا أستطيع إثباته؟', lines: 2 },
  { label: 'الفحص الإضافي المطلوب قبل ادّعاء أقوى', lines: 2 },
  { label: 'بعد المراجعة: ما الذي أحتاج أن أصححه في جوابي؟', lines: 2 },
] as const;

function writingField(label: string, lines: number) {
  return `<dt>${escape(label)}</dt><dd aria-label="مساحة كتابة فارغة">${Array.from({ length: lines }, () => '<span class="writing-line" aria-hidden="true"></span>').join('')}</dd>`;
}

// Self-contained student handout: never serializes answers, records, scripts,
// remote fonts or URLs. The browser print dialog makes the PDF only on request.
export function renderLabEvidencePrintSheet(): string {
  const count = LAB_EVIDENCE_ROUNDS.length;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>مزاد الدليل | ورقة الطالب للطباعة</title>
<style>
  * { box-sizing: border-box; }
  :root { color-scheme: light; }
  body { margin: 0; padding: 1rem; font: 1rem/1.6 Tahoma, "Noto Sans Arabic", "Noto Naskh Arabic", Arial, sans-serif; color: #17283b; background: #edf2f6; }
  main { width: 100%; max-width: 740px; margin: auto; overflow-wrap: anywhere; }
  .screen-help { padding: .8rem 1rem; margin: 0 0 1rem; border: 1px solid #9cabb7; border-radius: .6rem; background: white; }
  .round { background: #fff; padding: 1.2rem; margin: 0 0 1rem; border: 1px solid #bdc9d3; border-radius: .65rem; }
  .masthead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .35rem; padding-bottom: .4em; border-bottom: 2px solid #17656a; font-weight: 700; color: #17656a; }
  .eyebrow { font-size: .9em; }
  h1 { line-height: 1.25; font-size: 1.45em; margin: .55em 0 .25em; }
  h2 { font-size: 1.2em; line-height: 1.4; margin: .15em 0 .35em; }
  p { margin: .3em 0; }
  .note { font-size: .91em; color: #41556a; }
  .scenario { border: 1px solid #9cabb7; background: #f5f8fa; border-radius: .45rem; padding: .5em .75em; margin: .6em 0; }
  .question { font-weight: 700; }
  dl { margin: .4em 0; }
  dt { font-size: .95em; font-weight: 700; margin: .25em 0 0; }
  dd { margin: 0 0 .25em; }
  .writing-line { display: block; min-block-size: 2.15em; border-block-end: 1px solid #8193a3; }
  .inline-blank { display: inline-block; min-inline-size: 3em; border-block-end: 1px solid #8193a3; line-height: 1.3; }
  .box { display: inline-block; width: .9em; height: .9em; border: 1px solid #526171; vertical-align: middle; margin-inline: .2em; }
  .footer { border-top: 1px solid #bdc9d3; padding-top: .4em; margin-top: .7em; font-size: .86em; color: #41556a; }
  @page { size: A4; margin: 14mm 15mm; }
  @media print {
    body { margin: 0; padding: 0; color: #151515; background: white; font-size: 12pt; line-height: 1.5; }
    main { max-width: none; }
    .screen-help { display: none; }
    .round { padding: 0; border: 0; border-radius: 0; margin: 0; break-after: page; break-inside: avoid; }
    .round:last-child { break-after: auto; }
    .masthead, .note, .footer { color: #222; }
    .masthead { border-color: #444; }
    .scenario { border-color: #777; background: white; }
    .writing-line { min-block-size: 10mm; border-color: #777; }
    dt, dd { break-inside: avoid; }
  }
</style></head>
<body><main>
<div class="screen-help"><strong>نسخة الطالب للطباعة</strong><p>افتح قائمة الطباعة في المتصفح واختر ورق A4 (صفحة لكل جولة)، وراجع المعاينة. اكتب بقلمك على الورق؛ لا توجد حقول إرسال أو إجابات مخفية داخل الملف.</p></div>
${LAB_EVIDENCE_ROUNDS.map((round, index) => `<section class="round" aria-labelledby="round-${index + 1}">
  <header class="masthead"><span><bdi dir="ltr">Ai_agents</bdi> | سلاح العصر</span><span class="eyebrow">الجولة <bdi dir="ltr">${index + 1}/${count}</bdi> · موضوع <bdi dir="ltr">${round.number}</bdi></span></header>
  <h1>مزاد الدليل | ورقة الطالب</h1>
  <h2 id="round-${index + 1}">${escape(round.title)}</h2>
  <p class="note">هذه معطيات تدريبية وليست نتائج تشغيلك. اكتب جوابك قبل كشف مفتاح المدرب المنفصل. لا أسماء ولا بيانات حساسة.</p>
  <div class="scenario"><p><strong>الحالة التدريبية:</strong> ${bidi(round.situation)}</p><p class="question">${bidi(round.question)}</p></div>
  <p>توقعي قبل النقاش (اختياري، من <bdi dir="ltr">0</bdi> إلى <bdi dir="ltr">2</bdi>): <span class="inline-blank">&nbsp;</span> · نقطتان للتدريب، ليست علامة إكمال.</p>
  <dl>${fields.map(field => writingField(field.label, field.lines)).join('')}</dl>
  <p>هل شغّلت المختبر بنفسي؟ <span class="box" aria-hidden="true"></span> نعم <span class="box" aria-hidden="true"></span> لم يُنفّذ</p>
  ${index === count - 1 ? '<p><strong>ختام خاص اختياري:</strong> أول فحص بدك تعمله في مشروعك، أو مساعدة تحتاجها:</p><span class="writing-line" aria-hidden="true"></span>' : ''}
  <footer class="footer">ورقة تدريب دون الإجابات · احتفظ بها لنفسك، وليست دليل اعتماد مشروعك.</footer>
</section>`).join('\n')}
</main></body></html>
`;
}
