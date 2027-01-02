'use client';

import Link from 'next/link';
import { useEffect,useRef,useState,type MouseEvent } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { PendingReaderAlternative } from '@/src/components/PendingReaderAlternative';
import { useDirectoryFragmentAlignment } from '@/src/hooks/useDirectoryFragmentAlignment';
import type { OnlineTrainingListing } from '@/src/lib/onlineTrainingFiles';
import { searchTrainingFiles, findTrainingCodeReferences, trainingPackReadmeChoices, savedTrainingFileLessonSlug, type TrainingCodeReference } from '@/src/lib/trainingFileSearch';
import { savedLessonFragment,savedExampleFragmentFromReaderHref,savedFileFragment } from '@/src/lib/savedLessonFragment';
import { TrainingFilePath } from './TrainingFilePath';
import { TRAINING_FILE_GROUPS, trainingFileContextId, TRAINING_PACK_EXTRACTION_NOTE } from '@/src/lib/trainingFileIndex';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus, expandedResultKeys } from '@/src/lib/localNavigationReturn';

const focusRing='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const action='inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 '+focusRing;
const navigationReturn=createHistoryScopedNavigationReturn<{query:string;path:string;expanded:string[];showOtherCode?:boolean}>();

export function TrainingFileFinder({entries,codeReferences,exactSources}:{entries:readonly OnlineTrainingListing[];codeReferences:readonly TrainingCodeReference[];exactSources:Readonly<Record<string,string>>}){
  const [ready,setReady]=useState(false);
  const [query,setQuery]=useState('');
  const [showOtherCode,setShowOtherCode]=useState(false);
  const [returnPath,setReturnPath]=useState<string|null>(null);
  const [pendingCode,setPendingCode]=useState<string|null>(null);
  const [restoredExpanded,setRestoredExpanded]=useState<string[]|null>(null);
  const field=useRef<HTMLInputElement>(null);
  const list=useRef<HTMLUListElement>(null);
  const codeList=useRef<HTMLUListElement>(null);
  const recoveryLink=useRef<HTMLAnchorElement>(null);
  const firstReadmeChoice=useRef<HTMLButtonElement>(null);
  const firstStarter=useRef<HTMLButtonElement>(null);
  useEffect(()=>navigationReturn.takeAfterTraversal(window.location.href,previous=>{
    if(previous){setQuery(previous.query);setReturnPath(previous.path);setRestoredExpanded(previous.expanded);setShowOtherCode(previous.showOtherCode===true);}
    setReady(true);
  }),[]);
  useEffect(()=>{
    if(!returnPath)return;
    const frame=requestAnimationFrame(()=>{
      const link=returnPath==='fallback:examples'?recoveryLink.current:Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a[data-file-result],a[data-training-download-saved-result],a[data-training-download-exact-saved-result],a[data-training-exact-source-result]')??[]).find(element=>element.dataset.fileResult===returnPath||'file-saved:'+element.dataset.trainingDownloadSavedResult===returnPath||'file-exact:'+element.dataset.trainingDownloadExactSavedResult===returnPath||'source:'+element.dataset.trainingExactSourceResult===returnPath)
        ??Array.from(codeList.current?.querySelectorAll<HTMLAnchorElement>('a[data-training-code-result],a[data-training-code-saved-result],a[data-training-code-exact-saved-result]')??[]).find(element=>element.dataset.trainingCodeResult===returnPath||'saved:'+element.dataset.trainingCodeSavedResult===returnPath||'exact:'+element.dataset.trainingCodeExactSavedResult===returnPath);
      if(link)restoreResultFocus(link,document.getElementById(window.location.hash.slice(1)));
      setReturnPath(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[returnPath]);
  useDirectoryFragmentAlignment(ready,'.training-file-directory-surface');
  const result=searchTrainingFiles(query,entries);
  // Exact downloadable names/paths keep their precise meaning. A broad
  // filename match can also have copy-only examples that aren't downloads.
  const matchingCode=result.mode==='none'||result.mode==='partial'?findTrainingCodeReferences(query,codeReferences):[];
  const mixed=result.mode==='partial'&&matchingCode.length>0;
  const codeMatches=result.mode==='none'||(mixed&&showOtherCode)?matchingCode:[];
  const readmeChoices=result.mode==='none'&&codeMatches.length===0?trainingPackReadmeChoices(query,entries):[];
  const extraCount=result.files.filter(file=>file.kind==='supplemental-examples').length;
  const dataCount=result.files.filter(file=>file.kind==='production-data').length;
  const caseCount=result.files.filter(file=>file.kind==='case-study-drafts').length;
  const comparisonCount=result.files.filter(file=>file.kind==='model-comparison-materials').length;
  const examples=['quantity_lab.py','next-layout-lab-sources.zip','runbook.md'].filter(name=>entries.some(file=>file.filename===name));
  function rememberExamplesDirectory(event:MouseEvent<HTMLAnchorElement>){
    if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{
      query,path:'fallback:examples',expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode,
    });
  }
  function updateQuery(value:string){setRestoredExpanded(null);setShowOtherCode(false);setPendingCode(null);setQuery(value);}
  function focusDestination(target:HTMLElement|null|undefined){
    if(!target)return;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:'instant',block:'center'});
    // Query changes can move the focus destination after rendering. Keep
    // the learner's next choice, and correct only a still-focused obscured target.
    requestAnimationFrame(()=>{
      if(!target.isConnected||document.activeElement!==target)return;
      const rect=target.getBoundingClientRect();
      const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      if(rect.top<0||rect.bottom>window.innerHeight||!target.contains(hit)){
        target.scrollIntoView({behavior:'instant',block:'center'});
      }
    });
  }
  function focusSearch(clear=false){
    if(clear)updateQuery('');
    focusDestination(field.current);
  }
  if(!ready)return <p className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6 text-[var(--text-muted)]">الفهرس الكامل متاح بالأسفل حتى بدون JavaScript. استخدم «بحث في الصفحة» باسم الملف.</p>;
  return <div role="search" aria-label="بحث أسماء ملفات التدريب" className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"
    onKeyDown={event=>{
      if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!(event.target instanceof Element))return;
      if(event.key==='Enter'&&event.repeat&&event.target.closest('a,button'))event.preventDefault();
      if(event.key==='Escape'&&event.target!==field.current){
        event.preventDefault();if(!event.repeat)focusSearch();
      }
    }}>
    <label htmlFor="training-file-query" className="block text-sm font-black">ابحث باسم ملف التدريب</label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input id="training-file-query" ref={field} type="search" dir="auto" value={query} aria-describedby="training-file-query-help" aria-keyshortcuts="Enter Escape"
        placeholder="مثال: quantity_lab.py"
        onChange={event=>updateQuery(event.target.value)}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
          if(event.key==='Escape'&&query){event.preventDefault();if(!event.repeat)focusSearch(true);}
          if(event.key==='Enter'){
            event.preventDefault();
            if(!event.repeat){
              const first=list.current?.querySelector('a')??codeList.current?.querySelector('a')??firstReadmeChoice.current??recoveryLink.current??firstStarter.current;
              focusDestination(first);
            }
          }
        }}
        className={'min-h-[44px] min-w-0 grow basis-40 rounded-lg border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm '+focusRing}/>
      {query&&<button type="button" onClick={()=>focusSearch(true)} className="min-h-[44px] shrink-0 rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2">امسح البحث</button>}
    </div>
    <p id="training-file-query-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">اكتب جزءًا من الاسم أو الصقه كاملًا، أو الصق مسار الملف المطابق بعد فك حزمة المواد. إذا لم يوجد ملف تنزيل مطابق، نبحث أيضًا في أسماء الأكواد القابلة للنسخ، حتى دون امتداد. في البحث الجزئي إذا وُجد النوعان نعرض عدد أمثلة النسخ المنفصلة مع خيار فتحها. <bdi dir="ltr">Enter</bdi> ينقلك لأول نتيجة، أو خيار مسار تعليمات README عند كتابة الاسم المشترك، أو لرابط فهرس الأمثلة عند عدم المطابقة، أو لأول اسم مقترح إذا كان البحث فارغًا. الانتقال لا يختار الاسم أو يفتح الرابط؛ اضغط Enter من جديد للاختيار. <bdi dir="ltr">Escape</bdi> يرجع لخانة البحث، ثم يمسحها من داخل الخانة. افتح مسار النتيجة لتنسخه حرفيًا بعد فك الحزمة. النسخ لا ينزّل أو يشغّل شيئًا. عند الرجوع بزر المتصفح، بتظل مسارات النتائج اللي فتحتها أو أغلقتها كما كانت. فتح الفهرس من القائمة يبدأ بحثًا جديدًا، بدون نتائج النسخ أو المسارات المفتوحة من البحث السابق. الفهرس الكامل بالأسفل لا يتغيّر؛ المصادر الإضافية وعينات البيانات ومسودات BorrowHub ومواد مقارنة الموديلات تظهر بأنواع منفصلة.</p>
    <p role="status" className="mt-2 text-sm font-bold leading-6">{result.mode==='idle'?'':result.mode==='none'?(codeMatches.length?<>لا يوجد ملف تنزيل مطابق في الفهرس. أسماء رؤوس الكود المطابقة: <bdi dir="ltr">{codeMatches.length}</bdi></>:readmeChoices.length?<><bdi dir="ltr">README.md</bdi> اسم تعليمات مشترك بين <bdi dir="ltr">{readmeChoices.length}</bdi> حزم مصادر؛ لا يوجد اسم تنزيل مطابق بذاته.</>:'ما لقينا اسم ملف مطابق في فهرس التدريب.'):<>{result.mode==='exact-name'?'مطابقة اسم الملف':result.mode==='exact-path'?'مطابقة مسار داخل الحزمة':'أسماء ملفات مطابقة'}: <bdi dir="ltr">{result.files.length}</bdi>{extraCount>0&&<> · منها <bdi dir="ltr">{extraCount}</bdi> من مصادر الأمثلة الإضافية</>}{dataCount>0&&<> · منها <bdi dir="ltr">{dataCount}</bdi> من عينات بيانات محاضرة 18</>}{caseCount>0&&<> · منها <bdi dir="ltr">{caseCount}</bdi> ملف مسودات دراسة الحالة</>}{comparisonCount>0&&<> · منها <bdi dir="ltr">{comparisonCount}</bdi> من مواد مقارنة الموديلات</>}{mixed&&<> · أمثلة كود إضافية مطابقة للنسخ: <bdi dir="ltr">{matchingCode.length}</bdi> (مش ملفات تنزيل).</>}</>}</p>
    {readmeChoices.length>0&&<div role="group" aria-label="اختَر تعليمات حزمة المصادر" className="mt-2 min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
      <p className="text-xs leading-6 text-[var(--text-muted)]">اختَر الحزمة حسب اسم ZIP واسم الموضوع. كل خيار يضع مسار README المنشور كاملًا في البحث لتمييز الحزمة، ولا يفتح التعليمات أو ينزّل ZIP أو يقرأ ملفات جهازك.</p>
      <div className="mt-1 grid min-w-0 gap-2 sm:grid-cols-2">
        {readmeChoices.map((file,index)=><button key={file.path} ref={index===0?firstReadmeChoice:undefined}
          type="button" aria-label={'اختَر مسار تعليمات: '+file.filename} onClick={()=>{updateQuery(file.path);focusSearch();}}
          className={action.replace('inline-flex','block').replace('items-center','')+' min-w-0 w-full rounded-lg border border-[var(--border-color)] text-start [overflow-wrap:anywhere]'}>
          <bdi dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{file.filename}</bdi>
          <span className="block text-xs leading-6 text-[var(--text-main)]"><BidiText text={file.label}/></span>
          <code dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{file.path}</code>
        </button>)}
      </div>
    </div>}
    {result.mode==='none'&&codeMatches.length===0&&readmeChoices.length===0&&<p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">مش كل ملف مشروع أو ورقة تقييم جزء من هذا الفهرس. جرّب اسمًا من الملفات المتاحة بدل مسار من جهازك. إذا كان الاسم أو المسار التدريبي المطابق مكتوبًا في رأس كود مثال للنسخ، جرّب <Link ref={recoveryLink} href="/learn/examples" prefetch={false} onClick={rememberExamplesDirectory} className={action}>فهرس أمثلة الشرح</Link> وابحث بنفس الاسم.</p>}
    {(result.mode==='idle'||(result.mode==='none'&&codeMatches.length===0&&readmeChoices.length===0))&&<div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="أسماء ملفات للتجربة">
      {examples.map((name,index)=><button key={name} ref={index===0?firstStarter:undefined} type="button" dir="ltr" onClick={()=>{updateQuery(name);focusSearch();}} className={action+' min-w-0 break-all text-left font-mono text-xs'}>{name}</button>)}
    </div>}
    {result.files.some(file=>savedTrainingFileLessonSlug(file))&&<><p id="training-download-saved-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">فحص نسخة الدرس المحفوظة يفتح بطاقة الموضوع في هذا المتصفح فقط؛ لا يؤكد وجود الملف ولا ينزّله. هناك ابحث باسم الملف الكامل بدون بادئة «كود:» لتفحص رابط التنزيل الموجود في نسختك.</p>
      <p id="training-download-exact-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختصار اسم الملف يملأ البحث عن رابط التنزيل في نسخ هذا المتصفح فقط؛ لا يؤكد وجود الملف ولا ينزّل شيئًا تلقائيًا.</p></>}
    {result.files.some(file=>exactSources[file.path])&&<p id="training-search-exact-source-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">بعض المصادر تشترك في نفس الشرح. الاختصار يوصلك إلى خيار تنزيل الملف المحدد؛ لا يبدأ تنزيل أو تشغيل تلقائيًا.</p>}
    {result.files.length>0&&<ul ref={list} aria-label="نتائج بحث أسماء الملفات" className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {result.files.map(file=>{const savedSlug=savedTrainingFileLessonSlug(file);const exactFile=savedSlug?savedFileFragment(file.filename):null;return <li key={file.path} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <Link prefetch={false} href={file.href} data-file-result={file.path} aria-describedby={trainingFileContextId(file.path,'search')} aria-label={'افتح شرح نتيجة البحث: '+file.filename}
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,path:file.path,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});}}
          className={action.replace('text-sm','text-xs min-[380px]:text-sm').replace('px-2','px-1')+' flex w-full min-w-0 justify-start text-left font-mono'} dir="ltr"><bdi dir="ltr" className="min-w-0 break-all">{file.filename}</bdi></Link>
        <p id={trainingFileContextId(file.path,"search")} className="px-1 text-xs leading-6 text-[var(--text-muted)]">{file.kind==='supplemental-examples'&&<strong className="block">مصدر مثال إضافي، مش مختبر أساسي</strong>}{file.kind==='production-data'&&<strong className="block">عينة بيانات اصطناعية، مش كود أو اختبار مشروع</strong>}{file.kind==='case-study-drafts'&&<strong className="block">مسودات دراسة الحالة الأصلية، مش نتائج أو مختبر أساسي</strong>}{file.kind==='model-comparison-materials'&&<strong className="block">مادة مقارنة أصلية، مش نتيجة أو ملف طالب</strong>}{file.kind!=='supplemental-examples'&&file.kind!=='production-data'&&file.kind!=='case-study-drafts'&&file.kind!=='model-comparison-materials'&&<strong className="block">{TRAINING_FILE_GROUPS.find(group=>group.id===file.kind)?.title}</strong>}<BidiText text={file.label}/>{file.kind==='core-packs'&&<> · {TRAINING_PACK_EXTRACTION_NOTE}</>}</p>

        {exactSources[file.path]&&<Link prefetch={false} href={exactSources[file.path]} data-training-exact-source-result={file.path}
          aria-label={'اعرض خيار تنزيل الملف: '+file.filename} aria-describedby="training-search-exact-source-help"
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,path:'source:'+file.path,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});}}
          className={action+' [overflow-wrap:anywhere]'}>اعرض خيار تنزيل هذا الملف</Link>}
        <TrainingFilePath file={file} copyPath expanded={restoredExpanded?restoredExpanded.includes(file.path):result.mode==='exact-path'}/>
        {savedSlug&&<Link prefetch={false} href={'/saved#'+savedLessonFragment(savedSlug)} data-training-download-saved-result={file.path} aria-describedby="training-download-saved-help"
          aria-label={'افحص نسخة الدرس المحفوظة للملف: '+file.filename}
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,path:'file-saved:'+file.path,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});}}
          className={action+' [overflow-wrap:anywhere]'}>افحص نسخة الدرس المحفوظة</Link>}
        {exactFile&&<Link prefetch={false} href={'/saved#'+exactFile} data-training-download-exact-saved-result={file.path} aria-describedby="training-download-exact-help"
          aria-label={'ابحث باسم الملف في المحفوظات: '+file.filename}
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,path:'file-exact:'+file.path,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});}}
          className={action+' [overflow-wrap:anywhere]'}>ابحث باسم الملف في المحفوظات</Link>}
      </li>})}
    </ul>}
    {mixed&&<button type="button" aria-expanded={showOtherCode} aria-controls="training-code-results-panel" onClick={()=>{setShowOtherCode(value=>!value);setPendingCode(null);}} className={action+' mt-2 border border-[var(--border-color)] text-start [overflow-wrap:anywhere]'}>{showOtherCode?'أخفِ أمثلة الكود المطابقة':'اعرض أمثلة الكود المطابقة أيضًا'} <bdi dir="ltr" className="ms-1">({matchingCode.length})</bdi></button>}
    <div id="training-code-results-panel" hidden={codeMatches.length===0}>
    {codeMatches.length>0&&<div className="mt-2 rounded-lg border border-[var(--border-color)] p-2">
      <p id="training-code-copy-help" className="text-xs leading-6 text-[var(--text-muted)]">لقينا اسم كود مطابقًا كليًا أو جزئيًا، أو مسارًا تدريبيًا مطابقًا بالكامل في رأس الكود داخل الشرح. هاي روابط للأمثلة للقراءة والنسخ فقط، مش ملفات تنزيل ولا مسارات على جهازك. للتجارب المصنّفة نعرض البيئة والحدود للشرح الحالي، لا لنسخة محفوظة أقدم.</p>
      <p id="training-code-saved-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">فحص النسخة المحفوظة يفتح بطاقة الدرس في هذا المتصفح فقط ولا يثبت أن هذا المثال موجود فيها؛ اختصار فحص نفس المثال يملأ بحث المحفوظات بعنوان القسم مباشرةً.</p>
      <p id="training-code-exact-saved-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">هذا فحص عنوان عام داخل النسخ المحلية، لا يثبت وجود المثال أو ينقل نسخة، ولا يفتح الدرس تلقائيًا.</p>
      <ul ref={codeList} aria-label="أمثلة كود مطابقة بالاسم" className="mt-2 grid gap-2 sm:grid-cols-2">
        {codeMatches.map(reference=>{const exactFragment=savedExampleFragmentFromReaderHref(reference.href);return <li key={reference.key} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
          <p id={trainingFileContextId(reference.key,"copy-code")} className="px-2 text-xs leading-6 text-[var(--text-muted)]">موضوع <bdi dir="ltr">{reference.number}</bdi> · <bdi dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{reference.filename}</bdi></p>
          <Link prefetch={false} href={reference.href} data-training-code-result={reference.key} aria-describedby={trainingFileContextId(reference.key,"copy-code")+" training-code-copy-help"+(reference.practice?" "+trainingFileContextId(reference.key,"copy-runtime"):"")} aria-label={'افتح شرح مثال الكود: موضوع '+reference.number+' · '+reference.label}
            onClick={event=>{if(internalSameTabLink(event)){navigationReturn.remember(window.location.href,{query,path:reference.key,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});setPendingCode(reference.key);}}}
            className={action+' flex w-full min-w-0 [overflow-wrap:anywhere]'}><span className="min-w-0"><BidiText text={reference.label}/></span></Link>
          {pendingCode===reference.key&&<PendingReaderAlternative href={reference.href} directory="training-code" actionClassName={action}/>}
          {reference.practice&&<p id={trainingFileContextId(reference.key,"copy-runtime")} data-training-code-practice-context={reference.key} className="mx-2 mb-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-xs leading-6 text-[var(--text-muted)] [overflow-wrap:anywhere]">
            <strong className="text-[var(--text-main)]">بيئة تشغيل المثال الحالي: </strong><bdi dir="ltr">{reference.practice.runtime}</bdi> · {reference.practice.limit} <span>للنسخ من الشرح، مش تنزيل مستقل.</span>
          </p>}
          <Link prefetch={false} href={'/saved#'+savedLessonFragment(reference.href.slice('/learn/'.length).split('#')[0])} data-training-code-saved-result={reference.key} aria-describedby="training-code-saved-help"
            aria-label={'افحص نسخة الدرس المحفوظة · موضوع '+reference.number+' · '+reference.filename}
            onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,path:'saved:'+reference.key,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});}}
            className={action+' [overflow-wrap:anywhere]'}>افحص نسخة الدرس المحفوظة</Link>
          {exactFragment&&<Link prefetch={false} href={'/saved#'+exactFragment} data-training-code-exact-saved-result={reference.key} aria-describedby="training-code-exact-saved-help"
            aria-label={'افحص نفس المثال في المحفوظات · موضوع '+reference.number+' · '+reference.filename}
            onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,path:'exact:'+reference.key,expanded:expandedResultKeys(list.current,'data-file-result'),showOtherCode});}}
            className={action+' [overflow-wrap:anywhere]'}>افحص نفس المثال في المحفوظات</Link>}
        </li>})}
      </ul>
      <p id="training-code-directory-help" className="px-2 pt-2 text-xs leading-6 text-[var(--text-muted)]">فتح فهرس الأمثلة بينقلك إلى صفحة ثانية بدون نقل عبارة البحث. إذا رجعت بزر المتصفح مباشرةً بتلاقي نفس النتائج والمسارات اللي فتحتها.</p>
      <Link ref={recoveryLink} href="/learn/examples" prefetch={false} onClick={rememberExamplesDirectory} aria-describedby="training-code-directory-help" className={action+' mt-1'}>فهرس أمثلة الشرح</Link>
    </div>}
    </div>
    {(result.files.length>0||codeMatches.length>0)&&<button type="button" onClick={()=>focusSearch()} className={action+' mt-2'}>ارجع لتعديل البحث</button>}
  </div>;
}
