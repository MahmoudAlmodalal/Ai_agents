'use client';

import styles from './tools.module.css';

import Link from 'next/link';
import { CopyTextDirectoryScope, CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { useRef, type MouseEventHandler, type RefObject } from 'react';
import {
  COURSE_TOOL_GUIDE,
  STAGE_DECISION_TABLE,
  ToolUsageStage,
  ToolVerificationStatus,
} from '@/src/data/course-tool-guide';
import { normalizeArabic } from '@/src/utils/searchUtils';
import { NO_MODEL_DECISION_PATH } from '@/src/lib/productionAnchors';
import { ToolSearchPhrase } from './ToolSearchPhrase';
import { ToolsSearchReturn } from './ToolsSearchReturn';
import { ResultCardIndex, resultCardFocusClass, resultCardIndexEntryId, resultCardLinkClass } from './ResultCardIndex';

const toolCardIndexId = 'course-tool-card-index';
const toolCardId = (name: string) => 'course-tool-card-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

const pinnedStageColumn = styles.pinnedStage + ' sticky start-0 z-10 w-28 min-w-28 border-e border-[var(--border-color)] text-right [overflow-wrap:anywhere]';

const practiceLinkClass = 'mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function getStatusBadge(status: ToolVerificationStatus) {
  switch (status) {
    case 'موثّق من مصدر رسمي':
      return {
        icon: '✓',
        badgeClass:
          'border-solid border-[var(--callout-tip-border)] bg-[var(--callout-tip-bg)] text-[var(--callout-tip-text)]',
      };
    case 'اختياري':
      return {
        icon: '◇',
        badgeClass:
          'border-dashed border-[var(--callout-note-border)] bg-[var(--callout-note-bg)] text-[var(--callout-note-text)]',
      };
    case 'لم يُختبر التثبيت':
      return {
        icon: '⚠',
        badgeClass:
          'border-dotted border-[var(--callout-warning-border)] bg-[var(--callout-warning-bg)] text-[var(--callout-warning-text)]',
      };
  }
}

interface CourseToolsGuideProps {
  interactive: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  selectedStage: 'all' | ToolUsageStage;
  onStageChange: (stage: 'all' | ToolUsageStage) => void;
  onTopicClick: MouseEventHandler<HTMLAnchorElement>;
}

