'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import styles from './production.module.css';

type Phase = 'idle' | 'pending' | 'confirmed' | 'rejected';

const steps = {
  idle: { message: 'ابدأ بمسودة جاهزة، والقائمة لسه فاضية.', row: 'ما في صف بالقائمة', count: 'لا يوجد' },
  pending: { message: 'ظهر صف مؤقت، بس الخادم لسه ما أكّد الحفظ.', row: 'واجب البرمجة · بانتظار التأكيد', count: 'لا يوجد' },
  confirmed: { message: 'الخادم أكّد الحفظ، فتحوّل الصف المؤقت إلى واجب مؤكّد.', row: 'واجب البرمجة · حُفظ بتأكيد الخادم', count: 'واجب واحد' },
  rejected: { message: 'الخادم رفض الحفظ صراحةً. شلنا الصف المؤقت وأبقينا النص حتى يقدر الطالب يعدّله.', row: 'ما في صف بالقائمة', count: 'لا يوجد' },
} satisfies Record<Phase, { message: string; row: string; count: string }>;

export function SavePreviewPractice() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [ready, setReady] = useState(false);
  const result = useRef<HTMLParagraphElement>(null);
  const moveFocus = useRef(false);
  const step = steps[phase];

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    result.current?.focus();
  }, [phase]);

  function show(next: Phase) {
    moveFocus.current = true;
    setPhase(next);
  }

  return <section className={styles.workedTrace} aria-labelledby="save-preview-title">
    <p className={styles.eyebrow}>تمرين تفاعلي · محاكاة محلية فقط</p>
    <h2 id="save-preview-title" className={styles.jumpTarget}>ظهر الصف فورًا. هل تأكّد الحفظ؟</h2>
    <p>بعض الواجهات بتعرض الواجب فور الضغط عشان تكون أسرع، قبل وصول ردّ الخادم. جرّب الفرق بين الصف المؤقت والسجل المؤكّد. المحاكاة لا ترسل طلبًا ولا تحفظ بيانات.</p>
    <p ref={result} tabIndex={-1} role="status" className={`${styles.jumpTarget} mt-3 rounded-lg border border-current px-3 py-2 text-sm font-bold`}>{step.message}</p>
    <dl className={`${styles.concepts} mt-3`}>
      <div><dt>مسودة الإدخال</dt><dd>{phase === 'confirmed' ? 'أُغلقت بعد التأكيد' : 'واجب البرمجة'}</dd></div>
      <div><dt>المعروض بالقائمة</dt><dd>{step.row}</dd></div>
      <div><dt>واجبات أكّدها الخادم</dt><dd>{step.count}</dd></div>
    </dl>
    <div className={styles.actions}>
      {phase === 'idle' && <button type="button" className={`${styles.primary} disabled:opacity-50`} disabled={!ready} onClick={() => show('pending')}>حاكِ ضغط زر الحفظ</button>}
      {phase === 'pending' && <>
        <button type="button" className={styles.primary} onClick={() => show('confirmed')}>حاكِ قبول الخادم</button>
        <button type="button" className={styles.secondary} onClick={() => show('rejected')}>حاكِ رفض الخادم</button>
      </>}
      {(phase === 'confirmed' || phase === 'rejected') && <button type="button" className={styles.secondary} onClick={() => show('idle')}>ارجع لبداية المحاكاة</button>}
    </div>
    {!ready && <p className="mt-2 text-sm">التمرين التفاعلي يحتاج JavaScript. عند قبول صريح، ثبّت الصف؛ وعند رفض صريح، أزل الصف المؤقت واترك المدخلات.</p>}
    <div className={styles.traceTakeaways}>
      <p><strong>لو ما وصل أي رد:</strong> غياب التأكيد مش مثل الرفض الصريح. راجع <Link href="/learn/frontend-backend-integration#uncertain-write-title">مثال الحفظ مع انقطاع الاتصال</Link> قبل ما تعيد الإرسال.</p>
    </div>
  </section>;
}
