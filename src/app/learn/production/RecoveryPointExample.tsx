import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { RECOVERY_POINT_EXAMPLE as fixture, recoveryPointCoverage } from '@/src/data/recoveryPointExample';
import { INCIDENT_BLANK_ID, INCIDENT_RESTORE_CLOCK_ID, INCIDENT_RESTORE_POINT_ID, INCIDENT_RESTORE_WRITE_ID, INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import styles from './production.module.css';

const ar = new Intl.NumberFormat('ar-u-nu-arab');
const time = (minute:number) => String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
const [a,b,c]=fixture.expected;
const cases = [
  {title:'النسخة أ', recovered:[a,b,c]},
  {title:'النسخة ب', recovered:[a,c]},
].map(item=>({...item,result:recoveryPointCoverage(fixture.outage,fixture.targetMinutes,fixture.expected,item.recovered)}));
const cutoff=fixture.outage-fixture.targetMinutes;
const conflictRows=[a,b,{...b,value:'Changed B'},c];
const conflict=recoveryPointCoverage(fixture.outage,fixture.targetMinutes,fixture.expected,conflictRows);

export function RecoveryPointExample(){
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={INCIDENT_RESTORE_POINT_ID} className={styles.jumpTarget}>آخر سجل رجع. هل كل البيانات الأقدم موجودة؟</summary>
    <OpenDetailsFragment prefix={INCIDENT_RESTORE_POINT_ID} openBeforeNavigation/>
    <section aria-labelledby="incident-restore-point-title">
      <p className={styles.eyebrow}>حالة افتراضية منفصلة · تحقق من البيانات</p>
      <h3 id="incident-restore-point-title">أحدث وقت ظاهر ليس نقطة استعادة مكتملة</h3>
      <p>في تمرين معزول، افترض انقطاعًا عند <bdi dir="ltr">{time(fixture.outage)}</bdi> وهدف فقد بيانات (RPO) لا يتجاوز {ar.format(fixture.targetMinutes)} دقيقة. اتفق الفريق قبل التمرين أن كل عملية ملتزمة حتى <bdi dir="ltr">{time(cutoff)}</bdi> يجب أن تكون موجودة بقيمها الصحيحة في الهدف المعزول. لدينا سجل مرجعي كامل لهذه العيّنة فقط، وليس قياسًا لنظام حي. نقارن لقطة السجلات الملتزمة قبل الانقطاع، بمعرّف فريد لكل سجل؛ لا نخلط معها كتابة بعد الاستعادة.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {cases.map(item=><div key={item.title} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <h4 className="font-bold">{item.title}</h4>
          <p className="text-sm leading-7">أحدث سجل ظاهر <bdi dir="ltr">{time(item.result.latestSeen!)}</bdi></p>
          <ul aria-label={'السجلات في '+item.title} className="!list-none !p-0 grid gap-2 mt-2">
            {fixture.expected.map(row=>{
              const found=!item.result.missingBeforeCutoff?.includes(row.id)&&!item.result.missingWithinWindow?.includes(row.id);
              return <li key={row.id} className="!m-0 min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6">
                <bdi dir="ltr" className="block text-left font-mono text-xs">{row.id} · {time(row.minute)}</bdi>
                <bdi dir="ltr" className="block text-left text-xs">{row.value}</bdi>
                <p className="font-bold">{found?'موجود بالقيمة المتوقعة':'غير موجود في هذه النسخة'}</p>
                <p>{row.minute<=cutoff?'ضمن البيانات المطلوب حفظها حتى الحد':'بعد الحدّ المتفق عليه؛ ضمن نافذة الفقد المسموح بها'}</p>
              </li>;
            })}
          </ul>
        </div>)}
      </div>
      <p className="mt-3"><strong>سؤال قبل الجواب:</strong> الفرق إلى أحدث وقت ظاهر في النسختين هو {ar.format(fixture.outage-cases[0].result.latestSeen!)} دقائق. هل يكفي هذا لاعتماد هدف فقد البيانات في كلتيهما؟</p>
      <details className={styles.releaseAnswer}>
        <summary>اعرض المقارنة حسب السجل المرجعي</summary>
        <dl className={styles.concepts}>
          <div><dt>النسخة أ</dt><dd>المطلوب حتى الحد موجود بقيمه الصحيحة. <bdi dir="ltr">D-104</bdi> مفقود داخل نافذة الفقد المسموح بها. تحقق شرط هذه العيّنة وحدها؛ لا يعني استعادة كل البيانات.</dd></div>
          <div><dt>النسخة ب</dt><dd><bdi dir="ltr">B-102</bdi> عند <bdi dir="ltr">10:12</bdi> مفقود قبل الحد <bdi dir="ltr">10:15</bdi> رغم ظهور السجل الأحدث. الشرط المتفق عليه لا يتحقق في هذه العيّنة. لا تسجّل أحدث سجل كنقطة استعادة مكتملة.</dd></div>
          <div><dt>لو غاب المرجع الكامل</dt><dd>لا نعرف إن كانت هناك عمليات أخرى مفقودة أو قيم خاطئة. النتيجة غير مؤكّدة، وليست نجاحًا أو صفر فقد. سجّل حدود التغطية وابحث عن مرجع موثوق للعمليات المؤكدة.</dd></div>
        </dl>
        <section className="my-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" aria-labelledby="incident-restore-conflict-title">
          <h4 className="font-bold" id="incident-restore-conflict-title">حالة إضافية: معرّف صحيح ظهر مرتين بقيم متعارضة</h4>
          <p className="mt-2 text-sm leading-7">لقطة إضافية فيها A-101 وC-103 بالقيم المتوقعة، لكن B-102 ظاهر مرتين عند الوقت نفسه:</p>
          <ul aria-label="القيم المتعارضة في لقطة الاستعادة" className="my-2 grid gap-2 text-sm leading-7">
            {conflictRows.filter(row=>row.id===b.id).map((row,index)=><li key={index} className="min-w-0 rounded-md border border-[var(--border-color)] p-2"><bdi dir="ltr" className="block font-mono">{row.id} · {time(row.minute)}</bdi><bdi dir="ltr" className="block">{row.value}</bdi></li>)}
          </ul>
          <dl className={styles.concepts}>
            <div><dt>أحدث وقت ظاهر</dt><dd><bdi dir="ltr">{conflict.latestSeen===null?'Unknown':time(conflict.latestSeen)}</bdi></dd></div>
            <div><dt>نتيجة مقارنة اللقطة</dt><dd>{conflict.status==='unconfirmed'?'غير مؤكّدة؛ لم نعتمد عدد السجلات المفقودة':'تحقق الشرط في العينة'}</dd></div>
          </dl>
          <p className="mt-2 text-sm leading-7">وجود نسخة مطابقة من B-102 لا يحل تضارب الهوية. حتى تكرار القيمة نفسها مرفوض في عقد اللقطة الفريدة؛ قد يكون نتيجة ربط خاطئ. نحتاج تفسير التكرار أو السجل غير الموجود في المرجع أو اللاحق للانقطاع قبل اعتماد التغطية. لا نحذف أو ندمج تلقائيًا ولا ندّعي فقدًا مؤكدًا. في مشروعك افصل الكتابات الجديدة المشروعة عن اللقطة المرجعية.</p>
        </section>
        <p>في مشروعك افصل أحدث وقت رأيته عن نقطة البيانات التي تحققت منها. قارن المعرّفات والقيم والعلاقات المطلوبة مع مرجعك المصرّح به، وسجّل البيانات المفقودة قبل الحد أو داخله. لا تشارك سجلات مستخدمين أو قيم اتصال. هذا الفحص مختلف عن وقت تحقق رحلة الخدمة (RTO).</p>
      </details>
      <div className={styles.evidenceSheetActions}>
        <a href={`#${INCIDENT_RESTORE_CLOCK_ID}`} className={styles.secondary}>قارن مع مثال زمن التعافي</a>
        <a href={`#${INCIDENT_RESTORE_WRITE_ID}`} className={styles.secondary}>قارن مع فحص إنشاء سجل جديد</a>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>انتقل لقالب سجل المراقبة</a>
        <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>افتح النص الفارغ لتسجيل التغطية</a>
      </div>
    </section>
  </details>;
}
