import {PRODUCTION_CSV_GUIDE_PATH,PRODUCTION_CSV_GUIDE_TITLE,PRODUCTION_CSV_SAMPLE_RESOURCES} from '@/src/data/productionCsvSamples';
import { MODEL_COMPARISON_RESOURCES } from '@/src/data/modelComparisonResourceMeta';
import {BORROWHUB_ACCEPTANCE_PACK_RESOURCE} from "@/src/app/borrowhub/scenarioDraft";
// Compact, script-free shortcut index for the actual authored training files
// placed in either ZIP. No learner snapshot or current-site URLs belong here.
export const TRAINING_FILE_INDEX_PATH = 'resources/training-files.html';
// Path-derived, collision-safe IDs even for repeated names such as README.md.
export const trainingFileEntryId = (path: string) => 'training-file-' + path.replace(/[^a-z0-9-]/gi, char => '_' + char.charCodeAt(0).toString(16) + '_');
// The same real file may appear in the static catalog and live search.
// Keep each description bound to its own visible context.
export const trainingFileContextId=(path:string,surface:'directory'|'search'|'copy-code'|'copy-runtime')=>
  'training-context-'+surface+'-'+trainingFileEntryId(path);
export const trainingGroupContextId=(kind:string)=>'training-context-group-'+kind;


export const TRAINING_FILE_GROUPS = [
  { id: 'core-files', title: 'ملفات المختبرات الأساسية المستقلة', note: 'اقرأ شرح المختبر ومتطلبات الأداة قبل فتح الملف أو تشغيل نسخة تدريبية منه يدويًا.' },
  { id: 'core-packs', title: 'حزم مصادر المختبرات الأساسية', note: 'اسم ZIP هو اسم التنزيل على الموقع. داخل هذه الحزمة المصادر مفكوكة؛ الرابط يفتح README، لا ملف ZIP آخر ولا مشروعًا جاهزًا للتشغيل.' },
  { id: 'diagram-files', title: 'مصادر تمارين المخططات', note: 'ملفات نصية تعليمية، لا تتضمن محرّك التصيير. مصادر المناظير الأخرى تجدها داخل الدرس.' },
  { id: 'production-files', title: 'ملفات مختبرات الإنتاج الإضافية', note: 'Python 3.11+ مع المكتبات القياسية؛ اقرأ دليل الكود والمخرجات المتوقعة أولًا. المحاضرة التفاعلية غير مرفقة.' },
  { id: 'production-worksheets', title: 'قوالب محاضرات الإنتاج الفارغة', note: 'قوالب للتعبئة وليست نتائج تدريب أو فحوصًا منجزة.' },
  { id: 'training-log', title: 'سجل التدريب المشترك', note: 'قالب فارغ؛ احتفظ بنسخة لكل تشغيل، وسجّل المتوقع والمرصود منفصلين.' },
  { id: 'next-action-card', title: 'بطاقة استئناف خطوة واحدة', note: 'خطة فارغة للتفكير وتحديد الدليل التالي، ليست سجلًا محفوظًا أو استعادة لبيانات المتعلم.' },
] as const;

export type TrainingFileIndexEntry = {
  kind: typeof TRAINING_FILE_GROUPS[number]['id'];
  filename: string; label: string; path: string;
  explanation?: { path: string; label: string };
};

// A small separate section, not a new kind in the seven-group inventory.
export const SUPPLEMENTAL_TRAINING_SECTION_ID = 'supplemental-example-sources';
export type SupplementalTrainingEntry = { kind: 'supplemental-examples'; filename: string; label: string; path: string; explanation: { path: string; label: string } };
export const PRODUCTION_DATA_TRAINING_SECTION_ID='production-data-samples';
export type ProductionDataTrainingEntry={kind:'production-data';filename:string;label:string;path:string};
export const CASE_STUDY_TRAINING_SECTION_ID='case-study-acceptance-drafts';
export const MODEL_COMPARISON_TRAINING_SECTION_ID='model-comparison-materials';
export type ModelComparisonTrainingEntry={kind:'model-comparison-materials';filename:string;label:string;path:string};
// Additional sections have their own shortcuts, not extra core inventory kinds.
export const TRAINING_EXTRA_NAV_LABEL='الأقسام الإضافية لملفات التدريب';
export const TRAINING_EXTRA_RETURN_LABEL='ارجع لنفس القسم في فهرس الإضافات';
export const trainingExtraGroupLinkId=(sectionId:string)=>'training-extra-link-'+sectionId;

