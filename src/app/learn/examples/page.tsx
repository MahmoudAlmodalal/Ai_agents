import {BidiText} from '@/src/components/BidiText';
import {coursePageMetadata} from '@/src/app/metadata';
import {getAllTopics} from '@/src/lib/topicRegistry';
import {exampleDirectory,exampleDirectoryHref,exampleDirectoryContextId,exampleDirectoryKey,exampleDirectoryTopicId,exampleSearchPracticeContexts,LEARN_EXAMPLE_DIRECTORY_LINK_ID,EXAMPLE_DIRECTORY_LOG_ID,EXAMPLE_DIRECTORY_SEARCH_ID} from '@/src/lib/exampleDirectory';
import {ExampleFinder} from './ExampleFinder';
import {READER_ANCHORS} from '@/src/lib/readerAnchors';
import {LOCAL_LAB_LOG,LOCAL_LAB_LOG_FILENAME,LOCAL_LAB_BEFORE_RUN_GUIDE,LOCAL_LAB_AFTER_RUN_GUIDE} from '@/src/data/localLabs';
import {pythonDataPracticeExamples,PYTHON_DATA_PRACTICE_ID,PYTHON_DATA_PRACTICE_TITLE,PYTHON_DATA_PRACTICE_SCOPE,PYTHON_DATA_PRACTICE_LINK} from '@/src/lib/pythonDataPracticeExamples';
import {sqlitePracticeExamples,SQLITE_PRACTICE_ID,SQLITE_PRACTICE_TITLE,SQLITE_PRACTICE_SCOPE,SQLITE_PRACTICE_LINK} from '@/src/lib/sqlitePracticeExamples';
import {frameworkPracticeExamples,FRAMEWORK_PRACTICE_ID,FRAMEWORK_PRACTICE_TITLE,FRAMEWORK_PRACTICE_SCOPE,FRAMEWORK_PRACTICE_LINK} from '@/src/lib/frameworkPracticeExamples';
import {postgresPracticeExamples,POSTGRES_PRACTICE_ID,POSTGRES_PRACTICE_TITLE,POSTGRES_PRACTICE_SCOPE,POSTGRES_PRACTICE_LINK} from '@/src/lib/postgresPracticeExamples';
import {cachePracticeExamples,CACHE_PRACTICE_ID,CACHE_PRACTICE_TITLE,CACHE_PRACTICE_SCOPE,CACHE_PRACTICE_LINK} from '@/src/lib/cachePracticeExamples';
import {typescriptPracticeExamples,TYPESCRIPT_PRACTICE_ID,TYPESCRIPT_PRACTICE_TITLE,TYPESCRIPT_PRACTICE_SCOPE,TYPESCRIPT_PRACTICE_LINK} from '@/src/lib/typescriptPracticeExamples';
import {nodePracticeExamples,NODE_PRACTICE_ID,NODE_PRACTICE_TITLE,NODE_PRACTICE_SCOPE,NODE_PRACTICE_LINK} from '@/src/lib/nodePracticeExamples';
import {browserPracticeExamples,BROWSER_PRACTICE_ID,BROWSER_PRACTICE_TITLE,BROWSER_PRACTICE_SCOPE,BROWSER_PRACTICE_LINK,type PracticeCard} from '@/src/lib/browserPracticeExamples';

import {gitPracticeExamples,GIT_PRACTICE_ID,GIT_PRACTICE_TITLE,GIT_PRACTICE_SCOPE,GIT_PRACTICE_LINK} from '@/src/lib/gitPracticeExamples';
import {practicePurposeNavigation} from '@/src/lib/practicePurposeNavigation';
import {onlineTrainingFiles,onlineSupplementalTrainingFiles,onlineProductionDataFiles,onlineCaseStudyTrainingFiles,onlineModelComparisonFiles} from '@/src/lib/onlineTrainingFiles';
import {trainingFileEntryId} from '@/src/lib/trainingFileIndex';

