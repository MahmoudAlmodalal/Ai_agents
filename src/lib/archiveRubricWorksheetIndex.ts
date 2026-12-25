import type { rubricPrintSheet } from './rubricPrintSheet';
import type { rubricEvidenceWorksheet } from './rubricEvidenceWorksheet';
import type { TopicItem } from '@/src/types/topic';

import { rubricWorksheetEntryId } from './rubricWorksheetDirectoryPaths';
export { RUBRIC_WORKSHEET_INDEX_PATH, rubricWorksheetEntryId } from './rubricWorksheetDirectoryPaths';
type Worksheet = Omit<NonNullable<ReturnType<typeof rubricEvidenceWorksheet>>, 'text'>;

const escape = (value: string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

export function renderArchiveRubricWorksheetIndex(worksheets: readonly Worksheet[], topics: readonly TopicItem[], includeCourseIndex: boolean, printWorksheets: readonly Omit<NonNullable<ReturnType<typeof rubricPrintSheet>>, 'html'>[] = []) {
  const entries = topics.flatMap(topic => {
    const sheet = worksheets.find(row => row.topicSlug === topic.slug);
    const print = printWorksheets.find(row => row.topicSlug === topic.slug && row.contentVersion === sheet?.contentVersion && row.assessmentVersion === sheet?.assessmentVersion);
    return sheet ? [{ topic, sheet, print }] : [];
  });
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>فهرس أوراق دليل التقييم المرفقة</title>
<style>
:root{color-scheme:light dark} body{font:1rem/1.75 system-ui,sans-serif;margin:0;padding:1rem} main{max-width:64rem;margin:auto}
h1{font-size:clamp(1.4rem,5vw,2rem)} h2,h3,p{overflow-wrap:anywhere} :focus-visible,:target{outline:2px solid currentColor;outline-offset:2px}
a{display:inline-flex;box-sizing:border-box;align-items:center;min-height:44px;max-width:100%;padding:.25rem .5rem;overflow-wrap:anywhere}
ul{display:grid;gap:.65rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));list-style:none;padding:0}
li{min-width:0;border:1px solid GrayText;border-radius:.5rem;padding:.7rem}
h2{margin:0;font-size:1rem} p{margin:.35rem 0} .filename{display:block;direction:ltr;text-align:left;font: .85rem/1.5 monospace;overflow-wrap:anywhere} .links{display:flex;flex-wrap:wrap;gap:.4rem}
.links a{border:1px solid GrayText;border-radius:.4rem}
.path-details{margin-top:.4rem;min-inline-size:0;border:1px solid GrayText;border-radius:.35rem;padding:0 .4rem}
.path-details summary{min-block-size:44px;box-sizing:border-box;cursor:pointer;font-weight:700;padding:.4rem 0;font-size:.85rem}
.path-details code{display:block;direction:ltr;text-align:left;overflow-wrap:anywhere;font-size:.75rem;margin-block:.25rem}
</style></head><body><main>
<header><h1>فهرس أوراق دليل التقييم المرفقة</h1>
<p>${entries.length} ورقة فارغة، ${entries.reduce((sum, entry) => sum + entry.sheet.criteria, 0)} معيارًا. هذه الأوراق من الدروس المرفقة فقط، وليست سجلاتك أو نتائجًا منجزة، ولا تشمل مختبرات التدريب أو قوالب الإنتاج.</p>
<p>فك الحزمة كاملة واستخدم بحث المتصفح باسم الملف أو الموضوع. افتح نسخة Markdown واحتفظ بنسخة محلية للعمل عليها، أو افتح HTML للطباعة A4 إذا كانت مرفقة؛ لا تستورد أي تقييم في الموقع. لا يحتاج الفهرس لاتصال أو JavaScript.</p>
<div class="links">${includeCourseIndex ? '<a href="../index.html">ارجع لفهرس مواد المسار</a>' : ''}<a href="./training-files.html">افتح فهرس ملفات التدريب</a></div></header>
${entries.length ? '<ul aria-label="أوراق دليل التقييم المرفقة">' + entries.map(({topic,sheet,print})=>`<li id="${escape(rubricWorksheetEntryId(topic.slug))}" tabindex="-1" data-rubric-topic="${escape(topic.slug)}"><h2><bdi dir="ltr">${escape(topic.number)}</bdi> ${escape(topic.title)}</h2><p>${sheet.criteria} معايير · إصدار الدرس <bdi dir="ltr">${escape(String(sheet.contentVersion))}</bdi></p><p>للتحرير (Markdown)</p><bdi class="filename" dir="ltr">${escape(sheet.filename)}</bdi>${print?'<p>للطباعة (HTML)</p><bdi class="filename" dir="ltr">'+escape(print.filename)+'</bdi>':''}<details class="path-details"><summary aria-label="مسارات ورقة الموضوع ${escape(topic.number)} بعد فك الحزمة">وين الورقة بعد الفك؟</summary><p>للتحرير (Markdown)</p><code dir="ltr" data-rubric-extracted-path="markdown">${escape(sheet.path)}</code>${print?'<p>للطباعة (HTML)</p><code dir="ltr" data-rubric-extracted-path="print">'+escape(print.path)+'</code>':''}</details><div class="links"><a href="../${escape(sheet.path)}" aria-label="افتح ورقة دليل التقييم: ${escape(sheet.filename)}">افتح الورقة</a>${print?'<a href="../'+escape(print.path)+'" aria-label="افتح ورقة دليل التقييم للطباعة: '+escape(print.filename)+'">نسخة للطباعة</a>':''}<a href="../course/topics/${escape(topic.slug)}/lesson.html#archive-rubric-worksheet" aria-label="افتح شرح ورقة الموضوع ${escape(topic.number)}">افتح شرح الورقة</a></div></li>`).join('\n') + '</ul>' : '<p>لا توجد أوراق دليل تقييم مرفقة في هذه الحزمة.</p>'}
</main></body></html>
`;
}
