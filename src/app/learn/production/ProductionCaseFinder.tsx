'use client';

import {useEffect,useRef,useState,type MouseEvent} from 'react';
import {useRouter} from 'next/navigation';
import {BidiText} from '@/src/components/BidiText';
import {searchReleaseCases,type ReleaseCaseSearchEntry} from '@/src/lib/releaseCaseSearch';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import {RELEASE_CASE_INDEX_ID,QA_CASE_INDEX_ID,INCIDENT_CASE_INDEX_ID,DRAFT_CASE_INDEX_ID,PRODUCTION_LECTURE_INDEX_PATH} from '@/src/lib/productionAnchors';
import styles from './production.module.css';

const lectureReturn=createHistoryScopedNavigationReturn<{query:string}>();
const focus='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

const variants={
  release:{index:RELEASE_CASE_INDEX_ID,entryPrefix:'release-index-link-',target:/^#(release-[a-z0-9-]+)$/,name:'قرار الإصدار',placeholder:'مثال: CSV أو التزامن'},
  qa:{index:QA_CASE_INDEX_ID,entryPrefix:'qa-index-entry-',target:/^#(qa-proof-[a-z0-9-]+)$/,name:'أدلة الاختبار',placeholder:'مثال: الفشل أو الكيبورد'},
  draft:{index:DRAFT_CASE_INDEX_ID,entryPrefix:'draft-index-entry-',target:/^#(draft-case-[a-z0-9-]+)$/,name:'مراجعة اقتراح الذكاء',placeholder:'مثال: Precision أو الموعد'},
  incident:{index:INCIDENT_CASE_INDEX_ID,entryPrefix:'incident-index-entry-',target:/^#(incident-[a-z0-9-]+)$/,name:'قراءة الأعطال',placeholder:'مثال: القياس أو التعافي'},
} as const;

export function ProductionCaseFinder({kind}:{kind:keyof typeof variants}){
  const config=variants[kind];
  const router=useRouter();
  const fieldId=kind+'-case-query';
  const [entries,setEntries]=useState<ReleaseCaseSearchEntry[]|null>(null);
  const [query,setQuery]=useState('');
  const [returnQuery,setReturnQuery]=useState<string|null>(null);
  const [offline,setOffline]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const list=useRef<HTMLUListElement>(null);
  const recovery=useRef<HTMLAnchorElement>(null);
  const pending=useRef<{from:string,id:string}|null>(null);
  useEffect(()=>{
    // Read only the existing native index and its uniquely identified SUMMARY
    // targets. Never infer a case from its body or invent a fragment.
    const nav=document.querySelector('nav[aria-labelledby="'+config.index+'"]');
    const headings=document.querySelectorAll('#'+config.index);
    const indexTitle=headings.length===1&&headings[0].tagName==='H3'?headings[0].textContent?.trim():undefined;
    const cases=Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')??[]).flatMap(link=>{
      const href=link.getAttribute('href')??'';
      const match=config.target.exec(href);
      if(!match||link.id!==config.entryPrefix+match[1])return [];
      const id=match[1];
      const found=document.querySelectorAll('#'+id);
      if(found.length!==1||found[0].tagName!=='SUMMARY'||!found[0].closest('details'))return [];
      const label=link.textContent?.trim()??'';
      const title=found[0].textContent?.replace(/\s+/g,' ').trim()??'';
      const section=link.closest('section');
      const group=(section&&nav?.contains(section)?section.querySelector('h4')?.textContent?.trim():undefined)??(kind==='incident'?indexTitle:undefined)??'';
      return label&&title&&group?[{id,label,title,group}]:[];
    });
    const uniqueCases=cases.filter(item=>cases.filter(other=>other.id===item.id).length===1);
    // Wait for history traversal before exposing the interactive search;
    // a fresh visit to the same lecture must not restore an old phrase.
    const cancelReturn=lectureReturn.takeAfterTraversal(window.location.href,previous=>{
      if(previous){setQuery(previous.query);setReturnQuery(previous.query);}
      setEntries(uniqueCases);
    });
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);
    window.addEventListener('offline',sync);
    let frame=0;
    function onPop(){
      const previous=pending.current;
      if(previous?.from!==window.location.href)return;
      pending.current=null;
      const previousCase=document.getElementById(previous.id);
      const focusedCase=previousCase?.tagName==='SUMMARY'&&document.activeElement===previousCase?previousCase:null;
      window.cancelAnimationFrame(frame);
      frame=window.requestAnimationFrame(()=>{
        if(window.location.href!==previous.from)return;
        const link=Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a[data-production-case-result]')??[]).find(anchor=>anchor.dataset.productionCaseResult===previous.id);
        // After visiting a worksheet and then going Back twice, Chromium can
        // leave focus on the exact case that we previously opened from search.
        // Allow only that unchanged focus, not another control the learner chose.
        const restored=document.activeElement===focusedCase?focusedCase:document.getElementById(window.location.hash.slice(1));
        if(link)restoreResultFocus(link,restored);
      });
    }
    window.addEventListener('popstate',onPop);
    return()=>{
      cancelReturn();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('popstate',onPop);
      window.removeEventListener('online',sync);
      window.removeEventListener('offline',sync);
    };
  },[config,kind]);
  useEffect(()=>{
    if(entries===null||returnQuery===null||query!==returnQuery)return;
    const frame=window.requestAnimationFrame(()=>{
      const target=recovery.current??list.current?.querySelector<HTMLAnchorElement>('a')??input.current;
      if(target)restoreResultFocus(target,document.getElementById(window.location.hash.slice(1)));
      setReturnQuery(null);
    });
    return()=>window.cancelAnimationFrame(frame);
  },[entries,query,returnQuery]);
  function guardRecovery(event:MouseEvent<HTMLAnchorElement>){
    const disconnected=!navigator.onLine;
    if(offline||disconnected){
      event.preventDefault();
      if(disconnected)setOffline(true);
      return false;
    }
    return true;
  }
  function focusSearch(clear=false){
    if(clear){pending.current=null;setReturnQuery(null);setQuery('');}
    input.current?.focus({preventScroll:true});
    input.current?.scrollIntoView({behavior:'instant',block:'center'});
  }
  if(entries===null)return <p className="no-print text-sm leading-6 text-[var(--text-muted)]">فهرس الحالات الكامل متاح بالأسفل بدون JavaScript؛ استخدم بحث المتصفح باسم الحالة أو المجموعة.</p>;
  const matches=searchReleaseCases(query,entries);
  const noMatch=Boolean(query.trim())&&matches.length===0;
  return <div role="search" aria-label={'بحث أمثلة '+config.name} className="no-print my-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"
    onKeyDown={event=>{
      if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!(event.target instanceof Element))return;
      if(event.key==='Enter'&&event.repeat&&event.target.closest('a,button'))event.preventDefault();
      if(event.key==='Escape'&&event.target!==input.current&&!event.repeat){event.preventDefault();focusSearch();}
    }}>
    <label htmlFor={fieldId} className="block text-sm font-black">ابحث في أمثلة {config.name}</label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input ref={input} id={fieldId} type="search" dir="auto" value={query} aria-describedby={fieldId+'-help'} aria-keyshortcuts="Enter Escape"
        placeholder={config.placeholder}
        onChange={event=>{pending.current=null;setReturnQuery(null);setQuery(event.target.value);}}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
          if(event.key==='Enter'){event.preventDefault();if(!event.repeat){const first=list.current?.querySelector('a')??recovery.current;first?.focus({preventScroll:true});first?.scrollIntoView({behavior:'instant',block:'center'});}}
          if(event.key==='Escape'&&query){event.preventDefault();if(!event.repeat)focusSearch(true);}
        }}
        className={'min-h-[44px] min-w-0 grow basis-32 rounded-md border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm '+focus}/>
      {query&&<button type="button" onClick={()=>focusSearch(true)} className={styles.secondary+' '+focus}>امسح البحث</button>}
    </div>
    <p id={fieldId+'-help'} className="mt-2 text-xs leading-6 text-[var(--text-muted)]">البحث في أسماء حالات هذه المحاضرة وعناوينها ومجموعاتها، مش نص الإجابات أو سجلات مشروعك. <bdi dir="ltr">Enter</bdi> يحدد أول نتيجة أو رابط فهارس المحاضرات عند غياب النتائج؛ اضغط مرة ثانية لفتحه. <bdi dir="ltr">Escape</bdi> يرجع للحقل ثم يمسحه من داخله. القائمة الكاملة بالأسفل لا تتغير.</p>
    <p role="status" className="mt-1 text-sm font-bold leading-6">{!query.trim()?'':matches.length?<>{'حالات مطابقة: '}<bdi dir="ltr">{matches.length}</bdi></>:'ما لقينا حالة مطابقة. جرّب كلمة من عنوان الحالة أو اسم المجموعة.'}</p>
    {noMatch&&<div className="mt-2 min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
      <a ref={recovery} href={offline?undefined:PRODUCTION_LECTURE_INDEX_PATH} role={offline?'link':undefined} tabIndex={offline?0:undefined}
        aria-disabled={offline||undefined} aria-describedby={fieldId+'-recovery-help'+(offline?' '+fieldId+'-offline':'')}
        onClick={event=>{
          if(!guardRecovery(event))return;
          const link=internalSameTabLink(event);
          if(!link)return;
          lectureReturn.remember(window.location.href,{query});
          event.preventDefault();
          router.push(link.pathname+link.search+link.hash);
        }} onAuxClick={guardRecovery}
        className={styles.secondary+' w-full min-w-0 [overflow-wrap:anywhere] '+focus+(offline?' cursor-not-allowed':'')}>راجع فهارس أمثلة المحاضرات الأخرى عند الاتصال</a>
      <p id={fieldId+'-recovery-help'} className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا رابط لفهرس المحاضرات السبع، مش بحث في كل الحالات أو نتيجة مؤكدة. عبارة البحث تبقى محلية؛ إذا رجعت مباشرة من الفهرس بزر الرجوع في نفس التبويب نستعيدها ما دام التطبيق مفتوحًا.</p>
      {offline&&<p id={fieldId+'-offline'} className="mt-1 text-sm font-bold leading-6">المتصفح بدون اتصال. القائمة الأصلية في هذه المحاضرة ما زالت أمامك.</p>}
    </div>}
    {matches.length>0&&<ul ref={list} aria-label={'نتائج بحث '+config.name} className="mt-2 grid gap-2 sm:grid-cols-2">
      {matches.map(item=><li key={item.id} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <p id={fieldId+"-group-"+item.id} className="px-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={item.group}/></p>
        <a href={'#'+item.id} data-production-case-result={item.id} data-release-case-result={kind==='release'?item.id:undefined} aria-label={'افتح الحالة: '+item.title} aria-describedby={fieldId+"-group-"+item.id}
          onClick={event=>{if(internalSameTabLink(event)&&window.location.hash!=='#'+item.id)pending.current={from:window.location.href,id:item.id};}}
          className={styles.secondary+' w-full min-w-0 justify-start text-start [overflow-wrap:anywhere]'}><span className="min-w-0"><BidiText text={item.title}/></span></a>
      </li>)}
    </ul>}
    {matches.length>0&&<button type="button" onClick={()=>focusSearch()} className={styles.secondary+' mt-2 '+focus}>ارجع لتعديل البحث</button>}
  </div>;
}
