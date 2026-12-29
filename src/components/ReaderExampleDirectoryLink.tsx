'use client';

import {useEffect,useId,useState,type MouseEvent,type Ref} from 'react';

/** The site directory is not part of an individual saved lesson. Keep a
 * native, labelled link before hydration, and pause only that destination
 * on an observed offline signal without displacing keyboard focus. */
export function ReaderExampleDirectoryLink({href,scope='topic',linkRef,onOpen}:{href:string;scope?:'topic'|'course';linkRef?:Ref<HTMLAnchorElement>;onOpen?:(event:MouseEvent<HTMLAnchorElement>)=>void}){
  const [offline,setOffline]=useState(false);
  const description=useId();
  const connection=useId();
  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);
    window.addEventListener('offline',sync);
    return()=>{
      window.removeEventListener('online',sync);
      window.removeEventListener('offline',sync);
    };
  },[]);
  function guard(event:MouseEvent<HTMLAnchorElement>){
    const disconnected=!navigator.onLine;
    if(offline||disconnected){
      event.preventDefault();
      if(disconnected)setOffline(true);
      return false;
    }
    return true;
  }
  const all=scope==='course';
  return <aside data-reader-example-directory="true" data-directory-scope={scope} aria-label={all?'البحث في جميع أمثلة المسار على الموقع':'فهرس أمثلة المسار على الموقع'} className="no-print my-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
    <a ref={linkRef} aria-keyshortcuts={all?'Escape':undefined} href={offline?undefined:href} role={offline?'link':undefined} tabIndex={offline?0:undefined} aria-disabled={offline||undefined}
      aria-describedby={offline?description+' '+connection:description}
      onClick={event=>{if(guard(event))onOpen?.(event);}} onAuxClick={guard}
      className={'inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-md px-2 py-1.5 text-sm font-bold [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] '+(offline?'cursor-not-allowed text-[var(--text-muted)]':'text-[var(--primary)] underline underline-offset-4')}>
      {all?'ابحث في جميع أمثلة المسار عند الاتصال':'افتح مجموعة هذا الموضوع في فهرس أمثلة الموقع عند الاتصال'}
    </a>
    <p id={description} className="px-2 text-xs leading-6 text-[var(--text-muted)]">هذا فهرس الموقع الحالي ويحتاج اتصالًا بالإنترنت. {all&&'اكتب اسم المثال هناك؛ عبارة البحث الحالية لا تنتقل في الرابط ولا تُحفظ في سجلاتك. '}حفظ الدرس وحده ما بحفظ الفهرس العام؛ القائمة المحلية هنا تظل مرجع نسختك. إذا فكّيت حزمة تضم الفهرس، افتح <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>resources/examples.html</code></bdi> منها بدلًا من الموقع.</p>
    {offline&&<p id={connection} role="status" className="mt-1 px-2 text-xs leading-6 font-bold text-[var(--text-muted)]">المتصفح بدون اتصال. استخدم روابط أمثلة هذا الدرس بالأعلى حتى يرجع الاتصال.</p>}
  </aside>;
}
