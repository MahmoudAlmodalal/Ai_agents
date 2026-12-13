import Link from 'next/link';
import { ArrowLeft, ClipboardCheck, Lightbulb, Target } from 'lucide-react';
import { BEGINNER_PROMPTS } from '@/src/data/projectPrompts';
import { productionLessonPath } from '@/src/data/productionTrack';
import { coursePageMetadata } from '@/src/app/metadata';
import { ProjectPromptWorkshop } from '../ProjectPromptWorkshop';
import styles from '../production.module.css';

export const metadata = coursePageMetadata(
  'ابدأ مشروعك من الصفر',
  'ورشة البداية: سبعة برومبتات موجّهة للمبتدئين، من اختيار فكرة إلى تشغيل أول ميزة واختبارها وتوثيقها.',
  'ورشة البداية: من الفكرة إلى أول ميزة شغّالة',
);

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
      <section className={styles.starterExample} aria-labelledby="starter-example-title">
        <p className={styles.eyebrow}>مثال محلول قبل التطبيق</p>
        <h2 id="starter-example-title">كيف تحوّل فكرة عامة لأول ميزة؟</h2>
        <p>خلّينا نأخذ فكرة «منصّة لمساعدة الطلاب» ونضيّقها لشيء تقدر تبنيه وتجرّبه.</p>
        <ol className={styles.starterCards}>
          <li>
            <Lightbulb size={20} aria-hidden="true" />
            <h3>١. حدّد المشكلة</h3>
            <p>طالب الجامعة يتابع مواعيد واجباته من أكثر من مكان، وأحيانًا ينسى موعد التسليم.</p>
          </li>
          <li>
            <Target size={20} aria-hidden="true" />
            <h3>٢. اختَر ميزة واحدة</h3>
            <p>خليه يضيف واجبًا باسمه وموعده ويشوفه بالقائمة. أجّل تسجيل الدخول والإشعارات.</p>
          </li>
          <li>
            <ClipboardCheck size={20} aria-hidden="true" />
            <h3>٣. حدّد كيف تتأكّد</h3>
            <p>أضف «واجب البرمجة» بموعد الخميس وتأكد إنه ظاهر بالقائمة. جرّب أيضًا الإضافة بدون اسم وتأكد إنها مرفوضة برسالة واضحة.</p>
          </li>
        </ol>
        <p className={styles.starterTakeaway}><strong>دورك:</strong> اكتب في خانة الفكرة مين المستخدم وشو المشكلة اللي بتواجهه. اختيار التقنية بيجي بعد ما تحدّد شو بدك تبني.</p>
      </section>
      <ProjectPromptWorkshop prompts={BEGINNER_PROMPTS} guided />
      <footer className={styles.lessonNav}>
        <p>جرّبت أول ميزة ووثّقت تشغيلها؟ الآن طبّق مراجعة الكود والاختبار والنشر على نفس مشروعك.</p>
        <div className={styles.actions}><Link className={styles.primary} href={productionLessonPath(14)}>تابع إلى المحاضرة ١٤ <ArrowLeft size={16} aria-hidden="true" /></Link></div>
      </footer>
    </div>
  );
}
