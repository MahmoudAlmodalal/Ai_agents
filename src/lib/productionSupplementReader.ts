// Imported by the deferred archive builder only, never by the public catalog.
import { PRODUCTION_CSV_GUIDE_PATH,PRODUCTION_CSV_GUIDE_TITLE } from '@/src/data/productionCsvSamples';
import { LOCAL_LAB_LOG_FILENAME } from '@/src/data/localLabs';
import { TRAINING_FILE_INDEX_PATH, trainingFileEntryId } from './trainingFileIndex';
import { ARCHIVE_PRODUCTION_SUPPLEMENT_ID, PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '@/src/data/productionSupplementDirectory';
import { PRODUCTION_VERSION_LAB_SOURCE, PRODUCTION_VERSION_LAB_OUTPUT } from '@/src/data/productionVersionLab';
import { PRODUCTION_ASSERTION_LAB_SOURCE, PRODUCTION_ASSERTION_LAB_OUTPUT } from '@/src/data/productionAssertionLab';
import { PRODUCTION_DRAFT_LAB_SOURCE, PRODUCTION_DRAFT_LAB_OUTPUT } from '@/src/data/productionDraftLab';
import { PRODUCTION_CLEAN_START_LAB_SOURCE, PRODUCTION_CLEAN_START_LAB_OUTPUT } from '@/src/data/productionCleanStartLab';
import { PRODUCTION_ROLLBACK_LAB_SOURCE, PRODUCTION_ROLLBACK_LAB_OUTPUT } from '@/src/data/productionRollbackLab';
import { PRODUCTION_INCIDENT_LAB_SOURCE, PRODUCTION_INCIDENT_LAB_OUTPUT } from '@/src/data/productionIncidentLab';
import { PRODUCTION_HANDOFF_LAB_SOURCE, PRODUCTION_HANDOFF_LAB_OUTPUT } from '@/src/data/productionHandoffLab';

import { PRODUCTION_SUPPLEMENT_READER_PATH, productionSupplementReaderAnchor } from '@/src/data/productionSupplement';
export { PRODUCTION_SUPPLEMENT_READER_PATH, productionSupplementReaderAnchor } from '@/src/data/productionSupplement';
export const PRODUCTION_SUPPLEMENT_READER_INDEX_ID = 'supplement-reader-index';

const authoredExamples = {
  14: { source: PRODUCTION_VERSION_LAB_SOURCE, output: PRODUCTION_VERSION_LAB_OUTPUT },
  15: { source: PRODUCTION_ASSERTION_LAB_SOURCE, output: PRODUCTION_ASSERTION_LAB_OUTPUT },
  16: { source: PRODUCTION_DRAFT_LAB_SOURCE, output: PRODUCTION_DRAFT_LAB_OUTPUT },
  17: { source: PRODUCTION_CLEAN_START_LAB_SOURCE, output: PRODUCTION_CLEAN_START_LAB_OUTPUT },
  18: { source: PRODUCTION_ROLLBACK_LAB_SOURCE, output: PRODUCTION_ROLLBACK_LAB_OUTPUT },
  19: { source: PRODUCTION_INCIDENT_LAB_SOURCE, output: PRODUCTION_INCIDENT_LAB_OUTPUT },
  20: { source: PRODUCTION_HANDOFF_LAB_SOURCE, output: PRODUCTION_HANDOFF_LAB_OUTPUT },
} as const;

export const PRODUCTION_SUPPLEMENT_READER_ENTRIES = PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(entry => ({
  ...entry,
  ...authoredExamples[entry.resource.lesson],
  readerAnchor: productionSupplementReaderAnchor(entry.resource.lesson),
}));

export const PRODUCTION_SUPPLEMENT_READER_RESOURCE = {
  path: PRODUCTION_SUPPLEMENT_READER_PATH,
  scope: 'authored-code-and-expected-output-only',
  anchors: PRODUCTION_SUPPLEMENT_READER_ENTRIES.map(item => ({ lesson: item.resource.lesson, id: item.readerAnchor })),
} as const;

function escape(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function renderProductionSupplementReader(includeCourseIndex: boolean, includeRestoreHistory: boolean) {
  const returnToIndex = `<a class="action" href="#${PRODUCTION_SUPPLEMENT_READER_INDEX_ID}">ارجع لفهرس القارئ</a>`;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>دليل مختبرات الإنتاج الإضافية</title>
<style>
:root { color-scheme: light dark; }
body { font: 1rem/1.8 system-ui,sans-serif; margin:0; padding:1rem; }
main { max-width:55rem; margin:auto; }
h1 { font-size:clamp(1.6rem,5vw,2.3rem); line-height:1.4; }
h2 { font-size:1.25rem; }
p, li, h1, h2 { overflow-wrap:anywhere; }
:focus-visible, :target { outline:2px solid currentColor; outline-offset:.15rem; }
:target { scroll-margin-block-start:.5rem; }
a { overflow-wrap:anywhere; }
nav ul { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr)); gap:.5rem; list-style:none; padding:0; }
nav li { min-inline-size:0; }
.action { box-sizing:border-box; display:inline-flex; align-items:center; flex-wrap:wrap; gap:.3rem; min-block-size:44px; min-inline-size:44px; max-inline-size:100%; padding:.4rem .5rem; border:1px solid GrayText; border-radius:.45rem; }
nav .action { display:flex; block-size:100%; }
nav a bdi, .file bdi { font-size:.8rem; font-family:monospace; overflow-wrap:anywhere; }
article { margin-block:1.25rem; padding:.75rem; border:1px solid GrayText; border-radius:.6rem; min-inline-size:0; }
article h2 { margin-block:.25rem .6rem; }
details { border:1px solid GrayText; border-radius:.5rem; padding-inline:.5rem; margin-block:.65rem; min-inline-size:0; }
summary { box-sizing:border-box; cursor:pointer; min-block-size:44px; padding-block:.45rem; font-weight:bold; }
pre { box-sizing:border-box; max-inline-size:100%; padding:.65rem; overflow:auto; border:1px solid GrayText; font: .85rem/1.6 monospace; white-space:pre-wrap; overflow-wrap:anywhere; text-align:left; }
.command { display:block; overflow-x:auto; white-space:pre; text-align:left; padding:.5rem; border:1px solid GrayText; border-radius:.35rem; font: .85rem/1.6 monospace; }
.actions { display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; }
.notice { padding:.6rem; border:1px solid GrayText; border-radius:.5rem; }
</style></head>
<body><main>
<header>
<h1>دليل مختبرات الإنتاج الإضافية</h1>
<p>سبعة ملفات Python للمحاضرات 14–20. هذه نسخة قراءة محلية للكود والمخرجات المتوقعة، وليست المحاضرات التفاعلية الكاملة أو قوالب توثيق مشروعك أو سجل تنفيذك.</p>
<p class="notice">فكّ الحزمة كاملة واترك ملفات <bdi dir="ltr">.py</bdi> في هذا المجلد. تحتاج <bdi dir="ltr">Python 3.11+</bdi> ومكتباته القياسية، والمفسّر غير مرفق. اقرأ المصدر، وانسخ الملف إلى مجلد تدريب مستقل ونفّذ الأمر يدويًا. فتح الروابط لا يشغّل الكود تلقائيًا. دوّن المخرجات التي رأيتها بنفسك؛ إذا لم تشغّل التدريب أو مشروعك، اكتب «لم يُنفّذ».</p>
<p><a class="action file" href="../local-labs/${LOCAL_LAB_LOG_FILENAME}">افتح سجل المختبر الفارغ: <bdi dir="ltr">${LOCAL_LAB_LOG_FILENAME}</bdi></a></p>
<p>انسخ القالب لكل تجربة. سجّل المتوقع أولًا والمرصود بعد التشغيل، ثم اختر فحصًا مستقلًا لمشروعك.</p>
<nav id="${PRODUCTION_SUPPLEMENT_READER_INDEX_ID}" tabindex="-1" aria-label="اختَر مختبرًا من الدليل">
<ul>${PRODUCTION_SUPPLEMENT_READER_ENTRIES.map(item => `<li><a class="action" href="#${item.readerAnchor}"><span>محاضرة <bdi dir="ltr">${item.resource.lesson}</bdi> · ${escape(item.title)}</span><bdi dir="ltr">${escape(item.resource.filename)}</bdi></a></li>`).join('\n')}</ul>
</nav>
${includeCourseIndex ? `<a class="action" href="../../index.html#${ARCHIVE_PRODUCTION_SUPPLEMENT_ID}">ارجع لفهرس مواد المسار</a>` : '<p>هذا الدليل مرفق داخل الحزمة الشخصية أيضًا؛ استخدم فهرس القارئ أعلاه. ليس فيه سجلاتك أو تخصيصاتك، ولا يوجد فهرس مواد كامل في الحزمة الشخصية.</p>'}
</header>
${PRODUCTION_SUPPLEMENT_READER_ENTRIES.map(item => `<article aria-labelledby="${item.readerAnchor}">
<h2 id="${item.readerAnchor}" tabindex="-1">مختبر إضافي للمحاضرة ${item.resource.lesson}: ${escape(item.title)}</h2>
<p><strong>${escape(item.question)}</strong></p>
<p>${escape(item.activity)}</p>
<p>المكتبة: <bdi dir="ltr">${escape(item.library)}</bdi></p>
<ol><li>توقّع النتيجة لكل حالة ثم اقرأ الكود.</li><li>افتح ملف التدريب المرفق، وانسخه إلى مجلد تدريب مستقل قبل تنفيذ أمر التشغيل.</li><li>بعد التشغيل، قارن ما ظهر بالمخرجات المتوقعة ولا تخلط بينها وبين دليل مشروعك.</li></ol>
<p>أمر التشغيل اليدوي من مجلد التدريب:</p>
<code class="command" dir="ltr" tabindex="0" aria-label="أمر تشغيل مختبر المحاضرة ${item.resource.lesson}">python3 ${escape(item.resource.filename)}</code>
<p><a class="action file" href="./${escape(item.resource.filename)}">افتح ملف المصدر: <bdi dir="ltr">${escape(item.resource.filename)}</bdi></a></p>
<details><summary>اقرأ كود المختبر</summary><pre dir="ltr" tabindex="0" aria-label="كود مختبر المحاضرة ${item.resource.lesson}"><code data-lab-source>${escape(item.source)}</code></pre></details>
<details><summary>اكشف المخرجات المتوقعة بعد توقّعك</summary><pre dir="ltr" tabindex="0" aria-label="مخرجات مختبر المحاضرة ${item.resource.lesson}"><code data-lab-output>${escape(item.output)}</code></pre><p><strong>كيف تقرأها؟</strong> ${escape(item.reviewHint)}</p></details>
<p><strong>حدّ الدليل:</strong> ${escape(item.limit)} ${escape(item.archiveNote)}. نتيجة اختبار مشروعك والعرض الفعلي لم تُنفّذ في هذا الدليل.</p>
<p><strong>خطوتك في مشروعك:</strong> ${escape(item.projectNext)} النتيجة لا تُفترض مسبقًا.</p>
<p><a class="action file" href="../production-worksheets/${item.worksheet.artifact}">افتح قالب فحص المحاضرة ${item.resource.lesson}: <bdi dir="ltr">${item.worksheet.artifact}</bdi></a></p>
${item.resource.lesson===18?'<p><a class="action" href="../'+PRODUCTION_CSV_GUIDE_PATH.split('/').slice(1).join('/')+'">افتح '+PRODUCTION_CSV_GUIDE_TITLE+'</a> · بيانات تدريب منفصلة عن الكود والقالب الفارغ.</p>':''}
${item.resource.lesson===19?`<section class="notice" aria-labelledby="archive-recovery-write-evidence">
<h3 id="archive-recovery-write-evidence" tabindex="-1">بعد الاستعادة: افصل القراءة عن إنشاء سجل جديد</h3>
<p>مثال افتراضي مستقل عن مختبر تغطية محاولات الحفظ: إذا تطلب العقد عدم إعادة إصدار معرّف سابق، فقد تطابق الصفوف القديمة ومع ذلك تُرجع كتابة جديدة معرّفًا صدر من قبل. سجّل فشل شرط الإنشاء إذا شاهدت ذلك، أو «لم يُفحص» إذا قرأت فقط. إن طابق الإنشاء والقراءة المستقلة شرط العينة، فلا تعمم النجاح على كل الحالات.</p>
<p>في هدف استعادة معزول ومأذون بالكتابة إليه، وثّق مرجع المعرّفات المتفق عليها، وقيم السجل الجديد والقيم القديمة المطلوبة، وأثر النتيجة على شرط وزمن التعافي. لا تغيّر المولّد أو تختبر الكتابة على المصدر أو الإنتاج. هذه إرشادات لفحص مشروعك، ليست نتيجة استعادة أو كتابة حقيقية.</p>
<div class="actions">${includeRestoreHistory?'<a class="action" href="../../course/topics/project-operations-runbook/lesson.html#restore-id-history-proof">اقرأ مختبر تاريخ المعرّفات في الموضوع 55</a>':'<p>مختبر تاريخ المعرّفات في الموضوع 55 غير مرفق في هذه الحزمة؛ لا تفترض وجود نسخة محلية منه.</p>'}
<a class="action file" href="../production-worksheets/runbook.md">افتح قالب توثيق الكتابة بعد الاستعادة الفارغ: <bdi dir="ltr">runbook.md</bdi></a></div>
<p>مختبر الموضوع 55 تجربة مستقلة في ذاكرة SQLite، وليست تشغيلًا لقاعدة مشروعك أو اختبار PostgreSQL أو دليل زمن التعافي.</p>
</section>`:''}

<div class="actions"><a class="action" href="../${TRAINING_FILE_INDEX_PATH.split("/").at(-1)}#${trainingFileEntryId(item.resource.path)}" aria-label="ارجع لمدخل الملف في فهرس التدريب: ${escape(item.resource.filename)}">ارجع لمدخل الملف في فهرس التدريب</a>${returnToIndex}${includeCourseIndex ? `<a class="action" href="../../index.html#${escape(item.archiveId)}">ارجع لنفس بطاقة المختبر في فهرس الحزمة</a>` : ''}</div>
</article>`).join('\n')}
</main></body></html>\n`;
}
