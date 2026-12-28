import { PRODUCTION_DATA_TRAINING_SECTION_ID } from './trainingFileIndex';
// A static reader for data inputs, separate from the seven Python labs and
// the blank learner evidence worksheet.
import { PRODUCTION_CSV_GUIDE_TITLE, PRODUCTION_CSV_SAMPLES, PRODUCTION_CSV_NULL_RELEASE_CASE } from '@/src/data/productionCsvSamples';
import { PRODUCTION_SUPPLEMENT_READER_PATH, productionSupplementReaderAnchor } from '@/src/data/productionSupplement';

function esc(value:string){return value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}

export function renderProductionCsvGuide(includeCourseIndex:boolean,includePythonLesson:boolean,includeNullLab:boolean){
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${PRODUCTION_CSV_GUIDE_TITLE}</title>
<style>
:root{color-scheme:light dark}body{font:1rem/1.8 system-ui,sans-serif;margin:0;padding:1rem}main{max-width:52rem;margin:auto}
p,h1,h2,li,a,code,bdi,dd,dt{overflow-wrap:anywhere}h1{font-size:clamp(1.5rem,5vw,2rem);line-height:1.4}h2{font-size:1.15rem}
section{border:1px solid GrayText;border-radius:.6rem;padding:.75rem;margin-block:1rem}ul{padding-inline-start:1.4rem}li{margin-block:.5rem}dd{margin-inline-start:1rem;margin-block-end:.5rem}
a{box-sizing:border-box;display:inline-flex;min-block-size:44px;min-inline-size:44px;max-inline-size:100%;align-items:center;flex-wrap:wrap;gap:.3rem;padding:.3rem .55rem;border:1px solid GrayText;border-radius:.4rem}
pre{box-sizing:border-box;max-inline-size:100%;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid GrayText;border-radius:.4rem;padding:.6rem;text-align:left;font:.85rem/1.6 monospace}
:focus-visible,:target{outline:2px solid currentColor;outline-offset:2px}.actions{display:flex;gap:.4rem;flex-wrap:wrap}
</style></head><body><main>
<h1 id="csv-guide" tabindex="-1">${PRODUCTION_CSV_GUIDE_TITLE}</h1>
<p>ثلاثة ملفات بيانات اصطناعية من عينة المحاضرة 18 نفسها. هذه ليست ملفات كود أو مختبرات Python إضافية، ولا تصديرًا من مشروعك أو نتائج اختبارك. فك الحزمة كاملة وحافظ على الملفات الأصلية دون إعادة حفظ. افتح الملف المرفق أو انسخ نسخة منه إلى مجلد تدريب، ثم افحصها بالأداة المحلية التي تختارها.</p>
<section aria-labelledby="csv-compare-heading">
<h2 id="csv-compare-heading">قارن الملفين: البايتات مقابل السجلات</h2>
<p>الأولى بنهايات أسطر <bdi dir="ltr">CRLF</bdi> والثانية بنهايات <bdi dir="ltr">LF</bdi> فقط. توقّع اختلاف البايتات والبصمة، مع تطابق الرأس ومعرّفي النص <bdi dir="ltr">00017</bdi> و<bdi dir="ltr">17</bdi> والعنوانين العربيين في قارئ يقبل الشكلين. إذا كانت نهاية السطر شرطًا، اختبر شكل الملف منفصلًا عن تطابق القيم.</p>
<ul>${PRODUCTION_CSV_SAMPLES.slice(0,2).map(sample=>`<li><a class="file" href="./${esc(sample.filename)}" download="${esc(sample.filename)}" aria-label="افتح عينة البيانات المرفقة: ${esc(sample.filename)}"><bdi dir="ltr">${esc(sample.filename)}</bdi></a><p>${esc(sample.title)}</p></li>`).join('')}</ul>
<p>معاينة نصية موحّدة لنهايات الأسطر للقراءة فقط؛ لا تستخدمها بديلًا لبايتات الملفين الفعليين:</p>
<pre dir="ltr" tabindex="0" aria-label="معاينة محتوى المعرّفات"><code>${esc(PRODUCTION_CSV_SAMPLES[0].contents.replaceAll('\r\n','\n'))}</code></pre>
</section>
<section aria-labelledby="csv-multiline-heading">
<h2 id="csv-multiline-heading">حقل يمتد على سطرين</h2>
<p>عينة مستقلة: سطر عناوين وسجلّان وعمودان. الفاصلة وكسر السطر داخل ملاحظة <bdi dir="ltr">HW-21</bdi> جزءان من حقل واحد. قارن القيم المرتبطة بالمعرّف مع المصدر، لا عدد الأسطر أو عدد السجلات وحده.</p>
<a href="./${esc(PRODUCTION_CSV_SAMPLES[2].filename)}" download="${esc(PRODUCTION_CSV_SAMPLES[2].filename)}" aria-label="افتح عينة البيانات المرفقة: ${esc(PRODUCTION_CSV_SAMPLES[2].filename)}"><bdi dir="ltr">${esc(PRODUCTION_CSV_SAMPLES[2].filename)}</bdi></a>
<pre dir="ltr" tabindex="0" aria-label="معاينة الملاحظة متعددة الأسطر"><code>${esc(PRODUCTION_CSV_SAMPLES[2].contents.replaceAll('\r\n','\n'))}</code></pre>
</section>
<section aria-labelledby="csv-null-contract-heading">
<h2 id="csv-null-contract-heading">${esc(PRODUCTION_CSV_NULL_RELEASE_CASE.title)}</h2>
<p>${esc(PRODUCTION_CSV_NULL_RELEASE_CASE.context)}</p>
<dl>${PRODUCTION_CSV_NULL_RELEASE_CASE.steps.map(step=>`<dt><strong>${esc(step.title)}</strong></dt><dd>${esc(step.body)}</dd>`).join('')}</dl>
<p>${esc(PRODUCTION_CSV_NULL_RELEASE_CASE.evidence)}</p>
<p>لا توجد عينة تنزيل رابعة لهذه الحالة الافتراضية. ${includeNullLab?'':'مختبر القيم المجهولة في الموضوع 38 غير مرفق في هذه الحزمة.'}</p>
${includeNullLab?'<a href="../../course/topics/python-backend-foundation/lesson.html#python-csv-null-contract-proof">اقرأ مختبر Python للقيم المجهولة والفارغة</a>':''}
</section>
<section aria-labelledby="csv-evidence-heading">
<h2 id="csv-evidence-heading">سجّل ما شاهدته بنفسك</h2>
<ol><li>قارِن البايتات أو بصمة الملفين، ثم اقرأ القيم بترميز UTF-8 وفي قارئ CSV يقبل حقول الاقتباس والأسطر المتعددة.</li><li>اختبر برنامج المراجع وطريقة الفتح المطلوبة بشكل منفصل. برنامج الجداول المطلوب وملف مشروعك لم يُفحصا هنا؛ نجاح قارئ واحد لا يثبت نجاح برنامج آخر.</li><li>افتح نسخة فارغة من القالب وسجّل هوية الملف ونتيجة كل فحص، أو «لم يُفحص». المعايير المتوقعة ليست نتيجة تشغيلك.</li></ol>
<div class="actions"><a href="../production-worksheets/release-checklist.md">افتح قالب قرار الإصدار الفارغ: <bdi dir="ltr">release-checklist.md</bdi></a>${includePythonLesson?'<a href="../../course/topics/python-backend-foundation/lesson.html#python-csv-roundtrip-proof">اقرأ مختبر Python بعينته المختلفة المرفقة</a>':''}</div>
<p>مثال Python مستقل ببيانات أخرى داخل الذاكرة. تشغيله لا يفحص هذه الملفات تلقائيًا. ${includePythonLesson?'':' الموضوع 38 غير مرفق في هذه الحزمة.'}</p>
</section>
<div class="actions"><a href="../${PRODUCTION_SUPPLEMENT_READER_PATH.split('/').slice(1).join('/')}#${productionSupplementReaderAnchor(18)}">ارجع لمختبر المحاضرة 18 وقالبها</a><a href="../training-files.html#${PRODUCTION_DATA_TRAINING_SECTION_ID}">ارجع لعينات CSV في فهرس ملفات التدريب</a>${includeCourseIndex?'<a href="../../index.html#production-worksheet-18">ارجع لقالب المحاضرة 18 في فهرس الحزمة</a>':''}</div>
</main></body></html>\n`;
}
