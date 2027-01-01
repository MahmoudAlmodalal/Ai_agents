import React from 'react';
import Link from 'next/link';
import styles from './RecentlyViewedSection.module.css';
import { History, Clock, ArrowLeft } from 'lucide-react';
import { TopicItem } from '@/src/types/topic.ts';
import { DASHBOARD_RECENT_VISITS_PATH } from '@/src/lib/dashboardAnchors';
import { formatReadingTime } from '@/src/utils/searchUtils.ts';
import type { TopicStorageStatus } from '@/src/lib/topicStorage';

const historyFailureMessages: Record<'read-error' | 'write-error' | 'invalid', string> = {
  'read-error': 'تعذّرت قراءة سجل القراءات المحفوظ على هالمتصفح. هذا مش دليل إنه فارغ؛ ممكن تظهر زيارات الجلسة الحالية فقط.',
  'write-error': 'تعذّر تأكيد حفظ آخر تغيير في سجل القراءات. الزيارات الظاهرة ممكن تكون متاحة في الجلسة الحالية فقط؛ أعد التحقق قبل إعادة تحميل الصفحة.',
  invalid: 'بيانات سجل القراءات غير صالحة؛ تُركت دون تغيير. هذا مش دليل إنه فارغ، وبقاء زيارات الجلسة الحالية غير مؤكد.',
};

export function RecentHistoryPersistenceNotice({ status, onRetry }: { status: TopicStorageStatus; onRetry: () => void }) {
  const failure = status === 'read-error' || status === 'write-error' || status === 'invalid';
  const [wasUnavailable, setWasUnavailable] = React.useState(false);
  React.useEffect(() => {
    if (failure) setWasUnavailable(true);
  }, [failure]);
  if (!failure && !wasUnavailable) return null;
  const message = failure ? historyFailureMessages[status] : status === 'loading'
    ? 'جارٍ التحقق من سجل القراءات المحلي.'
    : 'سجل القراءات المحلي متاح الآن.';
  return (
    <div className="no-print mb-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
      <p role="status" aria-label="حالة سجل القراءات" aria-live="polite" className="text-sm leading-7 text-[var(--text-main)]">
        {message}
      </p>
      <button type="button" onClick={onRetry} className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
        أعد التحقق من سجل القراءات
      </button>
    </div>
  );
}

type RecentTopic = Pick<TopicItem, 'id' | 'slug' | 'title' | 'number' | 'stageTag' | 'readingTimeMinutes'>;

