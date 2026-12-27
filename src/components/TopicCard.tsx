import React, { useId } from 'react';
import Link from 'next/link';
import { Clock, BarChart3, MessageSquare, Code2, CheckSquare, Headphones, Volume2, Printer } from 'lucide-react';
import { TopicItem } from '@/src/types/topic.ts';
import { normalizeArabic, formatReadingTime } from '@/src/utils/searchUtils.ts';
import { renderBidiWithTechTerms } from '@/src/components/TechTermTooltip.tsx';
import { BidiText } from '@/src/components/BidiText.tsx';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import type { TrainingCodeReference } from '@/src/lib/trainingFileSearch';

type CatalogCardTopic = Pick<TopicItem, 'id' | 'slug' | 'title' | 'subtitle' | 'summary' | 'number' | 'stageTag' | 'categoryName' | 'readingTimeMinutes' | 'diagramCount' | 'promptCount' | 'codeSnippetCount' | 'checklistCount'> & { localLabAnchor?: string; diagramSourceAnchor?: string };

interface TopicCardProps {
  ready: boolean;
  topic: CatalogCardTopic;
  searchQuery: string;
  matchingOutputs?: readonly string[];
  matchingLabFilename?: string;
  matchingDiagramFile?: { filename: string; anchor: string };
  matchingExampleFile?: { filename: string; anchor: string };
  matchingCodeReferences?: readonly TrainingCodeReference[];
  onOpenTopic: (topicId: string, section?: 'diagram', opener?: HTMLElement) => void;
  onListenTopic: (opener: HTMLButtonElement) => void;
  isCurrentlySpeaking: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (topicId: string, opener: HTMLButtonElement) => void;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  ready,
  topic,
  searchQuery,
  matchingOutputs,
  matchingLabFilename,
  matchingDiagramFile,
  matchingExampleFile,
  matchingCodeReferences,
  onOpenTopic,
  onListenTopic,
  isCurrentlySpeaking,
  isBookmarked,
  onToggleBookmark,
}) => {
  const titleId = useId();
  return (
    <article className="topic-card group flex flex-col justify-between bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--brand-primary)] rounded-2xl p-4 sm:p-5 transition-[border-color,box-shadow] duration-200 ease-out shadow-xs hover:shadow-lg relative [&_button:disabled]:cursor-default [&_button:disabled]:opacity-60">
      {/* Top Header Row */}
      <div>
        <div className="topic-card-header flex items-center justify-between gap-2 mb-2.5">
          {/* Badge & Stage Info */}
          <div className="topic-card-identity flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-600 dark:bg-blue-800 text-white font-mono font-bold text-xs sm:text-sm flex items-center justify-center shrink-0 shadow-2xs select-none">
              {topic.number}
            </span>
            <div className="topic-card-metadata min-w-0">
              <span className="topic-card-stage text-xs font-bold text-[var(--brand-primary)] block">
                <BidiText text={topic.stageTag} />
              </span>
              <div className="topic-card-detail flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <span className="topic-card-category"><BidiText text={topic.categoryName} /></span>
                <span aria-hidden="true" className="opacity-40 shrink-0">·</span>
                <span className="topic-card-reading-time inline-flex items-center gap-0.5 text-slate-700 dark:text-slate-300 font-medium shrink-0" title={`وقت القراءة التقديري: ${formatReadingTime(topic.readingTimeMinutes)}`}>
                  <Clock className="w-3 h-3" />
                  <span>{formatReadingTime(topic.readingTimeMinutes)}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions: Bookmark Heart & Listen Button */}
          <div className="topic-card-actions flex items-center gap-1.5 shrink-0">
            {/* Bookmark Heart Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(topic.id, e.currentTarget);
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing) event.preventDefault();
              }}
              type="button"
              disabled={!ready}
              className={`size-[44px] shrink-0 rounded-lg border motion-safe:transition-[color,background-color,border-color,transform] cursor-pointer flex items-center justify-center relative z-10 ${
                isBookmarked
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 shadow-2xs motion-safe:scale-105'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50/50'
              }`}
              title={isBookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              aria-label={isBookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              aria-pressed={isBookmarked}
              aria-describedby={`${titleId} catalog-bookmark-scope`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className={`w-4 h-4 ${
                  isBookmarked ? 'fill-current text-rose-500' : 'fill-none stroke-current stroke-2'
                }`}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
            </button>

            {/* Quick listen button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onListenTopic(e.currentTarget);
              }}
              type="button"
              disabled={!ready}
              className={`min-h-[44px] min-w-[44px] justify-center px-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1 relative z-10 ${
                isCurrentlySpeaking
                  ? 'bg-emerald-600 dark:bg-emerald-800 text-white border-emerald-600 shadow-2xs'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)]'
              }`}
              title="الاستماع الصوتي لهذا الموضوع"
              aria-label={`الاستماع الصوتي للموضوع ${topic.number}`}
            >
              {isCurrentlySpeaking ? <Volume2 className="w-3.5 h-3.5" /> : <Headphones className="w-3.5 h-3.5" />}
              <span className="text-xs font-medium hidden xs:inline">
                {isCurrentlySpeaking ? 'يقرأ' : 'استماع'}
              </span>
            </button>

            {/* Quick Diagram Button */}
            {topic.diagramCount > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTopic(topic.id, 'diagram', e.currentTarget);
                }}
                type="button"
                disabled={!ready}
                className="min-h-[44px] min-w-[44px] justify-center px-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)] transition-colors cursor-pointer flex items-center gap-1 no-print relative z-10"
                data-catalog-result={`${topic.slug}:diagram-preview`}
                title="معاينة المخطط البياني التفاعلي (Mermaid.js)"
                aria-label={`عرض المخطط البياني للموضوع ${topic.number}`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span className="text-xs font-medium hidden xs:inline">مخطط</span>
              </button>
            )}

            {/* Open the full lesson before offering a print action. */}
            <a
              href={`/learn/${topic.slug}#${READER_ANCHORS.print}`}
              data-catalog-result={`${topic.slug}:print`}
              className="size-[44px] shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)] transition-colors flex items-center justify-center no-print focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              title="افتح الدرس الكامل للطباعة"
              aria-label={`افتح الموضوع ${topic.number} للطباعة`}
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 1. Element 1 & 2: Topic Number & Title with Tech Term Tooltips */}
        <h3 id={titleId} className="text-sm sm:text-base font-bold text-[var(--text-main)] group-hover:text-[var(--brand-primary)] transition-colors leading-snug mb-1 [word-break:normal] break-words">
          <Link href={`/learn/${topic.slug}`} data-catalog-result={`${topic.slug}:title`}>
            {renderBidiWithTechTerms(topic.title, searchQuery, false)}
          </Link>
        </h3>

        {/* Clipped previews are text-only; their hidden lines must not contain focusable controls. */}
        <p className="text-xs text-[var(--brand-primary)] font-medium mb-2 truncate">
          {renderBidiWithTechTerms(topic.subtitle, searchQuery, false)}
        </p>

        {!!matchingOutputs?.length && (
          <div className="mb-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1.5 text-xs leading-6 text-[var(--text-main)]">
            <p id={`catalog-output-match-${topic.slug}`}>
              <strong>{matchingOutputs.length > 1 ? "مسارات ملفات من مخرجات الدرس:" : "اسم الملف من مخرجات الدرس:"}</strong>{' '}
              {matchingOutputs.map(filename => <code key={filename} className="block [overflow-wrap:anywhere]"><bdi dir="ltr">{filename}</bdi></code>)}
            </p>
            <p className="text-[var(--text-muted)]">مخرج مشروعك، مش تنزيلًا جاهزًا؛ راجع شروطه داخل الدرس.</p>
            <Link href={`/learn/${topic.slug}#${READER_ANCHORS.outputs}`} prefetch={false}
              data-catalog-result={`${topic.slug}:outputs`} aria-describedby={`catalog-output-match-${topic.slug}`}
              className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              شوف مخرجات الدرس
            </Link>
          </div>
        )}

        {!!matchingCodeReferences?.length && <div className="mb-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-xs leading-6">
          <p id={`catalog-code-match-${topic.slug}`} className="text-[var(--text-muted)]">أسماء مطابقة في رؤوس الكود داخل الشرح؛ للقراءة والنسخ، مش ملفات تنزيل.</p>
          <ul aria-label="أمثلة الكود المطابقة">
            {matchingCodeReferences.map(reference=><li key={reference.key} className="min-w-0">
              <Link href={reference.href} prefetch={false} data-catalog-result={`code:${reference.key}`} aria-describedby={`catalog-code-match-${topic.slug}`}
                className="flex min-h-[44px] min-w-0 flex-col justify-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <span className="min-w-0 [overflow-wrap:anywhere]">افتح مثال الكود: {reference.label}</span>
                <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere] font-mono">{reference.filename}</bdi>
              </Link>
            </li>)}
          </ul>
        </div>}
        {/* Student-facing Badges (Replacing internal editorial state) */}
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            مستوى: مبتدئ
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <Clock className="w-3 h-3 text-slate-500" />
            <span>وقت القراءة: {formatReadingTime(topic.readingTimeMinutes)}</span>
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            خطوة عملية
          </span>
        </div>

        {/* 3. Element 3: Simplified 2-line summary of what learner will build */}
        <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3 line-clamp-2 [word-break:normal] break-words">
          {renderBidiWithTechTerms(topic.summary, searchQuery, false)}
        </p>
      </div>

      {/* Bottom Zone: Content Stats & Primary Actions */}
      <div className="pt-2.5 border-t border-[var(--border-color)]/70 mt-auto space-y-2.5">
        {/* Content Indicators */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)] font-medium">
          <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-semibold" title={`وقت القراءة التقديري: ${formatReadingTime(topic.readingTimeMinutes)}`}>
            <Clock className="w-3 h-3" />
            <span>{formatReadingTime(topic.readingTimeMinutes)}</span>
          </span>
          {topic.diagramCount > 0 && (
            <span
              className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 font-medium"
              title="مخططات Mermaid تفاعلية متوفرة بـ 3 زوايا هندسية"
            >
              <BarChart3 className="w-3 h-3" />
              <span>مخطط Mermaid</span>
            </span>
          )}
          {topic.promptCount > 0 && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <MessageSquare className="w-3 h-3" />
              <span>{topic.promptCount} برومبتات</span>
            </span>
          )}
          {topic.codeSnippetCount > 0 && (
            <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-400">
              <Code2 className="w-3 h-3" />
              <span>{topic.codeSnippetCount} أكواد</span>
            </span>
          )}
          {topic.checklistCount > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
              <CheckSquare className="w-3 h-3" />
              <span>{topic.checklistCount} بنود</span>
            </span>
          )}
        </div>

        {/* Action Buttons: Touch Target >= 44px */}
        <Link
          href={`/learn/${topic.slug}`}
          data-catalog-result={`${topic.slug}:read`}
          className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg-card-subtle)] hover:bg-[var(--brand-primary)] text-[var(--text-main)] hover:text-white border border-[var(--border-color)] hover:border-[var(--brand-primary)] text-xs font-bold transition-colors duration-150 cursor-pointer flex items-center justify-center gap-1.5 relative z-10"
        >
          <span>قراءة الموضوع كاملاً</span>
          <span className="text-xs transition-transform group-hover:-translate-x-1">←</span>
        </Link>
        {matchingExampleFile && <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
          <Link href={`/learn/${topic.slug}#${matchingExampleFile.anchor}`} prefetch={false}
            data-catalog-result={`${topic.slug}:example-source:${matchingExampleFile.filename}`}
            aria-label={`افتح مصدر المثال الإضافي للموضوع ${topic.number}: ${matchingExampleFile.filename}`}
            className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-md px-1 text-xs font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 [overflow-wrap:anywhere]">افتح مصدر المثال الإضافي<br/><bdi dir="ltr" className="font-mono">{matchingExampleFile.filename}</bdi></span>
          </Link>
          <p className="text-xs leading-6 text-[var(--text-muted)]">مش المختبر الأساسي؛ الرابط يفتح الشرح، بدون تنزيل أو تشغيل تلقائي.</p>
        </div>}
        {topic.localLabAnchor && <Link
          href={`/learn/${topic.slug}#${topic.localLabAnchor}`}
          prefetch={false}
          data-catalog-result={`${topic.slug}:lab`}
          aria-label={`افتح مختبر التشغيل المحلي للموضوع ${topic.number}${matchingLabFilename ? `: ${matchingLabFilename}` : ''}`}
          aria-describedby={`${titleId} catalog-local-lab-scope`}
          className="flex w-full min-h-[44px] min-w-0 items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-xs font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 [overflow-wrap:anywhere]">افتح مختبر التشغيل المحلي{matchingLabFilename && <><br /><bdi dir="ltr" className="font-mono">{matchingLabFilename}</bdi></>}</span>
        </Link>}
        {(topic.diagramSourceAnchor || matchingDiagramFile) && <Link
          href={`/learn/${topic.slug}#${matchingDiagramFile?.anchor ?? topic.diagramSourceAnchor}`}
          prefetch={false}
          data-catalog-result={`${topic.slug}:diagram-source`}
          aria-label={`افتح تمرين مصدر المخطط للموضوع ${topic.number}${matchingDiagramFile ? `: ${matchingDiagramFile.filename}` : ''}`}
          aria-describedby={`${titleId} catalog-diagram-source-scope`}
          className="flex w-full min-h-[44px] min-w-0 items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-xs font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 [overflow-wrap:anywhere]">افتح تمرين مصدر المخطط{matchingDiagramFile && <><br /><bdi dir="ltr">{matchingDiagramFile.filename}</bdi></>}</span>
        </Link>}
        <button
          onClick={(event) => onOpenTopic(topic.id, undefined, event.currentTarget)}
          type="button"
          disabled={!ready}
          data-catalog-result={`${topic.slug}:preview`}
          aria-haspopup="dialog"
          className="w-full min-h-[44px] rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--brand-primary)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          معاينة سريعة
        </button>
      </div>
    </article>
  );
};