export default function CourseToolsGuide({
  interactive,
  searchQuery = '',
  onSearchChange = () => {},
  searchRef,
  selectedStage,
  onStageChange: setSelectedStage,
  onTopicClick,
}: CourseToolsGuideProps) {
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const toolsResultsJump = useRef<HTMLAnchorElement>(null);

  function replaceSearch(query: string) {
    onSearchChange(query);
    searchRef.current?.focus({ preventScroll: true });
    searchRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  const clearSearch = () => replaceSearch('');
  const normQuery = normalizeArabic(searchQuery.trim());
  const queryWords = normQuery ? normQuery.split(' ').filter(Boolean) : [];

  const queryMatches = COURSE_TOOL_GUIDE.filter((tool) => {
    if (queryWords.length === 0) return true;

    const haystack = [
      tool.name,
      tool.stage,
      tool.purpose,
      tool.timing,
      tool.input,
      tool.output,
      tool.lifecycle,
      tool.commonPitfall,
      tool.workedExample,
      tool.topic,
      tool.command ?? '',
      tool.verification,
      tool.verificationStatus,
    ]
      .map(normalizeArabic)
      .join(' ');

    return queryWords.every((word) => haystack.includes(word));
  });
  const filteredTools = selectedStage === 'all' ? queryMatches : queryMatches.filter(tool => tool.stage === selectedStage);
  const hiddenMatches = queryMatches.length - filteredTools.length;
  const decision = interactive ? STAGE_DECISION_TABLE.find(row => row.stage === selectedStage) : undefined;

  function revealAllStages() {
    setSelectedStage('all');
    resultsHeading.current?.focus({ preventScroll: true });
    resultsHeading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return (
    <section aria-label="دليل أدوات المسار" className="mb-10">
      <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <h1 className="text-3xl font-black sm:text-5xl">الأدوات — ماذا تستخدم؟ ومتى؟ وكيف تبدأ؟</h1>
        <p className="mt-4 leading-8 text-[var(--text-muted)]">
          ابدأ بفكرة ومتطلبات ووثائق. استخدم أداة عندما تحتاج مخرجها، ولا تجعل تجهيز بيئة البرمجة شرطًا للتحليل.
        </p>
        <p className="mt-3 font-bold">إعداد أدوات التنفيذ يبدأ عند بدء كود الفرونت</p>
        <p className="mt-3 text-sm leading-7">
          يمكن إكمال المقابلة والتوثيق والمخططات دون وكيل برمجي. إعداد الوكيل والمهارات و <bdi dir="ltr">MCP</bdi> يأتي بعد اعتماد النموذج التفاعلي؛ لا يلزم اشتراك مدفوع أو تبديل أداتك.
        </p>
        <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
          مراجعة المصادر: 21 أكتوبر 2026. «مراجعة المصدر» تؤكد النص الموثق، ولا تعني تجربة التثبيت أو الحساب أو الاتصال. راجع تعليمات نظامك وإصدارك قبل تشغيل الأوامر.
        </p>
        <nav aria-label="من وين أبدأ في دليل الأدوات؟" className="mt-4 flex flex-wrap gap-2">
          <a href="#course-tools-stage-table" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اعرف شو تحتاج بمرحلتك</a>
          <a href="#course-tool-results-heading" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع بطاقات أدوات المسار</a>
          <a href="#coding-agent-guide-title" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">قارن وكلاء البرمجة</a>
        </nav>
        <details className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm leading-7 text-[var(--text-muted)]">
          <summary id="course-tools-choice-guide" className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">محادثة ولا وكيل؟ اختَر حسب المطلوب</summary>
          <p><strong>بدك تحسم سؤالًا:</strong> إذا لسه ما عرفت مين بوافق على طلب الاستعارة، ابدأ بمحادثة أو ورقة. اكتب السؤال وصاحب القرار. ما بتحتاج صلاحية تعديل الملفات عشان تحسمه.</p>
          <Link prefetch={false} data-course-tool-topic="overview:decisions" onClickCapture={onTopicClick} href="/templates#starter-decisions-log" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">سجّل السؤال المفتوح في مسودة القرارات</Link>
          <p className="mt-2"><strong>بدك تعدّل ملفًا:</strong> إذا القرار موثّق وبدك تضيف معيار قبول واحد، حدّد الملف والتغيير، وخلي الوكيل يعرض الفرق للمراجعة. إذا الملف متاح محليًا ما بتحتاج ربط خدمة خارجية لمجرد تعديله. افحص الفرق قبل اعتماد التعديل.</p>
          <p className="mt-2"><strong>شو بيثبت الفرق؟</strong> إذا أضفت معيار «الطلب الناقص ما بيوصل للمراجعة»، قراءة الفرق بتأكد إن العبارة دخلت بالوثيقة. ما بتأكد سلوك التطبيق. لفحص السلوك، جرّب طلبًا اصطناعيًا ناقصًا في بيئة اختبار وتحقّق من قائمة المراجع. إذا راجعت الوثيقة بس، اكتب «معيار القبول روجع؛ سلوك التطبيق لم يُفحص».</p>
          <Link prefetch={false} data-course-tool-topic="overview:prd-review" onClickCapture={onTopicClick} href="/templates#starter-prd-review" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">وثّق فرق معيار القبول في مسودة المراجعة</Link>
          <Link prefetch={false} data-course-tool-topic="overview:agent-scope" onClickCapture={onTopicClick} href="/learn/ai-coding-agent" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع الفرق بين المحادثة ووكيل البرمجة</Link>
          <section aria-labelledby="tools-rule-first" className="my-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <h2 id="tools-rule-first" className="font-black text-[var(--text-main)]">إذا القاعدة واضحة، جرّبها قبل اختيار وكيل</h2>
            <p className="mt-1">بدك تعدّ طلبات الاستعارة المكتوب عليها «بانتظار المراجعة»؟ جرّب فلتر الحالة الموجود على مثال تدريبي قبل ما تضيف أداة. الطلب اللي ما إله حالة ظلّ «غير معروف»، مش «بانتظار المراجعة».</p>
            <dl className="mt-2 grid gap-1">
              <div><dt className="inline font-bold"><bdi dir="ltr">B-11</bdi>: </dt><dd className="inline">بانتظار المراجعة</dd></div>
              <div><dt className="inline font-bold"><bdi dir="ltr">B-12</bdi>: </dt><dd className="inline">مقبول</dd></div>
              <div><dt className="inline font-bold"><bdi dir="ltr">B-13</bdi>: </dt><dd className="inline">الحالة غير معروفة</dd></div>
            </dl>
            <p className="mt-2"><strong>المتوقّع:</strong> طلب واحد بانتظار المراجعة، وطلب واحد حالته غير معروفة. جرّب تتأكد من معرّف الصف الظاهر، مش من العدّاد بس. نجاح هالفحص، لو نفّذته، ما بيأكد إن التصدير بيطبّق نفس الفلتر.</p>
            <p className="mt-1">إذا الفلتر بكفّي للمهمة، ما بتحتاج وكيل. وإذا احتجت تكرارها، وثّق نفس القاعدة قبل ما تأتمتها. المثال مكتوب للتدريب؛ الفحص لم يُنفّذ.</p>
            <Link prefetch={false} data-course-tool-topic="overview:no-model" onClickCapture={onTopicClick} href={NO_MODEL_DECISION_PATH} className={practiceLinkClass}>راجع كيف توثّق اختيار الحل الأبسط</Link>
          </section>
        </details>
        <Link href="/templates" prefetch={false} data-course-tool-topic="overview:templates" onClickCapture={onTopicClick} className={practiceLinkClass+' mt-4'}>
          القوالب المرجعية وحالة توفرها ←
        </Link>
      </header>

      {/* حقل البحث الموحد للدليل */}
      {interactive ? <div role="search" aria-label="بحث دليل الأدوات" className="mt-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm">
        <label htmlFor="unified-tools-search" className="block text-base font-black text-[var(--text-main)]">
          ابحث في الأدوات ودليل الوكلاء
        </label>
        <p id="unified-tools-search-hint" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
          حقل بحث موحد يصفّي أدوات المسار ودليل الوكلاء التكميلي معًا. <kbd dir="ltr">Enter</kbd> ينقلك لأول رابط نتائج بدون فتحه؛ استخدم <kbd dir="ltr">Tab</kbd> لاختيار القائمة الثانية. <kbd dir="ltr">Escape</kbd> من روابط النتائج وعناوينها وفهارسها بيرجعك لخانة البحث بدون تغيير. من الخانة نفسها، ضغطة جديدة بتمسح عبارة البحث فقط وبتبقي المرحلة والفئة المحددتين.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            ref={searchRef}
            id="unified-tools-search"
            type="search"
            dir="auto"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
              if (event.key === 'Escape' && searchQuery) {
                event.preventDefault();
                if (!event.repeat) clearSearch();
              } else if (event.key === 'Enter' && toolsResultsJump.current) {
                event.preventDefault();
                if (event.repeat) return;
                toolsResultsJump.current.focus({ preventScroll: true });
                toolsResultsJump.current.scrollIntoView({ behavior: 'instant', block: 'center' });
              }
            }}
            placeholder="مثال: Git، طرفية، Next.js"
            className="min-h-[44px] min-w-0 flex-1 basis-36 rounded-xl border border-[var(--border-color)] bg-[var(--bg-body)] px-3 py-2 text-sm text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--primary)] [&::-webkit-search-cancel-button]:appearance-none"
            aria-describedby="unified-tools-search-hint"
            aria-keyshortcuts="Enter Escape"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              aria-label="مسح كلمة البحث"
            >
              مسح
            </button>
          )}
        </div>
      </div> : <p className="mt-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)]">البحث والتصفية بحاجة إلى JavaScript. تقدر تقرأ جدول القرار وكل بطاقات الأدوات والوكلاء من الروابط أدناه.</p>}

      {(!interactive || queryWords.length > 0) && (
        <nav aria-label={interactive ? "انتقل لنتائج البحث" : "تصفّح أدلة الأدوات والوكلاء"} className="mt-3 flex flex-wrap gap-2"
          onKeyDown={interactive ? event => {
            if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing &&
                !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) event.preventDefault();
          } : undefined}>
          <a data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} ref={toolsResultsJump} href="#course-tool-results-heading" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نتائج أدوات المسار</a>
          <a data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} href="#agent-directory-results-heading" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نتائج دليل الوكلاء</a>
        </nav>
      )}

      {/* جدول قرار الأداة — أي أداة في أي مرحلة */}
      <section aria-label="جدول قرار الأداة — أي أداة في أي مرحلة" className="mt-8">
        <div className="mb-3">
          <h2 id="course-tools-stage-table" tabIndex={-1} className="scroll-mt-28 rounded-md text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:text-2xl">
            جدول قرار الأداة — أي أداة في أي مرحلة
          </h2>
          <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
            حدد مرحلتك الحالية من الجدول لمعرفة الأدوات المطلوبة وشرط تخطيها.{interactive && " اضغط على مرحلة لتصفية البطاقات."}
          </p>
          <p id="course-tools-table-scroll-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">إذا الشاشة ضيّقة، مرّر الجدول يمين أو يسار لقراءة الأدوات وشرط التخطي. اسم المرحلة بيضل ظاهر. بالكيبورد، ركّز الجدول وحرّكه بالأسهم.</p>
        </div>

        <div role="region" tabIndex={0} aria-label="جدول الأدوات القابل للتمرير" aria-describedby="course-tools-table-scroll-help" className="table-container w-full max-w-full overflow-x-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <table
            className="data-table w-full min-w-[640px] border-collapse text-right text-xs leading-6 sm:text-sm"
            dir="rtl"
          >
            <caption className="sr-only">جدول قرار الأداة — أي أداة في أي مرحلة</caption>
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-xs font-bold text-[var(--text-main)]">
                <th scope="col" className={pinnedStageColumn + " p-3 font-black"}>
                  مرحلة الاستخدام
                </th>
                <th scope="col" className="p-3 text-right font-black">
                  متى تحتاجها
                </th>
                <th scope="col" className="p-3 text-right font-black">
                  الأدوات
                </th>
                <th scope="col" className="p-3 text-right font-black">
                  شرط تخطيها
                </th>
              </tr>
            </thead>
            <tbody>
              {STAGE_DECISION_TABLE.map((row) => {
                const isSelected = selectedStage === row.stage;
                return (
                  <tr
                    key={row.stage}
                    onClick={interactive ? () => setSelectedStage(row.stage) : undefined}
                    className={`${interactive ? "cursor-pointer" : ""} border-b border-[var(--border-color)] transition-colors last:border-b-0 ${
                      isSelected
                        ? 'bg-[var(--primary-light)] font-semibold text-[var(--text-main)]'
                        : 'hover:bg-[var(--bg-card-subtle)]'
                    }`}
                  >
                    <th
                      scope="row"
                      className={pinnedStageColumn + " p-3 font-bold text-[var(--primary)]"}
                    >
                      {interactive ? <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStage(row.stage);
                        }}
                        className="min-h-[44px] min-w-[44px] rounded-md font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--primary)] text-right"
                      >
                        {row.stage}
                      </button> : row.stage}
                    </th>
                    <td className="p-3 text-[var(--text-main)]">
                      <p>{row.whenNeeded}</p>
                      <Link href={row.practice.href} prefetch={false} className={practiceLinkClass}
                        data-course-tool-topic={`stage-table:${row.stage}`} onClickCapture={onTopicClick}
                        onClick={event => event.stopPropagation()}>{row.practice.label}</Link>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {row.tools.map((t) => (
                          <span
                            key={t}
                            className="inline-block rounded-md bg-[var(--bg-card-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--text-muted)]"
                            dir="auto"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-[var(--text-muted)]">{row.skipCondition}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <a href="#course-tool-results-heading" aria-describedby="course-tools-table-results-help" className="mt-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {interactive ? 'انتقل لبطاقات الأدوات حسب اختيارك' : 'انتقل لكل بطاقات الأدوات'}
        </a>
        <p id="course-tools-table-results-help" className="text-xs leading-6 text-[var(--text-muted)]">{interactive ? 'بينقلك للنتائج الحالية من غير ما يغيّر مرحلة الاستخدام أو عبارة البحث.' : 'التصفية تحتاج JavaScript، لكن كل البطاقات متاحة للقراءة.'}</p>
      </section>

      {/* شرائح المراحل والعدّاد */}
      <div className="mt-8 flex flex-col gap-3">
        {interactive && <div
          role="group"
          aria-label="تصفية الأدوات بحسب مرحلة الاستخدام"
          aria-describedby="course-tool-stage-count-scope"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedStage('all')}
            aria-pressed={selectedStage === 'all'}
            className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
              selectedStage === 'all'
                ? 'bg-[var(--primary)] text-white'
                : 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-card-subtle)]'
            }`}
          >
            كل المراحل ({queryMatches.length})
          </button>
          {STAGE_DECISION_TABLE.map((row) => {
            const isSelected = selectedStage === row.stage;
            const stageCount = queryMatches.filter((t) => t.stage === row.stage).length;
            return (
              <button
                key={row.stage}
                type="button"
                onClick={() => setSelectedStage(row.stage)}
                aria-pressed={isSelected}
                className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
                  isSelected
                    ? 'bg-[var(--primary)] text-white'
                    : 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-card-subtle)]'
                }`}
              >
                {row.stage} ({stageCount})
              </button>
            );
          })}
        </div>}
        {interactive && <p id="course-tool-stage-count-scope" className="text-xs leading-6 text-[var(--text-muted)]">
          {queryWords.length ? 'الأعداد حسب عبارة البحث الحالية. إذا العدد صفر، بتقدر تفتح قرار المرحلة حتى لو ما فيها أدوات مطابقة.' : 'الأعداد بتبيّن كل أدوات المسار في كل مرحلة.'}
        </p>}

        <h2 ref={resultsHeading} id="course-tool-results-heading" tabIndex={-1} data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نتائج أدوات المسار</h2>
        <a href="#course-tools-stage-table" className="inline-flex min-h-[44px] w-fit items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لجدول قرار الأدوات</a>
        {interactive && <ToolsSearchReturn searchRef={searchRef} resultList="الأدوات" />}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
          <span aria-live="polite">
            عدّاد الأدوات المعروضة: {filteredTools.length} من {COURSE_TOOL_GUIDE.length} أداة
            {selectedStage !== 'all' && (
              <span className="mr-2 font-normal text-[var(--primary)]">
                (المرحلة المحددة: {selectedStage})
              </span>
            )}
            {queryWords.length > 0 && (
              <span className="mr-2 font-normal text-[var(--primary)]">
                (المطابقة للبحث: <ToolSearchPhrase text={searchQuery} />)
              </span>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {queryWords.length > 0 && (
              <button
                type="button"
                onClick={clearSearch}
                className="min-h-[44px] rounded-md px-1 text-xs font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                إلغاء البحث
              </button>
            )}
            {selectedStage !== 'all' && (
              <button
                type="button"
                onClick={revealAllStages}
                className="min-h-[44px] rounded-md px-1 text-xs font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                عرض كل المراحل ({queryMatches.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {decision && <section aria-labelledby="course-tool-stage-decision" className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 sm:p-4">
        <h3 id="course-tool-stage-decision" className="font-black text-[var(--text-main)]">قرار المرحلة: {decision.stage}</h3>
        <dl className="mt-2 grid gap-2 text-[var(--text-muted)] md:grid-cols-2">
          <div><dt className="font-bold text-[var(--text-main)]">متى تحتاج الأدوات؟</dt><dd>{decision.whenNeeded}</dd></div>
          <div><dt className="font-bold text-[var(--text-main)]">متى ممكن تتخطّاها؟</dt><dd>{decision.skipCondition}</dd></div>
        </dl>
        <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">ابدأ بمخرج صغير من المرحلة. فتح التدريب ما بثبّت أي أداة.</p>
        <Link href={decision.practice.href} prefetch={false} className={practiceLinkClass}
          data-course-tool-topic={`stage-decision:${decision.stage}`} onClickCapture={onTopicClick}>{decision.practice.label}</Link>
      </section>}

      <ResultCardIndex interactive={interactive} id={toolCardIndexId} title="افتح فهرس البطاقات المعروضة"
        label="روابط بطاقات الأدوات المعروضة"
        note="بتنتقل لبطاقة الأداة ضمن النتائج الحالية. الرابط ما بيفتح المصدر الخارجي ولا بيغيّر البحث."
        items={filteredTools.map(tool => ({ id: toolCardId(tool.name), name: tool.name }))} />

      {/* Keep the pending copy guard above the changing filtered cards. */}
      <CopyTextDirectoryScope>
      {filteredTools.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center"
        >
          <p className="text-base font-bold text-[var(--text-main)]">
            لا توجد أدوات تطابق البحث الحالي{queryWords.length > 0 && <> (<ToolSearchPhrase text={searchQuery} />)</>}.
          </p>
          <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
            اقتراح الخطوة التالية: جرب كلمة بحث بديلة مثل «Git» أو «Stitch» أو «طرفية»، أو امسح البحث لمشاهدة جميع أدوات المسار.
            {hiddenMatches > 0 && <strong className="mt-2 block">عدد النتائج في المراحل الأخرى: {hiddenMatches}. تقدر تعرضها بدون مسح عبارة البحث.</strong>}
          </p>
          {interactive && queryWords.length > 0 && hiddenMatches === 0 && <div className="mt-3">
            <p className="text-xs leading-6 text-[var(--text-muted)]">الأمثلة بتغيّر عبارة البحث فقط، وبتترك المرحلة زي ما هي.</p>
            <ul className="mt-2 flex flex-wrap justify-center gap-2" aria-label="أمثلة بحث في الأدوات">
              {['Git', 'Stitch'].map(sample => <li key={sample}>
                <button type="button" onClick={() => replaceSearch(sample)}
                  className={`min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${resultCardFocusClass}`}>
                  جرّب <bdi dir="ltr">{sample}</bdi>
                </button>
              </li>)}
            </ul>
          </div>}
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {queryWords.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  setSelectedStage('all');
                }}
                className="min-h-[44px] rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                عرض كل الأدوات
              </button>
            )}
            {hiddenMatches > 0 && (
              <button
                type="button"
                onClick={revealAllStages}
                className="min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-main)] hover:bg-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                اعرض النتائج في كل المراحل
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTools.map((tool) => {
            const badge = getStatusBadge(tool.verificationStatus);
            return (
              <article
                key={tool.name}
                className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-[var(--bg-card-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--text-muted)]">
                      {tool.stage}
                    </span>
                    <h2 id={toolCardId(tool.name)} tabIndex={-1} data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} className={`mt-1 text-xl font-black text-[var(--text-main)] ${resultCardFocusClass}`} dir="auto">
                      {tool.name}
                    </h2>
                  </div>
                  <span
                    data-verification-status={tool.verificationStatus}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${badge.badgeClass}`}
                  >
                    <span aria-hidden="true" className="font-mono">
                      {badge.icon}
                    </span>
                    <span>{tool.verificationStatus}</span>
                  </span>
                </div>

                <p className="mt-3 text-sm leading-7 text-[var(--text-main)]">{tool.purpose}</p>

                <dl className="mt-3 space-y-2 text-sm leading-7">
                  <div>
                    <dt className="inline font-bold">مرحلة الاستخدام: </dt>
                    <dd className="inline">{tool.stage}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">تاريخ مراجعة المصدر: </dt>
                    <dd className="inline" dir="ltr">
                      {tool.reviewDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">متى تستخدمها: </dt>
                    <dd className="inline">{tool.timing}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">المدخلات: </dt>
                    <dd className="inline">{tool.input}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">المخرجات: </dt>
                    <dd className="inline">{tool.output}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">دورة الحياة: </dt>
                    <dd className="inline">{tool.lifecycle}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">أشهر عقبة عملية: </dt>
                    <dd className="inline text-[var(--callout-warning-text)]">
                      {tool.commonPitfall}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">مثال تطبيقي: </dt>
                    <dd className="inline whitespace-pre-wrap" dir="auto">{tool.workedExample}</dd>
                  </div>
                </dl>

                {tool.command && (
                  <div className="mt-4">
                    <pre
                      dir="ltr"
                      className="overflow-x-auto rounded-xl bg-slate-950 p-3 text-left text-xs leading-6 text-emerald-300"
                    >
                      {tool.command}
                    </pre>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <CopyTextWithFallback kind="command" text={tool.command} contextLabel={tool.name} />
                    </div>
                  </div>
                )}

                <p className="mt-3 break-words text-xs leading-6 text-[var(--text-muted)]">
                  {tool.verification}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold text-[var(--primary)]">
                  <a href={tool.source} target="_blank" rel="noreferrer" aria-label={`المصدر الرسمي: ${tool.name}`} className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-lg px-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    المصدر الرسمي
                  </a>
                  <Link href={`/learn/${tool.topic}`} data-course-tool-topic={tool.name}
                    onClickCapture={onTopicClick} aria-label={`موضوع الاستخدام: ${tool.name}`}
                    className="inline-flex min-h-[44px] items-center rounded-lg px-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    موضوع الاستخدام
                  </Link>
                  {tool.topic === 'stitch-reference-screen' && <div className="basis-full">
                    <p id="stitch-design-prompt-scope" className="text-xs font-normal leading-6 text-[var(--text-muted)]">بعد اعتماد الشاشة، وثّق القيم المعتمدة فقط. فتح البرومبت ما بينسخ النص أو بيشغّل الأداة.</p>
                    <Link href="/prompts/prompt-23-extract-design-md-from-stitch" prefetch={false}
                      data-course-tool-topic={tool.name} onClickCapture={onTopicClick}
                      aria-describedby="stitch-design-prompt-scope" className={practiceLinkClass}>
                      <span>افتح برومبت توثيق <bdi dir="ltr"><code>DESIGN.md</code></bdi></span>
                    </Link>
                  </div>}
                  <a data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} href={`#${resultCardIndexEntryId(toolCardId(tool.name))}`} className={resultCardLinkClass}>ارجع لنفس الأداة في الفهرس</a>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </CopyTextDirectoryScope>
    </section>
  );
}
