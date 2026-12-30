'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { diagramSourceExtensions } from './diagramSourceExtensions';
import {internalSameTabLink} from '@/src/lib/localNavigationReturn';
import {rememberDiagramGuideReturn} from './diagramGuideReturn';
import {
  DiagramLabItem,
  type DiagramTopicLinks,
  STATE_ERD_GUIDE_PATH,
  ACTIVITY_SEQUENCE_GUIDE_PATH,
  DOMAIN_CLASS_GUIDE_PATH,
  USERFLOW_SEQUENCE_GUIDE_PATH,
  type LinkedDiagramComparison,
} from '@/src/data/diagram-lab.ts';
import {
  HelpCircle,
  Target,
  ExternalLink,
  BookOpen,
  ArrowLeftRight,
  Sparkles,
} from 'lucide-react';

export type DiagramComparisonSelection = { first: string; second: string };

interface DiagramSideBySideProps {
  items: DiagramLabItem[];
  topicLinks: DiagramTopicLinks;
  initialPreset?: LinkedDiagramComparison;
  selection: DiagramComparisonSelection | null;
  onSelect: (selection: DiagramComparisonSelection) => void;
}

interface PresetComparison {
  id: string;
  title: string;
  diagramAId: string;
  diagramBId: string;
  keyTakeaway: string;
}

const PRESET_COMPARISONS: PresetComparison[] = [
  {
    id: 'userflow-vs-sequence',
    title: 'User Flow مقابل Sequence Diagram',
    diagramAId: 'user-flow',
    diagramBId: 'sequence',
    keyTakeaway:
      'User Flow يبيّن شو يشوف المستخدم وشو يقدر يعمل وهو مستنّي تأكيد الحفظ. Sequence يبيّن ترتيب الرسائل ومين أرسلها ومين ردّ. ظهور صف مؤقّت قبل الردّ ما بيثبت إن الطلب انحفظ.',
  },
  {
    id: 'activity-vs-sequence',
    title: 'Activity مقابل Sequence',
    diagramAId: 'activity',
    diagramBId: 'sequence',
    keyTakeaway: 'Activity يشرح شرط القرار والمسارات الناتجة. Sequence يشرح ترتيب الرسائل ومن يرسلها ولمن. في مثال طلب الاستعارة، حدد أولًا إذا بدك توضح مسار البيانات الناقصة أو تتابع الطلب والرد بين الواجهة والخدمة.',
  },
  {
    id: 'sequence-vs-state',
    title: 'Sequence مقابل State',
    diagramAId: 'sequence',
    diagramBId: 'state',
    keyTakeaway: 'Sequence يبيّن من يرسل الرسالة ولمن وبأي ترتيب. State يبيّن حالة طلب واحد وما الحدث الذي يسمح بتغييرها. إفادة الموافقة في رسالة لا تعني أن التسليم حصل.',
  },
  {
    id: 'domain-vs-erd',
    title: 'Domain Model مقابل ERD',
    diagramAId: 'domain-model',
    diagramBId: 'erd',
    keyTakeaway:
      'Domain Model مفاهيمي خالص بمصطلحات الأعمال دون حقول أجنبية أو أنواع بيانات؛ بينما ERD تصميم تقني لجداول قواعد البيانات يحدد PK و FK والتطبيع 3NF وسلامة المراجع.',
  },
  {
    id: 'state-vs-erd',
    title: 'State مقابل ERD',
    diagramAId: 'state',
    diagramBId: 'erd',
    keyTakeaway: 'في طلب الاستعارة، State يبيّن الحدث اللي يغيّر حالة الطلب. ERD يبيّن وين ينحفظ الطلب وكيف يرتبط بصاحبه. وجود حقل حالة ما بيثبت حفظ تاريخ الانتقالات.',
  },
  {
    id: 'domain-vs-class',
    title: 'Domain Model مقابل Class',
    diagramAId: 'domain-model',
    diagramBId: 'class',
    keyTakeaway: 'في طلب الاستعارة، نموذج المجال يوضّح معنى الطالب والمعدّة والطلب وعلاقتهم. مخطط الكلاسات يوضّح مين بالكود مسؤول عن فحص توفّر المعدّة. تحويل كل مفهوم إلى كلاس مستقل مش شرط.',
  },
  {
    id: 'erd-vs-class',
    title: 'ERD مقابل Class Diagram',
    diagramAId: 'erd',
    diagramBId: 'class',
    keyTakeaway:
      'ERD يبيّن كيف تُخزّن البيانات وما قيودها. Class Diagram يبيّن مسؤوليات الكلاسات وعلاقاتها؛ يستفيد من هيكل ERD لكنه لا يفرض أن كل جدول هو كلاس واحد.',
  },
  {
    id: 'usecase-vs-activity',
    title: 'Use Case مقابل Activity Diagram',
    diagramAId: 'use-case',
    diagramBId: 'activity',
    keyTakeaway:
      'Use Case يحدد الفواعل وما يحق لهم فعله وحدود النظام بصيغة PlantUML؛ بينما Activity Diagram يوضح الخوارزمية الإجرائية التفصيلية وتفرعات القرارات أثناء تنفيذ العملية.',
  },
];

