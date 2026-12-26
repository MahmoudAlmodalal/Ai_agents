'use client';

import {useEffect,useRef,useState} from 'react';
import {BidiText} from '@/src/components/BidiText';
import {searchReleaseCases,type ReleaseCaseSearchEntry} from '@/src/lib/releaseCaseSearch';
import {internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import {RELEASE_CASE_INDEX_ID} from '@/src/lib/productionAnchors';
import styles from './production.module.css';

const focus='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function ReleaseCaseFinder(){
  const [entries,setEntries]=useState<ReleaseCaseSearchEntry[]|null>(null);
  const [query,setQuery]=useState('');
  const input=useRef<HTMLInputElement>(null);
  const list=useRef<HTMLUListElement>(null);
  const pending=useRef<{from:string,id:string}|null>(null);
  useEffect(()=>{
    // Read only the existing native index and its uniquely identified SUMMARY
    // targets. Never infer a case from its body or invent a fragment.
    const nav=document.querySelector('nav[aria-labelledby="'+RELEASE_CASE_INDEX_ID+'"]');
    const cases=Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a[href^="#release-"]')??[]).flatMap(link=>{
      const href=link.getAttribute('href')??'';
      const match=/^#(release-[a-z0-9-]+)$/.exec(href);
      if(!match||link.id!=='release-index-link-'+match[1])return [];
      const [_,id]=match;
      const found=document.querySelectorAll('#'+id);
      if(found.length!==1||found[0].tagName!=='SUMMARY'||!found[0].closest('details'))return [];
      const label=link.textContent?.trim()??'';
      const title=found[0].textContent?.replace(/\s+/g,' ').trim()??'';
      const group=link.closest('section')?.querySelector('h4')?.textContent?.trim()??'';
      return label&&title&&group?[{id,label,title,group}]:[];
    });
    setEntries(cases.filter(item=>cases.filter(other=>other.id===item.id).length===1));
    let frame=0;
    function onPop(){
      const previous=pending.current;
      if(previous?.from!==window.location.href)return;
      pending.current=null;
      window.cancelAnimationFrame(frame);
      frame=window.requestAnimationFrame(()=>{
        const link=Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a[data-release-case-result]')??[]).find(anchor=>anchor.dataset.releaseCaseResult===previous.id);
        if(link)restoreResultFocus(link,document.getElementById(window.location.hash.slice(1)));
      });
    }
    window.addEventListener('popstate',onPop);
    return()=>{window.cancelAnimationFrame(frame);window.removeEventListener('popstate',onPop);};
  },[]);
  function focusSearch(clear=false){
    if(clear){pending.current=null;setQuery('');}
    input.current?.focus({preventScroll:true});
    input.current?.scrollIntoView({behavior:'instant',block:'center'});
  }
  if(entries===null)return <p className="no-print text-sm leading-6 text-[var(--text-muted)]">فهرس الحالات الكامل متاح بالأسفل بدون JavaScript؛ استخدم بحث المتصفح باسم الحالة أو المجموعة.</p>;
  const matches=searchReleaseCases(query,entries);
  return <div role="search" aria-label="بحث أمثلة قرار الإصدار" className="no-print my-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"
    onKeyDown={event=>{
      if(event.nativeEvent.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!(event.target instanceof Element))return;
      if(event.key==='Enter'&&event.repeat&&event.target.closest('a,button'))event.preventDefault();
      if(event.key==='Escape'&&event.target!==input.current&&!event.repeat){event.preventDefault();focusSearch();}
    }}>
    <label htmlFor="release-case-query" className="block text-sm font-black">ابحث في أمثلة قرار الإصدار</label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input ref={input} id="release-case-query" type="search" dir="auto" value={query} aria-describedby="release-case-query-help" aria-keyshortcuts="Enter Escape"
        placeholder="مثال: CSV أو التزامن"
        onChange={event=>{pending.current=null;setQuery(event.target.value);}}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
          if(event.key==='Enter'){event.preventDefault();if(!event.repeat){const first=list.current?.querySelector('a');first?.focus({preventScroll:true});first?.scrollIntoView({behavior:'instant',block:'center'});}}
          if(event.key==='Escape'&&query){event.preventDefault();if(!event.repeat)focusSearch(true);}
        }}
        className={'min-h-[44px] min-w-0 grow basis-32 rounded-md border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm '+focus}/>
      {query&&<button type="button" onClick={()=>focusSearch(true)} className={styles.secondary+' '+focus}>امسح البحث</button>}
    </div>
    <p id="release-case-query-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">البحث في أسماء الحالات وعناوينها ومجموعاتها، مش نص الإجابات أو سجلات مشروعك. <bdi dir="ltr">Enter</bdi> يحدد أول نتيجة؛ اضغط مرة ثانية لفتحها. <bdi dir="ltr">Escape</bdi> يرجع للحقل ثم يمسحه من داخله. القائمة الكاملة بالأسفل لا تتغير.</p>
    <p role="status" className="mt-1 text-sm font-bold leading-6">{!query.trim()?'':matches.length?<>{'حالات مطابقة: '}<bdi dir="ltr">{matches.length}</bdi></>:'ما لقينا حالة مطابقة. جرّب كلمة من عنوان الحالة أو اسم المجموعة.'}</p>
    {matches.length>0&&<ul ref={list} aria-label="نتائج بحث قرار الإصدار" className="mt-2 grid gap-2 sm:grid-cols-2">
      {matches.map(item=><li key={item.id} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <p className="px-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={item.group}/></p>
        <a href={'#'+item.id} data-release-case-result={item.id} aria-label={'افتح الحالة: '+item.title}
          onClick={event=>{if(internalSameTabLink(event)&&window.location.hash!=='#'+item.id)pending.current={from:window.location.href,id:item.id};}}
          className={styles.secondary+' w-full min-w-0 justify-start text-start [overflow-wrap:anywhere]'}><span className="min-w-0"><BidiText text={item.title}/></span></a>
      </li>)}
    </ul>}
    {matches.length>0&&<button type="button" onClick={()=>focusSearch()} className={styles.secondary+' mt-2 '+focus}>ارجع لتعديل البحث</button>}
  </div>;
}
