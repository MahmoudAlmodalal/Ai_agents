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

export function CancelRetryComparison() {
  const [ready, setReady] = useState(false);
  const [order, setOrder] = useState<Attempt[]>([]);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => setReady(true), []);
  const unguarded = runCancelRetryTraining(order, 'unguarded');
  const guarded = runCancelRetryTraining(order, 'guarded');
  return <section className="mt-3 space-y-3 rounded-xl border border-[var(--line)] p-3" aria-label="محاكاة ترتيب الإلغاء والإعادة">
    <h3 className="font-bold">جرّب ترتيب الردود بنفسك</h3>
    <p>نبدأ بعد إلغاء <bdi>A</bdi> وبدء <bdi>B</bdi>. وصّل الردين بالترتيب اللي تختاره، وراقب الشرط بعد كل خطوة. صفّر التجربة وجرّب العكس. النموذجان يستقبلان نفس الأحداث.</p>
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
          onClick={() => setOrder(previous => previous.includes(id) ? previous : [...previous, id])}>وصّل ردّ <bdi dir="ltr">{id}</bdi></button>)}
        <button type="button" className={styles.secondary} aria-disabled={!order.length} onClick={() => { if (order.length) { setOrder([]); first.current?.focus(); } }}>صفّر التجربة</button>
      </div>
      <p role="status" className="text-sm font-bold">{order.length ? <>ترتيب الردود: <bdi dir="ltr">{order.join(' → ')}</bdi> · {order.length === 2 ? 'انتهى هذا الترتيب.' : 'ردّ آخر لسه معلّق.'} {unguarded.some(step => !step.matches) && 'رُصدت مخالفة في النموذج غير المحمي.'}</> : 'لم تصل أي ردود في التجربة بعد.'}</p>
      <div className={styles.traceCases}>
        <Trace title="بدون حماية كاملة" trace={unguarded} />
        <Trace title="مع فحص معرّف المحاولة" trace={guarded} />
      </div>
    </div>}
    <p><strong>حدود التجربة:</strong> أرقام الطلبات هنا ناتجة عن منطق محلي للتدريب (مش تنزيلات حقيقية). ما في قراءة ملف أو اتصال بالخادم أو حفظ أو إلغاء عمل فعلي. حتى لو طابق النموذج المحمي الشرط بالترتيبين، نتيجة مشروعك لسه «لم يُنفّذ» لحد ما تفحصه.</p>
  </section>;
}
