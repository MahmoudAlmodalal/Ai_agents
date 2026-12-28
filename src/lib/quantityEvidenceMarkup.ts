import { QUANTITY_LAB_EVIDENCE as evidence, QUANTITY_LAB_PREVIOUS_REFERENCE as previous, QUANTITY_RUBRIC_BRIDGE as bridge, QUANTITY_LAB_MODE_REFERENCE as modes, quantityRubricParts } from '@/src/data/quantityLabEvidence';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Only static, escaped reference data is rendered here, in the same markup on the
// overview, the reader and extracted materials. Nothing is executed in the page.
export function renderQuantityModeReference(mode: 'reader' | 'archive') {
  const reader = mode === 'reader';
  const box = reader ? 'mt-2 min-w-0 rounded-lg border border-[var(--border-color)] p-2' : 'archive-group';
  const summary = reader ? 'min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]' : '';
  const technical = reader ? 'block font-mono text-xs [overflow-wrap:anywhere]' : '';
  const code = reader ? 'my-2 max-w-full whitespace-pre-wrap rounded-md bg-[var(--bg-card-subtle)] p-2 text-left text-xs leading-6 [overflow-wrap:anywhere]' : '';
  return `<details class="${box}"><summary class="${summary}">شوف فرق وضع المفسّر (4 محاولات)</summary>
<div role="group" aria-label="مقارنة وضع تشغيل المفسّر">
<p>${escape(modes.method)}</p>
<p><bdi dir="ltr">${escape(modes.time)}</bdi> · <bdi dir="ltr">${escape(modes.runtime)}</bdi></p>
<p>بصمة المصدر لهذه المقارنة: <bdi dir="ltr" class="${technical}">${escape(modes.sourceSha256)}</bdi></p>
<p>أمر الفحص الأساسي؛ استُخدم مع إعدادات كل محاولة:</p>
<pre dir="ltr" tabindex="0" aria-label="أمر فحص وضع المفسّر المرجعي" class="${code}">${escape(modes.diagnosticCommand)}</pre>
<ul class="${reader ? 'my-2 grid min-w-0 gap-2 sm:grid-cols-2' : 'group-links'}">${modes.rows.map(row => `<li class="${reader ? 'min-w-0 rounded-lg border border-[var(--border-color)] p-2' : ''}" data-quantity-mode-observation="${row.id}">
<p><strong>${escape(row.setting)}</strong></p>
<p><bdi dir="ltr" class="${technical}">${escape(row.modeSpec)}</bdi></p>
<p>نتيجة فحص الوضع: <bdi dir="ltr">${escape(row.preflight)}</bdi></p>
<p>رمز خروج المختبر: <bdi dir="ltr">${row.exitCode}</bdi>؛ <bdi dir="ltr">stdout: ${row.stdoutBytes} B</bdi>، <bdi dir="ltr">stderr: ${row.stderrBytes} B</bdi>.</p>
<p><strong>${escape(row.caseStatus)}</strong></p></li>`).join('')}</ul>
<p>رسالة التوقف المرصودة في المحاولات الثلاث غير العادية:</p>
<pre dir="ltr" tabindex="0" aria-label="رسالة التوقف المرجعية" class="${code}">${escape(modes.guardMessage)}</pre>
<p>بصمة مخرجات المحاولة العادية: <bdi dir="ltr" class="${technical}">${escape(modes.normalOutputSha256)}</bdi></p>
<p>${escape(modes.decision)}</p>
</div></details>`;
}

