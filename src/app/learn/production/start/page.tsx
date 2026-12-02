import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BEGINNER_PROMPTS } from '@/src/data/projectPrompts';
import { productionLessonPath } from '@/src/data/productionTrack';
import { ProjectPromptWorkshop } from '../ProjectPromptWorkshop';
import styles from '../production.module.css';

export const metadata: Metadata = {
  title: 'ابدأ مشروعك من الصفر',
  description: 'سبعة برومبتات موجّهة للمبتدئين: من اختيار فكرة إلى تشغيل أول ميزة واختبارها وتوثيقها.',
};

export default function ProjectStarterPage() {
  return (
    <div className={styles.shell}>
      <nav aria-label="مسار التنقل" className={styles.breadcrumb}>
        <Link href="/learn/production">مسار الإنتاج</Link><span aria-hidden="true">/</span><span aria-current="page">البداية من الصفر</span>
      </nav>
      <header className={styles.lessonHero}>
        <p className={styles.eyebrow}>سلاح العصر · دليل المبتدئ</p>
        <h1>من فكرة بكلماتك إلى أول ميزة شغّالة</h1>
        <p className={styles.lead}>ما تحتاج تختار لغة أو إطار عمل من البداية. امشِ بالخطوات بالترتيب: اختر مشكلة، صغّر الحل، شغّل نسخة على جهازك، وابنِ وجرّب ميزة واحدة. بعد كل خطوة استخدم علامة التحقق قبل ما تكمل.</p>
        <div className={styles.actions}><a href="#project-prompts" className={styles.primary}>افتح ورشة المشروع <ArrowLeft size={16} aria-hidden="true" /></a></div>
      </header>
      <ProjectPromptWorkshop prompts={BEGINNER_PROMPTS} guided />
      <footer className={styles.lessonNav}>
        <p>جرّبت أول ميزة ووثّقت تشغيلها؟ الآن طبّق مراجعة الكود والاختبار والنشر على نفس مشروعك.</p>
        <div className={styles.actions}><Link className={styles.primary} href={productionLessonPath(14)}>تابع إلى المحاضرة ١٤ <ArrowLeft size={16} aria-hidden="true" /></Link></div>
      </footer>
    </div>
  );
}