export type CaseStudyTrainingEntry={kind:'case-study-drafts';filename:string;label:string;path:string};
export type TrainingFileListing = TrainingFileIndexEntry | SupplementalTrainingEntry | ProductionDataTrainingEntry | CaseStudyTrainingEntry | ModelComparisonTrainingEntry;

export function trainingExtractionLabel(entry: Pick<TrainingFileListing, 'kind' | 'filename'>) {
  return (entry.kind === 'core-packs' ? 'مسار تعليمات الحزمة بعد فكها: ' : 'مسار الملف بعد فك الحزمة: ') + entry.filename;
}

export const TRAINING_PACK_EXTRACTION_NOTE = 'اسم ZIP للتنزيل المنفرد من الموقع؛ داخل حزمة المسار الكاملة تجد المصادر مفكوكة وتعليماتها في README.md، وليس ZIP آخر.';

function escape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function localHref(path: string) { return '../' + escape(path); }

export function renderTrainingFileIndex(entries: readonly TrainingFileIndexEntry[], includeCourseIndex: boolean, supplementary: readonly SupplementalTrainingEntry[] = [],includeProductionCsvSamples=false,includeBorrowHubAcceptancePack=false,includeModelComparisonMaterials=false) {
  const availableGroups = TRAINING_FILE_GROUPS.flatMap(group => {
    const files = entries.filter(entry => entry.kind === group.id)
      .sort((a, b) => a.filename.localeCompare(b.filename, 'en') || a.path.localeCompare(b.path, 'en'));
    return files.length ? [{ ...group, files }] : [];
  });
  const jump = '<a class="action" href="#training-file-groups">ارجع لفهرس الأنواع</a>';
  const extraGroups=[
    ...(supplementary.length?[{id:SUPPLEMENTAL_TRAINING_SECTION_ID,label:'مصادر أمثلة إضافية',count:supplementary.length}]:[]),
    ...(includeProductionCsvSamples?[{id:PRODUCTION_DATA_TRAINING_SECTION_ID,label:'عينات بيانات محاضرة 18',count:PRODUCTION_CSV_SAMPLE_RESOURCES.length}]:[]),
    ...(includeBorrowHubAcceptancePack?[{id:CASE_STUDY_TRAINING_SECTION_ID,label:'مسودات قبول BorrowHub',count:1}]:[]),
    ...(includeModelComparisonMaterials?[{id:MODEL_COMPARISON_TRAINING_SECTION_ID,label:'مواد مقارنة الموديلات',count:MODEL_COMPARISON_RESOURCES.length}]:[]),
  ];
  const extraJump=(id:string)=>'<a class="action" href="#'+trainingExtraGroupLinkId(id)+'">'+TRAINING_EXTRA_RETURN_LABEL+'</a>';

  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>اختصار أسماء ملفات التدريب</title>
<style>
:root { color-scheme: light dark; }
body { font: 1rem/1.75 system-ui,sans-serif; padding:1rem; margin:0; }
main { max-width:64rem; margin:auto; }
h1 { font-size:clamp(1.45rem,5vw,2.2rem); line-height:1.5; }
h2 { font-size:1.2rem; }
p,h1,h2,li,a { overflow-wrap:anywhere; }
:focus-visible, :target { outline:2px solid currentColor; outline-offset:2px; }
:target { scroll-margin-block-start:.5rem; }
.action { display:inline-flex; box-sizing:border-box; align-items:center; flex-wrap:wrap; min-inline-size:44px; min-block-size:44px; max-inline-size:100%; gap:.25rem; border:1px solid GrayText; border-radius:.45rem; padding:.35rem .5rem; }
nav ul,.file-grid { list-style:none; padding:0; display:grid; gap:.5rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr)); }
nav .action { display:flex; block-size:100%; }
section { margin-block:1.25rem; border:1px solid GrayText; border-radius:.6rem; padding:.75rem; }
.file-grid li { display:flex; flex-direction:column; gap:.35rem; border:1px solid GrayText; padding:.5rem; border-radius:.45rem; min-inline-size:0; }
.file-grid p { font-size:.85rem; margin:0; }
.filename { display:flex; font-family:monospace; font-size:.87rem; font-weight:700; text-align:left; justify-content:flex-end; }
.filename bdi { max-inline-size:100%; overflow-wrap:anywhere; }
.context { font-size:.85rem; margin-block-start:auto; }
.path-details { min-inline-size:0; }
.path-details summary { cursor:pointer; box-sizing:border-box; min-block-size:44px; padding:.35rem 0; display:list-item; font-size:.85rem; font-weight:700; }
.path-details code { display:block; text-align:left; overflow-wrap:anywhere; font-size:.75rem; margin-block:.25rem; }
@media (max-width:380px) { .filename { font-size:.75rem; padding-inline:.35rem; } }
.notice { border:1px solid GrayText; padding:.6rem; border-radius:.45rem; }
</style></head><body><main>
<header><h1>اختصار أسماء ملفات التدريب</h1>
<p>هذا فهرس سريع لـ <bdi dir="ltr"><strong>${entries.length}</strong></bdi> مدخلًا من مواد التدريب المرفقة فقط، وليس فهرس الدروس الكامل أو كل ملفات الحزمة.</p>
<p class="notice">فكّ الحزمة كاملة وافتح هذه الصفحة من المجلد الناتج. استخدم بحث المتصفح (<bdi dir="ltr">Ctrl+F / ⌘+F</bdi> أو «بحث في الصفحة») باسم الملف كاملًا، أو اختَر نوع الملف من الفهرس. يعمل بلا اتصال وبلا JavaScript. مجرد فتح الفهرس لا يشغّل أي مختبر. افتح ملف HTML التدريبي بعد قراءة الشرح؛ قد تعمل تفاعلاته في المتصفح عند فتحه. ملفات الطرفية تحتاج تشغيلًا يدويًا. وجود الملفات لا يعني أن أدوات التشغيل جاهزة.</p>
${includeCourseIndex ? '<a class="action" href="../index.html">ارجع لفهرس مواد المسار</a>' : '<p>هذا الاختصار مرفق في الحزمة الشخصية أيضًا. لا يعرض أي سجلات أو تخصيصات، ولا يوجد فيها فهرس مواد كامل.</p>'}
<a class="action" href="./examples.html">افتح فهرس أمثلة وأقسام الشرح المرفقة</a>
<a class="action" href="./rubric-worksheets.html">افتح فهرس أوراق دليل التقييم المرفقة</a>
<a class="action" href="./prompt-documents.html">افتح فهرس وثائق البرومبتات المرفقة</a>
${extraGroups.length?`<p>الأقسام التالية منفصلة عن عدد الفهرس الأساسي ولا تضيف مختبرات جديدة.</p>
<nav aria-label="${TRAINING_EXTRA_NAV_LABEL}"><ul>${extraGroups.map(group=>`<li><a class="action" id="${trainingExtraGroupLinkId(group.id)}" href="#${group.id}">${group.label} (<bdi dir="ltr">${group.count}</bdi>)</a></li>`).join('')}</ul></nav>`:''}
<nav id="training-file-groups" tabindex="-1" aria-label="أنواع ملفات التدريب المرفقة"><ul>${availableGroups.map(group => `<li><a class="action" href="#${group.id}">${group.title} (<bdi dir="ltr">${group.files.length}</bdi>)</a></li>`).join('\n')}</ul></nav>
</header>
${supplementary.length ? `<section aria-labelledby="${SUPPLEMENTAL_TRAINING_SECTION_ID}"><h2 id="${SUPPLEMENTAL_TRAINING_SECTION_ID}" tabindex="-1">مصادر أمثلة إضافية (${supplementary.length})</h2><p id="${trainingGroupContextId("supplemental-examples")}">هذه مصادر مختارة مرفقة في مجلدات examples، خارج عدد الفهرس الأساسي. افتح الشرح أولًا؛ لا تشغيل أو تنزيل تلقائي.</p>
<ul class="file-grid">${supplementary.map(entry => `<li data-supplemental-training-path="${escape(entry.path)}">
<a class="action" id="${escape(trainingFileEntryId(entry.path))}" href="${localHref(entry.explanation.path)}" aria-label="افتح شرح المثال الإضافي: ${escape(entry.filename)}" aria-describedby="${escape(trainingFileContextId(entry.path,"directory")+" "+trainingGroupContextId(entry.kind))}"><bdi dir="ltr">${escape(entry.filename)}</bdi></a>
<p id="${escape(trainingFileContextId(entry.path,"directory"))}">${escape(entry.label)}</p><details class="path-details"><summary aria-label="${escape(trainingExtractionLabel(entry))}">وين الملف بعد الفك؟</summary><code dir="ltr" data-extracted-path>${escape(entry.path)}</code></details></li>`).join('')}</ul>${extraJump(SUPPLEMENTAL_TRAINING_SECTION_ID)}</section>` : ''}
${includeProductionCsvSamples?`<section aria-labelledby="${PRODUCTION_DATA_TRAINING_SECTION_ID}"><h2 id="${PRODUCTION_DATA_TRAINING_SECTION_ID}" tabindex="-1">عينات بيانات محاضرة 18 (${PRODUCTION_CSV_SAMPLE_RESOURCES.length})</h2>
<p id="${trainingGroupContextId('production-data')}">عينات CSV اصطناعية خارج عدد الفهرس الأساسي، ليست ملفات كود أو نتائج فحوص. اقرأ دليل المقارنة واحفظ النسخة الأصلية كما هي؛ الرابط المحلي يفتح أو ينزّل نسخة من الملف المرفق.</p>
<a class="action" href="${localHref(PRODUCTION_CSV_GUIDE_PATH)}">افتح ${PRODUCTION_CSV_GUIDE_TITLE}</a>
<ul class="file-grid">${PRODUCTION_CSV_SAMPLE_RESOURCES.map(sample=>`<li data-production-data-path="${escape(sample.path)}">
<a class="action filename" id="${trainingFileEntryId(sample.path)}" href="${localHref(sample.path)}" download="${escape(sample.filename)}" aria-label="افتح عينة البيانات المرفقة: ${escape(sample.filename)}" aria-describedby="${trainingFileContextId(sample.path,'directory')} ${trainingGroupContextId('production-data')}"><bdi dir="ltr">${escape(sample.filename)}</bdi></a>
<p id="${trainingFileContextId(sample.path,'directory')}">${escape(sample.title)}</p>
<details class="path-details"><summary aria-label="${escape(trainingExtractionLabel({kind:'production-data',filename:sample.filename}))}">وين الملف بعد الفك؟</summary><code dir="ltr" data-extracted-path>${escape(sample.path)}</code></details></li>`).join('')}</ul>
${extraJump(PRODUCTION_DATA_TRAINING_SECTION_ID)}</section>`:''}
${includeBorrowHubAcceptancePack ? `<section aria-labelledby="${CASE_STUDY_TRAINING_SECTION_ID}"><h2 id="${CASE_STUDY_TRAINING_SECTION_ID}" tabindex="-1">مسودات قبول BorrowHub (ملف واحد)</h2><p id="${trainingGroupContextId('case-study-drafts')}">مسودات الحالات التعليمية الأصلية، وليست نتائج تنفيذ أو اختيارات الطالب. الملف موجود محليًا بعد فك الحزمة؛ صفحة الحالة التفاعلية نفسها ليست مرفقة.</p>
<ul class="file-grid"><li data-case-study-training-path="${escape(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path)}"><a class="action filename" id="${trainingFileEntryId(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path)}" href="${localHref(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path)}" aria-describedby="${trainingGroupContextId('case-study-drafts')}" aria-label="افتح ملف مسودات BorrowHub: ${escape(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.filename)}"><bdi dir="ltr">${escape(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.filename)}</bdi></a><p>كل حالة ما زالت «لم يُنفّذ».</p><details class="path-details"><summary>وين الملف بعد الفك؟</summary><code dir="ltr" data-extracted-path>${escape(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path)}</code></details></li></ul>${extraJump(CASE_STUDY_TRAINING_SECTION_ID)}</section>` : ''}
${includeModelComparisonMaterials ? `<section aria-labelledby="${MODEL_COMPARISON_TRAINING_SECTION_ID}"><h2 id="${MODEL_COMPARISON_TRAINING_SECTION_ID}" tabindex="-1">مواد مقارنة الموديلات (${MODEL_COMPARISON_RESOURCES.length})</h2><p id="${trainingGroupContextId('model-comparison-materials')}">مدخل اصطناعي ثابت وقالب فارغ خارج عدد الفهرس الأساسي. لا نتائج نموذج أو بيانات طالب. الملفات متاحة بلا اتصال بعد الفك. افتح الملف المحلي للقراءة وارجع بزر المتصفح؛ قد يعرضه كنص بدل التنزيل لأن الملف موجود بالفعل في المجلد. فتحه لا يشغّل موديلًا، ولا يتضمن المحاضرة التفاعلية. احتفظ بالأصل وانسخ القالب قبل التعبئة.</p>
<ul class="file-grid">${MODEL_COMPARISON_RESOURCES.map(item=>`<li data-model-comparison-path="${escape(item.path)}"><a class="action filename" id="${trainingFileEntryId(item.path)}" href="${localHref(item.path)}" aria-label="افتح مادة المقارنة المرفقة: ${escape(item.filename)}" aria-describedby="${trainingFileContextId(item.path,'directory')} ${trainingGroupContextId('model-comparison-materials')}"><bdi dir="ltr">${escape(item.filename)}</bdi></a><p id="${trainingFileContextId(item.path,'directory')}">${escape(item.label)}</p><details class="path-details"><summary aria-label="${escape(trainingExtractionLabel({kind:'model-comparison-materials',filename:item.filename}))}">وين الملف بعد الفك؟</summary><code dir="ltr" data-extracted-path>${escape(item.path)}</code></details></li>`).join('')}</ul>${extraJump(MODEL_COMPARISON_TRAINING_SECTION_ID)}</section>` : ''}
${availableGroups.map(group => `<section aria-labelledby="${group.id}"><h2 id="${group.id}" tabindex="-1">${group.title} (${group.files.length})</h2><p id="${trainingGroupContextId(group.id)}">${group.note}</p>
<ul class="file-grid">${group.files.map(entry => `<li data-training-kind="${entry.kind}">
<a class="action filename" id="${escape(trainingFileEntryId(entry.path))}" href="${localHref(entry.path)}" aria-label="${entry.kind === 'core-packs' ? 'افتح تعليمات حزمة المصادر: ' : 'افتح الملف: '}${escape(entry.filename)}" aria-describedby="${escape(trainingFileContextId(entry.path,"directory")+" "+trainingGroupContextId(entry.kind))}"><bdi dir="ltr">${escape(entry.filename)}</bdi></a>
<p id="${escape(trainingFileContextId(entry.path,"directory"))}">${escape(entry.label)}${entry.kind === 'core-packs' ? ' · تعليمات README' : ''}</p>
<details class="path-details"><summary aria-label="${escape(trainingExtractionLabel(entry))}">${entry.kind === 'core-packs' ? 'وين تعليمات README بعد الفك؟' : 'وين الملف بعد الفك؟'}</summary>
<code dir="ltr" data-extracted-path>${escape(entry.path)}</code>
${entry.kind === 'core-packs' ? '<p>' + escape(TRAINING_PACK_EXTRACTION_NOTE) + '</p>' : ''}
</details>
${entry.explanation ? `<a class="action context" href="${localHref(entry.explanation.path)}" aria-label="${escape(entry.explanation.label)}">${entry.kind === 'production-files' ? 'اقرأ دليل المختبر' : 'افتح الشرح'}</a>` : ''}
</li>`).join('\n')}</ul>${jump}</section>`).join('\n')}
</main></body></html>\n`;
}
