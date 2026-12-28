import {exampleDirectoryKey,exampleDirectoryContextId,exampleDirectoryTopicId,EXAMPLE_DIRECTORY_LOG_ID,type ExampleDirectoryTopic} from './exampleDirectory';

import {pythonDataPracticeExamples,PYTHON_DATA_PRACTICE_ID,PYTHON_DATA_PRACTICE_TITLE,PYTHON_DATA_PRACTICE_SCOPE,PYTHON_DATA_PRACTICE_LINK,PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID} from './pythonDataPracticeExamples';
import {sqlitePracticeExamples,SQLITE_PRACTICE_ID,SQLITE_PRACTICE_TITLE,SQLITE_PRACTICE_SCOPE,SQLITE_PRACTICE_LINK,SQLITE_PRACTICE_ARCHIVE_ENTRY_ID} from './sqlitePracticeExamples';
import {frameworkPracticeExamples,FRAMEWORK_PRACTICE_ID,FRAMEWORK_PRACTICE_TITLE,FRAMEWORK_PRACTICE_SCOPE,FRAMEWORK_PRACTICE_LINK} from './frameworkPracticeExamples';
import {postgresPracticeExamples,POSTGRES_PRACTICE_ID,POSTGRES_PRACTICE_TITLE,POSTGRES_PRACTICE_SCOPE,POSTGRES_PRACTICE_LINK} from './postgresPracticeExamples';
import {cachePracticeExamples,CACHE_PRACTICE_ID,CACHE_PRACTICE_TITLE,CACHE_PRACTICE_SCOPE,CACHE_PRACTICE_LINK,CACHE_PRACTICE_ARCHIVE_ENTRY_ID} from './cachePracticeExamples';
import {typescriptPracticeExamples,TYPESCRIPT_PRACTICE_ID,TYPESCRIPT_PRACTICE_TITLE,TYPESCRIPT_PRACTICE_SCOPE,TYPESCRIPT_PRACTICE_LINK,TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID} from './typescriptPracticeExamples';
import {nodePracticeExamples,NODE_PRACTICE_ID,NODE_PRACTICE_TITLE,NODE_PRACTICE_SCOPE,NODE_PRACTICE_LINK} from './nodePracticeExamples';
import {LOCAL_LAB_LOG_RESOURCE} from '@/src/data/sharedTrainingResources';
import {LOCAL_LAB_BEFORE_RUN_GUIDE,LOCAL_LAB_AFTER_RUN_GUIDE} from '@/src/data/localLabs';
import {browserPracticeExamples,BROWSER_PRACTICE_ID,BROWSER_PRACTICE_TITLE,BROWSER_PRACTICE_SCOPE,BROWSER_PRACTICE_LINK,type PracticeCard} from './browserPracticeExamples';

import {gitPracticeExamples,GIT_PRACTICE_ID,GIT_PRACTICE_TITLE,GIT_PRACTICE_SCOPE,GIT_PRACTICE_LINK,GIT_PRACTICE_ARCHIVE_ENTRY_ID} from './gitPracticeExamples';
import {practicePurposeNavigation} from './practicePurposeNavigation';

export const ARCHIVE_EXAMPLE_DIRECTORY_PATH='resources/examples.html';
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

export function archiveExampleDirectoryInventory(topics:readonly ExampleDirectoryTopic[]){
  return {path:ARCHIVE_EXAMPLE_DIRECTORY_PATH,topics:topics.length,entries:topics.reduce((sum,topic)=>sum+topic.entries.length,0),scope:'authored-heading-shortcuts' as const};
}