// The same historical record is embedded in the full lesson (including a newly
// saved offline copy) and in both archive variants. No learner data enters it.
export function renderQuantityEvidence(mode: 'reader' | 'archive', rubricAvailable = mode === 'reader') {
  const reader = mode === 'reader';
  const id = reader ? 'reader-quantity-evidence' : 'archive-quantity-evidence';
  const detailsClass = reader ? 'mt-3 min-w-0 border-t border-[var(--border-color)] pt-1 text-sm leading-7' : '';
  const summaryClass = reader ? 'min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]' : '';
  const linkClass = reader ? 'inline-flex min-h-[44px] min-w-0 items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]' : 'back-link';
  const codeClass = reader ? 'my-2 max-w-full whitespace-pre-wrap rounded-md bg-[var(--bg-card-subtle)] p-2 text-left text-xs leading-6 [overflow-wrap:anywhere]' : '';
  const digestClass = reader ? 'block font-mono text-xs [overflow-wrap:anywhere]' : '';
  return `<details class="${detailsClass}">
<summary id="${id}" class="${summaryClass}">شوف سجلًا معبّأ من تشغيل تدريبي فعلي (الموضوع 38)</summary>
<p>${escape(evidence.scope)}</p>
<a class="${linkClass}" href="${reader ? '#' + evidence.anchor : './labs/' + evidence.filename}">${reader ? 'ارجع لكود المختبر المرجعي:' : 'افتح مصدر المختبر المرجعي:'} <bdi dir="ltr">${escape(evidence.filename)}</bdi></a>
<p><strong>قبل التشغيل</strong></p>
<p>${escape(evidence.inputs)}</p>
<p>${escape(evidence.expected)}</p>
<p><bdi dir="ltr">${escape(evidence.time)}</bdi> · <bdi dir="ltr">${escape(evidence.runtime)}</bdi></p>
<p>الأمر: <bdi dir="ltr">${escape(evidence.command)}</bdi></p>
<p>بصمة المصدر <bdi dir="ltr">SHA-256</bdi>: <bdi dir="ltr" class="${digestClass}">${escape(evidence.sourceSha256)}</bdi></p>
<p>${escape(evidence.hashHelp)}</p>
<pre class="${codeClass}" dir="ltr" tabindex="0" aria-label="أمر التحقق من بصمة المصدر">${escape(evidence.hashCommand)}</pre>
<p><strong>بعد التشغيل: المخرجات المرصودة</strong></p>
<pre class="${codeClass}" dir="ltr" tabindex="0" aria-label="المخرجات المرصودة من تشغيل المرجع">${escape(evidence.observed)}</pre>
<p>${escape(evidence.result)}</p>
<p>بصمة سجل المخرجات <bdi dir="ltr">SHA-256</bdi>: <bdi dir="ltr" class="${digestClass}">${escape(evidence.outputSha256)}</bdi></p>
<div role="group" aria-label="مرجع التشغيل السابق" class="${reader ? 'mt-2 rounded-lg border border-[var(--border-color)] p-2' : 'archive-group'}">
<p><strong>مرجع سابق مستقل</strong></p>
<p>${escape(previous.note)}</p>
<p><bdi dir="ltr">${escape(previous.time)}</bdi> · <bdi dir="ltr">${escape(previous.runtime)}</bdi></p>
<p>بصمة المصدر السابق <bdi dir="ltr">SHA-256</bdi>: <bdi dir="ltr" class="${digestClass}">${escape(previous.sourceSha256)}</bdi></p>
<p>بصمة المخرجات السابقة: <bdi dir="ltr" class="${digestClass}">${escape(previous.outputSha256)}</bdi></p>
</div>
${renderQuantityModeReference(mode)}
<p><strong>الحدود:</strong> ${escape(evidence.limit)}</p>
<p>${escape(evidence.next)}</p>
<div aria-label="ربط سجل التدريب بمعايير التقييم" role="group" class="${reader ? 'mt-3 -mx-2 border-t border-[var(--border-color)] px-1 pt-2 text-sm leading-7 sm:mx-0 sm:rounded-lg sm:border sm:bg-[var(--bg-surface)] sm:p-2' : 'archive-group'}">
<p><strong>${escape(bridge.heading)}</strong></p>
${bridge.paragraphs.map(paragraph => '<p>' + quantityRubricParts(paragraph).map(part => part.technical ? '<bdi dir="ltr" class="font-mono text-xs [overflow-wrap:anywhere]">' + escape(part.text) + '</bdi>' : escape(part.text)).join('') + '</p>').join('\n')}
${rubricAvailable ? '<a class="' + linkClass + '" href="' + (reader ? '#reader-rubric' : '#archive-rubric-worksheet') + '">افتح معايير الدرس والورقة الفارغة</a>' : ''}
</div>
</details>`;
}
