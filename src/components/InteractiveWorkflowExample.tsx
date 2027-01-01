'use client';

import React, { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';
import {
  FileText,
  Layout,
  Code2,
  CheckCircle2,
  Circle,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Laptop,
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  priority: 'urgent' | 'important' | 'normal';
  priorityLabel: string;
  done: boolean;
}

type TaskDemoChange = { kind: 'toggle'; title: string; before: boolean; after: boolean } | { kind: 'reset' };
type TaskDemo = { tasks: Task[]; change: TaskDemoChange | null };

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'إعداد هيكل المشروع مع Next.js 15 و Tailwind', priority: 'urgent', priorityLabel: 'عاجل', done: true },
  { id: '2', title: 'بناء نموذج المهام وتحديث حالة كل مهمة', priority: 'important', priorityLabel: 'مهم', done: true },
  { id: '3', title: 'إضافة تصفية المهام وتأثيرات الإنجاز الحركية', priority: 'normal', priorityLabel: 'عادي', done: false },
];

export const CODE_SNIPPET = `// src/hooks/useTasks.ts
import { useState } from 'react';

export interface Task {
  id: string;
  title: string;
  done: boolean;
}

// Page-state example only. This hook does not persist tasks.
export function useTasks(initialTasks: Task[]) {
  const [tasks, setTasks] = useState(initialTasks);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
  };

  return { tasks, toggleTask };
}`;

