'use client';

import Link from 'next/link';
import { useEffect,useRef,useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import {useDirectoryFragmentAlignment} from '@/src/hooks/useDirectoryFragmentAlignment';
import { createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus,expandedResultKeys } from '@/src/lib/localNavigationReturn';
import { searchRubricDirectory,type RubricDirectoryEntry } from '@/src/lib/rubricDirectorySearch';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { PRODUCTION_WORKSHEET_DIRECTORY_PATH,productionWorksheetPath } from '@/src/lib/productionAnchors';
import { RubricWorksheetPaths } from './RubricWorksheetPaths';
import { savedLessonFragment } from '@/src/lib/savedLessonFragment';

const ring='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const action='inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-2 py-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 '+ring;
type ResultDestination='primary'|'print'|'saved'|'production'|'production-index';
const navigationReturn=createHistoryScopedNavigationReturn<{query:string;slug:string;destination:ResultDestination;expanded:string[]}>();

export function RubricWorksheetFinder({entries}:{entries:readonly RubricDirectoryEntry[]}){
  const [ready,setReady]=useState(false);
  const [query,setQuery]=useState('');
  const [returnAction,setReturnAction]=useState<{slug:string;destination:ResultDestination}|null>(null);
  const [restoredExpanded,setRestoredExpanded]=useState<string[]|null>(null);
  const field=useRef<HTMLInputElement>(null);
  const list=useRef<HTMLUListElement>(null);
  const productionResult=useRef<HTMLAnchorElement>(null);
  const productionIndex=useRef<HTMLAnchorElement>(null);
  const status=useRef<HTMLParagraphElement>(null);
  useEffect(()=>navigationReturn.takeAfterTraversal(window.location.href,previous=>{
    if(previous){setQuery(previous.query);setReturnAction({slug:previous.slug,destination:previous.destination});setRestoredExpanded(previous.expanded);}
    setReady(true);
  }),[]);
  useEffect(()=>{
    if(!returnAction)return;
    const frame=requestAnimationFrame(()=>{
      const attribute=returnAction.destination==='saved'?'data-rubric-saved-result':returnAction.destination==='print'?'data-rubric-print-result':'data-rubric-result';
      const link=returnAction.destination==='production'?productionResult.current
        :returnAction.destination==='production-index'?productionIndex.current
        :Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a['+attribute+']')??[]).find(element=>element.getAttribute(attribute)===returnAction.slug);
      if(link)restoreResultFocus(link,document.getElementById(window.location.hash.slice(1)));
      setReturnAction(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[returnAction]);
  useDirectoryFragmentAlignment(ready,'.rubric-directory-surface');
  const result=searchRubricDirectory(query,entries);
  const exactPrint=result.mode==='exact-print-name'||result.mode==='exact-print-path';
  const examples=['موضوع ٣٨','Next.js','rubric-evidence-project-idea-mvp.md'].filter(example=>searchRubricDirectory(example,entries).entries.length>0);
  function updateQuery(value:string){setRestoredExpanded(null);setQuery(value);}
  function focusSearch(clear=false){
    if(clear)updateQuery('');
    field.current?.focus({preventScroll:true});
    field.current?.scrollIntoView({behavior:'instant',block:'center'});
  }
  if(!ready)return <p className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6 text-[var(--text-muted)]">الفهرس الكامل بالأسفل متاح بدون JavaScript. اختَر نطاق رقم الموضوع أو استخدم «بحث في الصفحة».</p>;
  return <div role="search" aria-label="بحث أوراق دليل التقييم" className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"
    onKeyDown={event=>{
      if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!(event.target instanceof Element))return;
      if(event.key==='Enter'&&event.repeat&&event.target.closest('a,button'))event.preventDefault();
      if(event.key==='Escape'&&event.target!==field.current){event.preventDefault();if(!event.repeat)focusSearch();}
    }}>
    <label htmlFor="rubric-directory-query" className="block text-sm font-black">ابحث عن ورقة دليل التقييم</label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input id="rubric-directory-query" ref={field} type="search" dir="auto" value={query} aria-describedby="rubric-directory-query-help" aria-keyshortcuts="Enter Escape"
        placeholder="مثال: موضوع ٣٨" onChange={event=>updateQuery(event.target.value)}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
          if(event.key==='Escape'&&query){event.preventDefault();if(!event.repeat)focusSearch(true);}
          if(event.key==='Enter'){event.preventDefault();if(!event.repeat){const first=list.current?.querySelector('a')??productionResult.current??productionIndex.current??(result.mode==='none'?status.current:null);first?.focus({preventScroll:true});first?.scrollIntoView({behavior:'instant',block:'center'});}}
        }}
        className={'min-h-[44px] min-w-0 grow basis-40 rounded-lg border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm '+ring}/>
      {query&&<button type="button" onClick={()=>focusSearch(true)} className={'min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold '+ring}>امسح البحث</button>}
    </div>
    <p id="rubric-directory-query-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">ابحث برقم الموضوع أو عنوانه، أو باسم ورقة Markdown أو نسخة HTML للطباعة أو مسارها الكامل داخل الحزمة. البحث في فهرس أوراق الدورة الفارغة، مش سجلات تقييمك أو ملفات جهازك. اسم قالب محاضرة إنتاج كامل أو مساره المعتمد داخل الحزمة يوصلك لقالب المحاضرة نفسه، مش ورقة تقييم. <bdi dir="ltr">Enter</bdi> يحدد أول نتيجة أو رابط فهرس الإنتاج عند عدم وجود المحاضرة، أو رسالة عدم المطابقة، دون فتح رابط؛ <bdi dir="ltr">Escape</bdi> يرجع للحقل ثم يمسحه من داخله. افتح مسارات النتيجة لنسخ المسار المنشور حرفيًا؛ النسخ مش تنزيل أو فتح ملف. عند الرجوع بزر المتصفح، بتظل مسارات النتائج اللي فتحتها أو أغلقتها كما كانت. فتح الفهرس من قائمة جديدة ببدأ بدون البحث السابق. رابط فحص النسخة المحفوظة يفتح بطاقة الدرس في نفس المتصفح إن وُجدت، مش الورقة تلقائيًا. ابحث هناك باسم الملف الظاهر كاملًا وتحقّق من إصدار النسخة؛ وجود النتيجة هنا مش دليل على حفظ الورقة محليًا. إذا كتبت «محاضرة ١٦» بدل «درس ١٦»، يظهر رابط القالب الفارغ لمحاضرة الإنتاج مباشرةً، مش ورقة الموضوع الأساسي.</p>
    <p ref={status} role="status" tabIndex={-1} className={'mt-2 text-sm font-bold leading-6 '+ring}>{result.mode==='idle'?'':result.mode==='production'?(result.match==='name'?'مطابقة اسم قالب محاضرة إنتاج، مش ورقة تقييم أساسية.':result.match==='path'?'مطابقة مسار قالب محاضرة إنتاج داخل الحزمة، مش ورقة تقييم أساسية.':'هذا رقم محاضرة إنتاج، مش رقم موضوع أساسي.'):result.mode==='production-not-found'?'ما في قالب محاضرة إنتاج بهذا الرقم. راجع المحاضرات الموجودة في الفهرس.':result.mode==='none'?'ما لقينا ورقة مطابقة بالفهرس.':<>{result.mode==='topic-number'?'مطابقة رقم الموضوع':result.mode==='exact-name'?'مطابقة اسم الورقة':result.mode==='exact-path'?'مطابقة مسار داخل الحزمة':result.mode==='exact-print-name'?'مطابقة اسم نسخة الطباعة':result.mode==='exact-print-path'?'مطابقة مسار نسخة الطباعة':'أوراق مطابقة'}: <bdi dir="ltr">{result.entries.length}</bdi></>}</p>
    {(result.mode==='production'||result.mode==='production-not-found')&&<div className="mt-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
      {result.mode==='production'&&<>
        <p className="text-xs leading-6 text-[var(--text-muted)]">قالب تدريب مستقل من محاضرة <bdi dir="ltr">{result.worksheet.lesson}</bdi> · {result.worksheet.title}. هذا ليس تقييمًا ذاتيًا ولا نتيجة اختبار؛ فتح الشرح لا يبدأ التنزيل.</p>
        {result.archivePath&&<div className="mt-1 min-w-0 pb-2">
          <p className="text-xs leading-6 text-[var(--text-muted)]">مسار القالب بعد فك حزمة تشمل قوالب الإنتاج (مش إثبات إنه محفوظ على جهازك): <bdi dir="ltr" data-production-worksheet-archive-path="" className="block text-left font-mono [overflow-wrap:anywhere]">{result.archivePath}</bdi></p>
          <CopyTextWithFallback key={result.archivePath} kind="path" text={result.archivePath} contextLabel={result.worksheet.artifact}/>
        </div>}
        <Link ref={productionResult} href={productionWorksheetPath(result.worksheet.lesson,result.worksheet.id)} prefetch={false}
          data-production-worksheet-result={result.worksheet.lesson} aria-label={'افتح قالب محاضرة '+result.worksheet.lesson+': '+result.worksheet.artifact}
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,slug:String(result.worksheet.lesson),destination:'production',expanded:[]});}}
          className={action+' flex w-full min-w-0 flex-wrap [overflow-wrap:anywhere]'}>افتح قالب المحاضرة <bdi dir="ltr" className="ms-1 min-w-0 font-mono">{result.worksheet.artifact}</bdi></Link>
      </>}
      <Link ref={productionIndex} href={PRODUCTION_WORKSHEET_DIRECTORY_PATH} prefetch={false}
        onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,slug:'',destination:'production-index',expanded:[]});}}
        className={action}>افتح فهرس قوالب محاضرات الإنتاج</Link>
    </div>}
    {result.mode==='none'&&<p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">جرّب رقم موضوع أساسي أو جزءًا من اسمه، أو اسم قالب إنتاج كامل. مسارات جهازك وروابط المواقع ليست مسارات الحزمة.</p>}
    {(result.mode==='idle'||result.mode==='none')&&<div role="group" aria-label="أمثلة بحث الأوراق" className="mt-1 flex flex-wrap gap-1">
      {examples.map(example=><button key={example} type="button" onClick={()=>{updateQuery(example);focusSearch();}} className={action+' min-w-0 [overflow-wrap:anywhere]'} dir="auto">{example}</button>)}
    </div>}
    {result.entries.length>0&&<ul ref={list} aria-label="نتائج بحث أوراق التقييم" className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {result.entries.map(entry=><li key={entry.slug} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <Link href={'/learn/'+entry.slug+'#'+(exactPrint?READER_ANCHORS.rubricPrint:READER_ANCHORS.rubric)} prefetch={false} data-rubric-result={entry.slug} aria-label={(exactPrint?'افتح نتيجة الطباعة للموضوع ':'افتح نتيجة الورقة للموضوع ')+entry.number+' '+entry.title+': '+(exactPrint?entry.printFilename:entry.rubricWorksheetFilename)}
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,slug:entry.slug,destination:'primary',expanded:expandedResultKeys(list.current,'data-rubric-result')});}} className={action+' flex w-full min-w-0 [overflow-wrap:anywhere]'}>
          <span className="min-w-0"><bdi dir="ltr" className="font-mono">{entry.number}</bdi>{' '}<BidiText text={entry.title}/></span></Link>
        <p className="px-1 text-xs leading-6 text-[var(--text-muted)]">{entry.criteria} معايير · إصدار الدرس <bdi dir="ltr">{entry.contentVersion}</bdi></p>
        <p className="text-xs font-bold">{exactPrint?'نسخة HTML للطباعة':'ورقة Markdown للتحرير'}</p>
        <bdi dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{exactPrint?entry.printFilename:entry.rubricWorksheetFilename}</bdi>

        {!exactPrint&&entry.printFilename&&<div className="mt-1 border-t border-[var(--border-color)] pt-2">
          <p className="text-xs font-bold">نسخة HTML للطباعة</p>
          <bdi dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{entry.printFilename}</bdi>
          <Link href={'/learn/'+entry.slug+'#'+READER_ANCHORS.rubricPrint} prefetch={false} data-rubric-print-result={entry.slug} aria-label={'افتح خيار طباعة الموضوع '+entry.number+': '+entry.printFilename} className={action}
            onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,slug:entry.slug,destination:'print',expanded:expandedResultKeys(list.current,'data-rubric-result')});}}>افتح خيار الطباعة</Link>
        </div>}
        <Link href={'/saved#'+savedLessonFragment(entry.slug)} prefetch={false} data-rubric-saved-result={entry.slug}
          aria-label={'افحص نسخة الدرس المحفوظة لورقة الموضوع '+entry.number+': '+(exactPrint?entry.printFilename:entry.rubricWorksheetFilename)}
          onClick={event=>{if(internalSameTabLink(event))navigationReturn.remember(window.location.href,{query,slug:entry.slug,destination:'saved',expanded:expandedResultKeys(list.current,'data-rubric-result')});}}
          className={action+' [overflow-wrap:anywhere]'}>افحص نسخة الدرس المحفوظة</Link>
        <RubricWorksheetPaths number={entry.number} copyPath
          markdown={!exactPrint?'course/topics/'+entry.slug+'/'+entry.rubricWorksheetFilename:undefined}
          print={entry.printFilename?'course/topics/'+entry.slug+'/'+entry.printFilename:undefined}
          expanded={restoredExpanded?restoredExpanded.includes(entry.slug):(result.mode==='exact-path'||result.mode==='exact-print-path')}/>
      </li>)}
    </ul>}
    {(result.entries.length>0||result.mode==='production')&&<button type="button" onClick={()=>focusSearch()} className={action+' mt-2'}>ارجع لتعديل البحث</button>}
  </div>;
}
