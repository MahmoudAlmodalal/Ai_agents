'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {BidiText} from '@/src/components/BidiText';
import {PendingReaderAlternative} from '@/src/components/PendingReaderAlternative';
import {useDirectoryFragmentAlignment} from '@/src/hooks/useDirectoryFragmentAlignment';
import {exampleDirectoryHref,exampleDirectoryContextId,exampleDirectoryKey,searchExampleDirectory,type ExampleDirectoryEntry,type ExampleSearchPracticeContext} from '@/src/lib/exampleDirectory';
import {savedLessonFragment,savedExampleFragment} from '@/src/lib/savedLessonFragment';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import {exactTrainingFileMatches} from '@/src/lib/trainingFileSearch';

const navigationReturn=createHistoryScopedNavigationReturn<{query:string;key:string;codeOnly?:boolean;practiceOnly?:boolean;practiceGroup?:string;destination?:'saved'|'exact'|'training'|'directory'}>();
const focus='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const action='inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 '+focus;

type PracticeFilter={id:string;label:string;keys:readonly string[]};
type TrainingDirectoryShortcut={filename:string;path:string;label:string;href:string};
export function ExampleFinder({entries,practiceContexts,practiceFilters,trainingFiles}:{entries:readonly ExampleDirectoryEntry[];practiceContexts:readonly ExampleSearchPracticeContext[];practiceFilters:readonly PracticeFilter[];trainingFiles:readonly TrainingDirectoryShortcut[]}){
  const router=useRouter();
  const [ready,setReady]=useState(false);
  const [query,setQuery]=useState('');
  const [codeOnly,setCodeOnly]=useState(false);
  const [practiceOnly,setPracticeOnly]=useState(false);
  const [practiceGroup,setPracticeGroup]=useState('');
  const [returnKey,setReturnKey]=useState<string|null>(null);
  const [pendingEntry,setPendingEntry]=useState<string|{host:HTMLElement;href:string}|null>(null);
  const input=useRef<HTMLInputElement>(null);
  const list=useRef<HTMLUListElement>(null);
  const trainingRecovery=useRef<HTMLDivElement>(null);
  const status=useRef<HTMLParagraphElement>(null);
  const revealGroup=useRef<HTMLButtonElement>(null);
  const reveal=useRef<HTMLButtonElement>(null);
  useEffect(()=>navigationReturn.takeAfterTraversal(window.location.href,previous=>{
    if(previous){setQuery(previous.query);setCodeOnly(previous.codeOnly===true);setPracticeOnly(previous.practiceOnly===true);setPracticeGroup(previous.practiceGroup??'');setReturnKey(previous.destination==='saved'?'saved:'+previous.key:previous.destination==='exact'?'exact:'+previous.key:previous.destination==='training'?'training:'+previous.key:previous.destination==='directory'?'directory:'+previous.key:previous.key);}
    setReady(true);
  }),[]);
  useEffect(()=>{
    if(!returnKey)return;
    const frame=requestAnimationFrame(()=>{
      const link=[...list.current?.querySelectorAll<HTMLAnchorElement>('a[data-example-result],a[data-example-saved-result],a[data-example-exact-saved-result]')??[]].find(element=>element.dataset.exampleResult===returnKey||'saved:'+element.dataset.exampleSavedResult===returnKey||'exact:'+element.dataset.exampleExactSavedResult===returnKey)
        ??[...trainingRecovery.current?.querySelectorAll<HTMLAnchorElement>('a[data-example-file-recovery]')??[]].find(element=>'training:'+element.dataset.exampleFileRecovery===returnKey)
        ??(returnKey.startsWith('directory:')?[...document.querySelectorAll<HTMLAnchorElement>('.example-directory-surface a[data-example-directory-return]')].find(element=>'directory:'+element.dataset.exampleDirectoryReturn===returnKey):undefined);
      if(link)restoreResultFocus(link,document.getElementById(window.location.hash.slice(1)));
      setReturnKey(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[returnKey]);
  // The static practice and full-directory links remain native before
  // hydration or without scripts. Once ready, keep one exact same-tab return,
  // even if the learner leaves the filtered results to explore a static card.
  useEffect(()=>{
    if(!ready)return;
    const surface=document.querySelector('.example-directory-surface');
    function rememberStatic(event:MouseEvent){
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const link=event.target instanceof Element?event.target.closest('a[href]'):null;
      if(!(link instanceof HTMLAnchorElement)||link.origin!==window.location.origin||
        (link.target&&link.target!=='_self')||link.hasAttribute('download'))return;
      // A plain hash jump creates a browser entry which may not carry the
      // app router's page state. For these known, focusable directory headings,
      // use the supported History API integration before a client transition.
      // No query, filter, or learner content is written to history.
      if(link.getAttribute('href')?.startsWith('#')&&link.pathname===window.location.pathname&&link.search===window.location.search&&link.hash){
        const target=document.getElementById(link.hash.slice(1));
        if(!(target instanceof HTMLElement)||!surface?.contains(target)||!target.hasAttribute('tabindex'))return;
        event.preventDefault();
        setPendingEntry(null);
        if(window.location.hash!==link.hash)window.history.pushState(null,'',link.hash);
        target.focus({preventScroll:true});
        target.scrollIntoView({behavior:'instant',block:'start'});
        return;
      }
      const key=link.dataset.exampleDirectoryReturn;
      if(!key||!link.pathname.startsWith('/learn/')||(!query&&!codeOnly&&!practiceOnly&&!practiceGroup))return;
      event.preventDefault();
      navigationReturn.remember(window.location.href,{query,key,codeOnly,practiceOnly,practiceGroup,destination:'directory'});
      const href=link.pathname+link.search+link.hash;
      // Practice cards and authored cards have a single primary link in a
      // dedicated div/li. Keep the fallback adjacent to the clicked card,
      // without changing the native links or storing the search.
      const host=link.parentElement;
      setPendingEntry(host&&(key.startsWith('practice:')||key.startsWith('authored:'))?{host,href}:null);
      router.push(href);
    }
    surface?.addEventListener('click',rememberStatic);
    return()=>surface?.removeEventListener('click',rememberStatic);
  },[ready,query,codeOnly,practiceOnly,practiceGroup,router]);
  useDirectoryFragmentAlignment(ready,'.example-directory-surface');
  const practiceByKey=new Map(practiceContexts.map(item=>[item.key,item]));
  // Only real, curated copy-only practice metadata is evidence of the
  // current example's confirmed runtime. A source filename alone is not.
  const practiceFor=(entry:ExampleDirectoryEntry)=>{
    const context=practiceByKey.get(exampleDirectoryKey(entry));
    return context&&entry.codeFilenames.includes(context.filename)?context:undefined;
  };
  const selectedGroup=practiceFilters.find(group=>group.id===practiceGroup);
  const groupKeys=new Set(selectedGroup?.keys??[]);
  const belongsToGroup=(entry:ExampleDirectoryEntry)=>Boolean(practiceFor(entry)&&groupKeys.has(exampleDirectoryKey(entry)));
  // A selected group or the curated-practice toggle can be browsed without
  // a search phrase. With a phrase, all enabled filters intersect search.
  const allMatches=query.trim()?searchExampleDirectory(query,entries,ready?window.location.origin:undefined)
    :selectedGroup?entries.filter(belongsToGroup):practiceOnly?entries.filter(entry=>practiceFor(entry)!==undefined):[];
  const namedMatches=codeOnly?allMatches.filter(entry=>entry.codeFilenames.length>0):allMatches;
  const practiceMatches=practiceOnly?namedMatches.filter(entry=>practiceFor(entry)!==undefined):namedMatches;
  const matches=selectedGroup?practiceMatches.filter(belongsToGroup):practiceMatches;
  const hiddenNamed=allMatches.length-namedMatches.length;
  const hiddenPractice=namedMatches.length-practiceMatches.length;
  const hiddenGroup=practiceMatches.length-matches.length;
  const hiddenCount=hiddenNamed+hiddenPractice+hiddenGroup;
  // A hidden example has its own filter recovery; offer a different
  // directory only when no example matches, and the file is exact.
  const fileMatches=query.trim()&&allMatches.length===0?exactTrainingFileMatches(query,trainingFiles)?.files??[]:[];
  function focusSearch(clear=false){
    if(clear){setQuery('');setPendingEntry(null);}
    input.current?.focus({preventScroll:true});
    input.current?.scrollIntoView({behavior:'instant',block:'center'});
  }
  function focusRecoveryStatus(){
    const target=status.current;
    if(!target)return;
    target.focus({preventScroll:true});
    // The filter update can remove the recovery button and change the
    // status height. Align the updated status after that render, only
    // if the learner has not already moved focus elsewhere.
    requestAnimationFrame(()=>{
      if(target.isConnected&&document.activeElement===target)target.scrollIntoView({behavior:'instant',block:'center'});
    });
  }
  if(!ready)return <p className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6 text-[var(--text-muted)]">القائمة الكاملة بالأسفل متاحة حتى بدون JavaScript؛ استخدم بحث المتصفح بعنوان المثال أو اسم الكود الظاهر أو نطاقات الأرقام.</p>;
  return <><div role="search" aria-label="بحث أمثلة وأقسام الشرح" className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"
    onKeyDown={event=>{
      if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!(event.target instanceof Element))return;
      if(event.key==='Enter'&&event.repeat&&event.target.closest('a,button'))event.preventDefault();
      if(event.key==='Escape'&&!event.target.closest('select')&&event.target!==input.current&&!event.repeat){event.preventDefault();focusSearch();}
    }}>
    <label htmlFor="course-example-query" className="block text-sm font-black">ابحث بعنوان المثال أو رقم الموضوع أو اسم ملف الكود</label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input id="course-example-query" ref={input} type="search" dir="auto" value={query} aria-describedby="course-example-query-help" aria-keyshortcuts="Enter Escape" placeholder="مثل: quantity_lab.py أو درس ٥١"
        onChange={event=>{setQuery(event.target.value);setPendingEntry(null);}}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
          if(event.key==='Escape'&&query){event.preventDefault();if(!event.repeat)focusSearch(true);}
          if(event.key==='Enter'){event.preventDefault();if(!event.repeat){
            const first=list.current?.querySelector('a')??revealGroup.current??reveal.current??trainingRecovery.current?.querySelector('a')??(query.trim()?status.current:null);first?.focus({preventScroll:true});first?.scrollIntoView({behavior:'instant',block:'center'});
          }}
        }}
        className={'min-h-[44px] min-w-0 grow basis-40 rounded-lg border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm '+focus}/>
      {query&&<button type="button" onClick={()=>focusSearch(true)} className={'min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold '+focus}>امسح البحث</button>}
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button type="button" aria-pressed={codeOnly} onClick={()=>{setCodeOnly(value=>!value);setPendingEntry(null);}} className={'min-h-[44px] min-w-0 rounded-lg border px-3 text-start text-sm font-bold [overflow-wrap:anywhere] '+(codeOnly?'border-[var(--primary)] bg-[var(--bg-surface)] text-[var(--primary)]':'border-[var(--border-color)]')+' '+focus}>فقط العناوين اللي فيها اسم ملف كود{codeOnly&&<span aria-hidden="true"> (مفعّل)</span>}</button>
      <button type="button" aria-pressed={practiceOnly} aria-describedby="course-example-practice-filter-help" onClick={()=>{setPracticeOnly(value=>!value);setPendingEntry(null);}} className={'min-h-[44px] min-w-0 rounded-lg border px-3 text-start text-sm font-bold [overflow-wrap:anywhere] '+(practiceOnly?'border-[var(--primary)] bg-[var(--bg-surface)] text-[var(--primary)]':'border-[var(--border-color)]')+' '+focus}>فقط التجارب الإضافية المصنّفة ببيئة تشغيل{practiceOnly&&<span aria-hidden="true"> (مفعّل)</span>}</button>
      <p id="course-example-practice-filter-help" className="w-full text-xs leading-6 text-[var(--text-muted)]">الفلتر الأول للأسماء الظاهرة في رؤوس الكود. الثاني للتجارب الإضافية التي لها بيئة وحدود تشغيل محددة في الفهرس الحالي ({practiceContexts.length}). لا يشمل كل المختبرات القابلة للتشغيل أو الملفات الجاهزة للتنزيل، ولا يعني أن الطالب شغّل أي تجربة. تقدر تفعّل فلتر التجارب وحده لتصفح كل التجارب المصنّفة بدون كتابة بحث، أو تختار مجموعة محددة. الفلاتر تضيّق نتائج البحث، مش القائمة الكاملة بالأسفل. وجود اسم لا يعني أن الملف قابل للتنزيل أو أن كل كود قابل للتشغيل.</p>
    </div>
    <div className="mt-3 min-w-0">
      <label htmlFor="course-example-practice-group" className="block text-sm font-black">مجموعة التجارب الإضافية</label>
      <select id="course-example-practice-group" aria-describedby="course-example-practice-group-help" value={selectedGroup?.id??''} onChange={event=>{setPracticeGroup(event.target.value);setPendingEntry(null);}}
        className={'mt-1 min-h-[44px] w-full min-w-0 max-w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-body)] px-2 text-sm '+focus}>
        <option value="">كل العناوين</option>
        {practiceFilters.map(group=><option key={group.id} value={group.id}>{group.label} ({group.keys.length})</option>)}
      </select>
      <p id="course-example-practice-group-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختَر مجموعة من الفهرس الحالي لتصفح تجاربها الإضافية حتى بدون كتابة بحث. كل مجموعة لها شروط تشغيل محددة؛ اختيارها لا يؤكد تشغيل المثال أو توفر الأدوات عندك. البحث المكتوب والفلاتر الأخرى تظل مطبّقة.</p>
    </div>
    <p id="course-example-query-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">بحث بالعناوين والمعرّفات أو باسم ملف الكود الظاهر في رأس المثال؛ بإمكانك كتابة الاسم بدون امتداد أو جزء منه. المسار التدريبي يطابق الاسم الكامل المحدد عند عرضه، وليس مسارًا تتوقعه. مش بحث بكل النص. أسماء الكود ليست تأكيدًا على وجود ملف جاهز للتنزيل. للأمثلة الإضافية المصنّفة نعرض بيئة التشغيل وحدود تجربة النسخ الحالية؛ لا نستنتجها من امتداد الملف. تقدر كمان تلصق رابط قسم عام نسخته من نفس الموقع أو المسار المحلي مثل <bdi dir="ltr" className="[overflow-wrap:anywhere]">/learn/…#…</bdi>؛ المطابقة لعنوان موجود في الفهرس فقط وبدون معاملات إضافية. <bdi dir="ltr">Enter</bdi> لتركيز أول نتيجة أو خيار إظهار المطابقات، أو مدخل ملف تدريب مطابق تمامًا عند غياب عنوان مثال، أو رسالة عدم المطابقة؛ <bdi dir="ltr">Escape</bdi> للرجوع للحقل أو مسحه. القائمة الكاملة بالأسفل، وحتى لو فتحنا بطاقة منها أو تمرينًا من مجموعة ثانية، الرجوع بالمتصفح يعيد عبارة البحث والفلاتر والرابط نفسه ضمن التصفح الحالي. فتح الفهرس من قائمة جديدة يبدأ بحثًا وفلاتر جديدة. العبارة لا تُحفظ في سجلاتك ولا تنتقل مع الرابط. رابط فحص النسخة المحفوظة يفتح بطاقة الدرس إن وُجدت في هذا المتصفح، مش عنوان المثال تلقائيًا. اختصار فحص نفس المثال يملأ بحث المحفوظات بعنوان القسم مباشرةً؛ نسخة الدرس قد تكون أقدم.</p>
    <p ref={status} role="status" tabIndex={-1} className={'mt-2 text-sm font-bold leading-6 '+focus}>{!query.trim()&&!selectedGroup&&!practiceOnly?'':matches.length?<>{!query.trim()?(selectedGroup?'تجارب المجموعة:':'التجارب الإضافية المصنّفة:'):'عناوين مطابقة:'} <bdi dir="ltr">{matches.length}</bdi>{hiddenNamed>0&&<> · أخفى الفلتر <bdi dir="ltr">{hiddenNamed}</bdi> عنوانًا مطابقًا بلا اسم ملف كود.</>}{hiddenPractice>0&&<> · أخفى فلتر التجارب <bdi dir="ltr">{hiddenPractice}</bdi> عنوانًا مطابقًا خارج التجارب الإضافية المصنّفة.</>}{hiddenGroup>0&&<> · أخفى اختيار المجموعة <bdi dir="ltr">{hiddenGroup}</bdi> عنوانًا مطابقًا خارج المجموعة المختارة.</>}</>:hiddenCount>0?<>لقينا <bdi dir="ltr">{hiddenCount}</bdi> عنوانًا مطابقًا، لكن {hiddenPractice>0||hiddenGroup>0?'الفلاتر الحالية تخفيها.':'الفلتر يخفيها لأنها بلا اسم ملف كود في الفهرس.'}{(hiddenPractice>0||hiddenGroup>0)&&<> {hiddenPractice>0&&<>من بينها <bdi dir="ltr">{hiddenPractice}</bdi> خارج التجارب الإضافية المصنّفة. </>}{hiddenGroup>0&&<>أخفى اختيار المجموعة <bdi dir="ltr">{hiddenGroup}</bdi> خارج المجموعة المختارة. </>}{hiddenNamed>0&&<><bdi dir="ltr">{hiddenNamed}</bdi> بلا اسم ملف كود.</>}</>}</>:'ما لقينا عنوان مطابق. جرّب رقم الموضوع أو كلمة من العنوان أو اسم ملف الكود الظاهر، أو انسخ رابط القسم العام من نفس الموقع.'}</p>
    {fileMatches.length>0&&<div ref={trainingRecovery} className="mt-2 min-w-0 rounded-lg border border-[var(--border-color)] p-2">
      <p id="course-example-file-recovery-help" className="text-xs leading-6 text-[var(--text-muted)]">ما في عنوان مثال مطابق، لكن لقينا اسم ملف أو مسار مرفق مطابق تمامًا في فهرس التدريب الحالي. هذا رابط مدخل الملف، لا يؤكد توفر نسخة محلية ولا يبدأ تنزيل أو تشغيل تلقائيًا.</p>
      <ul className="mt-1 space-y-1">
        {fileMatches.map(file=><li key={file.path} className="min-w-0">
          <Link prefetch={false} href={file.href} data-example-file-recovery={file.path} aria-label={'افتح مدخل ملف التدريب: '+file.filename}
            aria-describedby="course-example-file-recovery-help"
            onClick={event=>{if(internalSameTabLink(event)){setPendingEntry(null);navigationReturn.remember(window.location.href,{query,key:file.path,codeOnly,practiceOnly,practiceGroup,destination:'training'});}}}
            className={action+' max-w-full flex-wrap gap-1 text-start [overflow-wrap:anywhere]'}>افتح مدخل ملف التدريب <bdi dir="ltr" className="min-w-0 font-mono [overflow-wrap:anywhere]">{file.filename}</bdi></Link>
          <p className="px-2 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={file.label}/></p>
        </li>)}
      </ul>
    </div>}
    {hiddenGroup>0&&<div className="mt-2 min-w-0 rounded-lg border border-[var(--border-color)] p-2">
      <button ref={revealGroup} type="button" aria-describedby="course-example-reveal-group-help"
        onClick={()=>{setPracticeGroup('');setPendingEntry(null);focusRecoveryStatus();}}
        className={action+' max-w-full text-start [overflow-wrap:anywhere]'}>اعرض المطابقات بدون قيد المجموعة</button>
      <p id="course-example-reveal-group-help" className="px-2 text-xs leading-6 text-[var(--text-muted)]">يشيل اختيار المجموعة فقط حتى تظهر المطابقات التي أخفاها؛ الفلاتر الأخرى وعبارة البحث بيضلّوا مثل ما هم. ما بيغيّر القائمة الكاملة بالأسفل.</p>
    </div>}
    {hiddenCount>0&&<button ref={reveal} type="button" onClick={()=>{setCodeOnly(false);setPracticeOnly(false);setPracticeGroup('');setPendingEntry(null);focusRecoveryStatus();}} className={action+' mt-1'}>اعرض كل العناوين المطابقة</button>}
    {matches.length>0&&<p id="course-example-exact-saved-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">فحص نفس المثال يملأ بحث النسخ المحلية بعنوانه العام، لا يثبت وجود المثال أو ينقل أي نسخة، ولا يفتح الدرس تلقائيًا.</p>}
    {matches.length>0&&<ul ref={list} aria-label="نتائج بحث أمثلة وأقسام الشرح" className="mt-2 grid gap-2 sm:grid-cols-2">
      {matches.map(entry=>{
      const context=practiceFor(entry);
      const codeId=exampleDirectoryContextId(entry,'search','code');
      const runtimeId=exampleDirectoryContextId(entry,'search','runtime');
      const description=[entry.codeFilenames.length?codeId:null,context?runtimeId:null].filter(Boolean).join(' ')||undefined;
      return <li key={exampleDirectoryKey(entry)} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <p className="px-2 text-xs leading-6 text-[var(--text-muted)]">موضوع <bdi dir="ltr">{entry.number}</bdi> · <BidiText text={entry.topicTitle}/></p>
        <Link prefetch={false} href={exampleDirectoryHref(entry)} data-example-result={exampleDirectoryKey(entry)} aria-label={'موضوع '+entry.number+': '+entry.label} aria-describedby={description}
          onClick={event=>{if(internalSameTabLink(event)){navigationReturn.remember(window.location.href,{query,key:exampleDirectoryKey(entry),codeOnly,practiceOnly,practiceGroup});setPendingEntry(exampleDirectoryKey(entry));}}}
          className={action+' flex w-full min-w-0 [overflow-wrap:anywhere]'}><span className="min-w-0"><BidiText text={entry.label}/></span></Link>
        {pendingEntry===exampleDirectoryKey(entry)&&<PendingReaderAlternative href={exampleDirectoryHref(entry)} directory="example" actionClassName={action}/>}
        {entry.codeFilenames.length>0&&<p id={codeId} className="px-2 pb-1 text-xs leading-6 text-[var(--text-muted)]">اسم في رأس الكود (ليس رابط تنزيل): {entry.codeFilenames.map(name=><bdi key={name} data-example-code-filename dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{name}</bdi>)}</p>}
        {context&&<p id={runtimeId} data-example-search-practice-context={context.key} className="mx-2 mb-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-xs leading-6 text-[var(--text-muted)] [overflow-wrap:anywhere]">
          <strong className="text-[var(--text-main)]">بيئة تشغيل المثال الحالي: </strong><bdi dir="ltr">{context.runtime}</bdi> · {context.limit} <span>للنسخ من الشرح، مش تنزيل مستقل.</span>
        </p>}
        <Link prefetch={false} href={'/saved#'+savedLessonFragment(entry.slug)} data-example-saved-result={exampleDirectoryKey(entry)}
          aria-label={'افحص نسخة الدرس المحفوظة · موضوع '+entry.number+': '+entry.label}
          onClick={event=>{if(internalSameTabLink(event)){setPendingEntry(null);navigationReturn.remember(window.location.href,{query,key:exampleDirectoryKey(entry),codeOnly,practiceOnly,practiceGroup,destination:'saved'});}}}
          className={action+' [overflow-wrap:anywhere]'}>افحص نسخة الدرس المحفوظة</Link>
        <Link prefetch={false} href={'/saved#'+savedExampleFragment(entry.slug,entry.anchor)} data-example-exact-saved-result={exampleDirectoryKey(entry)}
          aria-label={'افحص نفس المثال في المحفوظات · موضوع '+entry.number+': '+entry.label} aria-describedby="course-example-exact-saved-help"
          onClick={event=>{if(internalSameTabLink(event)){setPendingEntry(null);navigationReturn.remember(window.location.href,{query,key:exampleDirectoryKey(entry),codeOnly,practiceOnly,practiceGroup,destination:'exact'});}}}
          className={action+' [overflow-wrap:anywhere]'}>افحص نفس المثال في المحفوظات</Link>
      </li>})}
    </ul>}
    {matches.length>0&&<button type="button" onClick={()=>focusSearch()} className={action+' mt-2'}>ارجع لتعديل البحث</button>}
  </div>
    {pendingEntry&&typeof pendingEntry!=='string'&&createPortal(<PendingReaderAlternative href={pendingEntry.href} directory="example-static" actionClassName={action}/>,pendingEntry.host)}
  </>;
}
