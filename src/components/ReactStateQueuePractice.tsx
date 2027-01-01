'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { REACT_STATE_QUEUE_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

const action='inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const link='inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

type Counts = { direct: number; queued: number };
type DeliveryTrace = { captured: Counts; before: Counts; after: Counts };

export function ReactStateQueuePractice(){
  const [ready,setReady]=useState(false);
  const [direct,setDirect]=useState(0);
  const [queued,setQueued]=useState(0);
  const [snapshot,setSnapshot]=useState<{direct:number;queued:number}|null>(null);
  const [replaceThen,setReplaceThen]=useState(0);
  const [updateThen,setUpdateThen]=useState(0);
  const [mixedSnapshot,setMixedSnapshot]=useState<{replaceThen:number;updateThen:number}|null>(null);
  const [delayedDirect,setDelayedDirect]=useState(0);
  const [delayedQueued,setDelayedQueued]=useState(0);
  const [capture,setCapture]=useState<Counts|null>(null);
  const pending=useRef<(() => void)|null>(null);
  const pendingTrace=useRef<Pick<DeliveryTrace,'captured'|'before'>|null>(null);
  const [lastTrace,setLastTrace]=useState<DeliveryTrace|null>(null);
  useEffect(()=>setReady(true),[]);
  // Capture the committed React values, not an arithmetic prediction. The
  // trace stays a snapshot when later local actions change the live counters.
  useLayoutEffect(()=>{
    const trace=pendingTrace.current;
    if(!trace)return;
    pendingTrace.current=null;
    setLastTrace({...trace,after:{direct:delayedDirect,queued:delayedQueued}});
  },[delayedDirect,delayedQueued]);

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

  function captureReply(){
    if(pending.current) return;
    setCapture({direct:delayedDirect,queued:delayedQueued});
    pending.current=()=>{
      setDelayedDirect(delayedDirect+1);
      setDelayedQueued(value=>value+1);
    };
  }
  function deliverReply(){
    const callback=pending.current;
    if(!callback||!capture) return;
    pending.current=null;
    pendingTrace.current={captured:capture,before:{direct:delayedDirect,queued:delayedQueued}};
    setCapture(null);
    callback();
  }
  function resetDelayed(){
    pending.current=null;
    pendingTrace.current=null;
    setLastTrace(null);
    setCapture(null);
    setDelayedDirect(0);
    setDelayedQueued(0);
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
    <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary className="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تجربة إضافية: رد مؤجل يحمل لقطة قديمة</summary>
      <p className="mt-2 leading-7">عدادان جديدان مستقلان. احجز دالة رد من لقطة العرض، ثم زد العدادين بمقدار 2، وبعدها وصّل الرد المؤجل. لا مؤقت أو شبكة؛ أنت تختار لحظة تنفيذ الدالة التي التقطت القيم القديمة. بعد التوصيل، قارن أثر آخر رد بالقيم الحية للعدادين.</p>
      <p className="mt-2 text-sm leading-7">التوقع من الصفر: الحجز عند 0 / 0، والزيادة المباشرة تجعل القيم 2 / 2. عند وصول الرد، التعويض من اللقطة القديمة يعطي 1، ودالة التحديث تعطي 3. هذا توقع مكتوب لا نتيجة تشغيل للقارئ.</p>
      {ready&&<div className="no-print mt-3" data-testid="react-delayed-queue">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={action+' aria-disabled:opacity-60'} aria-disabled={capture!==null} onClick={captureReply}>احجز الرد المؤجل</button>
          <button type="button" className={action} onClick={()=>{setDelayedDirect(value=>value+2);setDelayedQueued(value=>value+2);}}>زد العدادين الآن بمقدار 2</button>
          <button type="button" className={action+' aria-disabled:opacity-60'} aria-disabled={capture===null} onClick={deliverReply}>وصّل الرد المؤجل</button>
          <button type="button" className={action} onClick={resetDelayed}>أعد تجربة الرد المؤجل</button>
        </div>
        <div role="status" aria-atomic="true" className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2">
          <p className="sm:col-span-2 text-sm leading-6">{capture?<span>الرد محجوز من لقطة: <bdi dir="ltr">{capture.direct} / {capture.queued}</bdi>.</span>:'لا يوجد رد مؤجل محجوز.'}</p>
          <div className="rounded-lg border border-[var(--border-color)] p-3"><p className="font-bold">تعويض من لقطة قديمة</p><p data-testid="react-delayed-direct" dir="ltr" className="text-2xl font-black">{delayedDirect}</p></div>
          <div className="rounded-lg border border-[var(--border-color)] p-3"><p className="font-bold">دالة تحديث عند التنفيذ</p><p data-testid="react-delayed-queued" dir="ltr" className="text-2xl font-black">{delayedQueued}</p></div>
          {lastTrace&&<div data-testid="react-delayed-last-trace" className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7 sm:col-span-2">
            <p className="font-bold">أثر آخر رد تم توصيله (التعويض / الدالة)</p>
            <dl className="space-y-1">
              <div><dt className="inline">لقطة الحجز: </dt><dd className="inline"><bdi dir="ltr">{lastTrace.captured.direct} / {lastTrace.captured.queued}</bdi></dd></div>
              <div><dt className="inline">قبل التوصيل: </dt><dd className="inline"><bdi dir="ltr">{lastTrace.before.direct} / {lastTrace.before.queued}</bdi></dd></div>
              <div><dt className="inline">بعد التوصيل: </dt><dd className="inline"><bdi dir="ltr">{lastTrace.after.direct} / {lastTrace.after.queued}</bdi></dd></div>
            </dl>
            <p className="mt-1 text-xs text-[var(--text-muted)]">آخر توصيل فقط؛ لا تتغيّر هذه اللقطة مع الزيادات اللاحقة. تُمسح بإعادة التجربة أو تحميل الصفحة.</p>
          </div>}
        </div>
      </div>}
      <p className="mt-2 text-sm leading-7">إعادة التجربة تلغي الدالة المحجوزة محليًا فقط. دالة التحديث تحافظ على الزيادات التي حصلت قبل استدعائها؛ لكنها لا تضمن أن ردًا قديمًا يخص الطلب الحالي أو أن الكتابة آمنة. تحقّق من هوية الطلب إذا كانت العملية تتعلق بنتيجة بحث أو حفظ حقيقي.</p>
    </details>
    <p className="mt-3 text-sm leading-7">سجّل اللقطة قبل النقر والقيمة بعده لكل أسلوب. دالة التحديث لازم تكون نقية؛ لا تضع فيها طلب شبكة أو أثرًا جانبيًا. عداد الواجهة ليس مخزونًا أو كتابة في قاعدة بيانات.</p>
    <a href="#react-state-snapshot-proof" className={'no-print mt-1 '+link}>ارجع للمثال المكتوب</a>
    <a href={'#'+readerExampleIndexEntryId(REACT_STATE_QUEUE_PRACTICE[0])} className={'no-print mt-1 '+link}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
