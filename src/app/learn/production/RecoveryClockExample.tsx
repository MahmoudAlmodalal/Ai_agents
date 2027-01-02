import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { RESTORE_CLOCK_EXAMPLE as clock, restoreClockResult } from '@/src/data/recoveryClockExample';
import { INCIDENT_BLANK_ID, INCIDENT_RESTORE_CLOCK_ID, INCIDENT_RESTORE_POINT_ID, INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';

function time(minutes: number) {
  return String(Math.floor(minutes / 60)).padStart(2,'0')+':'+String(minutes % 60).padStart(2,'0');
}
const ar = new Intl.NumberFormat('ar-u-nu-arab');
const result = restoreClockResult(clock.outage,clock.fileRestored,clock.confirmedJourney,clock.targetMinutes)!;
const unknown = restoreClockResult(clock.outage,clock.fileRestored,null,clock.targetMinutes)!;

export function RecoveryClockExample(){
  return <ProductionReadingScope kind="recoveryClock">
    <summary id={INCIDENT_RESTORE_CLOCK_ID} className={styles.jumpTarget}>خلصت استعادة الملف. إمتى بنحسب رجوع الخدمة؟</summary>
    <OpenDetailsFragment prefix={INCIDENT_RESTORE_CLOCK_ID} openBeforeNavigation/>
    <ProductionReferenceStatus />
    <section aria-labelledby="incident-restore-clock-title">
      <p className={styles.eyebrow}>حالة افتراضية · تمرين معزول</p>
      <h3 id="incident-restore-clock-title">لا توقف ساعة التعافي قبل التحقق من الهدف والرحلة</h3>
      <p>افترض أن فريقًا اتفق مسبقًا على هدف زمن تعافٍ (RTO) لا يزيد عن {ar.format(clock.targetMinutes)} دقيقة، وأن نهاية القياس هي نجاح فحص الرحلة من قاعدة الاستعادة المعزولة المقصودة. كل الأوقات في نفس اليوم والمنطقة الزمنية الافتراضية؛ لا توجد حادثة أو استعادة حقيقية في هذا المثال.</p>
      <ol className="grid gap-2 mt-3 list-none p-0" aria-label="التسلسل الزمني الافتراضي">
        {[
          [clock.outage,'بداية الانقطاع المحاكى','من هذه اللحظة يبدأ الحساب.'],
          [clock.fileRestored,'انتهت استعادة الملف','لا دليل بعد على اتصال التطبيق بالهدف المستعاد.'],
          [clock.unverifiedRead,'قراءة السجل نجحت','لكن اتصال التطبيق ما ثبت أنه قرأ من الهدف المعزول، والسجل موجود في المصدر أيضًا.'],
          [clock.confirmedJourney,'الهدف والرحلة تحقّقا في الحالة الافتراضية','بعد تصحيح إعداد الاتصال في السيناريو، فُحصت هوية الهدف والسجل والرحلة المطلوبة.'],
        ].map(([at,title,detail])=><li key={String(at)} className="rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
          <strong><bdi dir="ltr" className="font-mono">{time(Number(at))}</bdi> · {title}</strong><p>{detail}</p>
        </li>)}
      </ol>
      <p className="mt-3"><strong>وين بتوقف الساعة؟</strong> حاول تحسب الفرق من بداية الانقطاع، ثم قارن جوابك.</p>
      <details className={styles.releaseAnswer}>
        <summary>اعرض الحساب وحدود الدليل</summary>
        <dl className={styles.concepts}>
          <div><dt>انتهاء استعادة الملف</dt><dd>{ar.format(result.fileMinutes)} دقيقة من البداية؛ ليس تعافي الخدمة.</dd></div>
          <div><dt>نجاح قراءة بلا إثبات الهدف</dt><dd>{ar.format(clock.unverifiedRead-clock.outage)} دقيقة؛ فحص الرجوع غير مثبت.</dd></div>
          <div><dt>نهاية التحقق في المثال</dt><dd>{ar.format(result.confirmedMinutes!)} دقيقة من البداية. تجاوز هدف {ar.format(clock.targetMinutes)} دقيقة بفرق {ar.format(result.overrun!)} دقيقة.</dd></div>
        </dl>
        <p>موعد بلوغ الهدف <bdi dir="ltr">{time(result.deadline)}</bdi>، والوقت المثبت في السيناريو <bdi dir="ltr">{time(clock.confirmedJourney)}</bdi>. إذا كان معيار الإغلاق يشترط فحصًا آخر، لا تغلق الحادث قبل ذلك الفحص.</p>
        <div className={styles.traceTakeaways}>
          <p><strong>ولو ما صار الفحص الأخير؟</strong> {unknown.status === 'unconfirmed' && 'وقت التعافي المثبت غير مؤكّد. لا تكتب ٢٠ أو ٢٥ دقيقة كزمن تعافٍ، ولا تعلن تحقق الهدف من نجاح القراءة وحده.'} إذا تأخر التحقق عن الموعد، سجّل ذلك منفصلًا عن الوقت الحقيقي الذي بقي مجهولًا.</p>
          <p><strong>فجوة البيانات (RPO):</strong> ما حسبناها هون؛ ما عندنا نقطة بيانات مستعادة مقارنة بوقت الانقطاع. نجاح رحلة واحدة لا يحسم فقد البيانات أو تعافي كل المسارات.</p>
        </div>
      </details>
      <div className={styles.evidenceSheetActions}>
        <ProductionReference referenceKey="target-probe" href="/learn/project-operations-runbook#restore-target-probe-proof" className={styles.secondary}>جرّب مثال هوية اتصال الاستعادة (الموضوع 55)</ProductionReference>
        <a href={`#${INCIDENT_RESTORE_POINT_ID}`} className={styles.secondary}>قارن مع حالة فقد بيانات داخل الفترة</a>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>انتقل لقالب سجل المراقبة</a>
        <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>افتح النص الفارغ لتسجيل دليلك</a>
      </div>
    </section>
  </ProductionReadingScope>;
}
