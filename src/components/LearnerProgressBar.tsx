'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { DASHBOARD_CHECKLISTS_PATH } from '@/src/lib/dashboardAnchors';
import { ArrowUpRight, BarChart3, ShieldCheck } from 'lucide-react';
import type { TopicCategory, TopicItem } from '@/src/types/topic.ts';
import {
  calculateChecklistProgress,
  subscribeAllApplicationChecklists,
  type ChecklistProgressSummary,
} from '@/src/lib/applicationChecklist.ts';

const CATEGORY_NAMES: Record<TopicCategory, string> = {
  all: 'كافة الموضوعات',
  foundations: 'المرحلة التأسيسية',
  architecture: 'المعمارية والنمذجة',
  database: 'قواعد البيانات والتخزين',
  frontend: 'الواجهات والفرونت إند',
  qa: 'الجودة والاختبارات',
  reference: 'المراجع والأدوات المتقدمة',
};

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
type Scope = 'foundations' | 'current' | 'all';

export interface LearnerProgressBarProps {
  topics: readonly Pick<TopicItem, 'category' | 'slug' | 'checklist'>[];
  selectedCategory?: TopicCategory;
  className?: string;
}

export function LearnerProgressBar({
  topics,
  selectedCategory = 'all',
  className = '',
}: LearnerProgressBarProps) {
  const [scope, setScope] = useState<Scope>('foundations');
  const dashboardScopeId = useId();
  const statusText = useRef<HTMLParagraphElement>(null);
  const canShowCurrent = selectedCategory !== 'all' && selectedCategory !== 'foundations';
  const activeScope = scope === 'current' && !canShowCurrent ? 'foundations' : scope;
  const effectiveCategory = activeScope === 'current' ? selectedCategory : activeScope;
  // Keep the first server and browser renders identical; no zero until storage has been read.
  const [snapshot, setSnapshot] = useState<{ category: TopicCategory; result: ChecklistProgressSummary } | null>(null);
  const readSummary = useCallback(() => {
    setSnapshot({ category: effectiveCategory, result: calculateChecklistProgress(topics, effectiveCategory) });
  }, [topics, effectiveCategory]);

  useEffect(() => {
    readSummary();
    return subscribeAllApplicationChecklists(readSummary);
  }, [readSummary]);

  const summary = snapshot?.category === effectiveCategory ? snapshot.result : null;
  const hasRead = snapshot !== null;
  const status = summary?.storageStatus ?? 'loading';
  const scopeLabel = CATEGORY_NAMES[effectiveCategory];
  const ready = summary && status === 'available' && summary.checklistTopics > 0;
  const hasProblem = status === 'read-error' || status === 'invalid' || status === 'write-error';
  const measurement = !hasRead
    ? 'قراءة اختيارات القوائم تحتاج JavaScript. ما قرأنا العدد بعد، وهذا مش معناه إنه صفر.'
    : status === 'loading'
      ? 'جارٍ قراءة اختيارات القوائم من هذا المتصفح…'
    : status === 'write-error'
      ? 'في اختيارات من هذه الجلسة ما تأكّد حفظها، لذلك العدد مش مؤكد.'
      : hasProblem
        ? 'ما قدرنا نقرأ الاختيارات المحفوظة. هذا لا يعني أنها فارغة.'
        : ready
          ? `قوائم محدّدة بالكامل: ${summary.completedTopics} من ${summary.checklistTopics} في ${scopeLabel}`
          : 'ما في قوائم تحقق في هذا القسم.';

  function retrySummary(){
    readSummary();
    const target=statusText.current;
    if(!target)return;
    target.focus({preventScroll:true});
    // The warning can become a shorter count and remove the retry button.
    // Align the updated message only while it remains the intended focus.
    requestAnimationFrame(()=>{
      if(target.isConnected&&document.activeElement===target)target.scrollIntoView({behavior:'instant',block:'center'});
    });
  }

  const options: ReadonlyArray<readonly [Scope, string]> = [
    ['foundations', CATEGORY_NAMES.foundations],
    ...(canShowCurrent ? [['current', 'القسم الحالي'] as const] : []),
    ['all', CATEGORY_NAMES.all],
  ];

  return (
    <section aria-label="ملخص اختيارات قوائم التحقق"
      className={`w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-xs ${className}`}>
      <div className="flex flex-col items-start justify-between gap-3 lg:flex-row">
        <h3 className="inline-flex items-center gap-2 text-base font-black text-[var(--text-main)]">
          <BarChart3 className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />اختيارات قوائم التحقق
        </h3>
        {hasRead && <div role="group" aria-label="نطاق قوائم التحقق" className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-1 text-xs">
          {options.map(([value, label]) => <button key={value} type="button"
            aria-pressed={activeScope === value} onClick={() => setScope(value)}
            className={`min-h-[44px] rounded-lg px-2.5 font-bold ${focus} ${activeScope === value ? 'bg-[var(--bg-surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--text-muted)]'}`}>
            {label}
          </button>)}
        </div>}
      </div>

      <p ref={statusText} role="status" tabIndex={-1} className={`mt-3 text-sm font-bold leading-6 text-[var(--text-main)] ${focus}`}>{measurement}</p>
      {ready && <div className="mt-3 space-y-1.5">
        <div role="progressbar" aria-label={`نسبة بنود التحقق المختارة في ${scopeLabel}`}
          aria-valuenow={summary.percentage} aria-valuemin={0} aria-valuemax={100}
          aria-valuetext={`${summary.completedChecklistItems} من ${summary.totalChecklistItems} بندًا مختارًا`}
          className="h-3 overflow-hidden rounded-full border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-0.5">
          <div className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-teal-600" style={{ width: `${summary.percentage}%` }} />
        </div>
        <p className="text-xs text-[var(--text-muted)]">{summary.completedChecklistItems} من {summary.totalChecklistItems} بندًا مختارًا</p>
      </div>}
      {hasProblem && <button type="button" onClick={retrySummary}
        className={`mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focus}`}>أعد قراءة الاختيارات</button>}

      <div className="mt-3 flex flex-wrap items-start justify-between gap-2 border-t border-[var(--border-color)] pt-3">
        <p className="flex flex-1 basis-56 items-start gap-2 text-xs leading-6 text-[var(--text-muted)]">
          <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          <span>هذه اختياراتك في هذا المتصفح، مش دليل على إكمال الدرس أو نجاح مشروعك.</span>
        </p>
        {hasRead ? <div className="max-w-full">
          <a href={DASHBOARD_CHECKLISTS_PATH} aria-describedby={dashboardScopeId} className={`inline-flex min-h-[44px] items-center gap-1 rounded text-xs font-bold text-[var(--primary)] underline underline-offset-4 ${focus}`}>
            اعرض القوائم المحفوظة في لوحة تعلّمي <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          <p id={dashboardScopeId} className="text-xs leading-6 text-[var(--text-muted)]">اختيار القسم بيغيّر هالملخّص فقط. لوحة تعلّمي بتعرض القوائم المسجّلة من كل الأقسام في هذا المتصفح.</p>
        </div> : <a href="/learn" className={`inline-flex min-h-[44px] items-center rounded text-xs font-bold text-[var(--primary)] underline underline-offset-4 ${focus}`}>تصفّح فهرس المواضيع</a>}
      </div>
    </section>
  );
}
