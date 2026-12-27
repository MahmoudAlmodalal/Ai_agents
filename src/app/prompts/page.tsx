import styles from './prompt-library.module.css';
import Link from 'next/link';
import { coursePageMetadata } from '@/src/app/metadata';
import { PromptLibrary } from '@/src/components/PromptLibrary';
import { PROMPT_LIBRARY } from '@/src/lib/promptLibrary';

export const metadata = coursePageMetadata(
  'مكتبة البرومبتات',
  'ابحث وصفِّ البرومبتات الأصلية حسب مراحل بناء المشروع، وراجع مدخلاتها ومخرجاتها قبل نسخها. تخصيصات النص المحفوظة تبقى في متصفحك.',
);

export default function PromptsPage() {
  return (
    <div className={styles.page}>
      <PromptLibrary prompts={PROMPT_LIBRARY} guides={
        <div className="studio-guides">
      <aside className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6" aria-labelledby="guided-prompts-title">
        <h2 id="guided-prompts-title" className="text-lg font-black">أول مرة تبني مشروعًا؟</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">امشِ خطوة خطوة من فكرتك إلى رابط شغّال، مع برومبت يتكيّف مع نتائجك في كل مرحلة. إذا بدّك تجرّب أول ميزة فقط، ابدأ بالورشة القصيرة من سبعة برومبتات.</p>
        <Link className="home-hero-button home-hero-button-primary mt-3 me-2 min-h-11" href="/prompts/launch">ابنِ مشروعك وانشره خطوة بخطوة</Link>
        <Link className="home-hero-button home-hero-button-secondary mt-3 min-h-11" href="/learn/production/start">افتح البرومبتات الموجّهة للمبتدئ</Link>
        <Link className="home-hero-button home-hero-button-secondary mt-3 min-h-11" href="/prompts/studio" prefetch={false}>استوديو البرومبتات</Link>
      </aside>
      <aside className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6" aria-labelledby="review-prompts-title">
        <h2 id="review-prompts-title" className="text-lg font-black">بدك مراجعة، مش تنفيذ؟</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">مثال: معك مسودة متطلبات، بس بدك تعرف وين فيها غموض. اختَر «تحليل فقط» واطلب ملاحظة بمكانها وسببها، بدون تعديل الملف. خَلّي المخرَج قائمة أسئلة وتصحيحات مقترحة، وقرّر شو تعتمد قبل التنفيذ.</p>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">اسم العملية بيوضّح المطلوب من البرومبت، لكنه ما بيغيّر صلاحيات الوكيل. إذا ما بدك أي كتابة، استخدم أداة أو وضع قراءة فقط.</p>
        <a className="home-hero-button home-hero-button-secondary mt-3 min-h-11" href="/prompts/prompt-03-prd-review">افتح برومبت مراجعة المتطلبات</a>
      </aside>
        </div>
      } />
    </div>
  );
}
