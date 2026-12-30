'use client';

import { useEffect, useRef, useState } from 'react';
import { runCancelRetryTraining, type Attempt, type CompletionSnapshot } from '@/src/lib/cancelRetryTraining';
import styles from './production.module.css';

const preparation = (preparing: boolean) => preparing ? 'جاري التجهيز' : 'جاهز';
function Requests({ ids }: { ids: readonly Attempt[] }) {
  return <><bdi dir="ltr">{ids.length}</bdi> {ids.length ? <>· <bdi dir="ltr">{ids.join(', ')}</bdi></> : '· لا طلب'}</>;
}

function Trace({ title, trace }: { title: string; trace: CompletionSnapshot[] }) {
  return <div className="min-w-0">
    <h4 className="font-bold">{title}</h4>
    {trace.length === 0 ? <p>قبل وصول الردود: جاري تجهيز <bdi>B</bdi>، ولا طلب تنزيل.</p> :
      <ol className="space-y-3" aria-label={title}>
        {trace.map((step, index) => <li key={step.completed} className="border-t border-[var(--line)] pt-2">
          <p className="font-bold">الخطوة {index + 1}: اكتمل <bdi dir="ltr">{step.completed}</bdi></p>
          <dl className="text-sm">
            <div><dt>المتوقّع</dt><dd>{preparation(step.expectedPreparing)} · طلبات: <Requests ids={step.expectedRequests} /></dd></div>
            <div><dt>المشاهَد في المحاكاة</dt><dd>{preparation(step.preparing)} · طلبات: <Requests ids={step.requests} /></dd></div>
            <div><dt>المقارنة</dt><dd className="font-bold">{step.matches ? 'مطابق للشرط' : 'مخالف للشرط'}</dd></div>
          </dl>
        </li>)}
      </ol>}
    {trace.length > 0 && <p className="mt-2 text-sm font-bold">{trace.some(step => !step.matches) ? 'رُصدت مخالفة في المسار، حتى لو طابقت الحالة الأخيرة.' : trace.length === 2 ? 'طابقت الخطوتان الشرط في هذا الترتيب فقط.' : 'الخطوة الأولى مطابقة؛ لسه في ردّ لم يصل.'}</p>}
  </div>;
}

type CompletedOrder = { bad: CompletionSnapshot[]; good: CompletionSnapshot[] };
type OrderKey = 'AB' | 'BA';
type LocalComparison = { order: Attempt[]; completed: Partial<Record<OrderKey, CompletedOrder>> };
const trainingOrders = [{key: 'AB', first: 'A', title: 'A → B'}, {key: 'BA', first: 'B', title: 'B → A'}] as const;

function CompletedSummary({result}:{result:CompletedOrder}){
  const mismatch = result.bad.find(step=>!step.matches);
  const final = result.bad.at(-1)!;
  const goodMatched = result.good.filter(step=>step.matches).length;
  return <dl className="space-y-1 text-sm leading-7">
    <div><dt className="font-bold">بدون حماية كاملة</dt><dd>{mismatch?<>أول مخالفة بعد <bdi dir="ltr">{mismatch.completed}</bdi></>:'لم تُرصد مخالفة في هذا الترتيب'} · طلبات النهاية: <Requests ids={final.requests}/></dd></div>
    <div><dt className="sr-only">نتيجة النموذج المحمي</dt><dd>النموذج المحمي: <bdi dir="ltr">{goodMatched}</bdi> من <bdi dir="ltr">{result.good.length}</bdi> خطوات مطابقة</dd></div>
  </dl>;
}