export const metadata=coursePageMetadata('فهرس أمثلة وأقسام الشرح','ابحث بعناوين الأمثلة والأقسام المشروحة، وافتح عنوانها مباشرة داخل الموضوع الأساسي.');
const focus='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const action='inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 '+focus;

export default function ExampleDirectoryPage(){
  const sourceTopics=getAllTopics();
  const topics=exampleDirectory(sourceTopics);
  // Project public directory destinations only (no actual source bytes or
  // learner records) for exact recovery when no authored example matches.
  const trainingFiles=[...onlineTrainingFiles(sourceTopics),...onlineSupplementalTrainingFiles(sourceTopics),
    ...onlineProductionDataFiles(),...onlineCaseStudyTrainingFiles(),...onlineModelComparisonFiles()]
    .map(({filename,path,label})=>({filename,path,label,href:'/learn/training-files#'+trainingFileEntryId(path)}));
  const entries=topics.flatMap(topic=>topic.entries);
  const practiceGroups=[
    {kind:'python-data',filterLabel:'Python: بيانات',id:PYTHON_DATA_PRACTICE_ID,title:PYTHON_DATA_PRACTICE_TITLE,scope:PYTHON_DATA_PRACTICE_SCOPE,link:PYTHON_DATA_PRACTICE_LINK,items:pythonDataPracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-python',returnLabel:'ارجع لفحص بيئة Python'},
    {kind:'sqlite',filterLabel:'SQLite',id:SQLITE_PRACTICE_ID,title:SQLITE_PRACTICE_TITLE,scope:SQLITE_PRACTICE_SCOPE,link:SQLITE_PRACTICE_LINK,items:sqlitePracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-python',returnLabel:'ارجع لفحص بيئة Python وSQLite'},
    {kind:'cache',filterLabel:'Cache (محاكاة)',id:CACHE_PRACTICE_ID,title:CACHE_PRACTICE_TITLE,scope:CACHE_PRACTICE_SCOPE,link:CACHE_PRACTICE_LINK,items:cachePracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-python',returnLabel:'ارجع لفحص بيئة Python لمحاكاة Cache'},
    {kind:'framework',filterLabel:'Django / FastAPI',id:FRAMEWORK_PRACTICE_ID,title:FRAMEWORK_PRACTICE_TITLE,scope:FRAMEWORK_PRACTICE_SCOPE,link:FRAMEWORK_PRACTICE_LINK,items:frameworkPracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-framework',returnLabel:'ارجع لفحص بيئة Python frameworks'},
    {kind:'postgres',filterLabel:'PostgreSQL WASM',id:POSTGRES_PRACTICE_ID,title:POSTGRES_PRACTICE_TITLE,scope:POSTGRES_PRACTICE_SCOPE,link:POSTGRES_PRACTICE_LINK,items:postgresPracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-node',returnLabel:'ارجع لفحص بيئة Node.js'},
    {kind:'node',filterLabel:'Node.js',id:NODE_PRACTICE_ID,title:NODE_PRACTICE_TITLE,scope:NODE_PRACTICE_SCOPE,link:NODE_PRACTICE_LINK,items:nodePracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-node',returnLabel:'ارجع لفحص بيئة Node.js'},
    {kind:'typescript',filterLabel:'TypeScript',id:TYPESCRIPT_PRACTICE_ID,title:TYPESCRIPT_PRACTICE_TITLE,scope:TYPESCRIPT_PRACTICE_SCOPE,link:TYPESCRIPT_PRACTICE_LINK,items:typescriptPracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-node',returnLabel:'ارجع لفحص بيئة Node.js وTypeScript'},
    {kind:'git',filterLabel:'Git',id:GIT_PRACTICE_ID,title:GIT_PRACTICE_TITLE,scope:GIT_PRACTICE_SCOPE,link:GIT_PRACTICE_LINK,items:gitPracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-bash',returnLabel:'ارجع لفحص بيئة Git'},
    {kind:'browser',filterLabel:'المتصفح',id:BROWSER_PRACTICE_ID,title:BROWSER_PRACTICE_TITLE,scope:BROWSER_PRACTICE_SCOPE,link:BROWSER_PRACTICE_LINK,items:browserPracticeExamples(topics),returnHref:'/learn#learn-lab-runtime-browser',returnLabel:'ارجع لفحص بيئة المتصفح'},
  ].filter(group=>group.items.length>0);
  const practiceContexts=exampleSearchPracticeContexts(practiceGroups.flatMap<PracticeCard>(group=>group.items));
  const confirmedKeys=new Set(practiceContexts.map(item=>item.key));
  const practiceFilters=practiceGroups.map(group=>({
    id:group.kind,label:group.filterLabel,
    keys:group.items.map(item=>exampleDirectoryKey(item.entry)).filter(key=>confirmedKeys.has(key)),
  })).filter(group=>group.keys.length>0);
  const lastNumber=Math.max(0,...topics.map(topic=>Number(topic.number)));
  const ranges=Array.from({length:Math.ceil(lastNumber/10)},(_,i)=>({start:i*10+1,end:Math.min(i*10+10,lastNumber),id:'examples-range-'+(i*10+1),topics:topics.filter(topic=>Number(topic.number)>i*10&&Number(topic.number)<=i*10+10)})).filter(range=>range.topics.length);
  return <div dir="rtl" className="example-directory-surface mx-auto w-full min-w-0 max-w-6xl px-3 py-8 sm:px-6">
    <a href={'/learn#'+LEARN_EXAMPLE_DIRECTORY_LINK_ID} className={action}>ارجع لمسار التعلم</a>
    <header className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h1 className="text-2xl font-black leading-relaxed">فهرس أمثلة وأقسام الشرح</h1>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]"><bdi dir="ltr">{entries.length}</bdi> عنوانًا داخل <bdi dir="ltr">{topics.length}</bdi> موضوعًا أساسيًا. ابحث أو اختَر نطاق الرقم لتفتح الشرح مباشرة. هاي روابط للشرح، مش ملفات أو نتائج تشغيل.</p>
      <h2 id={EXAMPLE_DIRECTORY_SEARCH_ID} tabIndex={-1} className={'mt-4 scroll-mt-28 text-lg font-black '+focus}>ابحث في كل أمثلة المسار</h2>
      <ExampleFinder entries={entries} practiceContexts={practiceContexts} practiceFilters={practiceFilters} trainingFiles={trainingFiles}/>
      <details className="mt-3 rounded-lg border border-[var(--border-color)] px-3">
        <summary className={'min-h-[44px] cursor-pointer py-2 text-sm font-bold leading-7 '+focus}>شو بيشمل هذا الفهرس؟</summary>
        <p className="pb-2 text-sm leading-7 text-[var(--text-muted)]">العناوين الموجودة فعلًا في الشرح، مش كل الأدوات التفاعلية أو محاضرات الإنتاج. نعرض أسماء ملفات ومسارات تدريبية محددة في رؤوس الأمثلة كذلك؛ مش كل أسماء الملفات في النص ومش وعد بتنزيلها. من بطاقة الموضوع افتح فهرس الدرس نفسه لخياراته وتوضيح المواد. فتح الرابط ما بيشغّل مثالًا ولا ينزّل ملفًا ولا يحفظ موضع قراءتك. هاي قائمة الموقع الحالية، مش قائمة نسخك المحفوظة أو حزمة قديمة. من نتائج البحث التفاعلي تقدر تفتح بطاقة الدرس في المحفوظات؛ وجود رابط ما بحفظ الدرس أو يؤكد وجود المثال فيها. في الحزمة التي تضم الفهرس، افتح <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>resources/examples.html</code></bdi> بعد فكّها كاملة لاختيار عنوان من الدروس المرفقة فعلًا دون اتصال.</p>
      </details>
      <div className="mt-2 flex flex-wrap gap-1">
        {practiceGroups.map(group=><a key={group.id} href={'#'+group.id} className={action}>{group.link}</a>)}
        <a href="/learn/training-files" className={action}>فهرس أسماء ملفات التدريب</a>
        <a href="/learn/rubric-worksheets" className={action}>فهرس أوراق دليل التقييم</a>
        <a href="/saved#saved-local-library" className={action}>دروسي المحفوظة في هذا المتصفح</a>
      </div>
      <section aria-labelledby={EXAMPLE_DIRECTORY_LOG_ID} className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <h2 id={EXAMPLE_DIRECTORY_LOG_ID} tabIndex={-1} className={'scroll-mt-28 font-black '+focus}>جهّز سجل التدريب قبل تشغيل المثال</h2>
        <p id="example-training-log-help" className="mt-1 text-sm leading-7 text-[var(--text-muted)]">إذا اخترت مثالًا قابلًا للتشغيل، راجع أداة التشغيل المطلوبة. {LOCAL_LAB_BEFORE_RUN_GUIDE} {LOCAL_LAB_AFTER_RUN_GUIDE}</p>
        <a href={'data:text/plain;charset=utf-8,'+encodeURIComponent(LOCAL_LAB_LOG)} download={LOCAL_LAB_LOG_FILENAME} aria-describedby="example-training-log-help" className={action+' mt-1 flex-wrap min-w-0 max-w-full border border-[var(--border-color)]'}>نزّل سجل التدريب الفارغ <bdi dir="ltr" className="ms-1 min-w-0 font-mono [overflow-wrap:anywhere]">{LOCAL_LAB_LOG_FILENAME}</bdi></a>
      </section>
      <nav id="examples-ranges" tabIndex={-1} aria-label="نطاقات أرقام المواضيع" className={'mt-3 scroll-mt-28 grid grid-cols-2 gap-2 sm:grid-cols-6 '+focus}>
        {ranges.map(range=><a key={range.id} href={'#'+range.id} className={action+' justify-center border border-[var(--border-color)]'}><bdi dir="ltr">{range.start}–{range.end}</bdi></a>)}
      </nav>
    </header>
    {practiceGroups.map(group=>{
      const navigation=practicePurposeNavigation(group.kind,group.items);
      const purposes=navigation?.groups??[];
      const renderCards=(items:readonly PracticeCard[]) => <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {items.map(item=><div key={item.anchor} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
          <p id={exampleDirectoryContextId(item.entry,"practice-"+group.kind,"runtime")} className="text-xs font-bold text-[var(--text-muted)] [overflow-wrap:anywhere]"><bdi dir="ltr">{item.runtime}</bdi> · الموضوع <bdi dir="ltr">{item.entry.number}</bdi></p>
          <a data-python-data-practice={group.kind==='python-data'?item.slug+'#'+item.anchor:undefined} data-sqlite-practice={group.kind==='sqlite'?item.slug+'#'+item.anchor:undefined} data-framework-practice={group.kind==='framework'?item.slug+'#'+item.anchor:undefined} data-postgres-practice={group.kind==='postgres'?item.slug+'#'+item.anchor:undefined} data-browser-practice={group.kind==='browser'?item.slug+'#'+item.anchor:undefined} data-node-practice={group.kind==='node'?item.slug+'#'+item.anchor:undefined} data-cache-practice={group.kind==='cache'?item.slug+'#'+item.anchor:undefined} data-typescript-practice={group.kind==='typescript'?item.slug+'#'+item.anchor:undefined} data-git-practice={group.kind==='git'?item.slug+'#'+item.anchor:undefined} href={exampleDirectoryHref(item.entry)} aria-describedby={exampleDirectoryContextId(item.entry,"practice-"+group.kind,"runtime")+" "+exampleDirectoryContextId(item.entry,"practice-"+group.kind,"code")} className={action+' flex min-w-0 [overflow-wrap:anywhere]'}><span className="min-w-0"><BidiText text={item.question}/></span></a>
          <p id={exampleDirectoryContextId(item.entry,"practice-"+group.kind,"code")} className="text-xs leading-6 text-[var(--text-muted)] [overflow-wrap:anywhere]">انسخ الكود باسم <bdi dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{item.filename}</bdi>{' '}{item.limit}</p>
        </div>)}
      </div>;
      return <section key={group.id} aria-labelledby={group.id} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={group.id} tabIndex={-1} className={'scroll-mt-28 text-lg font-black '+focus}>{group.title} ({group.items.length})</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{group.scope}</p>
      {navigation&&purposes.length>0?<><nav id={navigation.id} tabIndex={-1} aria-label={navigation.navLabel} className={'mt-3 scroll-mt-28 flex flex-wrap gap-2 '+focus}>
        {purposes.map(purpose=><a key={purpose.id} href={'#'+purpose.id} className={action+' border border-[var(--border-color)] [overflow-wrap:anywhere]'}>{purpose.label} <bdi dir="ltr" className="ms-1">({purpose.items.length})</bdi></a>)}
      </nav>{purposes.map(purpose=><section key={purpose.id} aria-labelledby={purpose.id} className="mt-4 border-t border-[var(--border-color)] pt-3">
        <h3 id={purpose.id} tabIndex={-1} className={'scroll-mt-28 text-base font-black '+focus}>{purpose.label} ({purpose.items.length})</h3>
        {renderCards(purpose.items)}
        <a href={'#'+navigation.id} className={action+' mt-2'} aria-label={navigation.returnLabel+' · '+purpose.label}>{navigation.returnLabel}</a>
      </section>)}</>:renderCards(group.items)}
      <a href={'#'+EXAMPLE_DIRECTORY_LOG_ID} className={action+' mt-2'} aria-label={'جهّز سجل التدريب · '+group.title}>جهّز سجل التدريب</a>
      <a href={group.returnHref} className={action+' mt-2'}>{group.returnLabel}</a>
    </section>})}
    {ranges.map(range=><section key={range.id} aria-labelledby={range.id} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={range.id} tabIndex={-1} className={'scroll-mt-28 text-lg font-black '+focus}>المواضيع <bdi dir="ltr">{range.start}–{range.end}</bdi></h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {range.topics.map(topic=><section key={topic.slug} aria-labelledby={exampleDirectoryTopicId(topic.slug)} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 sm:p-3">
          <h3 id={exampleDirectoryTopicId(topic.slug)} tabIndex={-1} className={'scroll-mt-28 px-2 text-sm font-black leading-7 '+focus}>موضوع <bdi dir="ltr">{topic.number}</bdi> · <BidiText text={topic.title}/></h3>
          <a data-topic-example-index={topic.slug} href={'/learn/'+topic.slug+'#'+READER_ANCHORS.exampleIndexOpen} aria-label={'افتح فهرس أمثلة الدرس · موضوع '+topic.number} className={action+' border border-[var(--border-color)] [overflow-wrap:anywhere]'}>افتح فهرس أمثلة الدرس</a>
          <ul className="mt-1 divide-y divide-[var(--border-color)]">
            {topic.entries.map(entry=><li key={entry.anchor} className="min-w-0">
              <a data-authored-example={entry.slug+'#'+entry.anchor} href={exampleDirectoryHref(entry)} aria-label={'موضوع '+entry.number+': '+entry.label} aria-describedby={entry.codeFilenames.length?exampleDirectoryContextId(entry,'directory','code'):undefined} className={action+' flex w-full min-w-0 [overflow-wrap:anywhere]'}><span className="min-w-0"><BidiText text={entry.label}/></span></a>
              {entry.codeFilenames.length>0&&<p id={exampleDirectoryContextId(entry,"directory","code")} className="px-2 pb-2 text-xs leading-6 text-[var(--text-muted)]">اسم في رأس الكود (ليس رابط تنزيل): {entry.codeFilenames.map(name=><bdi key={name} data-example-code-filename dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{name}</bdi>)}</p>}
            </li>)}
          </ul>
        </section>)}
      </div>
      <a href="#examples-ranges" className={action+' mt-2'}>ارجع لنطاقات الأرقام</a>
    </section>)}
  </div>;
}
