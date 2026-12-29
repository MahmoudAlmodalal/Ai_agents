import { REDELIVERY_FIXTURES,REDELIVERY_RECHECK_FIXTURES,simulateRoutingRedeliveries } from '@/src/data/noModelRedelivery';
import { simulateAttachmentRouting } from '@/src/data/noModelRouting';
import { AI_EVALUATION_WORKSHEET_ID,NO_MODEL_REDELIVERY_ID,NO_MODEL_ROUTING_PROOF_ID } from '@/src/lib/productionAnchors';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import styles from './production.module.css';

const result=simulateRoutingRedeliveries(REDELIVERY_FIXTURES);
const recheck=simulateRoutingRedeliveries(REDELIVERY_RECHECK_FIXTURES);
const recheckDetails:Record<string,string>={
  'D-08':'نفس A؛ الملف غير متاح','D-09':'المرجع أصبح Z؛ الملف غير متاح',
  'D-10':'مرجع المرفق غائب','D-11':'وجهة OTHER-BOX بدل الصندوق المحلي',
  'D-12':'نوع text بدل image','D-13':'عاد A بالقيمة الأصلية',
};
const independentCount=REDELIVERY_FIXTURES.flatMap(attempt=>simulateAttachmentRouting([attempt.event],attempt.attachments).records).length;
const label={
  'recorded':'سجل جديد',
  'already-recorded':'مكرر بلا إضافة',
  'conflicting-event':'تعارض؛ بقي الأصل',
  'repeat-unconfirmed':'محاولة مكررة غير مؤكّدة؛ بقي الأصل',
  'unreadable':'المرفق غير متاح',
  'skip-text':'تخطٍّ مقصود',
  'unknown-kind':'نوع غير محسوم',
  'missing-reference':'مرجع غائب',
  'destination-mismatch':'وجهة مختلفة',
} as const;