export function CancelRetryComparison() {
  const [ready, setReady] = useState(false);
  const [{order, completed}, setComparison] = useState<LocalComparison>({order:[], completed:{}});
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => setReady(true), []);
  const unguarded = runCancelRetryTraining(order, 'unguarded');
  const guarded = runCancelRetryTraining(order, 'guarded');
  const completeCount=trainingOrders.filter(item=>!!completed[item.key]).length;
  function deliver(id:Attempt){
    setComparison(previous=>{
      if(previous.order.includes(id))return previous;
      const nextOrder=[...previous.order,id];
      if(nextOrder.length!==2)return {...previous,order:nextOrder};
      const key:OrderKey=nextOrder[0]==='A'?'AB':'BA';
      return {order:nextOrder,completed:{...previous.completed,[key]:{
        bad:runCancelRetryTraining(nextOrder,'unguarded'),
        good:runCancelRetryTraining(nextOrder,'guarded'),
      }}};
    });
  }
  function resetRound(){
    if(!order.length)return;
    setComparison(previous=>({...previous,order:[]}));
    first.current?.focus();
  }
  function clearAll(){
    if(!order.length&&!completeCount)return;
    setComparison({order:[],completed:{}});
    first.current?.focus();
  }
  return <section className="mt-3 space-y-3 rounded-xl border border-[var(--line)] p-3" aria-label="محاكاة ترتيب الإلغاء والإعادة"
    onKeyDown={event=>{
      if(event.key==='Enter' && event.repeat && !event.nativeEvent.isComposing &&
          !event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey &&
          event.target instanceof HTMLElement && event.target.closest('button')) event.preventDefault();
    }}>
    <h3 className="font-bold">جرّب ترتيب الردود بنفسك</h3>
    <p>نبدأ بعد إلغاء <bdi>A</bdi> وبدء <bdi>B</bdi>. وصّل الردين بالترتيب اللي تختاره، وراقب الشرط بعد كل خطوة. صفّر التجربة وجرّب العكس؛ التصفير يحتفظ بملخص الترتيبات المكتملة فقط. النموذجان يستقبلان نفس الأحداث.</p>
    <details className={styles.releaseAnswer}>
      <summary>شو الفرق في منطق الإكمال؟</summary>
      <div className={styles.traceCases}>
        <div><h4 className="font-bold">بدون حماية كاملة</h4><pre dir="ltr" className="text-xs whitespace-pre-wrap [overflow-wrap:anywhere]"><code>{'if (active === id || active === null)\n  requestFile(id);\nactive = null;'}</code></pre><p>يعتبر عدم وجود محاولة حاضرة إذنًا خاطئًا للرد القديم، ويمسح حالة التجهيز حتى لو ما كانت تخصّه.</p></div>
        <div><h4 className="font-bold">مع فحص معرّف المحاولة</h4><pre dir="ltr" className="text-xs whitespace-pre-wrap [overflow-wrap:anywhere]"><code>{'if (active === id) {\n  requestFile(id);\n  active = null;\n}'}</code></pre><p>يمنع الأثر ومسح الحالة إذا ما كان الرد يخص المحاولة الحالية. هاي محاكاة إكمال نجاح متتابع، مش كود إنتاج كامل؛ في الكود غير المتزامن افحص الملكية عند الأثر وفي الإنهاء أيضًا.</p></div>
      </div>
    </details>
    {!ready ? <p>بدون JavaScript، ترتيبَا التجربة وتوقعاتهما موضّحان في المثال المكتوب أعلاه.</p> : <div className="space-y-3 no-print">
      <div className="flex flex-wrap gap-2" role="group" aria-label="تحكّم بترتيب الردود">
        {(['A', 'B'] as const).map(id => <button key={id} ref={id === 'A' ? first : undefined} type="button" aria-disabled={order.includes(id)} className={`${styles.secondary} aria-disabled:opacity-60 aria-disabled:cursor-not-allowed`}
          onClick={() => deliver(id)}>وصّل ردّ <bdi dir="ltr">{id}</bdi></button>)}
        <button type="button" className={styles.secondary} aria-disabled={!order.length} onClick={resetRound}>صفّر التجربة</button>
      </div>
      <p role="status" className="text-sm font-bold">{order.length ? <>ترتيب الردود: <bdi dir="ltr">{order.join(' → ')}</bdi> · {order.length === 2 ? 'انتهى هذا الترتيب.' : 'ردّ آخر لسه معلّق.'} {unguarded.some(step => !step.matches) && 'رُصدت مخالفة في النموذج غير المحمي.'}</> : 'لم تصل أي ردود في التجربة بعد.'}</p>
      <div className={styles.traceCases}>
        <Trace title="بدون حماية كاملة" trace={unguarded} />
        <Trace title="مع فحص معرّف المحاولة" trace={guarded} />
      </div>
      <section aria-labelledby="cancel-retry-observed-orders" className="min-w-0 space-y-2 rounded-xl border border-[var(--line)] p-3">
        <h4 id="cancel-retry-observed-orders" className="font-bold">نتائج الترتيبين المكتملين في المحاكاة</h4>
        <p className="text-sm font-bold">الترتيبات المكتملة: <bdi dir="ltr">{completeCount}</bdi> من 2</p>
        <p className="text-sm">نعرض فقط آخر محاولة وصل فيها الردّان لكل ترتيب. ما بنحسب محاولة ناقصة ولا نتيجة متوقعة كمحاولة مكتملة. الملخص مؤقت في هذه الصفحة، ولا يعتبر فحصًا لمشروعك.</p>
        <div className="grid min-w-0 gap-2 sm:grid-cols-2">
          {trainingOrders.map(item=>{
            const result=completed[item.key];
            const partial=order.length===1&&order[0]===item.first;
            return <section key={item.key} aria-labelledby={'cancel-retry-order-'+item.key} className="min-w-0 rounded-lg border border-[var(--line)] p-2">
              <h5 id={'cancel-retry-order-'+item.key} className="font-bold"><bdi dir="ltr">{item.title}</bdi></h5>
              {result ? <>
                <p className="text-sm font-bold">اكتمل هذا الترتيب في المحاكاة.</p>
                {partial&&<p className="text-sm">المحاولة الحالية لم تكتمل؛ المعروض آخر محاولة مكتملة.</p>}
                <CompletedSummary result={result}/>
              </> : <p className="text-sm">{partial?'وصل ردّ واحد فقط؛ لم تكتمل المحاولة.':'لم يُنفّذ بعد'}</p>}
            </section>;
          })}
        </div>
        <button type="button" aria-disabled={!order.length&&!completeCount} className={`${styles.secondary} aria-disabled:opacity-60`} onClick={clearAll}>امسح الجولة ونتائج المقارنة</button>
        <p className="text-xs">المسح يعيد المحاكاة ويمسح الملخص المحلي فقط. تحديث الصفحة يفقد الملخص أيضًا، ولا يغيّر أي ملف أو سجل في مشروعك.</p>
      </section>
    </div>}
    <p><strong>حدود التجربة:</strong> أرقام الطلبات هنا ناتجة عن منطق محلي للتدريب (مش تنزيلات حقيقية). ما في قراءة ملف أو اتصال بالخادم أو حفظ أو إلغاء عمل فعلي. حتى لو طابق النموذج المحمي الشرط بالترتيبين، نتيجة مشروعك لسه «لم يُنفّذ» لحد ما تفحصه.</p>
  </section>;
}