/** A script-free index of the authored headings in this exact extracted bundle. */
export function renderArchiveExampleDirectory(topics:readonly ExampleDirectoryTopic[],includeCourseIndex:boolean,runtimeAvailability:{framework?:boolean;node?:boolean}={}){
  const inventory=archiveExampleDirectoryInventory(topics);
  const practiceGroups=[
    {kind:'python-data',id:PYTHON_DATA_PRACTICE_ID,title:PYTHON_DATA_PRACTICE_TITLE,scope:PYTHON_DATA_PRACTICE_SCOPE,link:PYTHON_DATA_PRACTICE_LINK,items:pythonDataPracticeExamples(topics),returnHref:'../index.html#'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID,returnLabel:'ارجع لاختيار تجارب Python لعقود البيانات في الحزمة'},
    {kind:'sqlite',id:SQLITE_PRACTICE_ID,title:SQLITE_PRACTICE_TITLE,scope:SQLITE_PRACTICE_SCOPE,link:SQLITE_PRACTICE_LINK,items:sqlitePracticeExamples(topics),returnHref:'../index.html#'+SQLITE_PRACTICE_ARCHIVE_ENTRY_ID,returnLabel:'ارجع لاختيار تجارب Python وSQLite في الحزمة'},
    {kind:'cache',id:CACHE_PRACTICE_ID,title:CACHE_PRACTICE_TITLE,scope:CACHE_PRACTICE_SCOPE,link:CACHE_PRACTICE_LINK,items:cachePracticeExamples(topics),returnHref:'../index.html#'+CACHE_PRACTICE_ARCHIVE_ENTRY_ID,returnLabel:'ارجع لاختيار تجارب Cache في الحزمة'},
    {kind:'framework',id:FRAMEWORK_PRACTICE_ID,title:FRAMEWORK_PRACTICE_TITLE,scope:FRAMEWORK_PRACTICE_SCOPE,link:FRAMEWORK_PRACTICE_LINK,items:frameworkPracticeExamples(topics),returnHref:runtimeAvailability.framework?'../index.html#archive-lab-runtime-framework':'../index.html#archive-framework-practice-entry',returnLabel:runtimeAvailability.framework?'ارجع لفحص بيئة Python frameworks':'ارجع لاختيار تجارب أطر Python في الحزمة'},
    {kind:'postgres',id:POSTGRES_PRACTICE_ID,title:POSTGRES_PRACTICE_TITLE,scope:POSTGRES_PRACTICE_SCOPE,link:POSTGRES_PRACTICE_LINK,items:postgresPracticeExamples(topics),returnHref:runtimeAvailability.node?'../index.html#archive-local-labs':'../index.html#archive-postgres-practice-entry',returnLabel:runtimeAvailability.node?'ارجع لاختيار بيئة المختبر':'ارجع لاختيار تجارب PostgreSQL في الحزمة'},
    {kind:'node',id:NODE_PRACTICE_ID,title:NODE_PRACTICE_TITLE,scope:NODE_PRACTICE_SCOPE,link:NODE_PRACTICE_LINK,items:nodePracticeExamples(topics),returnHref:'../index.html#archive-node-practice-entry',returnLabel:'ارجع لاختيار تجارب Node.js في الحزمة'},
    {kind:'typescript',id:TYPESCRIPT_PRACTICE_ID,title:TYPESCRIPT_PRACTICE_TITLE,scope:TYPESCRIPT_PRACTICE_SCOPE,link:TYPESCRIPT_PRACTICE_LINK,items:typescriptPracticeExamples(topics),returnHref:'../index.html#'+TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID,returnLabel:'ارجع لاختيار تجارب TypeScript في الحزمة'},
    {kind:'git',id:GIT_PRACTICE_ID,title:GIT_PRACTICE_TITLE,scope:GIT_PRACTICE_SCOPE,link:GIT_PRACTICE_LINK,items:gitPracticeExamples(topics),returnHref:'../index.html#'+GIT_PRACTICE_ARCHIVE_ENTRY_ID,returnLabel:'ارجع لاختيار تجارب Git في الحزمة'},
    {kind:'browser',id:BROWSER_PRACTICE_ID,title:BROWSER_PRACTICE_TITLE,scope:BROWSER_PRACTICE_SCOPE,link:BROWSER_PRACTICE_LINK,items:browserPracticeExamples(topics),returnHref:'../index.html#archive-browser-practice-entry',returnLabel:'ارجع لاختيار تجارب الواجهة في الحزمة'},
  ].filter(group=>group.items.length>0);
  const end=Math.max(0,...topics.map(topic=>Number(topic.number)));
  const ranges=Array.from({length:Math.ceil(end/10)},(_,i)=>({
    id:'examples-range-'+(i*10+1),start:i*10+1,end:Math.min(i*10+10,end),
    topics:topics.filter(topic=>Number(topic.number)>i*10&&Number(topic.number)<=i*10+10),
  })).filter(range=>range.topics.length);
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>فهرس أمثلة وأقسام الشرح المرفقة</title>
<style>
:root{color-scheme:light dark}
body{font:1rem/1.75 system-ui,sans-serif;margin:0;padding:1rem}main{max-width:64rem;margin:auto}
h1{font-size:clamp(1.45rem,5vw,2rem);line-height:1.5}h2{font-size:1.2rem}h3{font-size:1rem}
p,h1,h2,h3,li,a,bdi{overflow-wrap:anywhere}
a{display:inline-flex;box-sizing:border-box;align-items:center;min-block-size:44px;min-inline-size:44px;max-inline-size:100%;padding:.25rem .55rem;overflow-wrap:anywhere}
:focus-visible,:target{outline:2px solid currentColor;outline-offset:2px}:target{scroll-margin-block-start:.5rem}
.links{display:flex;flex-wrap:wrap;gap:.5rem}.links a,.range-nav a{border:1px solid GrayText;border-radius:.45rem}
.range-nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:.4rem;margin-block:1rem}
.range-nav a{justify-content:center}
.range{border:1px solid GrayText;border-radius:.6rem;padding:.6rem;margin-block:1rem}
.topic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:.65rem}
.topic{min-inline-size:0;border:1px solid GrayText;border-radius:.45rem;padding:.45rem}.topic h3{margin:.2rem .5rem}.topic>a{border:1px solid GrayText;border-radius:.45rem}
.topic ul{list-style:none;padding:0;margin:.25rem 0}.topic li+li{border-block-start:1px solid GrayText}.topic li a{display:flex;inline-size:100%}
.code-label{font-size:.85em;margin:.1rem .55rem .55rem}.code-label bdi{display:block;font-family:monospace}
.notice{border:1px solid GrayText;padding:.6rem;border-radius:.45rem}.notice a{flex-wrap:wrap;min-inline-size:0}.notice a bdi{min-inline-size:0;max-inline-size:100%}
</style></head><body><main>
<header><h1>فهرس أمثلة وأقسام الشرح المرفقة</h1>
<p><bdi dir="ltr">${inventory.entries}</bdi> عنوانًا داخل <bdi dir="ltr">${inventory.topics}</bdi> موضوعًا من الدروس الموجودة فعلًا في هذه الحزمة. افتح العنوان لتنتقل مباشرة إلى مكانه في ملف الدرس المحلي. من بطاقة الموضوع افتح فهرس أمثلة الملف نفسه لتوضيح مواده المرفقة.</p>
<p class="notice">فك ضغط الحزمة كاملة واترك المجلدات كما هي. استخدم بحث المتصفح (<bdi dir="ltr">Ctrl+F / ⌘+F</bdi> أو «بحث في الصفحة») بعنوان المثال أو الموضوع أو اسم ملف الكود الظاهر، أو اختَر نطاق الرقم. أسماء رؤوس الكود ليست روابط تنزيل. لا يحتاج الفهرس إلى اتصال أو JavaScript. هذه روابط للشرح، مش ملفات جديدة أو نتائج تشغيل أو تقييم أو استعادة لسجلاتك. لا تشمل أدوات الموقع التفاعلية أو محاضرات الإنتاج.</p>
<div class="links">${includeCourseIndex?'<a href="../index.html">ارجع لفهرس مواد المسار</a>':''}<a href="./training-files.html">افتح فهرس أسماء ملفات التدريب</a><a href="./rubric-worksheets.html">افتح فهرس أوراق دليل التقييم</a>${practiceGroups.map(group=>'<a href="#'+group.id+'">'+esc(group.link)+'</a>').join('')}</div>
<section class="notice" aria-labelledby="${EXAMPLE_DIRECTORY_LOG_ID}"><h2 id="${EXAMPLE_DIRECTORY_LOG_ID}" tabindex="-1">جهّز سجل التدريب قبل تشغيل المثال</h2>
<p id="example-training-log-help">إذا اخترت مثالًا قابلًا للتشغيل، راجع أداة التشغيل المطلوبة. ${esc(LOCAL_LAB_BEFORE_RUN_GUIDE)} ${esc(LOCAL_LAB_AFTER_RUN_GUIDE)} احفظ نسختك لتعديلها خارج ملفات الحزمة؛ هذا القالب الأصلي فارغ.</p>
<a href="./${esc(LOCAL_LAB_LOG_RESOURCE.path.replace(/^resources\//,''))}" aria-describedby="example-training-log-help">افتح سجل التدريب الفارغ المرفق: <bdi dir="ltr">${esc(LOCAL_LAB_LOG_RESOURCE.filename)}</bdi></a></section>
${ranges.length?'<nav id="examples-ranges" class="range-nav" tabindex="-1" aria-label="نطاقات أرقام المواضيع المرفقة">'+ranges.map(range=>'<a href="#'+range.id+'"><bdi dir="ltr">'+range.start+'–'+range.end+'</bdi></a>').join('')+'</nav>':''}
</header>
${practiceGroups.map(group=>{
  const navigation=practicePurposeNavigation(group.kind,group.items);
  const purposes=navigation?.groups??[];
  const renderCards=(items:readonly PracticeCard[])=>`<div class="topic-grid">${items.map(item=>`<div class="topic"><p id="${esc(exampleDirectoryContextId(item.entry,"practice-"+group.kind,"runtime"))}"><bdi dir="ltr">${esc(item.runtime)}</bdi> · الموضوع <bdi dir="ltr">${esc(item.entry.number)}</bdi></p><a data-${group.kind}-practice="${esc(exampleDirectoryKey(item.entry))}" href="../course/topics/${esc(encodeURIComponent(item.slug))}/lesson.html#${esc(encodeURIComponent(item.anchor))}" aria-describedby="${esc(exampleDirectoryContextId(item.entry,"practice-"+group.kind,"runtime")+" "+exampleDirectoryContextId(item.entry,"practice-"+group.kind,"code"))}">${esc(item.question)}</a><p id="${esc(exampleDirectoryContextId(item.entry,"practice-"+group.kind,"code"))}" class="code-label">انسخ الكود باسم <bdi dir="ltr">${esc(item.filename)}</bdi> ${esc(item.limit)}</p></div>`).join('')}</div>`;
  return `<section class="range" aria-labelledby="${group.id}"><h2 id="${group.id}" tabindex="-1">${esc(group.title)} (${group.items.length})</h2>
<p>${esc(group.scope)}</p>
${navigation&&purposes.length?`<nav id="${esc(navigation.id)}" tabindex="-1" class="links" aria-label="${esc(navigation.navLabel)}">${purposes.map(purpose=>`<a class="purpose-link" href="#${purpose.id}">${esc(purpose.label)} <bdi dir="ltr">(${purpose.items.length})</bdi></a>`).join('')}</nav>
${purposes.map(purpose=>`<section class="range" aria-labelledby="${purpose.id}"><h3 id="${purpose.id}" tabindex="-1">${esc(purpose.label)} (${purpose.items.length})</h3>${renderCards(purpose.items)}<a href="#${esc(navigation.id)}" aria-label="${esc(navigation.returnLabel+' · '+purpose.label)}">${esc(navigation.returnLabel)}</a></section>`).join('')}`:renderCards(group.items)}
<a href="#${EXAMPLE_DIRECTORY_LOG_ID}" aria-label="${esc('جهّز سجل التدريب · '+group.title)}">جهّز سجل التدريب</a>${includeCourseIndex?'<a href="'+group.returnHref+'">'+esc(group.returnLabel)+'</a>':''}</section>`;
}).join('')}
${ranges.length?ranges.map(range=>`<section class="range" aria-labelledby="${range.id}"><h2 id="${range.id}" tabindex="-1">المواضيع <bdi dir="ltr">${range.start}–${range.end}</bdi></h2>
<div class="topic-grid">${range.topics.map(topic=>`<section class="topic" aria-labelledby="${esc(exampleDirectoryTopicId(topic.slug))}"><h3 id="${esc(exampleDirectoryTopicId(topic.slug))}" tabindex="-1">موضوع <bdi dir="ltr">${esc(topic.number)}</bdi> · <bdi dir="auto">${esc(topic.title)}</bdi></h3>
<a data-archive-topic-example-index="${esc(topic.slug)}" href="../course/topics/${esc(encodeURIComponent(topic.slug))}/lesson.html#archive-example-index" aria-label="${esc('افتح فهرس أمثلة الملف · موضوع '+topic.number)}">افتح فهرس أمثلة الملف</a>
<ul>${topic.entries.map(entry=>`<li><a data-archive-authored-example="${esc(exampleDirectoryKey(entry))}" href="../course/topics/${esc(encodeURIComponent(entry.slug))}/lesson.html#${esc(encodeURIComponent(entry.anchor))}" aria-label="${esc('موضوع '+entry.number+': '+entry.label)}"${entry.codeFilenames.length?' aria-describedby="'+esc(exampleDirectoryContextId(entry,'directory','code'))+'"':''}><bdi dir="auto">${esc(entry.label)}</bdi></a>${entry.codeFilenames.length?'<p id="'+esc(exampleDirectoryContextId(entry,'directory','code'))+'" class="code-label">اسم في رأس الكود (ليس رابط تنزيل): '+entry.codeFilenames.map(name=>'<bdi data-example-code-filename dir="ltr">'+esc(name)+'</bdi>').join('')+'</p>':''}</li>`).join('')}</ul></section>`).join('')}</div>
<a href="#examples-ranges">ارجع لنطاقات الأرقام</a></section>`).join(''):'<p>لا توجد عناوين مؤلفة مرفقة في الدروس الموجودة في هذه الحزمة.</p>'}
</main></body></html>
`;
}
