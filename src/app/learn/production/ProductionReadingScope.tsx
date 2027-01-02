'use client';

import {createContext,useContext,useEffect,useRef,useState,type MouseEvent,type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import {PORTFOLIO_EVIDENCE_ID} from '@/src/lib/productionAnchors';
import styles from './production.module.css';

type ReadingReturn={opened:number[];opener:string};
const configs={
  release:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-release-reference',statusId:'release-reference-status',
    tag:'section',headingId:'release-practice-title',offlineText:'أمثلة القرار والقالب داخل الصفحة متاحان.',
  },
  demo:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-demo-reference',statusId:'demo-reference-status',
    tag:'section',headingId:'three-minute-demo',offlineText:'الأمثلة والمؤقّت داخل الصفحة متاحان.',
  },
  demoTemplate:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-demo-template-reference',statusId:'demo-template-reference-status',
    tag:'details',headingId:'demo-case-study-worksheet',offlineText:'قالب العرض وأمثلته داخل الصفحة متاحان.',
  },
  portfolio:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-portfolio-reference',statusId:'portfolio-reference-status',
    tag:'section',headingId:'portfolio-evidence-title',offlineText:'الأمثلة وقالب أدلة ملف الإنجاز داخل الصفحة متاحان.',
  },
  cleanStart:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-clean-start-reference',statusId:'clean-start-reference-status',
    tag:'section',headingId:'clean-start-title',offlineText:'حالات التشغيل وقالب الدليل داخل الصفحة متاحة.',
  },
  draft:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-draft-reference',statusId:'draft-reference-status',
    tag:'section',headingId:'draft-review-title',offlineText:'أمثلة المراجعة والقالب داخل الصفحة متاحان.',
  },
  incident:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-incident-reference',statusId:'incident-reference-status',
    tag:'section',headingId:'incident-rate-title',offlineText:'أمثلة القراءة والقالب داخل الصفحة متاحان.',
  },
  recoveryClock:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-recovery-clock-reference',statusId:'recovery-clock-reference-status',
    tag:'details',headingId:'incident-restore-clock',offlineText:'حساب التعافي والقالب داخل الصفحة متاحان.',
  },
  recoveryWrite:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-recovery-write-reference',statusId:'recovery-write-reference-status',
    tag:'details',headingId:'incident-restore-new-write',offlineText:'مثال الكتابة والقالب داخل الصفحة متاحان.',
  },
  incidentRunbook:{
    history:createHistoryScopedNavigationReturn<ReadingReturn>(),
    attribute:'data-incident-runbook-reference',statusId:'incident-runbook-reference-status',
    tag:'details',headingId:'incident-runbook-worksheet',offlineText:'سجل المراقبة والقالب داخل الصفحة متاحان.',
  },
} as const;
type ReadingKind=keyof typeof configs;
type ContextValue={
  ready:boolean;
  offline:boolean;
  kind:ReadingKind;
  guard:(event:MouseEvent<HTMLAnchorElement>)=>boolean;
  navigate:(event:MouseEvent<HTMLAnchorElement>,key:string,destination:string)=>void;
};
const ReferenceContext=createContext<ContextValue|null>(null);
function readingDetails(section:HTMLElement|null){
  // Interactive exercise results can add/remove disclosures. Do not address
  // later authored details by indices that include such temporary elements.
  const nested=Array.from(section?.querySelectorAll('details')||[])
    .filter(details=>!details.closest('[data-reading-reference-ignore]'));
  // Recovery worksheets are native root disclosures, not nested sections.
  if(section instanceof HTMLDetailsElement)nested.unshift(section);
  return nested;
}

