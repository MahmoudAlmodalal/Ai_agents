import { ROUTING_FIXTURES,routingFixtureAttachments,simulateAttachmentRouting,ROUTING_TEST_DESTINATION, ROUTING_PAYLOAD } from '@/src/data/noModelRouting';
import { AI_EVALUATION_WORKSHEET_ID,NO_MODEL_ROUTING_PROOF_ID,NO_MODEL_REDELIVERY_ID } from '@/src/lib/productionAnchors';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import styles from './production.module.css';

const result=simulateAttachmentRouting(ROUTING_FIXTURES,routingFixtureAttachments());
const status={
  'recorded':'سُجّل في الوجهة المحلية',
  'skip-text':'تخطٍّ مقصود',
  'unknown-kind':'نوع غير محسوم',
  'missing-reference':'مرجع المرفق غائب',
  'unreadable':'المرفق غير متاح',
  'destination-mismatch':'رفض وجهة مختلفة',
} as const;

export function NoModelRoutingExample(){
  return <details className={styles.workshopHelp+' '+styles.workedTrace}>
    <summary id={NO_MODEL_ROUTING_PROOF_ID} className={styles.jumpTarget}>جرّب قاعدة التوجيه ببيانات اصطناعية بدل نموذج</summary>
    <OpenDetailsFragment prefix={NO_MODEL_ROUTING_PROOF_ID} openBeforeNavigation/>
    <section aria-labelledby="model-free-routing-proof-title">
      <p className={styles.eyebrow}>فحص محلي لقاعدة برمجية · لا شبكة ولا إرسال</p>
      <h3 id="model-free-routing-proof-title">أي حدث رح يضيف سجلًا إلى الصندوق المحلي؟</h3>
      <p>في هذا التمرين الصندوق <bdi dir="ltr"><code>{ROUTING_TEST_DESTINATION}</code></bdi> قائمة في الذاكرة فقط. المرجع <bdi dir="ltr">A</bdi> يرجع قيمة اختبار معروفة <bdi dir="ltr"><code>{ROUTING_PAYLOAD}</code></bdi> تمثّل محتوى اصطناعيًا، والمرجع <bdi dir="ltr">B</bdi> مش موجود. البيانات مش صور حقيقية، وما بنفحص صيغة صورة أو هوية خدمة.</p>
      <ol className="mt-2 list-decimal space-y-1 ps-5 text-sm leading-7" aria-label="شروط القاعدة">
        <li>حدث نصي معروف بلا مرفق: تخطٍّ مقصود. النوع الغائب أو المتعارض: لا تخمّن.</li>
        <li>لو الحدث يقول إنه صورة، افحص إن الوجهة المطلوبة (إن ذُكرت) بتطابق وجهة الاختبار الثابتة.</li>
        <li>افحص وجود مرجع المرفق وقيمته المحلية. إذا غاب المرجع أو المحتوى، لا تسجّل تسليمًا.</li>
        <li>بس لما تطابق الشروط، أضف المعرّف والقيمة إلى الصندوق المحلي الثابت. لا تستبدل الوجهة بطلب الحدث.</li>
      </ol>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="المدخلات الاصطناعية">
        {ROUTING_FIXTURES.map(event=><li key={event.id} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-6"><bdi dir="ltr" className="font-mono font-bold">{event.id}</bdi><div>النوع: {event.kind==='image'?'صورة معلنة':event.kind==='text'?'نص':'غير مذكور'}</div><div>المرجع: {event.attachmentRef?<bdi dir="ltr" className="font-mono">{event.attachmentRef}</bdi>:'غائب'}</div><div>الوجهة في الحدث: {event.requestedDestination?<bdi dir="ltr" className="font-mono">{event.requestedDestination}</bdi>:'غير مطلوبة'}</div></li>)}
      </ul>
      <p className="mt-3">قبل فتح الجواب، توقّع الإجراء لكل حالة والعدد والمحتوى اللي لازم يظهر بالصندوق المحلي. هل وجود المرفق وحده بكفي؟</p>
      <details className={styles.releaseAnswer}>
        <summary>اعرض نتيجة تنفيذ القاعدة على المدخلات</summary>
        <ul aria-label="نتائج تنفيذ القاعدة" className="mt-3 grid gap-2 sm:grid-cols-2">
          {result.rows.map(row=><li key={row.id} data-routing-verdict={row.status} className="rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><bdi dir="ltr" className="font-mono font-bold">{row.id}</bdi>{' · '}{status[row.status]}</li>)}
        </ul>
        <p className="mt-2"><strong>عدد سجلات الصندوق: <bdi dir="ltr">{result.records.length}</bdi>.</strong> مش كل حدث لازم يصير إرسالًا. وجود مرجع صالح في الحالة الأخيرة ما سمح بتغيير الوجهة.</p>
        <pre dir="ltr" className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-left text-xs leading-6" aria-label="محتوى الصندوق المحلي"><code>{JSON.stringify(result.records,null,2)}</code></pre>
        <p>قارن المعرّف والوجهة والقيمة مع المتوقع، مش العدد وحده. هذه نتيجة القاعدة على عينة ثابتة في الذاكرة. ما اتصلنا بصندوق رسائل أو قناة أو API، وما تحققنا من نوع ملف حقيقي أو تكرار الأحداث أو وصول خارجي. فحص النموذج: لا ينطبق؛ تكامل المصدر والتسليم الحقيقي: لم يُختبرا.</p>
      </details>
      <a href={'#'+AI_EVALUATION_WORKSHEET_ID} className={styles.secondary+' no-print mt-2'}>افتح القالب لتوثيق تجربتك بدل نسخ نتيجة العينة</a>
      <a href={'#'+NO_MODEL_REDELIVERY_ID} className={styles.secondary+' no-print mt-2'}>تابع لفحص إعادة تسليم الحدث</a>
    </section>
  </details>;
}
