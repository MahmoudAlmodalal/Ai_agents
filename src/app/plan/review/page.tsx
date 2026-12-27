import { coursePageMetadata } from '@/src/app/metadata';
import { reviewCatalog } from '@/src/lib/reviewCatalog';
import { Review } from './Review';
import styles from '../plan.module.css';

export const metadata = coursePageMetadata('جلسة مراجعة', 'راجع حتى خمسة أسئلة من الدروس التي تختارها واطّلع على التفسير بعد كل إجابة.');

export default function ReviewPage() {
  return <div className={styles.shell}>
    <a href="/plan" className={styles.link}>خطة التعلّم</a>
    <h1 className="text-3xl font-bold sm:text-4xl">جلسة مراجعة</h1>
    <p>مراجعة ذاتية لأسئلة اجتازت مراجعة السؤال. قد تظل الدروس قيد المراجعة. تبقى نتائج الجولة مؤقتة ولا تغيّر درجاتك أو إنجازك.</p>
    <Review pool={reviewCatalog()} />
  </div>;
}