export function NoModelRedeliveryExample(){
  return <details className={styles.workshopHelp+' '+styles.workedTrace}>
    <summary id={NO_MODEL_REDELIVERY_ID} className={styles.jumpTarget}>وصل نفس الحدث مرتين. كيف نمنع تكرار الإجراء؟</summary>
    <OpenDetailsFragment prefix={NO_MODEL_REDELIVERY_ID} openBeforeNavigation/>
    <section aria-labelledby="model-free-redelivery-title">
      <p className={styles.eyebrow}>فحص متسلسل في الذاكرة · بيانات اصطناعية</p>
      <h3 id="model-free-redelivery-title">سبع محاولات توجيه، كم سجلًا يُضاف؟</h3>
      <p>نكمل تجربة الصندوق المحلي. مصدر اصطناعي واحد يعطي كل حدث معرّفًا ثابتًا. كل محاولة توصيل إلها معرّف مختلف. بعد قبول حالة، نحفظ معرّف الحدث ومرجع مرفقه والقيمة نفسها. لو عاد نفس الحدث بنفس البيانات لا نضيف سجلًا، ولو تغيّر المرجع أو المحتوى لنفس المعرّف نوقف الحالة للمراجعة بدل استبدال الأصل.</p>
      <p>المحتوى في المرجع <bdi dir="ltr">A</bdi> هو <bdi dir="ltr"><code>DEMO-A</code></bdi>، وفي <bdi dir="ltr">C</bdi> هو <bdi dir="ltr"><code>DEMO-C</code></bdi>. المرجع <bdi dir="ltr">B</bdi> يصبح متاحًا ابتداءً من المحاولة السادسة بقيمة <bdi dir="ltr"><code>DEMO-B</code></bdi>. لا توجد صور أو خدمة رسائل.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="محاولات تسليم الأحداث">
        {REDELIVERY_FIXTURES.map(attempt=><li key={attempt.attemptId} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-6">
          <bdi dir="ltr" className="font-mono font-bold">{attempt.attemptId}</bdi>{' · '}حدث <bdi dir="ltr" className="font-mono">{attempt.event.id}</bdi>
          <div>المرجع <bdi dir="ltr" className="font-mono">{attempt.event.attachmentRef}</bdi>{' · '}{attempt.attachments.has(attempt.event.attachmentRef!)?'متاح':'غير متاح'}</div>
        </li>)}
      </ul>
      <p className="mt-2"><strong>قبل فتح الجواب:</strong> هل معرّف محاولة التوصيل أو المحتوى وحده يصلح لمنع التكرار؟ وإذا ما توفر الملف أول مرة، هل صار الحدث منجزًا؟</p>
      <details className={styles.releaseAnswer}>
        <summary>اعرض نتيجة كل محاولة وعدد السجلات</summary>
        <p>لو نفّذنا القاعدة الأولى لكل محاولة بشكل مستقل، تنتج <bdi dir="ltr">{independentCount}</bdi> سجلات مرشحة. أما مع سجل الأحداث المقبولة في الذاكرة، فالنتيجة التالية:</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="نتائج محاولات التسليم">
          {result.rows.map(row=><li key={row.attemptId} data-redelivery-verdict={row.status} className="rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><bdi dir="ltr" className="font-mono font-bold">{row.attemptId}</bdi>{' · '}{label[row.status]}<div>عدد السجلات: <bdi dir="ltr">{row.recordCount}</bdi></div></li>)}
        </ul>
        <p><strong>محتوى الصندوق النهائي: <bdi dir="ltr">{result.records.length}</bdi> سجلات في الذاكرة.</strong> اعرض المعرّف والقيمة والوجهة، لا العدد فقط:</p>
        <ul className="mt-2 space-y-1" aria-label="السجلات النهائية في الصندوق المحلي">
          {result.records.map(record=><li key={record.eventId} className="rounded-lg border border-[var(--border-color)] p-2"><bdi dir="ltr" className="block font-mono text-xs font-bold">{record.eventId}</bdi><bdi dir="ltr" className="block font-mono text-xs">{record.destination} · {record.payload}</bdi></li>)}
        </ul>
        <p>الحدثان <bdi dir="ltr">E-01</bdi> و<bdi dir="ltr">E-02</bdi> إلهم نفس المحتوى لكن معرّفاهما مختلفان، ولازم يظلّوا سجلين. تعارض المعرّف <bdi dir="ltr">E-01</bdi> لا يغيّر السجل الأول. فشل الوصول إلى المرجع <bdi dir="ltr">B</bdi> لا يحجزه كحدث منجز؛ عند توفره نجحت المحاولة التالية مرة واحدة ضمن هذا التشغيل.</p>
        <section className="my-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" aria-labelledby="redelivery-unconfirmed-title">
          <h4 id="redelivery-unconfirmed-title" className="font-bold">حالة مستقلة: الحدث كان مقبولًا، ثم اختفى المرفق من القراءة</h4>
          <p className="mt-2 text-sm leading-7">نبدأ تشغيلًا افتراضيًا منفصلًا بسجل E-01 واحد مقبول في D-01. المحاولات اللاحقة لا تُعيد فتح سجل الأصل. غياب الملف أو الحقل لا يثبت أن المحتوى الجديد مطابق ولا أنه تغيّر. إذا تغيّر مرجع معروف أو نوع أو وجهة معلنة، فالتعارض معروف حتى لو تعذّرت قراءة البايتات الجديدة.</p>
          <ul aria-label="نتائج مراجعة الحدث المقبول" className="my-2 grid gap-2 sm:grid-cols-2">
            {recheck.rows.slice(1).map(row=>{
              return <li key={row.attemptId} data-recheck-verdict={row.status} className="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><bdi dir="ltr" className="font-mono font-bold">{row.attemptId}</bdi><p>{recheckDetails[row.attemptId]}</p><p className="font-bold">{label[row.status]}</p><p>عدد السجلات: <bdi dir="ltr">{row.recordCount}</bdi></p></li>;
            })}
          </ul>
          <p className="text-sm leading-7">في النهاية يبقى <bdi dir="ltr">E-01</bdi> بقيمة <bdi dir="ltr">{recheck.records[0].payload}</bdi> ووجهة <bdi dir="ltr">{recheck.records[0].destination}</bdi>؛ لم نحذف سجلًا ولا نعدّ المحاولة غير المؤكدة نجاحًا جديدًا. سجّل حالة المحاولة منفصلة عن السجل المقبول سابقًا.</p>
        </section>
        <p><strong>حدود الدليل:</strong> سجل محلي داخل تشغيل واحد، لا يحمي من تشغيلين متزامنين أو إعادة تشغيل التطبيق. إذا المعرّفات فريدة فقط ضمن المصدر، لازم تربط معرّف المصدر بمعرّف الحدث. قبل اعتماد حل حقيقي، افحص سجلًا دائمًا، تزامن المعالجة، وتحققًا من الوجهة بعد انقطاع الرد؛ لا تعِد بتنفيذ مرة واحدة لمجرد نجاح القائمة في الذاكرة. ما في إرسال أو اختبار تكامل خارجي هون.</p>
      </details>
      <div className={styles.evidenceSheetActions}>
        <a href={'#'+AI_EVALUATION_WORKSHEET_ID} className={styles.secondary}>افتح قالب توثيق إعادة تسليم الحدث</a>
        <a href={'#'+NO_MODEL_ROUTING_PROOF_ID} className={styles.secondary}>ارجع لقاعدة التوجيه الأولى</a>
      </div>
    </section>
  </details>;
}