const resultJumpClass = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const resultTitleClass = 'scroll-mt-32 rounded-md text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function focusComparisonPart(target: HTMLElement | null) {
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'center', behavior: 'instant' });
}

function ComparisonSourceDownload({ item, position }: { item: DiagramLabItem; position: 'الأول' | 'الثاني' }) {
  const filename = `${item.id}.${diagramSourceExtensions[item.family]}`;
  return <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(item.sourceCode)}`} download={filename}
    className={`${resultJumpClass} max-w-full flex-wrap gap-x-1`}
    aria-label={`تنزيل مصدر المخطط ${position}: ${item.name}`}>
    نزّل المصدر المعروض <bdi dir="ltr" className="[overflow-wrap:anywhere]">{filename}</bdi>
  </a>;
}

export const DiagramSideBySide: React.FC<DiagramSideBySideProps> = ({ items, topicLinks, initialPreset, selection, onSelect }) => {
  const firstSelector = useRef<HTMLSelectElement>(null);
  const secondSelector = useRef<HTMLSelectElement>(null);
  const firstResult = useRef<HTMLHeadingElement>(null);
  const secondResult = useRef<HTMLHeadingElement>(null);
  const initial = PRESET_COMPARISONS.find(preset => preset.id === initialPreset);
  const diagramAId = selection?.first ?? initial?.diagramAId ?? 'user-flow';
  const diagramBId = selection?.second ?? initial?.diagramBId ?? 'sequence';

  const diagramA = items.find((i) => i.id === diagramAId) || items[0];
  const diagramB = items.find((i) => i.id === diagramBId) || items[4];

  const topicA = topicLinks[diagramA.id];
  const topicB = topicLinks[diagramB.id];
  const activePreset = PRESET_COMPARISONS.find(preset =>
    (diagramAId === preset.diagramAId && diagramBId === preset.diagramBId) ||
    (diagramAId === preset.diagramBId && diagramBId === preset.diagramAId));

  const applyPreset = (preset: PresetComparison) => {
    if (activePreset?.id === preset.id) return;
    onSelect({ first: preset.diagramAId, second: preset.diagramBId });
  };

  function swapDiagrams() {
    onSelect({ first: diagramBId, second: diagramAId });
  }

  function rememberGuide(event:React.MouseEvent<HTMLAnchorElement>){
    const link=internalSameTabLink(event);
    if(link)rememberDiagramGuideReturn(link.pathname+link.hash,diagramAId,diagramBId);
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Presets Header */}
      <div className="p-5 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <h3 className="text-sm font-black text-[var(--text-main)]">
            مقارنات منهجية شائعة (اختر مقارنة جاهزة):
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PRESET_COMPARISONS.map((preset) => {
            const isActive = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => applyPreset(preset)}
                className={`min-h-[44px] p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] rounded-2xl text-right transition-all border cursor-pointer ${
                  isActive
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] font-black shadow-2xs'
                    : 'border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--brand-primary)]/40 font-medium'
                }`}
              >
                <div className="text-xs font-bold leading-5">{preset.title}</div>
              </button>
            );
          })}
        </div>
        <p role="status" className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-main)]">
          {activePreset?.keyTakeaway ?? (diagramA.id === diagramB.id
            ? 'أنت تقارن المخطط نفسه. اختَر مخططًا ثانيًا مختلفًا لتشوف الفرق.'
            : 'هذه مقارنة من اختيارك. ابدأ بالسؤال الذي يجيب عنه كل مخطط، ثم قارن ما يظهر في أحدهما ولا يظهر في الثاني.')}
        </p>
        {diagramA.id === diagramB.id && <button type="button" className={resultJumpClass}
          aria-controls="select-diagram-b" onClick={() => focusComparisonPart(secondSelector.current)}>
          انتقل لاختيار مخطط ثانٍ مختلف
        </button>}
        {activePreset?.id === 'state-vs-erd' && <a href={STATE_ERD_GUIDE_PATH} data-diagram-guide-return="" onClick={rememberGuide}
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح تمرين طلب الاستعارة في دليل المخططات
        </a>}
        {activePreset?.id === 'activity-vs-sequence' && <a href={ACTIVITY_SEQUENCE_GUIDE_PATH} data-diagram-guide-return="" onClick={rememberGuide}
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح تمرين تفرّع المسارات في دليل المخططات
        </a>}
        {activePreset?.id === 'userflow-vs-sequence' && <a href={USERFLOW_SEQUENCE_GUIDE_PATH} data-diagram-guide-return="" onClick={rememberGuide}
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح تمرين الصف قبل تأكيد الحفظ
        </a>}
        {activePreset?.id === 'domain-vs-class' && <a href={DOMAIN_CLASS_GUIDE_PATH} data-diagram-guide-return="" onClick={rememberGuide}
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح تمرين الفرق بين مفاهيم المجال ومسؤوليات الكود
        </a>}
      </div>

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Selector A */}
        <div className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] space-y-2">
          <label
            htmlFor="select-diagram-a"
            className="text-xs font-bold text-[var(--text-muted)] block"
          >
            المخطط الأول:
          </label>
          <select
            id="select-diagram-a"
            ref={firstSelector}
            value={diagramAId}
            onChange={event => onSelect({ first: event.currentTarget.value, second: diagramBId })}
            className="min-h-[44px] w-full p-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-xs font-bold text-[var(--text-main)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.orderInLab}. {item.title} ({item.family})
              </option>
            ))}
          </select>
        </div>

        {/* Selector B */}
        <div className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] space-y-2">
          <label
            htmlFor="select-diagram-b"
            className="text-xs font-bold text-[var(--text-muted)] block"
          >
            المخطط الثاني:
          </label>
          <select
            id="select-diagram-b"
            ref={secondSelector}
            value={diagramBId}
            onChange={event => onSelect({ first: diagramAId, second: event.currentTarget.value })}
            className="min-h-[44px] w-full p-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-xs font-bold text-[var(--text-main)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.orderInLab}. {item.title} ({item.family})
              </option>
            ))}
          </select>
        </div>
      </div>

      <button type="button" onClick={swapDiagrams} disabled={diagramAId === diagramBId}
        onKeyDown={event => {
          if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing) event.preventDefault();
        }}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-60">
        <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> بدّل ترتيب المخططين
      </button>

      <p role="status" aria-label="ترتيب المخططين الحالي" className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-6 text-[var(--text-muted)]">
        <span>الأول: <bdi dir="ltr">{diagramA.name}</bdi></span>
        <span>الثاني: <bdi dir="ltr">{diagramB.name}</bdi></span>
      </p>

      <div role="group" aria-label="انتقل لنتائج المقارنة" className="flex flex-wrap gap-2">
        <button type="button" className={resultJumpClass} aria-describedby="diagram-comparison-result-first"
          onClick={() => focusComparisonPart(firstResult.current)}>اقرأ نتيجة المخطط الأول</button>
        <button type="button" className={resultJumpClass} aria-describedby="diagram-comparison-result-second"
          onClick={() => focusComparisonPart(secondResult.current)}>اقرأ نتيجة المخطط الثاني</button>
      </div>

      <p id="diagram-comparison-source-help" className="text-xs leading-6 text-[var(--text-muted)]">
        للقراءة بالكيبورد، ادخل لمربع المصدر بمفتاح <bdi dir="ltr">Tab</bdi> واستخدم الأسهم للتمرير داخله. التمرير ما بيغيّر نص المصدر.
      </p>

      {/* Side-by-Side Cards Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Column A */}
        <div className="min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5 flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <span className="text-xs font-bold text-[var(--text-muted)]">
                المخطط #{diagramA.orderInLab}
              </span>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-bold border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300">
                {diagramA.family}
              </span>
            </div>

            <h4 ref={firstResult} id="diagram-comparison-result-first" tabIndex={-1} className={resultTitleClass}>
              {diagramA.title}
            </h4>
            <button type="button" className={resultJumpClass} aria-controls="select-diagram-a"
              onClick={() => focusComparisonPart(firstSelector.current)}>غيّر المخطط الأول</button>

            {/* Core Question */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1">
              <div className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>السؤال الذي يجيب عنه:</span>
              </div>
              <p className="text-sm font-black text-emerald-950 dark:text-emerald-100">
                «{diagramA.coreQuestion}»
              </p>
            </div>

            {/* Purpose */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                <span>الغرض الهندسي:</span>
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-6">
                {diagramA.purpose}
              </p>
            </div>

            {/* When to choose */}
            <div className="space-y-1.5 pt-2">
              <span className="text-xs font-bold text-[var(--text-main)]">
                متى تختاره؟
              </span>
              <ul className="space-y-1 text-xs text-[var(--text-muted)]">
                {diagramA.whenToChoose.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">▪</span>
                    <span className="leading-5">{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Input dependencies */}
            <div className="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] text-xs text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-main)] block mb-1">
                المدخلات والتبعيات:
              </span>
              <div className="flex flex-wrap gap-1">
                {diagramA.inputDependencies.map((dep, idx) => (
                  <span
                    key={idx}
                    className="bg-[var(--bg-surface)] px-2 py-0.5 rounded text-xs border border-[var(--border-color)] font-mono"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>

            {/* Code Snippet Box */}
            <div className="space-y-1 pt-2" dir="ltr">
              <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                <span>{diagramA.syntaxLabel}</span>
                <span className="text-[10px] text-slate-500">
                  {diagramA.supportsMermaidRender ? 'Mermaid Compatible' : 'External Editor'}
                </span>
              </div>
              <pre tabIndex={0} role="region" aria-label={`مصدر المخطط الأول: ${diagramA.name}`}
                aria-describedby="diagram-comparison-source-help"
                className="font-mono text-xs text-emerald-300 bg-slate-950 p-3.5 rounded-xl overflow-auto max-h-48 border border-slate-800 leading-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <code>{diagramA.sourceCode}</code>
              </pre>
            </div>
            <ComparisonSourceDownload item={diagramA} position="الأول" />
          </div>

          {/* Links Footer */}
          <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <a
              href={diagramA.editor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-md px-1 text-blue-600 dark:text-blue-400 font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <span>{diagramA.editor.name}</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            {topicA.isAvailable && (
              <Link
                href={topicA.url}
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-md px-1 font-bold text-emerald-700 dark:text-emerald-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <BookOpen className="w-3 h-3" />
                <span>موضوع {topicA.sequencePosition} في المسار</span>
              </Link>
            )}
          </div>
        </div>

        {/* Column B */}
        <div className="min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5 flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <span className="text-xs font-bold text-[var(--text-muted)]">
                المخطط #{diagramB.orderInLab}
              </span>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-bold border border-purple-300 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
                {diagramB.family}
              </span>
            </div>

            <h4 ref={secondResult} id="diagram-comparison-result-second" tabIndex={-1} className={resultTitleClass}>
              {diagramB.title}
            </h4>
            <button type="button" className={resultJumpClass} aria-controls="select-diagram-b"
              onClick={() => focusComparisonPart(secondSelector.current)}>غيّر المخطط الثاني</button>

            {/* Core Question */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1">
              <div className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>السؤال الذي يجيب عنه:</span>
              </div>
              <p className="text-sm font-black text-emerald-950 dark:text-emerald-100">
                «{diagramB.coreQuestion}»
              </p>
            </div>

            {/* Purpose */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                <span>الغرض الهندسي:</span>
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-6">
                {diagramB.purpose}
              </p>
            </div>

            {/* When to choose */}
            <div className="space-y-1.5 pt-2">
              <span className="text-xs font-bold text-[var(--text-main)]">
                متى تختاره؟
              </span>
              <ul className="space-y-1 text-xs text-[var(--text-muted)]">
                {diagramB.whenToChoose.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">▪</span>
                    <span className="leading-5">{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Input dependencies */}
            <div className="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] text-xs text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-main)] block mb-1">
                المدخلات والتبعيات:
              </span>
              <div className="flex flex-wrap gap-1">
                {diagramB.inputDependencies.map((dep, idx) => (
                  <span
                    key={idx}
                    className="bg-[var(--bg-surface)] px-2 py-0.5 rounded text-xs border border-[var(--border-color)] font-mono"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>

            {/* Code Snippet Box */}
            <div className="space-y-1 pt-2" dir="ltr">
              <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                <span>{diagramB.syntaxLabel}</span>
                <span className="text-[10px] text-slate-500">
                  {diagramB.supportsMermaidRender ? 'Mermaid Compatible' : 'External Editor'}
                </span>
              </div>
              <pre tabIndex={0} role="region" aria-label={`مصدر المخطط الثاني: ${diagramB.name}`}
                aria-describedby="diagram-comparison-source-help"
                className="font-mono text-xs text-emerald-300 bg-slate-950 p-3.5 rounded-xl overflow-auto max-h-48 border border-slate-800 leading-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <code>{diagramB.sourceCode}</code>
              </pre>
            </div>
            <ComparisonSourceDownload item={diagramB} position="الثاني" />
          </div>

          {/* Links Footer */}
          <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <a
              href={diagramB.editor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-md px-1 text-blue-600 dark:text-blue-400 font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <span>{diagramB.editor.name}</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            {topicB.isAvailable && (
              <Link
                href={topicB.url}
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-md px-1 font-bold text-emerald-700 dark:text-emerald-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <BookOpen className="w-3 h-3" />
                <span>موضوع {topicB.sequencePosition} في المسار</span>
              </Link>
            )}
          </div>
        </div>
      </div>
      <button type="button"
        onClick={() => focusComparisonPart(firstSelector.current)}
        className={resultJumpClass}>
        ارجع لاختيار المخططين
      </button>
    </div>
  );
};
