'use client';

import { useEffect,useRef,useState,type MouseEvent } from 'react';
import {useRouter} from 'next/navigation';
import { BidiText } from '@/src/components/BidiText';
import { ReaderExampleDirectoryLink } from './ReaderExampleDirectoryLink';
import { matchReaderExamples,matchReaderQuickFile,type ReaderExampleQuickEntry,type ReaderQuickFile } from '@/src/lib/readerExampleQuickFind';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';

const focus='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const directoryReturn=createHistoryScopedNavigationReturn<{query:string}>();
const action='inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 '+focus;

function focusFinderDestination(target:HTMLElement|null|undefined){
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest',behavior:'instant'});
  // Nearest can align to the viewport's top under the sticky site header.
  // Check actual visibility after the query/layout change, but keep the
  // learner's next focus decision if they already moved somewhere else.
  requestAnimationFrame(()=>{
    if(!target.isConnected||document.activeElement!==target)return;
    const rect=target.getBoundingClientRect();
    const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
    if(rect.top<0||rect.bottom>window.innerHeight||!target.contains(hit)){
      target.scrollIntoView({block:'center',behavior:'instant'});
    }
  });
}

export function ReaderExampleQuickFind({entries,files,courseDirectoryHref}:{entries:readonly ReaderExampleQuickEntry[];files:readonly ReaderQuickFile[];courseDirectoryHref:string}){
  const router=useRouter();
  const [ready,setReady]=useState(false);
  const [query,setQuery]=useState('');
  const [returnQuery,setReturnQuery]=useState<string|null>(null);
  const root=useRef<HTMLDetailsElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const results=useRef<HTMLUListElement>(null);
  const directoryLink=useRef<HTMLAnchorElement>(null);
  const localReturn=useRef<{from:string;to:string;query:string}|null>(null);
  const lastLocalUrl=useRef('');
  useEffect(()=>{
    let frame=0;
    lastLocalUrl.current=window.location.href;
    const cancel=()=>cancelAnimationFrame(frame);
    function trackFragment(event:Event){
      const previous=lastLocalUrl.current;
      const current=window.location.href;
      if(previous===current)return;
      lastLocalUrl.current=current;
      cancel();
      const pending=localReturn.current;
      if(!pending)return;
      if(previous===pending.from&&current===pending.to)return;
      if(previous!==pending.to||current!==pending.from){
        localReturn.current=null;
        return;
      }
      if(event.type!=='popstate')return;
      // Native fragment navigation retains the query, but Chromium returns
      // focus to the original hash heading rather than the clicked result.
      // Allow the browser and the disclosure's fragment alignment to finish.
      frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
        if(window.location.href!==pending.from||localReturn.current!==pending||input.current?.value!==pending.query)return;
        const link=[...results.current?.querySelectorAll<HTMLAnchorElement>('a[href]')??[]].find(candidate=>candidate.href===pending.to);
        if(!link||!root.current)return;
        const restored=document.getElementById(window.location.hash.slice(1));
        const active=document.activeElement;
        if(active!==document.body&&active!==document.documentElement&&active!==restored&&active!==link&&active?.id!=='main-content')return;
        // A result must be visible before it can regain keyboard focus.
        root.current.open=true;
        for(let parent=root.current.parentElement?.closest('details');parent;parent=parent.parentElement?.closest('details'))parent.open=true;
        restoreResultFocus(link,restored);
      });});
    }
    window.addEventListener('popstate',trackFragment);
    window.addEventListener('hashchange',trackFragment);
    window.addEventListener('keydown',cancel,true);
    window.addEventListener('pointerdown',cancel,true);
    window.addEventListener('wheel',cancel,true);
    return()=>{
      cancel();
      window.removeEventListener('popstate',trackFragment);
      window.removeEventListener('hashchange',trackFragment);
      window.removeEventListener('keydown',cancel,true);
      window.removeEventListener('pointerdown',cancel,true);
      window.removeEventListener('wheel',cancel,true);
    };
  },[]);
  function rememberLocalResult(event:MouseEvent<HTMLUListElement>){
    const link=internalSameTabLink(event);
    if(!link||!link.hash||link.pathname!==window.location.pathname||link.search!==window.location.search||link.href===window.location.href)return;
    if(!document.getElementById(link.hash.slice(1)))return;
    lastLocalUrl.current=window.location.href;
    localReturn.current={from:window.location.href,to:link.href,query};
    // Preserve native fragment behavior; never put the query in history.
  }
  useEffect(()=>directoryReturn.takeAfterTraversal(window.location.href,previous=>{
    if(previous){setQuery(previous.query);setReturnQuery(previous.query);}
    setReady(true);
  }),[]);
  useEffect(()=>{
    if(!ready||returnQuery===null||query!==returnQuery)return;
    const frame=requestAnimationFrame(()=>{
      const details=root.current;
      if(details){
        details.open=true;
        for(let parent=details.parentElement?.closest('details');parent;parent=parent.parentElement?.closest('details'))parent.open=true;
        const target=directoryLink.current??results.current?.querySelector<HTMLAnchorElement>('a')??input.current;
        if(target)restoreResultFocus(target,document.getElementById(window.location.hash.slice(1)));
      }
      setReturnQuery(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[ready,returnQuery,query]);
  const matches=matchReaderExamples(query,entries);
  const fileMatch=matchReaderQuickFile(query,files);
  function focusInput(clear=false){
    if(clear)setQuery('');
    focusFinderDestination(input.current);
  }
  return <details ref={root} className="my-2 min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2"
    onKeyDown={event=>{
      // The no-match directory link sits outside the local results region,
      // but participates in the same keyboard loop, even when offline.
      if(event.target!==directoryLink.current||event.defaultPrevented||event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
      if(event.key==='Enter'&&event.repeat){event.preventDefault();return;}
      if(event.key==='Escape'){event.preventDefault();if(!event.repeat)focusInput();}
    }}>
    <summary className={'min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold '+focus}>ابحث ضمن أمثلة هذا الدرس</summary>
    {!ready?<p className="pb-2 text-xs leading-6 text-[var(--text-muted)]">البحث التفاعلي يحتاج JavaScript. القائمة الكاملة موجودة تحت هذا الجزء؛ استخدم بحث المتصفح بالعنوان أو اسم الكود.</p>:<>
      <div role="search" aria-label="بحث محلي في أمثلة الدرس" className="min-w-0 border-t border-[var(--border-color)] py-2"
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
          if(event.key==='Enter'&&event.repeat&&event.target instanceof Element&&event.target.closest('a,button'))event.preventDefault();
          if(event.key==='Escape'&&event.target!==input.current&&!event.repeat){event.preventDefault();focusInput();}
        }}>
        <label htmlFor="reader-example-quick-query" className="block text-sm font-bold">عنوان المثال أو اسم الكود</label>
        <div className="mt-1 flex min-w-0 flex-wrap gap-2">
          <input id="reader-example-quick-query" ref={input} type="search" dir="auto" value={query} maxLength={180} aria-describedby="reader-example-quick-help" aria-keyshortcuts="Enter Escape"
            onChange={event=>setQuery(event.target.value)}
            onKeyDown={event=>{
              if(event.nativeEvent.isComposing||event.nativeEvent.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
              if(event.key==='Enter'){
                event.preventDefault();
                if(!event.repeat)focusFinderDestination(results.current?.querySelector('a')??directoryLink.current);
              }
              if(event.key==='Escape'&&query){event.preventDefault();if(!event.repeat)focusInput(true);}
            }}
            className={'min-h-[44px] min-w-0 grow basis-36 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 text-sm '+focus}/>
          {query&&<button type="button" className={action} onClick={()=>focusInput(true)}>امسح بحث الدرس</button>}
        </div>
        <p id="reader-example-quick-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">بحث بعناوين هذا الدرس وأسماء رؤوس الكود وأسماء ملفات التنزيل الموجودة هنا فقط، مش بكل الشرح. القائمة الأصلية ما بتتغيّر، وعبارة البحث ما بتنحفظ في سجلاتك. زر الرجوع بعد فتح نتيجة محلية يرجّعك لرابطها في نفس البحث. إذا فتحت الفهرس العام ورجعت بزر المتصفح في نفس التبويب، بيظل بحثك المحلي موجودًا ما دام التطبيق نفسه مفتوحًا. <bdi dir="ltr">Enter</bdi> يركّز أول نتيجة، أو رابط الفهرس العام إذا ما لقينا نتيجة محلية، و<bdi dir="ltr">Escape</bdi> يرجع للحقل أو يمسحه. اسم رأس الكود وحده مش رابط تنزيل. إذا طابق الاسم ملفًا محليًا موجودًا، نعرض رابطًا منفصلًا يوصلك لخيار تنزيله فقط.</p>
        <p role="status" className="mt-2 text-sm font-bold leading-6">{query.trim()?(matches.length||fileMatch?<>{fileMatch&&<>ملف تدريبي محلي مطابق. </>}{matches.length>0&&<>نتائج في هذا الدرس: <bdi dir="ltr">{matches.length}</bdi></>}</>:'ما لقينا عنوان أو اسم كود مطابق في هذا الدرس، ولا ملف محلي بهذا الاسم.'):'اكتب كلمة من العنوان أو اسم الكود أو اسم الملف الكامل.'}</p>
        {(matches.length>0||fileMatch)&&<ul ref={results} onClick={rememberLocalResult} aria-label="نتائج بحث الدرس" className="mt-1 grid min-w-0 gap-1 sm:grid-cols-2">
          {fileMatch&&<li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-1">
            <a href={fileMatch.href} className={action+' min-w-0 [overflow-wrap:anywhere]'} aria-label={'اعرض خيار تنزيل الملف المحلي: '+fileMatch.filename} aria-describedby="reader-quick-file-scope">اعرض خيار تنزيل الملف المحلي: <bdi dir="ltr" className="min-w-0 font-mono [overflow-wrap:anywhere]">{fileMatch.filename}</bdi></a>
            <p id="reader-quick-file-scope" className="px-2 pb-1 text-xs leading-6 text-[var(--text-muted)]">داخل هذا الدرس المفتوح؛ لا يبدأ تنزيل أو تشغيل بمجرد فتح الرابط.</p>
          </li>}
          {matches.map(entry=><li key={entry.id} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-1">
            <a href={'#'+entry.id} className={action+' min-w-0 [overflow-wrap:anywhere]'} aria-describedby={entry.codeNames.length?'reader-quick-code-'+entry.id:undefined}><BidiText text={'افتح المثال: '+entry.label}/></a>
            {entry.codeNames.length>0&&<p id={'reader-quick-code-'+entry.id} className="px-2 pb-1 text-xs leading-6 text-[var(--text-muted)]">اسم في رأس الكود (ليس رابط تنزيل): {entry.codeNames.map(name=><bdi key={name} dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{name}</bdi>)}</p>}
          </li>)}
        </ul>}
      </div>
      {query.trim()&&matches.length===0&&!fileMatch&&<ReaderExampleDirectoryLink scope="course" href={courseDirectoryHref} linkRef={directoryLink} onOpen={event=>{
        const link=internalSameTabLink(event);
        if(!link)return;
        directoryReturn.remember(window.location.href,{query});
        event.preventDefault();
        // The directory is online-only. A client-side same-tab navigation
        // keeps a single in-memory return; never put the phrase in the URL.
        router.push(link.pathname+link.search+link.hash);
      }}/> }
      </>}
  </details>;
}