const steps = [
  { id: 1, title: '1. الفكرة ووثيقة الـ PRD', caption: 'المواصفات ونطاق MVP', icon: FileText,
    selected: 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-700 text-blue-950 dark:text-blue-100 shadow-xs', badge: 'bg-blue-600 text-white' },
  { id: 2, title: '2. شاشة التصميم (UI)', caption: 'محاكاة لتغيير حالة المهمة', icon: Layout,
    selected: 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-400 dark:border-purple-700 text-purple-950 dark:text-purple-100 shadow-xs', badge: 'bg-purple-600 text-white' },
  { id: 3, title: '3. مثال كود React', caption: 'خطّاف يوضّح منطق التبديل', icon: Code2,
    selected: 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100 shadow-xs', badge: 'bg-emerald-600 text-white' },
] as const;
type Step = typeof steps[number]['id'];
type WorkflowReturn = { step: Step; demo: TaskDemo; readingOpen: boolean; fromReading: boolean; href: string };
// Only genuine browser history traversal from a lesson reference retains the sample.
const workflowReturn = createHistoryScopedNavigationReturn<WorkflowReturn>();
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export interface InteractiveWorkflowExampleProps {
  className?: string;
}

export function InteractiveWorkflowExample({ className = '' }: InteractiveWorkflowExampleProps) {
  const [activeStep, setActiveStep] = useState<Step>(1);
  const [tabStop, setTabStop] = useState<Step>(1);
  const [taskDemo, setTaskDemo] = useState<TaskDemo>({ tasks: INITIAL_TASKS, change: null });
  const { tasks, change } = taskDemo;
  const tasksReset = change?.kind === 'reset';
  const [ready, setReady] = useState(false);
  const [wide, setWide] = useState(false);
  const root = useRef<HTMLElement>(null);
  const reading = useRef<HTMLDetailsElement>(null);
  const [returnTarget, setReturnTarget] = useState<(WorkflowReturn & { from: string }) | null>(null);
  const tabs = useRef<Partial<Record<Step, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const from = window.location.href;
    const cancelReturn = workflowReturn.takeAfterTraversal(from, saved => {
      if (!root.current?.isConnected) return;
      if (saved && window.location.href === from) {
        setActiveStep(saved.step);
        setTabStop(saved.step);
        setTaskDemo(saved.demo);
        if (reading.current) reading.current.open = saved.readingOpen;
        setReturnTarget({ ...saved, from });
      }
      setReady(true);
    });
    const query = window.matchMedia('(min-width: 40rem)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => { cancelReturn(); query.removeEventListener('change', sync); };
  }, []);

  useEffect(() => {
    if (!returnTarget) return;
    const inputEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;
    const finish = () => {
      cancelAnimationFrame(frame);
      setReturnTarget(null);
    };
    let frame = requestAnimationFrame(() => {
      if (window.location.href !== returnTarget.from || !root.current?.isConnected) { finish(); return; }
      // PRD, Stitch and React links each occur in both the reading and
      // interactive examples. Restore the one the learner actually used.
      const scope = returnTarget.fromReading
        ? reading.current
        : root.current?.querySelector('#step-panel-' + returnTarget.step);
      const link = Array.from(scope?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
        .find(item => item.href === returnTarget.href);
      if (!link?.isConnected) { finish(); return; }
      restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
      const deadline = performance.now() + 180;
      const keepVisible = (now: number) => {
        if (window.location.href !== returnTarget.from || !link.isConnected || document.activeElement !== link) { finish(); return; }
        const {top, bottom} = link.getBoundingClientRect();
        const header = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
        if (top < header || bottom > window.innerHeight) link.scrollIntoView({behavior: 'instant', block: 'center'});
        if (now < deadline) frame = requestAnimationFrame(keepVisible);
        else finish();
      };
      frame = requestAnimationFrame(keepVisible);
    });
    for (const event of inputEvents) window.addEventListener(event, finish, {capture: true, passive: true});
    return () => {
      cancelAnimationFrame(frame);
      for (const event of inputEvents) window.removeEventListener(event, finish, true);
    };
  }, [returnTarget]);

  function rememberReference(event: MouseEvent<HTMLElement>) {
    if (!ready) return;
    const link = internalSameTabLink(event);
    if (!link || !link.pathname.startsWith('/learn/') || !root.current?.contains(link)) return;
    workflowReturn.remember(window.location.href, {
      step: activeStep, demo: taskDemo, readingOpen: !!reading.current?.open,
      fromReading: !!reading.current?.contains(link), href: link.href,
    });
  }

  function chooseStep(step: Step, focusTab = false) {
    setActiveStep(step);
    setTabStop(step);
    if (focusTab) tabs.current[step]?.focus();
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, step: Step) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = steps.findIndex(({ id }) => id === step);
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = steps.length - 1;
    else if (event.key === (wide ? 'ArrowLeft' : 'ArrowDown')) next = (index + 1) % steps.length;
    else if (event.key === (wide ? 'ArrowRight' : 'ArrowUp')) next = (index + steps.length - 1) % steps.length;
    else return;
    event.preventDefault();
    const id = steps[next].id;
    setTabStop(id);
    tabs.current[id]?.focus();
  }

  const toggleTask = (id: string) => {
    setTaskDemo((prev) => {
      const task = prev.tasks.find(item => item.id === id);
      if (!task) return prev;
      return {
        tasks: prev.tasks.map(item => item.id === id ? { ...item, done: !task.done } : item),
        change: { kind: 'toggle', title: task.title, before: task.done, after: !task.done },
      };
    });
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const tasksChanged = tasks.some((task, index) => task.done !== INITIAL_TASKS[index].done);

  function resetTasks() {
    if (!tasksChanged) return;
    setTaskDemo({ tasks: INITIAL_TASKS, change: { kind: 'reset' } });
  }

  return (
    <section
      ref={root}
      onClickCapture={rememberReference}
      aria-label="مثال تفاعلي مصغر"
      dir="rtl"
      className={`w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6 lg:p-7 shadow-xs ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-[var(--border-color)]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100/80 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>محاكاة تعليمية داخل الصفحة</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text-main)]">
            جرّب رحلة مبسطة من فكرة إلى واجهة وكود
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            مثال لتطبيق مهام: اقرأ مسودة المواصفات، جرّب تغيير حالة مهمة، ثم شوف منطقها في React. هاي المحاكاة ما بتحفظ تغييراتك بعد إعادة التحميل. إذا فتحت درسًا من المثال ورجعت بزر الرجوع في المتصفح، بتقدر تكمّل تجربتك المؤقتة. فتح الصفحة من قائمة التنقل من جديد بيبدأ المثال بحالته الأصلية.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-1.5 bg-[var(--bg-card-subtle)] p-1.5 rounded-xl border border-[var(--border-color)] self-start sm:self-auto">
          <span className="text-xs font-semibold px-2 text-[var(--text-muted)]">
            {`خطوة ${activeStep} من 3`}
          </span>
        </div>
      </div>

      <details ref={reading} className="mt-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-4">
        <summary id="workflow-reading-mode" className={`min-h-[44px] cursor-pointer rounded-md py-2 text-base font-black ${focusRing}`}>اقرأ المثال من غير ما تشغّل المحاكاة</summary>
        <section aria-labelledby="workflow-reading-mode" className="pb-4">
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">تبديل المهام داخل المعاينة يحتاج JavaScript. تقدَر تقرأ المثال وتفتح دروس المراحل، والكود أدناه للنسخ اليدوي فقط.</p>
          <ol aria-label="رحلة المثال بالقراءة" className="mt-3 grid gap-2 text-sm leading-7 sm:grid-cols-3">
            <li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
              <h3 className="font-bold">1. المواصفات</h3>
              <p>مواصفة DevFocus تقترح مهام سريعة وأولويات وحفظًا محليًا. الحفظ متطلب للمنتج المقترح، مش نتيجة مثبتة هنا.</p>
            </li>
            <li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
              <h3 className="font-bold">2. الواجهة</h3>
              <p>في البداية مهمتان مكتملتان من ثلاث. توقّع شو بيتغيّر لو أتممت الثالثة ثم ألغيت إكمال الأولى.</p>
            </li>
            <li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
              <h3 className="font-bold">3. الكود</h3>
              <p>الدالة أدناه تقارن المعرّف وتبدّل حالة المهمة وحدها. العداد مشتق من القائمة؛ ما في حفظ دائم أو تنفيذ للكود بمجرد قراءته.</p>
            </li>
          </ol>
          <div className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7">
            <h3 className="font-bold">توقّعات مكتوبة للمقارنة، مش تشغيلًا</h3>
            <ol className="mt-1 list-decimal space-y-1 ps-5">
              <li>البداية: 2 من 3، الأولى والثانية مكتملتان.</li>
              <li>أكمِل الثالثة: 3 من 3. ثم ألغِ إكمال الأولى: 2 من 3، لكن الثانية والثالثة مكتملتان الآن.</li>
              <li>إعادة حالة المهام: 2 من 3، وتعود الأولى والثانية مكتملتين. العدد نفسه لا يثبت أن المهام نفسها مكتملة.</li>
            </ol>
            <p className="mt-2">إذا شغّلت المحاكاة، قارن حالة كل مهمة والعداد معًا. إذا اكتفيت بالقراءة، سجّل التفاعل «لم يُنفّذ».</p>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {[
              ['/learn/prd-specification', 'اقرأ صياغة المواصفات'],
              ['/learn/stitch-reference-screen', 'اقرأ تصميم الشاشة المرجعية'],
              ['/learn/react-components-state', 'اقرأ شرح حالة React'],
            ].map(([href, label]) => <li key={href}><Link href={href}
              className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline ${focusRing}`}>{label}</Link></li>)}
          </ul>
          <p id="workflow-plain-code-label" className="mt-2 text-sm font-bold">كود تبديل الحالة للنسخ اليدوي</p>
          <pre dir="ltr" tabIndex={0} aria-labelledby="workflow-plain-code-label"
            className={`mt-2 max-h-56 max-w-full select-all overflow-auto rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 text-left font-mono text-xs leading-6 ${focusRing}`}><code>{CODE_SNIPPET}</code></pre>
          <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(CODE_SNIPPET)}`} download="useTasks.ts"
            className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline ${focusRing}`}>نزّل ملف المثال <bdi dir="ltr" className="ms-1">useTasks.ts</bdi></a>
        </section>
      </details>
      {!ready && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">إذا أدوات المحاكاة مش جاهزة، الشرح والكود متاحين من خيار القراءة أعلاه.</p>}

      {ready && <p id="workflow-tab-keys" className="mt-4 text-xs leading-6 text-[var(--text-muted)]">
        بالكيبورد: {wide ? 'سهم لليسار ينقلك للخطوة التالية، ولليمين يرجّعك للسابقة.' : 'سهم لتحت ينقلك للخطوة التالية، ولفوق يرجّعك للسابقة.'}
        {' '}الأسهم ما بتفتح الخطوة؛ اضغط <kbd dir="ltr">Enter</kbd> أو المسافة لفتحها. عند الرجوع للشريط بالكيبورد بترجع للخطوة المفتوحة.
      </p>}
      <div role="tablist" aria-label="خطوات تحويل الفكرة إلى مشروع" aria-orientation={wide ? 'horizontal' : 'vertical'}
        aria-describedby={ready ? 'workflow-tab-keys' : undefined}
        onBlur={event => {
          // Manual activation: arrows may focus an unopened tab. Once focus
          // leaves the group, the selected tab is the next keyboard entry.
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setTabStop(activeStep);
        }}
        className={`${ready ? 'mt-2' : 'mt-5'} grid grid-cols-1 gap-2.5 sm:grid-cols-3`}>
        {steps.map(({ id, title, caption, icon: Icon, selected, badge }) => (
          <button type="button" role="tab" key={id} id={`step-tab-${id}`}
            ref={(element) => { tabs.current[id] = element; }}
            aria-selected={activeStep === id} aria-controls={`step-panel-${id}`}
            tabIndex={tabStop === id ? 0 : -1} disabled={!ready}
            onFocus={() => setTabStop(id)} onClick={() => chooseStep(id)} onKeyDown={(event) => moveTab(event, id)}
            className={`flex min-h-[44px] min-w-0 items-center gap-3 rounded-xl border p-3 text-start transition-all disabled:opacity-60 ${focusRing} ${
              activeStep === id ? selected : 'border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-surface)]'
            }`}>
            <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
              activeStep === id ? badge : 'bg-[var(--border-color)] text-[var(--text-muted)]'
            }`}>{id}</span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{title}</span>
              </span>
              <span className="block text-xs opacity-80">{caption}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Step Panels Content */}
      <div className="mt-5">
        {steps.filter(({ id }) => id !== activeStep).map(({ id }) => (
          <div hidden key={id} role="tabpanel" id={`step-panel-${id}`} aria-labelledby={`step-tab-${id}`} />
        ))}
        {/* Step 1: PRD */}
        {activeStep === 1 && (
          <div
            role="tabpanel"
            id="step-panel-1"
            aria-labelledby="step-tab-1"
            tabIndex={0}
            className={`space-y-4 rounded-md ${focusRing}`}
          >
            <div className="p-3.5 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] text-xs sm:text-sm">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1 flex items-center gap-1">
                <span>💬 أمر البرومبت الموجَّه للذكاء الاصطناعي (Prompt):</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed select-all">
                &quot;أريد بناء تطبيق إدارة مهام يومية للمطورين (<bdi dir="ltr" className="font-mono">DevFocus</bdi>): مهام سريعة، تحديد الأولوية بنقرة واحدة، وحفظ البيانات محلياً على الجهاز دون الحاجة لخادم أو تسجيل دخول.&quot;
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-blue-200 dark:border-blue-900 bg-[var(--bg-card)] space-y-3.5">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
                <div className="font-bold text-sm text-[var(--text-main)] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>مخرج وثيقة المواصفات (<bdi dir="ltr">PRD</bdi>)</span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 text-[11px] font-bold">
                  مسودة مثال تعليمي
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-lg bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
                  <div className="text-xs font-bold text-[var(--text-main)] mb-1">1. المشكلة والجمهور المستهدف</div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    المطورون يتشتتون من أدوات إدارة المهام المعقدة. الحل: أداة مركزة وسريعة تفتح فوراً وتحفظ محلياً.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
                  <div className="text-xs font-bold text-[var(--text-main)] mb-1">2. نطاق الإصدار الأول (<bdi dir="ltr">MVP</bdi>)</div>
                  <ul className="text-xs text-[var(--text-muted)] space-y-1 list-disc list-inside">
                    <li>إدخال سريع للمهمة</li>
                    <li>3 أولويات (عاجل، مهم، عادي)</li>
                    <li>تخزين محلي عبر <code dir="ltr" className="font-mono">localStorage</code></li>
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
                  <div className="text-xs font-bold text-[var(--text-main)] mb-1">3. معايير القبول</div>
                  <ul className="text-xs text-[var(--text-muted)] space-y-1 list-disc list-inside">
                    <li>فتح فوري دون انتظار خادم</li>
                    <li>لا يتطلب أي مصادقة أو حساب</li>
                    <li>حفظ الحالة تلقائياً في المنتج المقترح؛ لم يُختبر هنا.</li>
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs border-t border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">
                  تعلّم كيفية صياغة وتوليد هذه الوثيقة عملياً:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/learn/discovery-grill-me"
                    className={`inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 text-blue-600 dark:text-blue-400 hover:underline font-semibold ${focusRing}`}
                  >
                    <span>موضوع 02: استجواب الفكرة (Grill Me)</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/learn/prd-specification"
                    className={`inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 text-blue-600 dark:text-blue-400 hover:underline font-semibold ${focusRing}`}
                  >
                    <span>موضوع 03: وثيقة متطلبات المنتج (PRD)</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Interactive UI */}
        {activeStep === 2 && (
          <div
            role="tabpanel"
            id="step-panel-2"
            aria-labelledby="step-tab-2"
            tabIndex={0}
            className={`space-y-4 rounded-md ${focusRing}`}
          >
            <div className="p-3.5 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] text-xs sm:text-sm">
              <div className="text-xs font-semibold text-purple-600 dark:text-purple-400 mb-1 flex items-center gap-1">
                <span>💬 أمر توليد الواجهة (<bdi dir="ltr">UI System Prompt</bdi>):</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed select-all">
                &quot;صمّم شاشة واجهة تفاعلية بسيطة لتطبيق <bdi dir="ltr" className="font-mono">DevFocus</bdi>: بطاقات مهام واضحة، ألوان أولويات دلالية، وعداد إنجاز حي يتفاعل فورياً مع نقرات المستخدم.&quot;
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-purple-200 dark:border-purple-900 bg-[var(--bg-card)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-main)]">
                  <Laptop className="w-4 h-4 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  <span>محاكاة لشاشة المهام: جرّب تغيّر حالة مهمة</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span role="status" className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
                    {tasksReset ? 'رجعت مهام المثال لحالة البداية. ' : ''}{`تم إنجاز ${completedCount} من أصل ${tasks.length} مهام`}
                  </span>
                  <button type="button" onClick={resetTasks} disabled={!ready} aria-disabled={!tasksChanged}
                    className={`min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 text-xs font-bold text-[var(--text-main)] aria-disabled:opacity-60 ${focusRing}`}>
                    أعد حالة المهام
                  </button>
                </div>
              </div>

              <p data-workflow-last-change="" className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 [overflow-wrap:anywhere]">
                {change?.kind === 'toggle' ? <>
                  <strong>آخر تغيير: </strong>{change.title} · {change.before ? 'مكتملة' : 'غير مكتملة'} ← أصبحت {change.after ? 'مكتملة' : 'غير مكتملة'}.
                </> : change?.kind === 'reset' ? 'آخر إجراء: أعدت حالات المهام الأصلية، وليس العداد وحده.' : 'لم تغيّر أي مهمة بعد؛ الحالة الحالية هي عينة البداية.'}
              </p>
              <div className="space-y-2">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    disabled={!ready}
                    onClick={() => toggleTask(task.id)}
                    aria-pressed={task.done}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border p-3 text-start transition-all ${focusRing} ${
                      task.done
                        ? 'bg-[var(--bg-card-subtle)] border-[var(--border-color)] text-[var(--text-muted)] line-through'
                        : 'bg-[var(--bg-surface)] hover:border-purple-300 dark:hover:border-purple-700 border-[var(--border-color)] text-[var(--text-main)] shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {task.done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400 shrink-0" aria-hidden="true" />
                      )}
                      <span className="text-xs sm:text-sm font-medium">{task.title}</span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${
                        task.priority === 'urgent'
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                          : task.priority === 'important'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      {task.priorityLabel}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs border-t border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">
                  تعلّم أسرار تصميم وتوليد هذه الواجهات الذكية:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/learn/stitch-reference-screen"
                    className={`inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 text-purple-600 dark:text-purple-400 hover:underline font-semibold ${focusRing}`}
                  >
                    <span>موضوع 21: الشاشة المرجعية في Stitch</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/learn/design-system-rules"
                    className={`inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 text-purple-600 dark:text-purple-400 hover:underline font-semibold ${focusRing}`}
                  >
                    <span>موضوع 22: قواعد نظام التصميم</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Clean Code */}
        {activeStep === 3 && (
          <div
            role="tabpanel"
            id="step-panel-3"
            aria-labelledby="step-tab-3"
            tabIndex={0}
            className={`space-y-4 rounded-md ${focusRing}`}
          >
            <div className="p-3.5 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] text-xs sm:text-sm">
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1">
                <span>💬 أمر توليد الكود النظيف (<bdi dir="ltr">Clean Code Prompt</bdi>):</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed select-all">
                &quot;اكتب كود <bdi dir="ltr" className="font-mono">React 19 + TypeScript</bdi> نظيف مع خطاف مخصص (<bdi dir="ltr" className="font-mono">Custom Hook</bdi>) لتبديل حالة المهام داخل الصفحة. خليك على حالة React في هذا المثال من دون تخزين دائم.&quot;
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-gray-950 text-gray-100 overflow-hidden shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-main)]">
                <div className="flex min-w-0 items-center gap-2 font-mono" dir="ltr">
                  <Code2 className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <span className="[overflow-wrap:anywhere]">src/hooks/useTasks.ts</span>
                </div>
                <CopyTextWithFallback text={CODE_SNIPPET} kind="code" />
              </div>

              <pre tabIndex={0} aria-label="كود تبديل حالة المهام" className={`overflow-x-auto p-4 font-mono text-xs leading-relaxed text-emerald-300/90 ${focusRing}`} dir="ltr">
                <code>{CODE_SNIPPET}</code>
              </pre>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-gray-900/80 border-t border-gray-800 text-xs text-gray-300">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>مبدأ <bdi dir="ltr">YAGNI</bdi>: كود بسيط بدون مكتبات إضافية</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>أنواع <bdi dir="ltr">TypeScript</bdi> دقيقة وقوية</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>الحالة مؤقتة؛ حفظها بعد الإغلاق خطوة منفصلة لم نختبرها هنا</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] text-xs">
              <span className="text-[var(--text-muted)]">
                تعلّم هندسة الأكواد النظيفة وبناء المكونات:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/learn/react-components-state"
                  className={`inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold ${focusRing}`}
                >
                  <span>موضوع 31: React المكونات والحالة</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>

                <Link
                  href="/learn/nextjs-app-router"
                  className={`inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold ${focusRing}`}
                >
                  <span>موضوع 33: Next.js App Router</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-5 mt-5 border-t border-[var(--border-color)]">
        <button
          type="button"
          disabled={!ready || activeStep === 1}
          onClick={() => chooseStep(Math.max(1, activeStep - 1) as Step, true)}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-all ${focusRing} ${
            activeStep === 1
              ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] text-[var(--text-muted)]'
              : 'border-[var(--border-color)] hover:bg-[var(--bg-card-subtle)] text-[var(--text-main)]'
          }`}
        >
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span>الخطوة السابقة</span>
        </button>

        <span aria-hidden="true" className="text-xs font-bold text-[var(--text-muted)]">{activeStep}/3</span>

        <button
          type="button"
          disabled={!ready || activeStep === 3}
          onClick={() => chooseStep(Math.min(3, activeStep + 1) as Step, true)}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-all ${focusRing} ${
            activeStep === 3
              ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] text-[var(--text-muted)]'
              : 'bg-blue-600 hover:bg-blue-700 text-white border-transparent shadow-2xs'
          }`}
        >
          <span>الخطوة التالية</span>
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
