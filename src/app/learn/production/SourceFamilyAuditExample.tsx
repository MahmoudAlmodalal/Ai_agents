import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { auditSourceFamilies, SOURCE_AUDIT_TUNING as tuning, SOURCE_AUDIT_EVALUATION as evaluation } from '@/src/data/aiEvaluationSourceAudit';
import { AI_EVALUATION_SOURCE_AUDIT_ID, AI_EVALUATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import styles from './production.module.css';

const audit=auditSourceFamilies(tuning,evaluation)!;
const incomplete=auditSourceFamilies([tuning[0],{id:tuning[1].id,family:null}],evaluation)!;
const label={
  'reused-case':'معرّف حالة مستخدم سابقًا',
  'overlap':'مجموعة مصدر مشتركة مع الضبط',
  'unknown':'تداخل غير مؤكّد',
  'no-recorded-overlap':'لا تداخل في المعرّفات المسجّلة',
} as const;

export function SourceFamilyAuditExample(){
  return <details className={styles.workshopHelp+' '+styles.workedTrace}>
    <summary id={AI_EVALUATION_SOURCE_AUDIT_ID} className={styles.jumpTarget}>قبل تقييم البرومبت: دقّق تداخل مجموعات المصادر</summary>
    <OpenDetailsFragment prefix={AI_EVALUATION_SOURCE_AUDIT_ID} openBeforeNavigation/>
    <section aria-labelledby="ai-source-audit-title">
      <p className={styles.eyebrow}>تمرين على بيانات اصطناعية · لا استدعاء نموذج</p>
      <h3 id="ai-source-audit-title">أربع حالات جديدة بالاسم، كم حالة من مصدر غير متداخل؟</h3>
      <p>بعد ضبط البرومبت، جهّزنا أربع صياغات للتقييم. كل صياغة إلها معرّف حالة ومعرّف مجموعة المصدر اللي اشتُقت منها. لا تعتبر تغيير معرّف الحالة دليلًا على استقلال مصدرها. افترض أن معرفات المجموعات أدناه مُسجّلة قبل التقييم؛ ما في نتائج أجوبة حقيقية.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-color)] p-3">
          <h4 className="font-black">حالات الضبط</h4>
          <ul aria-label="حالات الضبط ومجموعاتها" className="mt-2 space-y-2">
            {tuning.map(row=><li key={row.id} className="rounded-lg bg-[var(--bg-card-subtle)] p-2 text-sm"><bdi dir="ltr" className="font-mono">{row.id}</bdi>{' · '}مجموعة <bdi dir="ltr" className="font-mono">{row.family}</bdi></li>)}
          </ul>
        </div>
        <div className="rounded-xl border border-[var(--border-color)] p-3">
          <h4 className="font-black">حالات التقييم المقترحة</h4>
          <ul aria-label="حالات التقييم ومجموعاتها" className="mt-2 space-y-2">
            {evaluation.map(row=><li key={row.id} className="rounded-lg bg-[var(--bg-card-subtle)] p-2 text-sm"><bdi dir="ltr" className="font-mono">{row.id}</bdi>{' · '}المجموعة {row.family?<bdi dir="ltr" className="font-mono">{row.family}</bdi>:'غير مسجّلة'}</li>)}
          </ul>
        </div>
      </div>
      <p className="mt-3"><strong>قبل فتح الجواب:</strong> حدّد التداخل المعروف، والحالات التي ما ظهر لمجموعتها تداخل في السجل، والحالات اللي ما بنقدر نحسمها.</p>
      <details className={styles.releaseAnswer}>
        <summary>اعرض تدقيق المعرّفات والحكم على الحالات</summary>
        <ul aria-label="أحكام تدقيق الحالات" className="mt-3 grid gap-2 sm:grid-cols-2">
          {audit.rows.map(row=><li key={row.id} className="rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><bdi dir="ltr" className="font-mono font-bold">{row.id}</bdi>{' · '}<span>{label[row.status]}</span></li>)}
        </ul>
        <dl className={styles.concepts}>
          <div><dt>متداخلة مع الضبط</dt><dd><bdi dir="ltr">{audit.knownOverlap}/{audit.total}</bdi> · <bdi dir="ltr">E-01</bdi> من نفس <bdi dir="ltr">F-01</bdi> رغم اختلاف معرّف الحالة.</dd></div>
          <div><dt>بلا تداخل مسجّل</dt><dd><bdi dir="ltr">{audit.noRecordedOverlap}/{audit.total}</bdi> · من <bdi dir="ltr">{audit.separateFamilies}</bdi> مجموعة مصدر، مش بالضرورة مصادر بعدد الصياغات.</dd></div>
          <div><dt>غير محسومة</dt><dd><bdi dir="ltr">{audit.unknown}/{audit.total}</bdi> · <bdi dir="ltr">E-04</bdi> بلا معرّف للمجموعة؛ لا تحسبها مستقلة قبل معرفة أصلها.</dd></div>
        </dl>
        <p>لو كان أصل حالة الضبط <bdi dir="ltr">T-02</bdi> غير معروف أيضًا، النتيجة تصبح <bdi dir="ltr">{incomplete.knownOverlap}/{incomplete.total}</bdi> متداخلة مؤكدة، و<bdi dir="ltr">{incomplete.unknown}</bdi> غير محسومة، و<bdi dir="ltr">{incomplete.noRecordedOverlap}</bdi> حالة يمكن تصنيفها «بلا تداخل في المعرّفات المسجّلة». نقص معرّفات الضبط يمنع حسم عدم التداخل.</p>
        <p>هذا فحص معرفات مسجّلة فقط، لا يكتشف تشابه النصوص أو اشتقاقًا لم يُسجّل. حتى لو لم يظهر تداخل، راجع أصل المصادر ثم ثبّت البرومبت والمعيار قبل استدعاء النموذج. نسب التداخل ليست دقّة النموذج ولا نجاح التقييم.</p>
      </details>
      <a href={'#'+AI_EVALUATION_WORKSHEET_ID} className={styles.secondary+' no-print mt-2'}>افتح قالب تقييم الاقتراح لتسجيل المجموعات</a>
    </section>
  </details>;
}
