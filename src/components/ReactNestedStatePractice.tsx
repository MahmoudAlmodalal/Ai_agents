'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import { REACT_NESTED_STATE_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

type Row = { id: string; details: { note: string; quantity: number } };

function fixture(): Row[] {
  return [
    { id: 'R-A', details: { note: 'first', quantity: 1 } },
    { id: 'R-B', details: { note: 'second', quantity: 2 } },
  ];
}

// The purposely bad update only mutates a fresh, isolated fixture, never
// previous React state, course data, or anything outside this demonstration.
function observe(shallow: boolean) {
  const previous = fixture();
  const before = JSON.stringify(previous);
  const previousNote = previous[1].details.note;
  const next = previous.map(row => {
    if (row.id !== 'R-B') return row;
    if (!shallow) return { ...row, details: { ...row.details, note: 'updated' } };
    const copied = { ...row };
    copied.details.note = 'updated';
    return copied;
  });
  return {
    previousNote,
    rereadNote: previous[1].details.note,
    nextNote: next[1].details.note,
    quantity: next[1].details.quantity,
    untouchedA: previous[0] === next[0],
    sharedDetails: previous[1].details === next[1].details,
    preserved: JSON.stringify(previous) === before,
  };
}

type Observation = ReturnType<typeof observe>;
type NestedResult={shallow:Observation;isolated:Observation};
const relatedPath='/learn/typescript-types#ts-readonly-snapshot-proof';
const nestedReturn=createHistoryScopedNavigationReturn<{observations:NestedResult|null}>();

const action='inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const link='inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function ObservationCard({title,result,id}:{title:string;result:Observation;id:string}){
  const rows=[
    ['ملاحظة B قبل التعديل',result.previousNote],
    ['إعادة قراءة اللقطة القديمة',result.rereadNote],
    ['ملاحظة B في القائمة الجديدة',result.nextNote],
    ['كمية B في القائمة الجديدة',result.quantity],
    ['هل بقي نفس مرجع A؟',result.untouchedA?'نعم':'لا'],
    ['هل تفاصيل B مشتركة؟',result.sharedDetails?'نعم':'لا'],
    ['هل بقيت قيم اللقطة القديمة؟',result.preserved?'نعم':'لا'],
  ] as const;
  return <article data-testid={id} aria-label={title} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
    <h3 className="font-bold">{title}</h3>
    <dl className="mt-2 space-y-2 text-sm leading-6">
      {rows.map(([label,value],index)=><div key={label} className="border-t border-[var(--border-color)] pt-1"><dt>{label}</dt><dd className="font-bold text-[var(--text-main)]" dir={index<4?'ltr':'rtl'}>{value}</dd></div>)}
    </dl>
  </article>;
}

export function ReactNestedStatePractice(){
  const [ready,setReady]=useState(false);
  const [observations,setObservations]=useState<NestedResult|null>(null);
  const [offline,setOffline]=useState(false);
  const [returnFrom,setReturnFrom]=useState<string|null>(null);
  const related=useRef<HTMLAnchorElement>(null);
  const router=useRouter();
  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);window.addEventListener('offline',sync);
    return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
  },[]);
  useEffect(()=>{
    const from=window.location.href;
    return nestedReturn.takeAfterTraversal(from,previous=>{
      if(!related.current?.isConnected)return;
      if(previous&&window.location.href===from){
        setObservations(previous.observations);
        setReturnFrom(from);
      }
      setReady(true);
    });
  },[]);
  useEffect(()=>{
    if(!returnFrom)return;
    const frame=requestAnimationFrame(()=>{
      if(window.location.href===returnFrom&&related.current?.isConnected)
        restoreResultFocus(related.current,document.getElementById(window.location.hash.slice(1)));
      setReturnFrom(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[returnFrom]);
  return <section aria-labelledby={REACT_NESTED_STATE_PRACTICE[0]} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">تمرين تفاعلي · كائنات JavaScript فعلية</p>
    <h2 id={REACT_NESTED_STATE_PRACTICE[0]} tabIndex={-1} className="mt-1 scroll-mt-28 text-lg font-black">{REACT_NESTED_STATE_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">نبدأ بنسختين منفصلتين من بيانات التدريب؛ في كل وحدة ملاحظة الطلب B هي <bdi dir="ltr">second</bdi> والكمية 2. بدنا نعدّل الملاحظة إلى <bdi dir="ltr">updated</bdi> بدون تغيير اللقطة السابقة. توقّع نتيجة الأسلوبين قبل التشغيل.</p>
    {!ready&&<p className="mt-2 text-sm leading-6">التفاعل يحتاج JavaScript. المتوقع: النسخ السطحي يغيّر الملاحظة القديمة، ونسخ مسار التغيير يحافظ عليها. هذه توقعات، مش تشغيلًا مرصودًا.</p>}
    {ready&&<div className="no-print mt-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} onClick={()=>{setReturnFrom(null);setObservations({shallow:observe(true),isolated:observe(false)});}}>شغّل المقارنتين من نفس البداية</button>
        <button type="button" className={action} onClick={()=>{setReturnFrom(null);setObservations(null);}}>امسح نتيجة التجربة</button>
      </div>
      <p role="status" className="mt-2 text-sm leading-6">{observations?'اكتمل تشغيل المقارنتين؛ القيم أدناه من هذه المحاولة المحلية.':'لم تشغّل المقارنة بعد.'}</p>
      {observations&&<div className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2">
        <ObservationCard title="نسخ سطحي (خطأ مقصود)" id="react-nested-shallow" result={observations.shallow}/>
        <ObservationCard title="نسخ مسار التغيير" id="react-nested-isolated" result={observations.isolated}/>
      </div>}
    </div>}
    <p className="mt-3 text-sm leading-7">الواجهة تعرض ناتج فحص الكائنات الفعلية؛ لا تقيس عدد مرات عرض React ولا تغيّر بيانات مشروعك أو تحفظ شيئًا. لا تستخدم التعديل السطحي الخاطئ مع حالة React. افحص مكوّنك بعد اختيار دالة التحديث الصحيحة.</p>
    <a href="#react-nested-state-proof" className={'no-print mt-1 '+link}>ارجع للمثال المكتوب</a>
    <a ref={related} href={offline?undefined:relatedPath} role={offline?'link':undefined} tabIndex={offline?0:undefined}
      aria-disabled={offline||undefined} aria-describedby="react-nested-related-scope"
      className={'no-print mt-1 '+link+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}
      onAuxClick={event=>{if(offline||!navigator.onLine)event.preventDefault();}}
      onClick={event=>{
        if(offline||!navigator.onLine){event.preventDefault();return;}
        if(internalSameTabLink(event)){
          event.preventDefault();
          nestedReturn.remember(window.location.href,{observations});
          router.push(relatedPath);
        }
      }}>شوف الفرق بين readonly واللقطة المستقلة</a>
    <p id="react-nested-related-scope" className="no-print mt-1 text-xs leading-6 text-[var(--text-muted)]" aria-live="polite">{offline?'المتصفح بلا اتصال؛ المرجع ينتظر الاتصال. المقارنة والمثال المكتوب متاحان هنا.':'يفتح درسًا آخر يحتاج اتصالًا. زر الرجوع بالمتصفح يعيد نتيجة هذه المحاولة المحلية إن بقيت في نفس التصفح؛ فتح الدرس من جديد أو تحديث الصفحة يبدأ دون نتيجة.'}</p>
    <a href={'#'+readerExampleIndexEntryId(REACT_NESTED_STATE_PRACTICE[0])} className={'no-print mt-1 '+link}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
