'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { REACT_SUBSCRIPTION_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

const action='inline-flex min-h-[44px] min-w-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:text-[var(--text-muted)]';
const link='inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2';
type Group='A'|'B';
type Props={group:Group,target:EventTarget,append:(event:string)=>void,hold:()=>Promise<void>,publish:(group:Group)=>void};

function Subscription({group,target,append,hold,publish}:Props){
  useEffect(()=>{
    const controller=new AbortController();
    function onRefresh(){
      append('EVENT '+group);
      if(group==='B'){publish('B');return;}
      void hold().then(()=>{
        append('COMPLETE A');
        if(controller.signal.aborted){append('IGNORED A');return;}
        publish('A');
      });
    }
    target.addEventListener('refresh',onRefresh,{signal:controller.signal});
    append('SETUP '+group);
    return ()=>{
      controller.abort();
      target.removeEventListener('refresh',onRefresh);
      append('CLEANUP '+group);
    };
  },[group,target,append,hold,publish]);
  return null;
}

function Trial(){
  const [target]=useState(()=>new EventTarget());
  const [group,setGroup]=useState<Group|null>(null);
  const [trace,setTrace]=useState<string[]>([]);
  const [display,setDisplay]=useState<Group|null>(null);
  const release=useRef<null|(()=>void)>(null);
  const [pending,setPending]=useState(false);
  const append=useCallback((event:string)=>setTrace(previous=>[...previous,event]),[]);
  const hold=useCallback(()=>{
    setPending(true);
    return new Promise<void>(resolve=>{release.current=resolve;});
  },[]);
  useEffect(()=>()=>{release.current?.();release.current=null;},[]);
  const has=(event:string)=>trace.includes(event);
  const emit=()=>target.dispatchEvent(new Event('refresh'));
  const buttons=[
    {label:'ابدأ اشتراك A',allowed:group===null&&!has('SETUP A'),run:()=>setGroup('A')},
    {label:'أرسل حدث A المعلّق',allowed:group==='A'&&has('SETUP A')&&!has('EVENT A'),run:emit},
    {label:'بدّل إلى B',allowed:group==='A'&&pending,run:()=>setGroup('B')},
    {label:'أرسل حدث B',allowed:group==='B'&&has('CLEANUP A')&&has('SETUP B')&&!has('EVENT B'),run:emit},
    {label:'حرّر عمل A المتأخر',allowed:group==='B'&&display==='B'&&pending,run:()=>{
      const finish=release.current;release.current=null;setPending(false);finish?.();
    }},
    {label:'أزل المكوّن B',allowed:group==='B'&&has('COMPLETE A')&&has('IGNORED A'),run:()=>setGroup(null)},
    {label:'أرسل حدثًا بعد الإزالة',allowed:group===null&&has('CLEANUP B')&&!has('DISPATCH AFTER UNMOUNT'),run:()=>{append('DISPATCH AFTER UNMOUNT');emit();}},
  ];
  return <>
    {group&&<Subscription group={group} target={target} append={append} hold={hold} publish={setDisplay}/>}
    <div className="flex flex-wrap gap-2">{buttons.map(item=>
      <button key={item.label} type="button" className={action} aria-disabled={!item.allowed} onClick={()=>{if(item.allowed)item.run();}}>{item.label}</button>
    )}</div>
    <div role="status" aria-live="polite" aria-atomic="true" className="mt-3 min-w-0 rounded-lg border border-[var(--border-color)] p-3 leading-7">
      <p>المجموعة المعروضة: <bdi data-testid="subscription-group" dir="ltr">{group??'—'}</bdi></p>
      <p>آخر نتيجة منشورة في التجربة: <bdi data-testid="subscription-display" dir="ltr">{display??'—'}</bdi></p>
      <p>{pending?'عمل A معلّق.':'لا عمل A معلّق.'}</p>
      <p className="font-bold">الأحداث المرصودة:</p>
      {trace.length===0?<p>لم يبدأ الاشتراك بعد.</p>:<ol className="list-decimal ps-6 space-y-1">{trace.map((event,index)=><li key={index}><bdi dir="ltr" data-subscription-event className="font-mono text-sm [overflow-wrap:anywhere]">{event}</bdi></li>)}</ol>}
    </div>
  </>;
}

export function ReactSubscriptionPractice(){
  const [ready,setReady]=useState(false);
  const [epoch,setEpoch]=useState(0);
  useEffect(()=>setReady(true),[]);
  return <section aria-labelledby={REACT_SUBSCRIPTION_PRACTICE[0]} className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">تمرين تفاعلي · دورة useEffect فعلية بحدث محلي</p>
    <h2 id={REACT_SUBSCRIPTION_PRACTICE[0]} tabIndex={-1} className="scroll-mt-28 mt-1 text-lg font-black">{REACT_SUBSCRIPTION_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">ابدأ بالمجموعة A وأرسل حدثًا ينتظر Promise. بدّل إلى B ثم أرسل حدثًا. حرّر عمل A بعد ظهور B. بعد إزالة B، جرّب حدثًا آخر. التسجيل ودالة التنظيف من useEffect الحقيقي؛ لا طلب شبكة أو حفظ.</p>
    <p className="mt-2 text-sm leading-7">التوقع في تشغيل الإنتاج: CLEANUP A قبل SETUP B، ثم EVENT B وحده، وعند حسم A نرى COMPLETE A وIGNORED A ويبقى العرض B. بعد CLEANUP B لا حدث جديد من الاشتراك. هاي توقعات مكتوبة وليست تشغيلًا مرصودًا قبل استخدام الأزرار. وضع التطوير قد يعيد setup والتنظيف للفحص.</p>
    {!ready&&<p className="mt-2 text-sm">التفاعل يحتاج JavaScript؛ التوقع متاح بدون تشغيل.</p>}
    {ready&&<div className="no-print mt-3">
      <Trial key={epoch}/>
      <button type="button" className={action+' mt-3'} onClick={()=>setEpoch(value=>value+1)}>أعد تجربة الاشتراك من البداية</button>
    </div>}
    <p className="mt-3 text-sm leading-7">قبل نشر النتيجة نختبر إشارة الدورة السابقة، حتى لو أكمل العمل؛ التنظيف لا يوقف Promise نفسها ولا يثبت إلغاء API. هذه النتائج محلية ومؤقتة وليست تقدمًا أو حفظًا للطالب.</p>
    <a href="#react-listener-cleanup-proof" className={link}>ارجع لمختبر تنظيف الاشتراك المكتوب</a>
    <a href={'#'+readerExampleIndexEntryId(REACT_SUBSCRIPTION_PRACTICE[0])} className={link}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
