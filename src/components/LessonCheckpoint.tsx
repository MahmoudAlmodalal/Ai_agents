import type { ReactNode } from 'react';
import type { LessonCheckpoint as Checkpoint } from '@/src/types/learning';
import { LessonText } from './LessonText';

export function LessonCheckpoint({ entry, children }: { entry: Checkpoint; children?: ReactNode }) {
  return (
    <section aria-labelledby="lesson-checkpoint" className="mb-6 space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 text-[var(--text-muted)] [overflow-wrap:anywhere] sm:p-6 sm:text-base sm:leading-8">
      <h2 id="lesson-checkpoint" tabIndex={-1} className="scroll-mt-28 text-lg font-black text-[var(--text-main)]">من الفكرة إلى التطبيق</h2>
      {children}
      <p><LessonText text={entry.example} /></p>
      <p className="border-s-4 border-[var(--primary)] ps-3 font-bold text-[var(--text-main)]"><LessonText text={entry.question} /></p>
      <details className="rounded-xl bg-[var(--bg-surface)] px-4">
        <summary className="min-h-11 cursor-pointer py-2 font-bold text-[var(--primary)]">جرّب الإجابة ثم اكشف التفسير</summary>
        <p className="pb-4"><LessonText text={entry.answer} /></p>
      </details>
      <p><strong className="text-[var(--text-main)]">دورك الآن · </strong><LessonText text={entry.project} /></p>
    </section>
  );
}
