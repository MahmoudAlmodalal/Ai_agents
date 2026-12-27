import Link from 'next/link';
import { coursePageMetadata } from '@/src/app/metadata';
import { studioTemplates } from '@/src/data/studioTemplates';
import { buildStudioCatalog } from '@/src/lib/studio/catalog.server';
import { Studio } from './Studio';
import styles from './studio.module.css';

export const metadata = coursePageMetadata(
  'استوديو البرومبتات',
  'اختر مهمة وراجع المدخلات والمخرجات وخطوة التحقق قبل استعمال النص.',
);

export default function StudioPage() {
  const records = buildStudioCatalog(studioTemplates);
  return (
    <div className={styles.shell}>
      <nav aria-label="مساحات البرومبتات">
        <Link href="/prompts" prefetch={false}>مكتبة البرومبتات</Link>
        <Link href="/projects" prefetch={false}>مشاريعي</Link>
        <Link href="/prompts/launch" prefetch={false}>العودة إلى الورشة</Link>
      </nav>
      <h1>استوديو البرومبتات</h1>
      <p>اختر من بين {records.length} قوالب. تُجهّز المعاينة هنا دون إرسال بيانات أو تشغيل نموذج. راجع النص قبل نقله إلى مساعدك.</p>
      {records.map(record => <span key={record.id} id={record.id} aria-hidden="true" className={styles.target} />)}
      <Studio records={records} />
    </div>
  );
}