interface RecentlyViewedSectionProps {
  topics: readonly RecentTopic[];
  onClear: (confirmedSlugs: readonly string[]) => 'cleared' | 'absent' | 'failed';
  bookmarks: string[];
  onToggleBookmark: (topicId: string) => void;
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({
  topics,
  onClear,
  bookmarks,
  onToggleBookmark,
}) => {
  const [clearState, setClearState] = React.useState<'idle' | 'confirm' | 'failed' | 'cleared' | 'absent' | 'cancelled-empty'>('idle');
  const [confirmedTopics, setConfirmedTopics] = React.useState<readonly RecentTopic[]>([]);
  const clearButton = React.useRef<HTMLButtonElement>(null);
  const cancelButton = React.useRef<HTMLButtonElement>(null);
  const result = React.useRef<HTMLParagraphElement>(null);
  const restoreFocus = React.useRef(false);
  const confirmationId = React.useId();
  const scopeId = React.useId();
  const readingPlaceHelpId = React.useId();
  const confirming = clearState === 'confirm' || clearState === 'failed';

  const showsResult = clearState === 'cleared' || clearState === 'absent' || clearState === 'cancelled-empty';
  React.useEffect(() => {
    if (clearState === 'confirm') cancelButton.current?.focus();
    if (showsResult) result.current?.focus();
    if (clearState === 'idle' && restoreFocus.current) {
      restoreFocus.current = false;
      clearButton.current?.focus();
    }
  }, [clearState, showsResult]);

  const cancelClear = () => {
    restoreFocus.current = topics.length > 0;
    setClearState(topics.length > 0 ? 'idle' : 'cancelled-empty');
  };

  const notice = showsResult ? (
      <p ref={result} tabIndex={-1} className="no-print mb-5 rounded-xl border border-[var(--border-color)] p-3 text-sm focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
        {clearState === 'cleared'
          ? <>تم مسح القراءات الأخيرة التي اخترتها. مواضع القراءة اللي حفظتها بإيدك ما انمسحت. المفضلة والنسخ المحفوظة بدون نت ما تغيّرت.
            <span className="mt-1 block text-xs leading-6">إذا بدك ترجع لموضع، افتح نفس الدرس من الفهرس واختَر «تابع من» داخل الدرس.</span>
            <a href="/learn#learn-stage-index" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس الدروس</a></>
          : clearState === 'absent'
            ? 'القراءات اللي اخترتها مش موجودة بالسجل الآن. ما انمسح إشي من هالتبويب.'
            : 'ألغيت المسح. ما في قراءات حديثة ظاهرة الآن.'}
      </p>
    ) : null;

  if (topics.length === 0 && !confirming) return notice;

  return (
    <section
      aria-label="المواضيع التي شاهدتها مؤخراً"
      data-recent-history-scope
      className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xs no-print motion-safe:transition-colors"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-[var(--brand-primary)] flex items-center justify-center text-sm shadow-2xs">
            <History className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 id="recent-history-heading" tabIndex={-1} className="scroll-mt-28 rounded-sm text-xs sm:text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                شوهدت مؤخراً
              </h3>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border border-[var(--border-color)]">
                {topics.length} من 5
              </span>
            </div>
          </div>
        </div>

        {!confirming && <button
          ref={clearButton}
          type="button"
          onClick={() => {
            setConfirmedTopics([...topics]);
            setClearState('confirm');
          }}
          title="مسح سجل المشاهدات الأخيرة"
          className="inline-flex min-h-[44px] items-center gap-1 px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0 font-medium border border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] hover:border-rose-200 dark:hover:border-rose-900/50"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          <span className="text-xs">مسح السجل</span>
        </button>}
      </div>

      {notice}
      {confirming && (
        <div
          role="group"
          data-recent-history-confirmation
          aria-labelledby={confirmationId}
          aria-describedby={scopeId}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              cancelClear();
            }
          }}
          className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"
        >
          <p id={confirmationId} className="text-sm font-bold">تمسح القراءات الأخيرة؟</p>
          <p id={scopeId} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
            رح تمسح المواضيع المذكورة تحت فقط. المفضلة ونسخ الدروس بدون إنترنت ما بتتغيّر. مواضع القراءة اللي حفظتها بإيدك بتضلّ محفوظة. لو انضاف موضوع مختلف من تبويب آخر بعد فتح التأكيد، رح يظل موجود.
          </p>
          <ul aria-label="الدروس المحددة للمسح" className="mt-2 list-disc space-y-1 ps-5 text-xs leading-6 text-[var(--text-main)]">
            {confirmedTopics.map(({ slug, title }) => <li key={slug}><bdi className="wrap-anywhere">{title}</bdi></li>)}
          </ul>
          {clearState === 'failed' && (
            <p role="alert" className="mt-1 text-xs leading-6 text-rose-700 dark:text-rose-300">
              تعذّر مسح السجل من تخزين المتصفح. السجل ما تغيّر؛ جرّب مرة ثانية.
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            <button ref={cancelButton} type="button" onClick={cancelClear} className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              إلغاء
            </button>
            <button type="button" onClick={() => setClearState(onClear(confirmedTopics.map(({ slug }) => slug)))} className="min-h-[44px] rounded-lg bg-rose-700 px-3 text-sm font-bold text-white hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              تأكيد المسح
            </button>
          </div>
        </div>
      )}

      {topics.length > 0 && <div className="mb-3 flex flex-wrap items-center gap-x-3">
        <p id={readingPlaceHelpId} className="min-w-0 text-xs leading-6 text-[var(--text-muted)]">
          هاي زيارات، مش دروس خلّصتها. رابط البطاقة بيفتح بداية الدرس؛ لو حفظت قسمًا من النسخة الحالية بهالمتصفح، بتلاقي «تابع من» في لوحة تعلّمي.
        </p>
        <a href={DASHBOARD_RECENT_VISITS_PATH} aria-describedby={readingPlaceHelpId}
          className="inline-flex min-h-[44px] items-center rounded-md px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          راجع مواضع القراءة في لوحة تعلّمي
        </a>
      </div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {topics.map(topic => {
          const isBookmarked = bookmarks.includes(topic.slug) || bookmarks.includes(topic.id);

          return (
            <article
              key={topic.id}
              className={`${styles.card} group flex flex-col justify-between p-3 rounded-xl bg-[var(--bg-card-subtle)] hover:bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--brand-primary)] motion-safe:transition-colors duration-200 shadow-2xs hover:shadow-md relative`}
            >
              <div>
                {/* Header row: Number, stage tag & heart */}
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-blue-600 dark:bg-blue-800 text-white font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                      {topic.number}
                    </span>
                    <span className="text-[10px] font-bold text-[var(--brand-primary)] truncate">
                      {topic.stageTag}
                    </span>
                  </div>

                  <button
                    onClick={() => onToggleBookmark(topic.slug || topic.id)}
                    onKeyDown={event => {
                      if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing) event.preventDefault();
                    }}
                    type="button"
                    title={isBookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                    aria-label={`المفضلة: ${topic.title}`}
                    aria-pressed={isBookmarked}
                    className={`size-[44px] rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
                      isBookmarked
                        ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/50'
                        : 'text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill={isBookmarked ? 'currentColor' : 'none'}
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={isBookmarked ? '0' : '2'}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                </div>

                <h4 className="mb-2 text-xs font-bold leading-snug text-[var(--text-main)]">
                  <Link href={`/learn/${topic.slug}`}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-1 py-1 text-right hover:text-[var(--brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <span className="min-w-0 break-words">{topic.title}</span>
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                  </Link>
                </h4>
              </div>

              <div className="flex items-center gap-1 border-t border-[var(--border-color)] pt-2 text-[10px] font-medium text-[var(--text-muted)]">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>{formatReadingTime(topic.readingTimeMinutes)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
