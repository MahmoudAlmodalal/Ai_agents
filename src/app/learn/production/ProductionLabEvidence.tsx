import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '@/src/data/localLabs';
import { productionSupplementCardId } from '@/src/data/productionSupplementDirectory';
import styles from './production.module.css';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from '@/src/components/ReaderOnlineDestinations';

// The same blank training log used by the core labs and both course archives.
// Native HTML keeps it available after the already-open page loses its network.
export function ProductionLabTrainingLog() {
  return <aside className="my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7" aria-label="سجل نتيجة تشغيل المختبر">
    <p><strong>قبل ما تشغّل:</strong> نزّل نسخة فارغة من سجل التدريب واكتب توقعاتك. بعده دوّن المخرجات التي ظهرت عندك وملف المصدر ونسخة Python. إذا ما شغّلته، خلّي الحالة «لم يُنفّذ».</p>
    <p>هذا سجل التدريب، مش تقرير اختبار مشروعك. تنزيله ما بيغيّر تقدّمك أو أي بيانات محفوظة بالموقع.</p>
    <a className={`${styles.secondary} no-print mt-2 max-w-full flex-wrap`} href={`data:text/plain;charset=utf-8,${encodeURIComponent(LOCAL_LAB_LOG)}`} download={LOCAL_LAB_LOG_FILENAME}
      aria-label={`تنزيل سجل المختبر الفارغ: ${LOCAL_LAB_LOG_FILENAME}`}>نزّل سجل التدريب الفارغ <bdi dir="ltr" className="font-mono text-xs [overflow-wrap:anywhere]">{LOCAL_LAB_LOG_FILENAME}</bdi></a>
  </aside>;
}

export function ProductionLabDirectoryReturn({ lesson }: { lesson: number }) {
  const scopeId = `production-lab-directory-scope-${lesson}`;
  return <div className="no-print min-w-0 max-w-full">
    <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. ابقَ في شرح المختبر المفتوح؛ تنزيل ملف التدريب والسجل وروابط هذه الصفحة متاحة.">
      <ReaderOnlineDestinationLink className={`${styles.secondary} max-w-full [overflow-wrap:anywhere]`} href={`/learn/production#${productionSupplementCardId(lesson)}`} describedBy={scopeId}>
        ارجع لبطاقة مختبر المحاضرة <bdi dir="ltr">{lesson}</bdi> في الفهرس
      </ReaderOnlineDestinationLink>
      <p id={scopeId} className="mt-1 max-w-full text-xs leading-6 text-[var(--text-muted)]">الفهرس صفحة ثانية تحتاج اتصالًا بالإنترنت؛ لا يلزم اتصال لتنزيل المصدر والسجل من هذه الصفحة المفتوحة.</p>
    </ReaderOnlineDestinations>
  </div>;
}
