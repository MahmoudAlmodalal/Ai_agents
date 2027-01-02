'use client';

import {createContext,useContext,useEffect,useRef,useState,type MouseEvent,type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import styles from './production.module.css';

type ReadingReturn={opened:number[];opener:string};
const releaseReturn=createHistoryScopedNavigationReturn<ReadingReturn>();
const statusId='release-reference-status';
type ContextValue={
  ready:boolean;
  offline:boolean;
  guard:(event:MouseEvent<HTMLAnchorElement>)=>boolean;
  navigate:(event:MouseEvent<HTMLAnchorElement>,key:string,destination:string)=>void;
};
const ReferenceContext=createContext<ContextValue|null>(null);

export function ReleaseReadingScope({children}:{children:ReactNode}){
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
    return releaseReturn.takeAfterTraversal(from,previous=>{
      if(!section.current?.isConnected)return;
      if(previous&&window.location.href===from)setRestored({...previous,from});
      setReady(true);
    });
  },[]);
  useEffect(()=>{
    if(!restored)return;
    const frame=requestAnimationFrame(()=>{
      if(window.location.href===restored.from&&section.current){
        const opened=new Set(restored.opened);
        section.current.querySelectorAll('details').forEach((details,index)=>{
          if(opened.has(index))details.open=true;
        });
        // The same destination may be linked from several distinct cases.
        const match=Array.from(section.current.querySelectorAll<HTMLAnchorElement>('a[data-release-reference]'))
          .filter(link=>link.dataset.releaseReference===restored.opener);
        if(match.length===1)restoreResultFocus(match[0],document.getElementById(window.location.hash.slice(1)));
      }
      setRestored(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[restored]);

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
    const opened=Array.from(section.current?.querySelectorAll('details')||[])
      .flatMap((details,index)=>details.open?[index]:[]);
    releaseReturn.remember(window.location.href,{opened,opener:key});
    router.push(destination);
  }

  return <ReferenceContext.Provider value={{ready,offline,guard,navigate}}>
    <section ref={section} className={styles.workedTrace} aria-labelledby="release-practice-title">{children}</section>
  </ReferenceContext.Provider>;
}

export function ReleaseReferenceStatus(){
  const scope=useContext(ReferenceContext);
  return <p id={statusId} className="no-print mt-2 text-xs leading-6" aria-live="polite">
    {scope?.offline?'المتصفح بدون اتصال؛ روابط المراجع تنتظر الاتصال. أمثلة القرار والقالب داخل الصفحة متاحان.':
      scope?.ready?'روابط المراجع تحتاج اتصالًا. الرجوع بزر المتصفح بعد مرجع يعيد فتح الحالات السابقة ويرجعك للرابط نفسه في نفس التصفح، دون حفظ على الجهاز.':'روابط المراجع تحتاج اتصالًا.'}
  </p>;
}

export function ReleaseReference({referenceKey,href,className,children}:{
  referenceKey:string;href:string;className?:string;children:ReactNode;
}){
  const scope=useContext(ReferenceContext);
  const offline=scope?.offline??false;
  return <a data-release-reference={referenceKey} href={offline?undefined:href}
    className={(className??'')+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}
    role={offline?'link':undefined} tabIndex={offline?0:undefined} aria-disabled={offline||undefined}
    aria-describedby={statusId}
    onAuxClick={event=>scope?.guard(event)}
    onClick={event=>scope?.navigate(event,referenceKey,href)}>{children}</a>;
}
