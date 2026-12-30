'use client';

import { useEffect, useState } from 'react';
import { REACT_STATE_QUEUE_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

const action='inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const link='inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function ReactStateQueuePractice(){
  const [ready,setReady]=useState(false);
  const [direct,setDirect]=useState(0);
  const [queued,setQueued]=useState(0);
  const [snapshot,setSnapshot]=useState<{direct:number;queued:number}|null>(null);
  const [replaceThen,setReplaceThen]=useState(0);
  const [updateThen,setUpdateThen]=useState(0);
  const [mixedSnapshot,setMixedSnapshot]=useState<{replaceThen:number;updateThen:number}|null>(null);
  useEffect(()=>setReady(true),[]);

  function addTwo(){
    setSnapshot({direct,queued});
    // Two replacement requests based on the same render snapshot.
    setDirect(direct+1);
    setDirect(direct+1);
    // Two pure updaters are applied to the pending value in order.
    setQueued(value=>value+1);
    setQueued(value=>value+1);
  }

  function addMixed(){
    setMixedSnapshot({replaceThen,updateThen});
    setReplaceThen(replaceThen+1);
    setReplaceThen(value=>value+1);
    setUpdateThen(value=>value+1);
    setUpdateThen(updateThen+1);
  }

  return <section aria-labelledby={REACT_STATE_QUEUE_PRACTICE[0]} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">تمرين تفاعلي · حالة React فعلية ببيانات تدريبية</p>
    <h2 id={REACT_STATE_QUEUE_PRACTICE[0]} tabIndex={-1} className="mt-1 scroll-mt-28 text-lg font-black">{REACT_STATE_QUEUE_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">كل نقرة تطلب زيادتين لكل عداد في معالج الحدث نفسه. توقّع النتيجة ثم قارن القيم الظاهرة. لا يوجد API أو تخزين أو طلب استعارة.</p>
    {!ready&&<p className="mt-2 text-sm leading-6">التفاعل يحتاج JavaScript. التوقع من الصفر: التعويض بالقيمة 1، والتحديث بدالة 2. هاي نتيجة متوقعة، مش تشغيلًا مرصودًا.</p>}
    {ready&&<div className="no-print mt-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} onClick={addTwo}>اطلب زيادتين للعدادين</button>
        <button type="button" className={action} onClick={()=>{setDirect(0);setQueued(0);setSnapshot(null);}}>أعد العدادين للصفر</button>
      </div>
      <div role="status" aria-atomic="true" className="mt-3 grid gap-2 sm:grid-cols-2">
        <p className="sm:col-span-2 text-sm leading-6">{snapshot?<span>لقطة القيم في آخر حدث: <bdi dir="ltr">{snapshot.direct} / {snapshot.queued}</bdi> (بالترتيب: التعويض / الدالة).</span>:'لم تطلب زيادة بعد.'}</p>
        <div className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <p className="text-sm font-bold">تعويض مرتين بنفس اللقطة</p>
          <p className="font-mono text-xs leading-6" dir="ltr">setDirect(direct + 1) × 2</p>
          <p data-testid="react-direct-count" dir="ltr" className="text-2xl font-black">{direct}</p>
        </div>
        <div className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <p className="text-sm font-bold">تحديث مرتين بدالة</p>
          <p className="font-mono text-xs leading-6" dir="ltr">setQueued(v =&gt; v + 1) × 2</p>
          <p data-testid="react-queued-count" dir="ltr" className="text-2xl font-black">{queued}</p>
        </div>
      </div>
    </div>}
    <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary className="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تجربة إضافية: بدّل ترتيب التعويض والدالة</summary>
      <p className="mt-2 leading-7">عدادان مستقلان عن المقارنة الأولى. في الأول نطلب التعويض من لقطة العرض ثم دالة زيادة، وفي الثاني نطلب الدالة ثم التعويض من لقطة العرض نفسها. توقّع أي عداد سيزيد بمقدار 2 وأيهما بمقدار 1.</p>
      {!ready&&<p className="mt-2 text-sm leading-6">التوقع من الصفر: التعويض ثم الدالة 2، والدالة ثم التعويض 1. هاي نتيجة متوقعة، مش تشغيلًا مرصودًا.</p>}
      {ready&&<div className="no-print mt-3" data-testid="react-mixed-queue">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={action} onClick={addMixed}>شغّل الترتيبين</button>
          <button type="button" className={action} onClick={()=>{setReplaceThen(0);setUpdateThen(0);setMixedSnapshot(null);}}>أعد عدادي الترتيب فقط للصفر</button>
        </div>
        <div role="status" aria-atomic="true" className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2">
          <p className="sm:col-span-2 text-sm leading-6">{mixedSnapshot?<span>لقطة الحدث: <bdi dir="ltr">{mixedSnapshot.replaceThen} / {mixedSnapshot.updateThen}</bdi> (التعويض أولًا / الدالة أولًا).</span>:'لم تشغّل الترتيبين بعد.'}</p>
          <div className="min-w-0 rounded-lg border border-[var(--border-color)] p-3">
            <p className="font-bold">التعويض ثم الدالة</p>
            <p className="font-mono text-xs leading-6 [overflow-wrap:anywhere]" dir="ltr">setA(a + 1); setA(v =&gt; v + 1);</p>
            <p data-testid="react-replace-then-count" dir="ltr" className="text-2xl font-black">{replaceThen}</p>
          </div>
          <div className="min-w-0 rounded-lg border border-[var(--border-color)] p-3">
            <p className="font-bold">الدالة ثم التعويض</p>
            <p className="font-mono text-xs leading-6 [overflow-wrap:anywhere]" dir="ltr">setB(v =&gt; v + 1); setB(b + 1);</p>
            <p data-testid="react-update-then-count" dir="ltr" className="text-2xl font-black">{updateThen}</p>
          </div>
        </div>
      </div>}
      <p className="mt-2 text-sm leading-7">دالة التحديث تُطبّق على القيمة المعلّقة، لكن طلب التعويض اللاحق يستبدلها بالقيمة المحسوبة من لقطة العرض. القيم الوسيطة شرح لطابور التحديث، مش لقطات عرض مثبتة. لا حفظ؛ إعادة تحميل الصفحة تبدأ تجربة جديدة.</p>
    </details>
    <p className="mt-3 text-sm leading-7">سجّل اللقطة قبل النقر والقيمة بعده لكل أسلوب. دالة التحديث لازم تكون نقية؛ لا تضع فيها طلب شبكة أو أثرًا جانبيًا. عداد الواجهة ليس مخزونًا أو كتابة في قاعدة بيانات.</p>
    <a href="#react-state-snapshot-proof" className={'no-print mt-1 '+link}>ارجع للمثال المكتوب</a>
    <a href={'#'+readerExampleIndexEntryId(REACT_STATE_QUEUE_PRACTICE[0])} className={'no-print mt-1 '+link}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