export function ProductionReadingScope({kind,children}:{kind:ReadingKind;children:ReactNode}){
  const config=configs[kind];
  const [ready,setReady]=useState(false);
  const [offline,setOffline]=useState(false);
  const [restored,setRestored]=useState<(ReadingReturn&{from:string})|null>(null);
  const section=useRef<HTMLElement>(null);
  const router=useRouter();
  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);
    window.addEventListener('offline',sync);
    return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
  },[]);
  useEffect(()=>{
    const from=window.location.href;
    return config.history.takeAfterTraversal(from,previous=>{
      if(!section.current?.isConnected)return;
      if(previous&&window.location.href===from)setRestored({...previous,from});
      setReady(true);
    });
  },[config]);
  useEffect(()=>{
    if(!restored)return;
    const frame=requestAnimationFrame(()=>{
      if(window.location.href===restored.from&&section.current){
        const opened=new Set(restored.opened);
        readingDetails(section.current).forEach((details,index)=>{
          if(opened.has(index))details.open=true;
        });
        // The same destination may be linked from several distinct cases.
        const match=Array.from(section.current.querySelectorAll<HTMLAnchorElement>('a['+config.attribute+']'))
          .filter(link=>link.getAttribute(config.attribute)===restored.opener);
        if(match.length===1)restoreResultFocus(match[0],document.getElementById(window.location.hash.slice(1)));
      }
      setRestored(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[restored,config]);

  function guard(event:MouseEvent<HTMLAnchorElement>){
    if(offline||!navigator.onLine){
      event.preventDefault();
      if(!navigator.onLine)setOffline(true);
      return false;
    }
    return true;
  }
  function navigate(event:MouseEvent<HTMLAnchorElement>,key:string,destination:string){
    if(!guard(event)||!ready||!internalSameTabLink(event))return;
    event.preventDefault();
    const opened=readingDetails(section.current)
      .flatMap((details,index)=>details.open?[index]:[]);
    config.history.remember(window.location.href,{opened,opener:key});
    router.push(destination);
  }

  return <ReferenceContext.Provider value={{ready,offline,kind,guard,navigate}}>
     {config.tag==='details'?
      <details ref={element=>{section.current=element;}} className={`${styles.workshopHelp} ${styles.workedTrace}`}>{children}</details>:
      <section ref={section} id={kind==='portfolio'?PORTFOLIO_EVIDENCE_ID:undefined} tabIndex={kind==='portfolio'?-1:undefined}
        className={kind==='portfolio'?styles.workedTrace+' '+styles.jumpTarget:styles.workedTrace} aria-labelledby={config.headingId}>{children}</section>}
  </ReferenceContext.Provider>;
}

export function ProductionReferenceStatus(){
  const scope=useContext(ReferenceContext);
  const config=configs[scope?.kind??'release'];
  return <p id={config.statusId} className="no-print mt-2 text-xs leading-6" aria-live="polite">
    {scope?.offline?'المتصفح بدون اتصال؛ روابط المراجع تنتظر الاتصال. '+config.offlineText:
      scope?.ready?'روابط المراجع تحتاج اتصالًا. الرجوع بزر المتصفح بعد مرجع'+(scope.kind==='cleanStart'?' داخل المسار':'')+' يعيد فتح الحالات السابقة ويرجعك للرابط نفسه في نفس التصفح، دون حفظ على الجهاز.'+(scope.kind==='draft'?' لا يعيد إجابات المحاكاة أو حالة النسخ.':scope.kind==='demo'?' لا يعيد وقت المؤقّت أو تلميحاته.':scope.kind==='demoTemplate'?' لا يعيد حالة النسخ أو وقت المؤقّت.':(scope.kind==='incidentRunbook'||scope.kind==='portfolio')?' لا يعيد حالة النسخ.':''):'روابط المراجع تحتاج اتصالًا.'}
  </p>;
}

export function ProductionReference({referenceKey,href,className,ariaLabel,children}:{
  referenceKey:string;href:string;className?:string;ariaLabel?:string;children:ReactNode;
}){
  const scope=useContext(ReferenceContext);
  const offline=scope?.offline??false;
  const config=configs[scope?.kind??'release'];
  return <a {...{[config.attribute]:referenceKey}} href={offline?undefined:href}
    className={(className??'')+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}
    role={offline?'link':undefined} tabIndex={offline?0:undefined} aria-disabled={offline||undefined}
    aria-label={ariaLabel} aria-describedby={config.statusId}
    onAuxClick={event=>scope?.guard(event)}
    onClick={event=>scope?.navigate(event,referenceKey,href)}>{children}</a>;
}
