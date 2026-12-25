import { PRODUCTION_SUPPLEMENT_DIRECTORY_ID } from '@/src/data/productionSupplement';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '@/src/data/productionSupplementDirectory';
import { PRODUCTION_LECTURE_INDEX_ID, PRODUCTION_WORKSHEET_DIRECTORY_PATH, PRODUCTION_WORKSHEETS, productionWorksheetPath } from '@/src/lib/productionAnchors';
import styles from './production.module.css';
import { includedLocalLabs } from '@/src/data/localLabs';
import { getAllTopics } from '@/src/lib/topicRegistry';

export function ProductionSupplementDirectory() {
  const coreLabCount = includedLocalLabs(getAllTopics()).length;
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_SUPPLEMENT_DIRECTORY_ID}>
    <p className={styles.eyebrow}>تدريب عملي · ملفات Python مستقلة</p>
    <h2 id={PRODUCTION_SUPPLEMENT_DIRECTORY_ID} tabIndex={-1} className={styles.jumpTarget}>مختبرات الإنتاج الإضافية ({PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.length})</h2>
    <p>مختبر واحد لكل محاضرة من 14 إلى 20. هاي ملفات تدريب إضافية، مش جزءًا من الـ{coreLabCount} مختبرًا الأساسيًا أو القوالب الفارغة ({PRODUCTION_WORKSHEETS.length}). شغّلها على بياناتها الاصطناعية قبل ما تطبّق الفكرة على مشروعك.</p>
    <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7">
      <p><strong className="text-[var(--text-main)]">شو تحتاج؟</strong> <bdi dir="ltr">Python 3.11+</bdi> ومكتباته القياسية. ما تحتاج مفتاح API أو تثبيت حزم خارجية. وجود الملف هون لا يعني إن بيئتك جاهزة؛ اقرأ تعليمات المختبر وحدوده.</p>
      <p className="mt-1">الرابط بيفتح الشرح والمخرجات المتوقعة. التنزيل والتنفيذ إلك؛ ما بصير تلقائيًا، وتمرّين التدريب مش دليلًا على نجاح فحص مشروعك.</p>
    </div>
    <p className="mt-3 text-sm leading-7">اختَر مختبرًا واحدًا. سجّل المتوقع أولًا، وبعد التشغيل سجّل المخرجات التي رأيتها؛ إن لم تشغّل الملف، اترك «لم يُنفّذ». بعدها خطّط لفحص مستقل في مشروعك.</p>
    <a href="/learn#learn-local-lab-log-title" className={styles.secondary}>افتح سجل المختبر الفارغ (نفس القالب لكل تجربة)</a>
    <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3" aria-label="ملفات التدريب الإضافية حسب المحاضرة">
      {PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(item => <li id={item.directoryCardId} tabIndex={-1} key={item.id} className="flex min-w-0 scroll-mt-28 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] flex-col gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <p className="text-xs font-bold text-[var(--primary)]">محاضرة <bdi dir="ltr">{item.resource.lesson}</bdi> · {item.title}</p>
        <h3 className="font-black text-[var(--text-main)]">{item.question}</h3>
        <p className="text-sm leading-7 text-[var(--text-muted)]">{item.activity}</p>
        <p className="text-xs leading-6 text-[var(--text-muted)]">المكتبة: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{item.library}</bdi></p>
        <p className="mb-1 flex-1 text-xs leading-6 text-[var(--text-muted)]"><strong>حدّ الدليل:</strong> {item.limit}</p>
        <a href={item.lookup.href} className="flex min-h-[44px] min-w-0 flex-col items-start justify-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-2 text-sm font-bold text-[var(--primary)] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <span>افتح شرح مختبر <bdi dir="ltr">{item.resource.lesson}</bdi>:</span>
          <bdi dir="ltr" className="max-w-full font-mono text-xs [overflow-wrap:anywhere]">{item.resource.filename}</bdi>
        </a>
        <p className="text-xs leading-6"><strong>خطوتك في مشروعك:</strong> {item.projectNext} النتيجة لا تُفترض مسبقًا.</p>
        <a href={productionWorksheetPath(item.worksheet.lesson, item.worksheet.id)} className={styles.secondary}>قالب فحص المحاضرة <bdi dir="ltr">{item.resource.lesson}</bdi></a>
      </li>)}
    </ul>
    <div className={`${styles.actions} mt-3`}>
      <a href={`#${PRODUCTION_LECTURE_INDEX_ID}`} className={styles.secondary}>ارجع لفهرس المحاضرات</a>
      <a href={PRODUCTION_WORKSHEET_DIRECTORY_PATH} className={styles.secondary}>بدك توثّق نتيجتك؟ افتح القوالب الفارغة</a>
      <a href="/learn#learn-local-labs" className={styles.secondary}>افتح المختبرات الأساسية</a>
    </div>
  </section>;
}
