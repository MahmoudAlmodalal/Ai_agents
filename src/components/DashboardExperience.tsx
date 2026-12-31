'use client';

import styles from './dashboard-experience.module.css';

import { PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS, PROMPT_ARCHIVE_KEEP_TEXT, PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS, WORKSHOP_ARCHIVE_EXCLUSION, WORKSHOP_ARCHIVE_GUIDE_PATH } from '@/src/lib/promptArchiveScope';
import { DASHBOARD_CHECKLISTS_ID, DASHBOARD_RECENT_VISITS_ID, DASHBOARD_PROJECT_EVIDENCE_ID } from '@/src/lib/dashboardAnchors';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_PATH } from '@/src/data/productionSupplement';
import { COURSE_MATERIALS_DOWNLOAD_ID, LEARN_MATERIALS_LINK_ID, PORTFOLIO_SHEET_PATH, PRODUCTION_WORKSHEET_DIRECTORY_PATH, TEST_EVIDENCE_WORKSHEET_ID, productionWorksheetPath } from '@/src/lib/productionAnchors';
import Link from 'next/link';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from './ReaderOnlineDestinations';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react';
import {
  ArrowUpLeft,
  BookOpen,
  CheckSquare,
  Clock3,
  Download,
  Heart,
  HelpCircle,
  type LucideIcon,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { readSavedBookmarks, readSavedRecentlyViewed, getSavedBookmarksStatus, getSavedRecentlyViewedStatus, subscribeTopicStorage, readTopicRecordsForExport } from '@/src/lib/topicStorage';
import { compareQuizAttemptEdition, QUIZ_ATTEMPT_EDITION_LABEL } from '@/src/lib/quizAttemptEdition';
import { matchesRubricRating } from '@/src/lib/rubricRatingEdition';
import { READER_ANCHORS, type ReaderActivityAnchor } from '@/src/lib/readerAnchors';
import { rubricWorksheetDirectoryPath } from '@/src/lib/rubricWorksheetDirectoryPaths';
import { readReaderPlace, readerPlaceKey } from '@/src/lib/readerPlace';
import { compareQuizAttemptTime, listLearningRecords, listLearningRecordsForExport, subscribeLearningRecords } from '@/src/lib/learningRecords';
import { getBrowserPromptCustomizationStore, type PromptCustomizationSnapshot } from '@/src/lib/promptCustomization';
import { readDashboardChecklistSnapshot, type DashboardChecklistSnapshot } from '@/src/lib/dashboardRecords';
import { LEARNER_EXPORT_READ_ONLY_NOTICE } from '@/src/lib/learningArchiveScope';
import { BADGE_AWARD_POLICY, BADGE_RULES, countTopicsWithSelfRatings, previewBadgeRules } from '@/src/lib/dashboardModel';
import { getBrowserBadgeAwardStore, type BadgeAwardSnapshot } from '@/src/lib/badgeAwards';
import type { LearningExportSnapshot } from '@/src/lib/learningExport';
import type { PromptLibraryRecord } from '@/src/lib/promptLibrary';
import { dashboardPromptPath, readDashboardPromptPayload } from '@/src/lib/dashboardPromptPayload';
import type { DashboardTopic } from '@/src/lib/dashboardCatalog';
import type { LearningRecordStorageStatus, PracticalAssessmentRecord, QuizAttemptRecord } from '@/src/types/learning';
import type { TopicStorageStatus } from '@/src/lib/topicStorage';

type DashboardSnapshot = {
  loaded: boolean;
  bookmarks: string[];
  recentlyViewed: string[];
  bookmarkStatus: TopicStorageStatus;
  recentStatus: TopicStorageStatus;
  checklist: DashboardChecklistSnapshot;
  quizAttempts: QuizAttemptRecord[];
  practicalAssessments: PracticalAssessmentRecord[];
  quizStatus: LearningRecordStorageStatus;
  practicalStatus: LearningRecordStorageStatus;
  learningStatus: LearningRecordStorageStatus;
  badgeAwards: BadgeAwardSnapshot;
  customizations: PromptCustomizationSnapshot;
};

const PERSONAL_ARCHIVE_ID = 'dashboard-personal-archive';

const EMPTY_CHECKLIST: DashboardChecklistSnapshot = { entries: [], storageStatus: 'loading', unresolvedHistoricalKeys: [] };
const EMPTY_CUSTOMIZATIONS: PromptCustomizationSnapshot = { records: {}, status: 'loading' };
const EMPTY_BADGE_AWARDS: BadgeAwardSnapshot = { evaluationStatus: 'awaiting-approval', storageStatus: 'loading', rules: [], events: [] };
const EMPTY_DASHBOARD: DashboardSnapshot = {
  loaded: false,
  bookmarks: [],
  recentlyViewed: [],
  bookmarkStatus: 'loading',
  recentStatus: 'loading',
  checklist: EMPTY_CHECKLIST,
  quizAttempts: [],
  practicalAssessments: [],
  quizStatus: 'loading',
  practicalStatus: 'loading',
  learningStatus: 'loading',
  badgeAwards: EMPTY_BADGE_AWARDS,
  customizations: EMPTY_CUSTOMIZATIONS,
};

const storageStatusLinkClass = 'mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function storageStatusLabel(status: string) {
  switch (status) {
    case 'available': return 'متاح على هذا الجهاز';
    case 'loading': return 'جارٍ فحص التخزين';
    case 'invalid': return 'بيانات غير صالحة؛ تُركت دون تغيير';
    case 'write-error': return 'توجد تغييرات في الجلسة لم يتأكد حفظها';
    case 'read-error': return 'تعذرت القراءة؛ قد تكون البيانات المعروضة غير كاملة';
    default: return 'حالة التخزين غير معروفة';
  }
}

function badgeRuleTitle(id: string) {
  return BADGE_RULES.find((rule) => rule.id === id)?.title ?? 'شارة سابقة';
}

function badgeEventStatusLabel(status: string) {
  switch (status) {
    case 'awarded': return 'ممنوحة';
    case 'revoked': return 'أُلغيت بعد تغير الأدلة';
    case 'retired': return 'أُحيلت إلى سجل الإصدارات السابقة';
    default: return 'حالة غير معروفة';
  }
}

function badgeEndReasonLabel(reason?: string) {
  switch (reason) {
    case 'evidence-below-threshold': return 'انخفاض الأدلة دون الحد المطلوب';
    case 'policy-or-rule-version-changed': return 'تغير إصدار السياسة أو القاعدة';
    case 'approval-decision-changed': return 'تغير قرار الاعتماد';
    default: return '';
  }
}

function formatDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  return new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function TopicLink({ topic, prefix = '' }: { topic?: DashboardTopic; prefix?: string }) {
  if (!topic) return <span className="font-mono text-xs text-[var(--text-muted)]" dir="ltr">{prefix || 'موضوع غير محسوم'}</span>;
  return <Link href={`/learn/${topic.slug}`} className="inline-flex min-h-[44px] min-w-0 items-center rounded-md font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" dir="auto">{prefix}{topic.title}</Link>;
}

function ReaderActivityLink({ topic, anchor, label, describedBy, linkRef }: { topic: DashboardTopic; anchor: ReaderActivityAnchor; label: string; describedBy?: string; linkRef?: Ref<HTMLAnchorElement> }) {
  return <a ref={linkRef} href={`/learn/${topic.slug}#${anchor}`} aria-describedby={describedBy} className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold text-[var(--primary)] hover:border-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
    {label}<span className="sr-only">: {topic.title}</span><ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
  </a>;
}

function DashboardBlankRubricLink({topic}: {topic: DashboardTopic}) {
  const helpId = useId();
  if (!topic.rubricWorksheetFilename) return null;
  return <div className="mt-2 min-w-0 basis-full rounded-lg border border-[var(--border-color)] p-2">
    <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. مدخل الفهرس يحتاج اتصالًا. إذا كانت نسخة الدرس محفوظة، افحص ورقة الدليل الموجودة فيها من الدرس المحفوظ.">
      <p id={helpId} className="text-xs leading-6 text-[var(--text-muted)]">نسخة فارغة من المعايير الحالية؛ لا تنقل أحكامك المحفوظة ولا تبدأ تنزيلًا. اختَر التحرير أو الطباعة من بطاقة الورقة في الفهرس.</p>
      <ReaderOnlineDestinationLink href={rubricWorksheetDirectoryPath(topic.slug)} describedBy={helpId} className={storageStatusLinkClass+' max-w-full text-start [overflow-wrap:anywhere]'}>افتح ورقة الدليل الفارغة الحالية<span className="sr-only">: {topic.title}</span></ReaderOnlineDestinationLink>
    </ReaderOnlineDestinations>
  </div>;
}

function RecentChecklistActions({ topic, hasSaved }: { topic: DashboardTopic; hasSaved: boolean }) {
  const direct = useRef<HTMLAnchorElement>(null);
  const saved = useRef<HTMLAnchorElement>(null);
  const setSaved = useCallback((node: HTMLAnchorElement | null) => {
    const previous = saved.current;
    // The last saved check can be cleared in another tab. The visit still
    // has a real checklist even when its record shortcut disappears.
    if (!node && previous && document.activeElement === previous && direct.current?.isConnected) {
      direct.current.focus({ preventScroll: true });
      direct.current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    saved.current = node;
  }, []);
  return <>
    <ReaderActivityLink topic={topic} anchor={READER_ANCHORS.checklist} label="افتح قائمة التحقق" linkRef={direct} />
    {hasSaved && <a ref={setSaved} id={`dashboard-visit-checklist-${topic.slug}`} href={`#dashboard-saved-checklist-${topic.slug}`}
      aria-label={`اعرض اختيارات القائمة المحفوظة: ${topic.title}`}
      className={`scroll-mt-28 ${storageStatusLinkClass}`}>اعرض اختيارات القائمة المحفوظة</a>}
  </>;
}

function RecentAssessmentActions({ topic, hasSaved }: { topic: DashboardTopic; hasSaved: boolean }) {
  const direct = useRef<HTMLAnchorElement>(null);
  const saved = useRef<HTMLAnchorElement>(null);
  const setSaved = useCallback((node: HTMLAnchorElement | null) => {
    const previous = saved.current;
    // Clearing the last rating in another tab can remove the shortcut while
    // it holds keyboard focus. Keep the learner in this visit, not at the top.
    if (!node && previous && document.activeElement === previous) {
      const replacement = direct.current?.isConnected ? direct.current :
        previous.closest('[data-dashboard-reading-entry]')?.querySelector<HTMLAnchorElement>(`a[href="/learn/${topic.slug}"]`);
      if (replacement?.isConnected) {
        replacement.focus({ preventScroll: true });
        replacement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }
    saved.current = node;
  }, [topic.slug]);
  return <>
    {hasSaved && <a ref={setSaved} id={`dashboard-visit-assessment-${topic.slug}`} href={`#dashboard-saved-assessment-${topic.slug}`}
      aria-label={`اعرض سجل التقييم المحفوظ: ${topic.title}`}
      className={`scroll-mt-28 ${storageStatusLinkClass}`}>اعرض سجل التقييم المحفوظ</a>}
    {topic.assessment && <ReaderActivityLink topic={topic} anchor={READER_ANCHORS.rubric} label="افتح معايير مراجعة التمرين" linkRef={direct} />}
  </>;
}

type RecentPlaceView =
  | { state: 'loading' | 'empty' | 'stale' | 'newer' | 'invalid' | 'unavailable' }
  | { state: 'saved'; id: string; label: string };

const recentPlaceNotice = {
  stale: 'في موضع محفوظ لنسخة مختلفة أو قسم لم يعد موجودًا. افتح الدرس وراجع موضع الرجوع من الفهرس؛ لم نغيّر السجل.',
  newer: 'في موضع محفوظ لنسخة أحدث من الفهرس المعروض هون. ما بنفتح قسمًا قديمًا بداله؛ لم نغيّر السجل.',
  invalid: 'تعذّر تفسير موضع الرجوع المحفوظ. السجل بقي كما هو؛ افتح الدرس لمراجعته.',
  unavailable: 'تعذّرت قراءة موضع الرجوع حاليًا؛ هذا مش دليل إنه ما في موضع محفوظ. أعد فتح اللوحة للفحص.',
} as const;

function RecentReaderPlace({ topic, placeInfo, latest = false }: { topic: DashboardTopic; placeInfo: NonNullable<DashboardTopic['readingPlace']>; latest?: boolean }) {
  const [place, setPlace] = useState<RecentPlaceView>({ state: 'loading' });
  const resume = useRef<HTMLAnchorElement>(null);
  const fallback = useRef<HTMLAnchorElement | null>(null);
  useLayoutEffect(() => {
    if (place.state === 'saved' || !fallback.current) return;
    const target = fallback.current;
    fallback.current = null;
    if (target.isConnected && document.activeElement === document.body) target.focus();
  }, [place]);
  useEffect(() => {
    const { sections, version } = placeInfo;
    const key = readerPlaceKey(topic.slug);
    const update = (next: RecentPlaceView) => {
      const link = resume.current;
      fallback.current = next.state !== 'saved' && link && document.activeElement === link
        ? link.closest('[data-dashboard-reading-entry]')?.querySelector<HTMLAnchorElement>(`a[href="/learn/${topic.slug}"]`) ?? null
        : null;
      setPlace(next);
    };
    const refresh = () => {
      try {
        const marker = readReaderPlace(window.localStorage, topic.slug, version, sections);
        if (marker.state !== 'saved') {
          update(marker);
          return;
        }
        const tuple = sections.find(([id]) => id === marker.anchor);
        update(tuple ? { state: 'saved', id: tuple[0], label: tuple[1] } : { state: 'stale' });
      } catch {
        update({ state: 'unavailable' });
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === key) refresh();
    };
    refresh();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', refresh);
    };
  }, [topic, placeInfo]);
  if (place.state === 'empty' || place.state === 'loading') return null;
  if (place.state !== 'saved') return <p data-reading-place-status={place.state} className="mt-2 rounded-lg border border-amber-300/80 bg-amber-50/50 px-2 py-1.5 text-xs leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/25 dark:text-amber-200">{recentPlaceNotice[place.state]}</p>;
  return <a ref={resume} href={`/learn/${topic.slug}#${place.id}`} className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
    <span className="min-w-0 [overflow-wrap:anywhere]">{latest ? 'تابع آخر موضوع من:' : 'تابع من:'} <bdi dir="auto">{place.label}</bdi><span className="sr-only">، الدرس: {topic.title}</span></span>
  </a>;
}

const activityMetricIds = {
  [DASHBOARD_RECENT_VISITS_ID]: 'metric-recent-views',
  'section-bookmarks': 'metric-bookmarks',
  'section-quizzes': 'metric-quizzes',
  [DASHBOARD_CHECKLISTS_ID]: 'metric-checklists',
  'section-assessments': 'metric-assessments',
} as const;

const metricLinkId = (metric: string) => `dashboard-${metric}`;

function ActivitySection({ title, icon: Icon, children, description, testId }: { title: string; icon: LucideIcon; children: React.ReactNode; description: string; testId: string }) {
  const headingId = `${testId}-title`;
  const metric = Object.hasOwn(activityMetricIds, testId) ? activityMetricIds[testId as keyof typeof activityMetricIds] : undefined;
  return <section id={testId} data-testid={testId} tabIndex={-1} aria-labelledby={headingId} className="scroll-mt-28 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm target:border-[var(--primary)] [&:not(:target)>a[data-summary-return]]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:p-6">
    <div className="flex items-start gap-3">
      <span className="rounded-xl bg-[var(--bg-card-subtle)] p-2 text-[var(--primary)]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      <div className="min-w-0 flex-1"><h2 id={headingId} className="text-lg font-black text-[var(--text-main)]">{title}</h2><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{description}</p></div>
    </div>
    {metric && <a data-summary-return href={`#${metricLinkId(metric)}`} className={storageStatusLinkClass}>ارجع لنفس بطاقة الملخص</a>}
    <div className="mt-5">{children}</div>
  </section>;
}

const CHECK_BROWSER_DOWNLOADS = 'تأكّد من اكتمال التنزيل في قائمة تنزيلات المتصفح. اسم الملف المقترح ممكن يتكرّر بنفس اليوم؛ طابِق وقت المحاولة بدل الاعتماد على وجود ملف أقدم بالاسم نفسه.';

type DashboardArchiveModule = typeof import('@/src/lib/dashboardArchive');
let pendingArchiveModule: Promise<DashboardArchiveModule> | null = null;
function loadArchiveModule() {
  if (!pendingArchiveModule) {
    pendingArchiveModule = import('@/src/lib/dashboardArchive').catch(error => {
      pendingArchiveModule = null;
      throw error;
    });
  }
  return pendingArchiveModule;
}

// The authored list is needed only for the ZIPs. Keep it in memory once
// prepared, so an already-open tab can export even after disconnection.
let pendingPrompts: { revision: string; promise: Promise<PromptLibraryRecord[]> } | null = null;
function loadArchivePrompts(revision: string) {
  if (pendingPrompts?.revision === revision) return pendingPrompts.promise;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 20_000);
  const promise = fetch(dashboardPromptPath(revision), {
    credentials: 'omit',
    signal: controller.signal,
  }).then(async response => {
    if (!response.ok) throw new Error('Archive prompts unavailable');
    return readDashboardPromptPayload(await response.text(), revision);
  }).catch(error => {
    if (pendingPrompts?.promise === promise) pendingPrompts = null;
    throw error;
  }).finally(() => window.clearTimeout(timer));
  pendingPrompts = { revision, promise };
  return promise;
}

function loadArchiveInputs(revision: string) {
  return Promise.all([loadArchiveModule(), loadArchivePrompts(revision)]);
}

export function DashboardExperience({ topics, promptRevision }: { topics: DashboardTopic[]; promptRevision: string }) {
  const topicBySlug = useMemo(() => new Map(topics.map((topic) => [topic.slug, topic])), [topics]);
  const [snapshot, setSnapshot] = useState(EMPTY_DASHBOARD);
  const [badgeRecoverySeen, setBadgeRecoverySeen] = useState(false);
  const badgeStorageUnconfirmed = snapshot.loaded && snapshot.badgeAwards.storageStatus !== 'available';
  useEffect(() => {
    if (badgeStorageUnconfirmed) setBadgeRecoverySeen(true);
  }, [badgeStorageUnconfirmed]);
  const [exportState, setExportState] = useState<'idle' | 'working' | 'requested' | 'error'>('idle');
  const [exportMessage, setExportMessage] = useState('');
  const [requestedFile, setRequestedFile] = useState<{ filename: string; mode: 'materials' | 'personal'; partial?: boolean } | null>(null);
  const [archiveReadiness, setArchiveReadiness] = useState<'script-required' | 'loading' | 'ready' | 'unavailable'>('script-required');
  const downloadInProgress = useRef(false);
  const bookmarkFocusRecovery = useRef<{ departed: HTMLElement; neighbors: string[]; tools: boolean } | null>(null);

  // Prepare authored inputs after the local view hydrates so an open tab can
  // still create either ZIP after disconnecting. Learner records stay local.
  useEffect(() => {
    let active = true;
    setArchiveReadiness('loading');
    const prepare = () => {
      loadArchiveInputs(promptRevision).then(
        () => { if (active) setArchiveReadiness('ready'); },
        () => { if (active) setArchiveReadiness('unavailable'); },
      );
    };
    const timer = window.setTimeout(prepare, 100);
    window.addEventListener('online', prepare);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener('online', prepare);
    };
  }, [promptRevision]);

  const collect = useCallback((customizationSnapshot?: PromptCustomizationSnapshot) => {
    const learning = listLearningRecords();
    const recentlyViewed = readSavedRecentlyViewed();
    const badgeAwards = getBrowserBadgeAwardStore().refresh(BADGE_AWARD_POLICY, {
      recentlyViewedTopicSlugs: recentlyViewed,
      recentlyViewedStatus: getSavedRecentlyViewedStatus(),
      quizAttempts: learning.quizAttempts,
      practicalAssessments: learning.practicalAssessments,
      quizAttemptsStatus: learning.quizStorageStatus,
      practicalAssessmentsStatus: learning.practicalAssessmentStorageStatus,
      learningRecordsStatus: learning.storageStatus,
    });
    let checklist = EMPTY_CHECKLIST;
    try { checklist = readDashboardChecklistSnapshot(topics); } catch { /* Keep the rest of the dashboard available. */ }
    const bookmarks = readSavedBookmarks();
    // Capture focus while the old list is still mounted. A storage event
    // can remove the focused link in another tab without a local click.
    bookmarkFocusRecovery.current = null;
    const active = document.activeElement;
    const row = active instanceof HTMLElement ? active.closest<HTMLElement>('[data-dashboard-bookmark]') : null;
    if (row && active instanceof HTMLElement && !bookmarks.includes(row.dataset.dashboardBookmark ?? '')) {
      const rows = [...document.querySelectorAll<HTMLElement>('#section-bookmarks [data-dashboard-bookmark]')];
      const index = rows.indexOf(row);
      if (index !== -1) {
        const neighbors = [...rows.slice(index + 1), ...rows.slice(0, index).reverse()]
          .map(candidate => candidate.dataset.dashboardBookmark ?? '');
        bookmarkFocusRecovery.current = { departed: active, neighbors, tools: active.hasAttribute('data-bookmark-tools') };
      }
    }
    setSnapshot({
      loaded: true,
      bookmarks,
      recentlyViewed,
      bookmarkStatus: getSavedBookmarksStatus(),
      recentStatus: getSavedRecentlyViewedStatus(),
      checklist,
      quizAttempts: learning.quizAttempts,
      practicalAssessments: learning.practicalAssessments,
      quizStatus: learning.quizStorageStatus,
      practicalStatus: learning.practicalAssessmentStorageStatus,
      learningStatus: learning.storageStatus,
      badgeAwards,
      customizations: customizationSnapshot ?? EMPTY_CUSTOMIZATIONS,
    });
  }, [topics]);

  useEffect(() => {
    const customizationStore = getBrowserPromptCustomizationStore();
    customizationStore.refresh();
    const refreshAll = () => collect(customizationStore.getSnapshot());
    refreshAll();
    const unsubscribeTopics = subscribeTopicStorage(refreshAll);
    const unsubscribeLearning = subscribeLearningRecords(refreshAll);
    const unsubscribeCustomizations = customizationStore.subscribe(refreshAll);
    window.addEventListener('storage', refreshAll);
    window.addEventListener('focus', refreshAll);
    window.addEventListener('pageshow', refreshAll);
    window.addEventListener('popstate', refreshAll);
    document.addEventListener('visibilitychange', refreshAll);
    return () => {
      unsubscribeTopics();
      unsubscribeLearning();
      unsubscribeCustomizations();
      window.removeEventListener('storage', refreshAll);
      window.removeEventListener('focus', refreshAll);
      window.removeEventListener('pageshow', refreshAll);
      window.removeEventListener('popstate', refreshAll);
      document.removeEventListener('visibilitychange', refreshAll);
    };
  }, [collect]);

  useLayoutEffect(() => {
    const pending = bookmarkFocusRecovery.current;
    bookmarkFocusRecovery.current = null;
    if (!pending || pending.departed.isConnected) return;
    const active = document.activeElement;
    if (active !== document.body && active !== document.documentElement && active !== pending.departed) return;
    const section = document.getElementById('section-bookmarks');
    if (!section) return;
    const rows = [...section.querySelectorAll<HTMLElement>('[data-dashboard-bookmark]')];
    const next = pending.neighbors.map(slug => rows.find(row => row.dataset.dashboardBookmark === slug)).find(Boolean) ?? rows[0];
    const link = next?.querySelector<HTMLAnchorElement>(pending.tools ? 'a[data-bookmark-tools]' : 'a:not([data-bookmark-tools])');
    const destination = link ?? section;
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({ block: link ? 'center' : 'start', behavior: 'instant' });
  }, [snapshot.bookmarks]);

  const validRecent = snapshot.recentlyViewed.map((slug) => topicBySlug.get(slug)).filter((topic): topic is DashboardTopic => Boolean(topic));
  // Don't promote an older known visit if the actual latest key is unresolved.
  const latestVisitedTopic = snapshot.loaded && snapshot.recentStatus === 'available' && snapshot.recentlyViewed[0]
    ? topicBySlug.get(snapshot.recentlyViewed[0]) : undefined;
  const unresolvedRecent = snapshot.recentlyViewed.filter((slug) => !topicBySlug.has(slug));
  const hasUnlinkedLatestVisit = snapshot.loaded && snapshot.recentStatus === 'available'
    && snapshot.recentlyViewed.length > 0 && latestVisitedTopic === undefined;
  const topicsWithSavedChecklist = new Set(snapshot.checklist.entries
    .filter(entry => entry.kind === 'application-checklist' && entry.storageStatus === 'available'
      && !entry.sessionOnly && entry.selectedItems.length > 0)
    .map(entry => entry.topicSlug));
  const validBookmarks = snapshot.bookmarks.map((slug) => topicBySlug.get(slug)).filter((topic): topic is DashboardTopic => Boolean(topic));
  const unresolvedBookmarks = snapshot.bookmarks.filter((slug) => !topicBySlug.has(slug));
  const sortedAttempts = [...snapshot.quizAttempts].sort(compareQuizAttemptTime).reverse();
  const latestAttemptByTopic = new Map<string, QuizAttemptRecord>();
  for (const attempt of sortedAttempts) {
    if (!latestAttemptByTopic.has(attempt.topicSlug)) latestAttemptByTopic.set(attempt.topicSlug, attempt);
  }
  const sortedAssessments = [...snapshot.practicalAssessments].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const recentAssessmentSlugs = new Set(snapshot.practicalStatus === 'available'
    ? sortedAssessments.filter(record => (record.ratings.length > 0 || record.history.length > 0)
      && validRecent.some(visit => visit.slug === record.topicSlug)).map(record => record.topicSlug)
    : []);
  const draftBadges = previewBadgeRules({
    recentlyViewedTopicSlugs: validRecent.map((topic) => topic.slug),
    quizAttempts: snapshot.quizAttempts.filter((attempt) => attempt.selfCheck),
    practicalAssessments: snapshot.practicalAssessments.filter((record) => record.selfAssessment),
    recentlyViewedStatus: snapshot.recentStatus,
    quizAttemptsStatus: snapshot.quizStatus,
    practicalAssessmentsStatus: snapshot.practicalStatus,
  });

  const startArchiveDownload = (archive: Uint8Array, filename: string) => {
    const blob = new Blob([archive.buffer as ArrayBuffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    }
  };

  const downloadArchive = async (mode: 'materials' | 'personal') => {
    if (downloadInProgress.current) return;
    downloadInProgress.current = true;
    setExportState('working');
    setRequestedFile(null);
    setExportMessage('جارٍ تجهيز الحزمة…');
    try {
      let builder: DashboardArchiveModule;
      let prompts: PromptLibraryRecord[];
      try {
        [builder, prompts] = await loadArchiveInputs(promptRevision);
        setArchiveReadiness('ready');
      } catch {
        setArchiveReadiness('unavailable');
        setExportState('error');
        setExportMessage('لم تُحمَّل ملفات تجهيز الحزمة. اتصل بالإنترنت وجرّب زر التنزيل مرة ثانية؛ سجلاتك لم تتغير.');
        return;
      }
      const generatedAt = new Date().toISOString();
      const datePart = generatedAt.slice(0, 10).replace(/-/g, '');
      if (mode === 'materials') {
        // Public, authored inputs only. Never read or pass learner storage for this ZIP.
        const archive = builder.createDashboardMaterialsArchive(generatedAt, prompts);
        const filename = `ai-agents-course-materials-${datePart}.zip`;
        startArchiveDownload(archive, filename);
        setExportState('requested');
        setRequestedFile({ filename, mode });
        return;
      }
      const customizationStore = getBrowserPromptCustomizationStore();
      const latestCustomizations = customizationStore.readForExport();
      const learning = listLearningRecordsForExport();
      const localTopics = readTopicRecordsForExport();
      const recentlyViewed = localTopics.recentlyViewed.list;
      const latestBookmarks = localTopics.bookmarks.list;
      let latestChecklist = EMPTY_CHECKLIST;
      try { latestChecklist = readDashboardChecklistSnapshot(topics, 'export'); } catch { /* Keep export available */ }
      const latestBadgeAwards = getBrowserBadgeAwardStore().readForExport(BADGE_AWARD_POLICY, {
        recentlyViewedTopicSlugs: recentlyViewed,
        recentlyViewedStatus: localTopics.recentlyViewed.status,
        quizAttempts: learning.quizAttempts,
        practicalAssessments: learning.practicalAssessments,
        quizAttemptsStatus: learning.quizStorageStatus,
        practicalAssessmentsStatus: learning.practicalAssessmentStorageStatus,
        learningRecordsStatus: learning.storageStatus,
      });

      const currentExportSnapshot: LearningExportSnapshot = {
        schemaVersion: 1,
        generatedAt,
        scope: 'this-browser-and-device',
        storageStatus: {
          bookmarks: localTopics.bookmarks.status,
          recentlyViewed: localTopics.recentlyViewed.status,
          checklists: latestChecklist.storageStatus,
          learningRecords: learning.storageStatus,
          quizAttempts: learning.quizStorageStatus,
          practicalAssessments: learning.practicalAssessmentStorageStatus,
          badgeAwards: latestBadgeAwards.storageStatus,
          promptCustomizations: latestCustomizations.status,
        },
        bookmarks: latestBookmarks,
        recentlyViewed,
        unresolvedBookmarks: latestBookmarks.filter((slug) => !topicBySlug.has(slug)),
        unresolvedRecentlyViewed: recentlyViewed.filter((slug) => !topicBySlug.has(slug)),
        checklistActivity: latestChecklist,
        quizAttempts: learning.quizAttempts,
        practicalAssessments: learning.practicalAssessments,
        badgeAwardEvents: latestBadgeAwards.events,
        promptCustomizations: latestCustomizations.records,
        promptCustomizationExportEvidence: latestCustomizations.exportEvidence,
      };

      // The dashboard's own status should agree with the just-checked export;
      // this updates only displayed data, not the underlying topic store.
      setSnapshot(previous => ({
        ...previous,
        bookmarks: latestBookmarks,
        recentlyViewed,
        bookmarkStatus: localTopics.bookmarks.status,
        recentStatus: localTopics.recentlyViewed.status,
        badgeAwards: latestBadgeAwards,
        customizations: latestCustomizations,
        checklist: latestChecklist,
        quizAttempts: learning.quizAttempts,
        practicalAssessments: learning.practicalAssessments,
        quizStatus: learning.quizStorageStatus,
        practicalStatus: learning.practicalAssessmentStorageStatus,
        learningStatus: learning.storageStatus,
      }));
      const archive = builder.createDashboardLearningArchive(currentExportSnapshot, prompts);
      const filename = `ai-agents-learning-${datePart}.zip`;
      startArchiveDownload(archive, filename);
      setExportState('requested');
      const hasUnavailable = Object.values(currentExportSnapshot.storageStatus).some((status) => status !== 'available');
      setRequestedFile({ filename, mode, partial: hasUnavailable });
    } catch {
      setExportState('error');
      setExportMessage('تعذر إنشاء الحزمة أو بدء تنزيلها. لم يتم تأكيد نجاح التصدير.');
    } finally {
      downloadInProgress.current = false;
    }
  };

  function retryBadgeEvidence() {
    // A deliberate badge retry is separate from download. Read the current
    // evidence without replaying other pending learner-record writes.
    const localTopics = readTopicRecordsForExport();
    const learning = listLearningRecordsForExport();
    const badgeAwards = getBrowserBadgeAwardStore().refresh(BADGE_AWARD_POLICY, {
      recentlyViewedTopicSlugs: localTopics.recentlyViewed.list,
      recentlyViewedStatus: localTopics.recentlyViewed.status,
      quizAttempts: learning.quizAttempts,
      practicalAssessments: learning.practicalAssessments,
      quizAttemptsStatus: learning.quizStorageStatus,
      practicalAssessmentsStatus: learning.practicalAssessmentStorageStatus,
      learningRecordsStatus: learning.storageStatus,
    });
    setSnapshot(previous => ({
      ...previous,
      bookmarks: localTopics.bookmarks.list,
      recentlyViewed: localTopics.recentlyViewed.list,
      bookmarkStatus: localTopics.bookmarks.status,
      recentStatus: localTopics.recentlyViewed.status,
      quizAttempts: learning.quizAttempts,
      practicalAssessments: learning.practicalAssessments,
      quizStatus: learning.quizStorageStatus,
      practicalStatus: learning.practicalAssessmentStorageStatus,
      learningStatus: learning.storageStatus,
      badgeAwards,
    }));
  }

  const ratedTopicCount = countTopicsWithSelfRatings(snapshot.practicalAssessments);
  const savedActivityExists = snapshot.recentlyViewed.length > 0 || snapshot.bookmarks.length > 0
    || snapshot.checklist.entries.length > 0 || snapshot.checklist.unresolvedHistoricalKeys.length > 0
    || snapshot.quizAttempts.length > 0 || snapshot.practicalAssessments.length > 0
    || snapshot.badgeAwards.events.length > 0 || Object.keys(snapshot.customizations.records).length > 0;
  const statusEntries = [
    ['المفضلة', snapshot.bookmarkStatus],
    ['المواضيع التي زرتها مؤخرًا', snapshot.recentStatus],
    ['قوائم التحقق', snapshot.checklist.storageStatus],
    ['نتائج الاختبارات', snapshot.quizStatus],
    ['التقييمات العملية', snapshot.practicalStatus],
    ['سجلات الشارات', snapshot.badgeAwards.storageStatus],
    ['تخصيصات البرومبتات', snapshot.customizations.status],
  ] as const;
  const anyStorageIssue = statusEntries.some(([, status]) => status !== 'available');
  const awaitingScripts = archiveReadiness === 'script-required';
  const pendingRecords = awaitingScripts ? 'لم تُقرأ السجلات بعد. القراءة تحتاج JavaScript.' : 'جارٍ فحص السجلات المحلية.';
  const emptyRecords = (status: string, empty: string, unreadable: string) =>
    !snapshot.loaded ? pendingRecords : status === 'available' ? empty : unreadable;
  const describeStorage = (status: string) => awaitingScripts && status === 'loading'
    ? 'قراءة السجل تحتاج JavaScript'
    : storageStatusLabel(status);

  return <div className={`${styles.page} mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8`} dir="rtl">
    <header className="rounded-[2rem] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-9">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-card-subtle)] px-3 py-1 text-xs font-bold text-[var(--primary)]"><BookOpen className="h-4 w-4" aria-hidden="true" /> سجلات هذا المتصفح فقط</p>
          <h1 className="mt-4 text-3xl font-black text-[var(--text-main)] sm:text-5xl">لوحة تعلّمي</h1>
          <p className="mt-4 text-sm leading-8 text-[var(--text-muted)] sm:text-base">فتح الدرس يسجّل زيارة فقط. إرسال فحص المفاهيم يسجّل محاولة، واختيار حكم على تمرين يسجّل تقييمك أنت. هذه سجلات منفصلة على هذا المتصفح، وليست نسبة إكمال للمقرر أو تقييمًا مستقلًا لمشروعك.</p>
          {latestVisitedTopic && <div data-dashboard-reading-entry="" className="mt-4 max-w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
            <Link id="dashboard-latest-visit-shortcut" href={`/learn/${latestVisitedTopic.slug}`} prefetch={false} aria-describedby="dashboard-last-visit-help"
              className="inline-flex min-h-[44px] max-w-full scroll-mt-28 items-center rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <span>افتح آخر موضوع زرته: {latestVisitedTopic.title}</span>
            </Link>
            <p id="dashboard-last-visit-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
              الرابط بيفتح بداية الموضوع. رابط المتابعة بيظهر هون بس إذا حفظت قسمًا من هذه النسخة بنفسك.
            </p>
            {latestVisitedTopic.readingPlace && <RecentReaderPlace topic={latestVisitedTopic} placeInfo={latestVisitedTopic.readingPlace} latest />}
            {validRecent.length > 1 && <div className="mt-1">
              <a href="#dashboard-recent-lesson-list" className={storageStatusLinkClass}>شوف باقي الدروس اللي زرتها</a>
            </div>}
          </div>}
          {hasUnlinkedLatestVisit && <div className="mt-4 max-w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
            <p id="dashboard-unlinked-visit-help" className="text-sm leading-7 text-[var(--text-muted)]">آخر زيارة محفوظة، بس ما قدرنا نربطها بدرس في الفهرس الحالي. إذا في درس أقدم بالقائمة، بتقدر تفتحه منها؛ مش هو آخر زيارة.</p>
            <a href={`#${DASHBOARD_RECENT_VISITS_ID}`} aria-describedby="dashboard-unlinked-visit-help" className={storageStatusLinkClass}>افتح سجل الزيارات الأخيرة</a>
          </div>}
        </div>
        <section aria-labelledby="dashboard-downloads-title" className="w-full max-w-md space-y-2">
          <h2 id="dashboard-downloads-title" className="text-base font-black text-[var(--text-main)]">أي حزمة بدك تنزّل؟</h2>
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <h3 id={COURSE_MATERIALS_DOWNLOAD_ID} tabIndex={-1} className="scroll-mt-28 rounded-sm text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مواد للمشاركة</h3>
            <p id="course-materials-export-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">للمشاركة: الدروس والبرومبتات الأصلية ومسودات Markdown وملفات المختبرات وحزم مصادر البناء، بدون سجلاتك أو تخصيصاتك أو قيم حقول مشروعك. أدوات التشغيل والمكتبات مش مرفقة. اسم الملف ببلّش بـ <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>ai-agents-course-materials-</code></bdi> وبعده التاريخ.</p>
            <button data-testid="course-materials-export" aria-describedby="course-materials-export-scope archive-readiness" type="button" onClick={() => { void downloadArchive('materials'); }} disabled={archiveReadiness === 'script-required'} aria-disabled={archiveReadiness === 'script-required' || exportState === 'working'}
              className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-4 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:cursor-wait aria-disabled:opacity-60">
            <Download className="h-4 w-4" aria-hidden="true" /> تنزيل مواد المسار فقط
            </button>
            <nav aria-labelledby="dashboard-individual-materials" className="mt-2 border-t border-[var(--border-color)] pt-2">
              <h4 id="dashboard-individual-materials" className="text-sm font-black text-[var(--text-main)]">بدك ملف واحد بدل الحزمة؟</h4>
              <p id="dashboard-individual-online" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختَر من الفهارس العامة مع وجود اتصال. فتح رابط ما بيبدأ تنزيل الحزمة أو الملف، وما بينقل سجلاتك.</p>
              <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. خَلّي لوحة الطالب مفتوحة؛ إذا الحزم جاهزة للتجهيز حسب الحالة أدناه، تقدر تطلب تنزيلها. فتح فهارس الملفات يحتاج اتصالًا.">
                <ReaderOnlineDestinationLink href="/learn/training-files" describedBy="individual-filename-option" className={storageStatusLinkClass}>ابحث باسم ملف التدريب</ReaderOnlineDestinationLink>
                <p id="individual-filename-option" className="text-xs leading-6 text-[var(--text-muted)]">ملفات المختبرات وحزم المصادر ومصادر المخططات وقوالب التدريب؛ افتح شرح الاسم المطابق أولًا.</p>
                <ReaderOnlineDestinationLink href="/learn/rubric-worksheets" describedBy="individual-rubric-option" className={storageStatusLinkClass}>اختَر ورقة دليل التقييم</ReaderOnlineDestinationLink>
                <p id="individual-rubric-option" className="text-xs leading-6 text-[var(--text-muted)]">ورقة فارغة حسب الموضوع لتسجيل المتوقع والمرصود وحدود الدليل. ليست تقييمك المحفوظ.</p>
                <ReaderOnlineDestinationLink href={PRODUCTION_WORKSHEET_DIRECTORY_PATH} describedBy="individual-worksheet-option" className={storageStatusLinkClass}>افتح فهرس القوالب المنفردة</ReaderOnlineDestinationLink>
                <p id="individual-worksheet-option" className="text-xs leading-6 text-[var(--text-muted)]">إذا بدك قالب واحد، اختَره من المحاضرات ونزّل ملفه بدل الحزمة الكاملة.</p>
                <ReaderOnlineDestinationLink href="/learn#learn-local-labs" describedBy="individual-lab-option" className={storageStatusLinkClass}>افتح فهرس ملفات المختبرات</ReaderOnlineDestinationLink>
                <p id="individual-lab-option" className="text-xs leading-6 text-[var(--text-muted)]">إذا بدك ملف مختبر واحد، اختَر البيئة وافتح شرحه للتنزيل بدل الحزمة الكاملة. ملفات التدريب لا تعمل تلقائيًا.</p>
                <ReaderOnlineDestinationLink href="/learn/training-files#model-comparison-materials" describedBy="individual-model-comparison-option" className={storageStatusLinkClass}>افتح مواد مقارنة الموديلات</ReaderOnlineDestinationLink>
                <p id="individual-model-comparison-option" className="text-xs leading-6 text-[var(--text-muted)]">ملف أسئلة اصطناعي موحّد وقالب مقارنة فارغ؛ اختَر الملف اللي بدك إياه بدون تنزيل الحزمة. ما فيها نتائج موديل أو بياناتك.</p>
                <ReaderOnlineDestinationLink href={PRODUCTION_SUPPLEMENT_DIRECTORY_PATH} describedBy="production-supplement-option" className={storageStatusLinkClass}>افتح فهرس مختبرات الإنتاج الإضافية</ReaderOnlineDestinationLink>
                <p id="production-supplement-option" className="text-xs leading-6 text-[var(--text-muted)]">سبعة ملفات Python للمحاضرات 14–20، منفصلة عن ملفات المواضيع والقوالب الفارغة. افتح شرح كل ملف قبل تنزيله.</p>
                <ReaderOnlineDestinationLink href={`/learn#${LEARN_MATERIALS_LINK_ID}`} describedBy="dashboard-individual-online" className={storageStatusLinkClass}>ارجع لفهرس الدروس</ReaderOnlineDestinationLink>
              </ReaderOnlineDestinations>
            </nav>
          </div>
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
            <h3 id={PERSONAL_ARCHIVE_ID} tabIndex={-1} className="scroll-mt-28 rounded-sm text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نسخة لسجلاتك الخاصة</h3>
            <p id="learning-export-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">بتضمّ سجلات هذا المتصفح وتخصيصات البرومبت اليدوية اللي طلبت حفظها وأمكن قراءتها، وقد يكون فيها تفاصيل مشروعك. هاي لقطة قابلة للقراءة، مش مزامنة أو استعادة. راجع الملف قبل المشاركة. اسم الملف ببلّش بـ <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>ai-agents-learning-</code></bdi> وبعده التاريخ.</p>
            <p id="learning-export-read-only" className="mt-2 text-xs leading-6 font-medium text-[var(--text-muted)]">{LEARNER_EXPORT_READ_ONLY_NOTICE}</p>
            <p id="learning-export-private-copies" className="mt-2 text-xs leading-6 font-medium text-[var(--text-muted)]">نص التخصيص ممكن يكون موجودًا كملف منفصل وداخل السجلات كمان. حذف ملف واحد بعد فك الضغط ما بيحوّل الحزمة الشخصية لمواد مشاركة.</p>
            <p id="learning-export-variable-scope" className="mt-2 text-xs leading-6 font-medium text-[var(--text-muted)]">{PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS}</p>
            <p id="learning-export-pending-customizations" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS}</p>
            <p id="learning-export-generated-text" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{PROMPT_ARCHIVE_KEEP_TEXT}</p>
            <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. صفحات البرومبتات والمولّد والورشة تحتاج اتصالًا؛ خَلّي لوحة الطالب مفتوحة. الانتقال لخيار المشاركة هون بيضل متاحًا، وإذا الحزمة جاهزة للتجهيز تقدر تطلب تنزيلها.">
              <div className="flex flex-wrap gap-x-2">
                <ReaderOnlineDestinationLink href="/prompts" describedBy="learning-export-generated-text" className={storageStatusLinkClass}>افتح مكتبة البرومبتات</ReaderOnlineDestinationLink>
                <ReaderOnlineDestinationLink href="/prompts#backend-generator" describedBy="learning-export-generated-text" className={storageStatusLinkClass}>افتح مولّد الباك إند</ReaderOnlineDestinationLink>
              </div>
              <p id="learning-export-workshop-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{WORKSHOP_ARCHIVE_EXCLUSION}</p>
              <ReaderOnlineDestinationLink href={WORKSHOP_ARCHIVE_GUIDE_PATH} describedBy="learning-export-workshop-scope" className={storageStatusLinkClass}>افتح دليل تنزيل ملخّص ورشة البداية</ReaderOnlineDestinationLink>
            </ReaderOnlineDestinations>
            <div><a href={`#${COURSE_MATERIALS_DOWNLOAD_ID}`} aria-describedby="course-materials-export-scope" className={storageStatusLinkClass}>افتح خيار المشاركة بدون سجلاتك</a></div>
            <button data-testid="learning-export" aria-describedby="learning-export-scope learning-export-read-only learning-export-private-copies learning-export-variable-scope learning-export-pending-customizations learning-export-workshop-scope archive-readiness" type="button" onClick={() => { if (snapshot.loaded) void downloadArchive('personal'); }} disabled={!snapshot.loaded} aria-disabled={!snapshot.loaded || exportState === 'working'} className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--action-bg)] px-5 py-3 text-sm font-black text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:cursor-wait disabled:opacity-60 aria-disabled:cursor-wait aria-disabled:opacity-60"><Download className="h-4 w-4" aria-hidden="true" />تنزيل الحزمة مع سجلاتي</button>
          </div>
          <p id="archive-readiness" data-testid="archive-readiness" className="text-xs leading-6 text-[var(--text-muted)]">
            {archiveReadiness === 'script-required'
              ? <>تنزيل الحزم يحتاج JavaScript. مع وجود اتصال، استخدم فهرس القوالب أو المختبرات أو أوراق دليل التقييم في بطاقة «مواد للمشاركة» لتنزيل ملف واحد حتى بدون JavaScript.
                <span className="flex"><Link href="/#topics" className={storageStatusLinkClass}>تفتح فهرس الدروس</Link></span></>
              : archiveReadiness === 'ready' ? 'الحزمتان جاهزتان للتجهيز حتى لو انقطع النت وأبقيت هذه الصفحة مفتوحة.'
              : archiveReadiness === 'unavailable' ? 'ملفات تجهيز الحزم غير جاهزة. تحتاج اتصالاً لتحميلها أول مرة في هذه الصفحة.'
                : 'جارٍ تحميل ملفات تجهيز الحزم في الخلفية؛ سجلاتك لا تُرفع.'}
          </p>
        </section>
      </div>
      <div role="status" aria-live="polite" className={`mt-3 min-h-6 text-sm leading-6 ${exportState === 'error' ? 'text-red-700 dark:text-red-300' : 'text-[var(--text-muted)]'}`}>
        {requestedFile ? <>
          <p>
            {requestedFile.mode === 'materials' ? 'طلبت تنزيل مواد المسار فقط، بدون سجلاتك أو تخصيصات البرومبت.' : 'طلبت تنزيل حزمة سجلاتك الخاصة.'}
            {' '}اسم الملف: <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{requestedFile.filename}</code></bdi>.
            {requestedFile.mode === 'personal' && ' راجع محتواها قبل مشاركتها.'}
            {' '}{CHECK_BROWSER_DOWNLOADS}
          </p>
          {requestedFile.mode === 'personal' && requestedFile.partial
            ? <p id="partial-archive-record-status">ملف السجلات يوضّح حالة التخزين، وقد تكون بعض البيانات غير متاحة. إذا اكتمل التنزيل، فكّ الضغط وراجع <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">storageStatus</code></bdi> داخل <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">learner-data/records.json</code></bdi>. سجلّ فارغ مع تعذّر القراءة ما بيثبت إن البيانات انمسحت.</p>
            : <p>إذا اكتمل التنزيل، فكّ الضغط وافتح <bdi dir="ltr"><code>{requestedFile.mode === 'materials' ? 'index.html' : 'README.md'}</code></bdi>
                {requestedFile.mode === 'materials' ? ' لفهرس مواد المسار.' : ' وقائمة توفر الموارد داخل الحزمة.'}</p>}
        </> : exportMessage}
      </div>
      {requestedFile?.mode === 'personal' && requestedFile.partial && <a href="#section-storage-status"
        aria-describedby="partial-archive-record-status" className={storageStatusLinkClass}>راجع حالة السجلات هون بدون إعادة تنزيل</a>}
      <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو جوّا حزمة التعلّم؟</summary>
        <p className="text-[var(--text-muted)]"><strong>مواد المسار فقط:</strong> الدروس والبرومبتات الأصلية والقوالب، وملفات التدريب ومصادر المخططات وحزم مصادر البناء، بدون سجلاتك أو تخصيصاتك. أدوات التشغيل والاعتماديات تحتاج تجهيزًا منفصلًا حسب الشرح.</p>
        <p className="mt-1 text-[var(--text-muted)]"><strong>إذا نزّلت مواد المسار:</strong> فكّ ضغط الحزمة كاملة، وافتح <bdi dir="ltr"><code>index.html</code></bdi> من المجلد الناتج. خلّي المجلدات مع الفهرس؛ نقل الفهرس لحاله بيقطع روابط الملفات. الدروس المرفقة بتفتح من الجهاز، أما الروابط المكتوب عليها «على الموقع» والفيديوهات الخارجية فبتحتاج اتصالًا. اختَر «مختبرات التشغيل المحلي» لفتح الشرح وملف التدريب أو تعليمات حزمة المصادر المرفقة؛ فتح الفهرس لا يشغّل الكود.</p>
        <p className="mt-1 text-[var(--text-muted)]"><strong>إذا نزّلت الحزمة مع سجلاتك:</strong> بعد فك الضغط، ابدأ بملف <bdi dir="ltr"><code>README.md</code></bdi>. ملخّص النشاط في <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>learner-data/activity-summary.md</code></bdi>، وتفاصيل السجلات وحالة قراءتها في <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>learner-data/records.json</code></bdi>. فهرس مواد المسار مش مرفق بهالحزمة.</p>
        <div className="mt-2 rounded-lg border border-[var(--border-color)] p-2 text-[var(--text-muted)]" data-testid="archive-local-index-help">
          <p><strong>إذا بتدور على ملف معيّن بعد فكّ أي حزمة:</strong> افتح الملف من مدير الملفات داخل المجلد الناتج بالمتصفح، مش كرابط على الموقع. الفهارس الأربعة بتشتغل بدون شبكة أو JavaScript:</p>
          <ul className="mt-1 space-y-1">
            <li>اسم ملف التدريب: <bdi dir="ltr" className="block [overflow-wrap:anywhere]"><code>resources/training-files.html</code></bdi></li>
            <li>عنوان مثال أو تمرين: <bdi dir="ltr" className="block [overflow-wrap:anywhere]"><code>resources/examples.html</code></bdi></li>
            <li>ورقة دليل التقييم الفارغة: <bdi dir="ltr" className="block [overflow-wrap:anywhere]"><code>resources/rubric-worksheets.html</code></bdi></li>
            <li>مدخلات ومخرجات البرومبتات الأصلية: <bdi dir="ltr" className="block [overflow-wrap:anywhere]"><code>resources/prompt-documents.html</code></bdi></li>
          </ul>
          <p className="mt-1" id="archive-model-comparison-help">لمقارنة الموديلات، افتح قسم «مواد مقارنة الموديلات» داخل فهرس التدريب. الملفان الأصليان في مجلّد <bdi dir="ltr" className="[overflow-wrap:anywhere]">resources/model-comparison/</bdi>: <bdi dir="ltr" className="[overflow-wrap:anywhere]">course-faq-demo-v1.txt</bdi> للأسئلة الاصطناعية و<bdi dir="ltr" className="[overflow-wrap:anywhere]">model-comparison.md</bdi> للتعبئة. انسخ القالب قبل تعديله؛ فتح الملف ما بيشغّل موديلًا.</p>
          <p className="mt-1">الفهارس نفسها بلا سجلات شخصية، لكن وجودها في الحزمة الخاصة ما بيجعل مشاركة الحزمة آمنة. فتح الفهرس ما بيشغّل المختبرات.</p>
        </div>
        <p className="mt-1 text-[var(--text-muted)]"><strong>الحزمة مع سجلاتي:</strong> تضيف سجلات هذا المتصفح، مثل محاولات الفحص والتقييمات وتخصيصات البرومبت اليدوية اللي طلبت حفظها، والمعلّقة تظهر غير مؤكدة. إذا كتبت معلومات خاصة في تخصيص، ممكن تكون موجودة في الحزمة.</p>
        <p className="mt-1 text-[var(--text-muted)]">{PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS} {PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS} {PROMPT_ARCHIVE_KEEP_TEXT}</p>
        <p className="mt-1 text-[var(--text-muted)]">{WORKSHOP_ARCHIVE_EXCLUSION}</p>
        <p className="mt-1 text-[var(--text-muted)]"><strong>ليش حذف ملف البرومبت مش كفاية؟</strong> نصّه ممكن يظل موجودًا في <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>learner-data/records.json</code></bdi>. لمشاركة مواد الدورة، <a href={`#${COURSE_MATERIALS_DOWNLOAD_ID}`} className={storageStatusLinkClass}>ارجع لخيار مواد المسار فقط</a>. إذا بدك تشارك دليلًا من شغلك، افصل الملف المسموح وراجعه قبل الإرسال.</p>
        <p className="mt-1 text-[var(--text-muted)]">ليست نسخة تستوردها لاسترجاع تقدمك. ولا تتضمن ملفات مشروعك من خارج المنصة. إذا بدك تشارك دليلًا محددًا، اختر الملف المطلوب من الحزمة بدل إرسالها كاملة.</p>
        <p className="mt-1 text-[var(--text-muted)]">مثال: بدك تبعت قالب اختبار لزميل؟ نزّل مواد المسار فقط. بدك تسلّم دليل من شغلك؟ اختَر الملف المطلوب وراجعه قبل الإرسال، بدل ما تبعت كل محاولاتك وتخصيصاتك.</p>
        <p className="mt-1 text-[var(--text-muted)]">قالب الدورة مرجع تبدأ منه، مش دليل إنك نفّذت الاختبار. في التسليم، أرفق نتيجتك الفعلية واذكر ما لم تفحصه.</p>
        <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. مثال يوم العرض صفحة ثانية؛ ابقَ في اللوحة المفتوحة وراجع اختيار المشاركة أعلاه.">
          <p id="dashboard-demo-sharing-online" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">مثال يوم العرض يحتاج اتصالًا؛ نصائح المشاركة الموجودة هون بتضل متاحة.</p>
          <ReaderOnlineDestinationLink href="/learn/production/20#demo-sharing-check" describedBy="dashboard-demo-sharing-online" className={`mt-1 ${storageStatusLinkClass}`}>راجع مثال مشاركة الدليل في يوم العرض</ReaderOnlineDestinationLink>
        </ReaderOnlineDestinations>
      </details>
      <nav aria-labelledby={DASHBOARD_PROJECT_EVIDENCE_ID} className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
        <h2 id={DASHBOARD_PROJECT_EVIDENCE_ID} tabIndex={-1} className="scroll-mt-28 rounded-md text-base font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">بدك توثّق شغل مشروعك؟</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">زيارة الدرس أو التقييم الذاتي مش دليل على نتيجة في مشروعك. الروابط بتوصلك لقوالب فارغة، من غير ما ينقلوا سجلات المتصفح أو يبدؤوا تنزيلًا.</p>
        <p id="dashboard-project-online" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">هاي الروابط لصفحات على الموقع وتحتاج اتصالًا بالإنترنت.</p>
        <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. خَلّي لوحة التعلّم المفتوحة؛ روابط الأدلة تحتاج الاتصال، وإذا الحزم جاهزة للتجهيز بتقدر تطلب تنزيلها من اللوحة.">
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 pb-2">
            <ReaderOnlineDestinationLink href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} describedBy="dashboard-project-test-scope dashboard-project-online" className={storageStatusLinkClass}>افتح قالب توثيق اختبار واحد</ReaderOnlineDestinationLink>
            <p id="dashboard-project-test-scope" className="px-1 text-xs leading-6 text-[var(--text-muted)]">ابدأ هون إذا بدك تكتب المتوقع والمشاهَد. إذا لسه ما شغّلت الفحص، خلّي حالته «لم يُنفّذ».</p>
          </li>
          <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 pb-2">
            <ReaderOnlineDestinationLink href="/learn#agent-task-transfer" describedBy="dashboard-project-agent-scope dashboard-project-online" className={storageStatusLinkClass}>افتح قالب مراجعة مهمة وكيل</ReaderOnlineDestinationLink>
            <p id="dashboard-project-agent-scope" className="px-1 text-xs leading-6 text-[var(--text-muted)]">إذا سلّمك الوكيل تعديلًا، سجّل الإذن ونسخة المرجع والفرق والفحص والقرار. قالب مشروع فارغ، مش جواب الحالة التدريبية.</p>
          </li>
          <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 pb-2">
            <ReaderOnlineDestinationLink href={PRODUCTION_WORKSHEET_DIRECTORY_PATH} describedBy="dashboard-project-directory-scope dashboard-project-online" className={storageStatusLinkClass}>اختَر قالب تشغيل أو نشر أو عرض</ReaderOnlineDestinationLink>
            <p id="dashboard-project-directory-scope" className="px-1 text-xs leading-6 text-[var(--text-muted)]">إذا بدك توثّق شغلة غير فحص واحد، افتح قائمة قوالب المحاضرات واختَر الملف حسب الإجراء.</p>
          </li>
          <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 pb-2">
            <ReaderOnlineDestinationLink href={PORTFOLIO_SHEET_PATH} describedBy="dashboard-project-index-scope dashboard-project-online" className={storageStatusLinkClass}>افتح فهرس أدلة مشروعك</ReaderOnlineDestinationLink>
            <p id="dashboard-project-index-scope" className="px-1 text-xs leading-6 text-[var(--text-muted)]">إذا أدلتك جاهزة، اربط كل ادعاء بمكان الدليل والنسخة. الفهرس ما بينشئ نتائج بدل ما تفحصها.</p>
          </li>
        </ul>
        </ReaderOnlineDestinations>
      </nav>
      {awaitingScripts && <div data-testid="scriptless-record-notice" className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-muted)]">
        <p>قراءة سجلات هذا المتصفح تحتاج JavaScript. الشرطات أدناه تعني إن الأعداد مش مقروءة، مش إنها صفر.</p>
        <a href="#section-storage-status" className={storageStatusLinkClass}>افتح حالة السجلات المحلية</a>
      </div>}
      {snapshot.loaded && anyStorageIssue && <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-7 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
        <div role="status"><p className="font-bold">قد لا تعرض هذه اللوحة كل السجلات المحلية.</p><p>حالة التخزين موضحة لكل نوع أدناه. عند تعذر القراءة أو الحفظ، لا يعني الفراغ أن السجلات السابقة غير موجودة.</p></div>
        <a href="#section-storage-status" className={storageStatusLinkClass}>افتح حالة السجلات المحلية</a>
      </div>}
      <nav id="dashboard-activity-summary" tabIndex={-1} className="mt-5 scroll-mt-28 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]" aria-label="ملخص محلي للأنشطة المسجلة">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {([
            ['مواضيع زرتها مؤخرًا', validRecent.length, snapshot.recentStatus, activityMetricIds['section-recent-views'], `#${DASHBOARD_RECENT_VISITS_ID}`, 'عدد المواضيع المرتبطة بالفهرس، مش مرات الفتح'],
            ['مفضلة', snapshot.bookmarks.length, snapshot.bookmarkStatus, activityMetricIds['section-bookmarks'], '#section-bookmarks', 'مواضيع أضفتها للمفضلة'],
            ['محاولات فحص ذاتي', snapshot.quizAttempts.length, snapshot.quizStatus, activityMetricIds['section-quizzes'], '#section-quizzes', 'كل إرسال محاولة، حتى عند الإعادة'],
            ['مواضيع قيّمتها ذاتيًا', ratedTopicCount, snapshot.practicalStatus, activityMetricIds['section-assessments'], '#section-assessments', 'موضوعات لها حكم واحد على الأقل'],
            ['قوائم تحقق', snapshot.checklist.entries.length, snapshot.checklist.storageStatus, activityMetricIds[DASHBOARD_CHECKLISTS_ID], `#${DASHBOARD_CHECKLISTS_ID}`, 'قوائم لها سجل اختيارات'],
            ['تخصيصات برومبت', Object.keys(snapshot.customizations.records).length, snapshot.customizations.status, 'metric-prompts', '/prompts', 'نصوص عدّلتها؛ افتح المكتبة'],
          ] as const).map(([label, value, status, testId, href, hint]) => {
            const card = <>
              <span className="flex items-start justify-between gap-1.5 text-xs font-bold text-[var(--text-main)]"><span>{label}</span><ArrowUpLeft className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" /></span>
              <strong className="mt-1 block text-2xl font-black text-[var(--text-main)]">{snapshot.loaded && status === 'available' ? value : '—'}</strong>
              <span className="mt-1 block text-xs leading-5 text-[var(--text-muted)]">{hint}</span>
              {testId === activityMetricIds['section-recent-views'] && status === 'available' && unresolvedRecent.length > 0 &&
                <span className="mt-1 block text-xs leading-5 text-[var(--text-muted)]">سجلات زيارة خارج العدد: {unresolvedRecent.length}</span>}
              <span className="mt-1 block text-xs font-medium text-[var(--text-muted)]">{status === 'loading' ? (awaitingScripts ? 'بحاجة إلى JavaScript' : 'جارٍ تحميل العدد') : status === 'available' ? 'محلي فقط' : 'العدد غير مؤكد'}</span>
            </>;
            const className = 'block h-full rounded-2xl border border-transparent bg-[var(--bg-card-subtle)] p-3 hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:p-4';
            return <li key={testId} data-testid={testId} className="min-w-0">
              {href.startsWith('#') ? <a id={metricLinkId(testId)} href={href} className={`${className} scroll-mt-28`}>{card}</a> : <Link href={href} className={className}>{card}</Link>}
            </li>;
          })}
        </ul>
      </nav>
    </header>

    {snapshot.loaded && !savedActivityExists && !anyStorageIssue && <div data-testid="empty-dashboard-notice" className="mt-6 rounded-3xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-7 text-center">
      <BookOpen className="mx-auto h-8 w-8 text-[var(--primary)]" aria-hidden="true" />
      <h2 className="mt-3 text-xl font-black">لا توجد أنشطة مسجلة بعد</h2>
      <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-[var(--text-muted)]">افتح موضوعًا لتسجيل زيارة، واحفظ المفضلة أو أجب عن اختبار أو استخدم قائمة التحقق. ستظهر هنا السجلات التي تسجلها فقط؛ لا تُنشأ سجلات للموضوعات التي لم تفتحها.</p>
      <Link href="/" className="mt-4 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-xl bg-[var(--action-bg)] px-4 py-2.5 text-sm font-bold text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">استعراض الموضوعات <ArrowUpLeft className="h-4 w-4" aria-hidden="true" /></Link>
    </div>}

    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <ActivitySection testId={DASHBOARD_RECENT_VISITS_ID} title="زيارات المواضيع الأخيرة" icon={Clock3} description="وفق قرار صاحب المقرر، فتح الموضوع يسجل زيارة حديثة فقط ولا يسجل إكماله. يعرض آخر خمسة موضوعات دون مؤشر إنجاز. يظهر رابط متابعة فقط للقسم اللي حفظته بنفسك في هذا المتصفح.">
        {validRecent.length ? <div id="dashboard-recent-lesson-list" tabIndex={-1} role="region" aria-label="قائمة الدروس التي زرتها"
          className="scroll-mt-28 rounded-md [&:not(:target)>a[data-latest-return]]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {latestVisitedTopic && validRecent.length > 1 && <a data-latest-return href="#dashboard-latest-visit-shortcut" className={`mb-2 ${storageStatusLinkClass}`}>ارجع لاختصار آخر موضوع زرته</a>}
          <ol className="space-y-2">{validRecent.map((topic, index) => {
          return <li key={topic.slug} data-dashboard-reading-entry="" className="rounded-xl bg-[var(--bg-card-subtle)] p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="shrink-0 text-xs text-[var(--text-muted)]">{index + 1}</span>
              <TopicLink topic={topic} />
              <span className="text-xs text-[var(--text-faint)]">زيارة محفوظة</span>
            </div>
            {topic.readingPlace && <RecentReaderPlace topic={topic} placeInfo={topic.readingPlace} />}
            {latestAttemptByTopic.has(topic.slug) && (
              <a id={`dashboard-visit-quiz-${topic.slug}`} href={`#dashboard-latest-quiz-${topic.slug}`} aria-label={`اعرض آخر محاولة محفوظة: ${topic.title}`}
                className={`scroll-mt-28 ${storageStatusLinkClass}`}>
                اعرض آخر محاولة محفوظة
              </a>
            )}
            {topic.checklist.length > 0 && <RecentChecklistActions topic={topic} hasSaved={topicsWithSavedChecklist.has(topic.slug)} />}
            <RecentAssessmentActions topic={topic} hasSaved={recentAssessmentSlugs.has(topic.slug)} />
            <DashboardBlankRubricLink topic={topic} />
          </li>;
        })}</ol></div> : <p className="rounded-xl bg-[var(--bg-card-subtle)] p-4 text-sm leading-6 text-[var(--text-muted)]">{emptyRecords(snapshot.recentStatus, unresolvedRecent.length ? 'في زيارات محفوظة، بس ما قدرنا نربطها بمواضيع الفهرس الحالي.' : 'لا توجد زيارات حديثة محفوظة.', 'تعذرت قراءة قائمة الزيارات كاملة؛ لا يمكن تأكيد عدم وجود سجل.')}</p>}
        {validRecent.some(topic => topic.assessment) && <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">فتح معايير المراجعة بيوصلك للتمرين. ما بيسجّل تقييمًا؛ الحكم ينحفظ بس لما تختاره أنت.</p>}
        <details className="mt-3 rounded-xl border border-[var(--border-color)] px-3 text-sm leading-6 text-[var(--text-muted)]">
          <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو الفرق بين الزيارة وموضع القراءة والمحاولة؟</summary>
          <ul className="list-disc space-y-2 pb-3 ps-5">
            <li><strong>فتحت درسًا:</strong> بتظهر زيارة، حتى لو ما قرأته كله.</li>
            <li><strong>رجعت تفتح نفس الدرس:</strong> بيرجع لأول القائمة بدون سطر مكرّر. العدد بيمثّل المواضيع الأخيرة المسجّلة هون، مش عدد مرات الفتح ولا عدد الدروس اللي خلّصتها.</li>
            <li><strong>حفظت موضع قراءة:</strong> رابط «تابع من» بيرجعك للقسم اللي اخترته، مش دليل إنك خلّصت الأقسام قبله. إذا مسحت سجل الزيارات، بيضل الموضع المحفوظ جوّا الدرس حتى لو اختفى الدرس من هالقائمة.</li>
            <li><strong>ما أرسلت فحص المفاهيم:</strong> ما في محاولة جديدة مسجّلة من هالزيارة. هذا ما بيحكي إذا جرّبت من جهاز أو متصفح ثاني.</li>
          </ul>
        </details>
        <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">حالة السجل: {describeStorage(snapshot.recentStatus)}.</p>
        {unresolvedRecent.length > 0 && <div className="mt-3 rounded-xl border border-amber-300 p-3 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:text-amber-200"><strong>معرّفات تاريخية لم تُحل:</strong> {unresolvedRecent.map((slug, index) => <span key={slug}>{index > 0 && '، '}<bdi dir="ltr" className="[overflow-wrap:anywhere]">{slug}</bdi></span>)}. حُفظت كما هي ولم تُنسب إلى موضوع مختلف.</div>}
      </ActivitySection>

      <ActivitySection testId="section-bookmarks" title="المفضلة" icon={Heart} description="الموضوعات التي وضعتها في المفضلة، مستقلة عن الزيارات والاختبارات والتقييم العملي.">
        {validBookmarks.length ? <ul className="space-y-2">{validBookmarks.map((topic) => <li key={topic.slug} data-dashboard-bookmark={topic.slug} className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-[var(--bg-card-subtle)] p-3">
          <div id={`dashboard-bookmark-title-${topic.slug}`} className="flex min-w-0 flex-wrap items-center gap-2">
            <Heart className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
            <TopicLink topic={topic} />
          </div>
          <a data-bookmark-tools href={`/learn/${encodeURIComponent(topic.slug)}#${READER_ANCHORS.saveTools}`}
            aria-describedby={`dashboard-bookmark-title-${topic.slug} dashboard-bookmark-save-help`}
            className="inline-flex min-h-[44px] items-center rounded-md px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            افتح أدوات حفظ الدرس<span className="sr-only"> رقم <bdi dir="ltr">{topic.number}</bdi></span>
          </a>
        </li>)}</ul> : <p className="rounded-xl bg-[var(--bg-card-subtle)] p-4 text-sm leading-6 text-[var(--text-muted)]">{emptyRecords(snapshot.bookmarkStatus, unresolvedBookmarks.length ? 'في مفضلة محفوظة، بس ما قدرنا نربطها بمواضيع الفهرس الحالي.' : 'لا توجد موضوعات مفضلة محفوظة.', 'تعذرت قراءة قائمة المفضلة كاملة؛ لا يمكن تأكيد عدم وجود سجل.')}</p>}
        <p id="dashboard-bookmark-save-help" className="mt-3 text-sm leading-6 text-[var(--text-muted)]">المفضلة بتعرض روابط، مش نسخ للقراءة بدون نت. فتح أدوات الحفظ ما بينزّل الدرس لحاله؛ الحفظ يحتاج إنترنت وتأكيد اكتماله. قائمة النسخ المحفوظة بتفحص شو موجود في المتصفح الحالي.</p>
        <a href="/saved" className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قائمة الدروس المحفوظة بدون إنترنت</a>
        <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">حالة السجل: {describeStorage(snapshot.bookmarkStatus)}.</p>
        {unresolvedBookmarks.length > 0 && <div className="mt-3 rounded-xl border border-amber-300 p-3 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:text-amber-200"><strong>معرّفات تاريخية لم تُحل:</strong> {unresolvedBookmarks.join('، ')}.</div>}
      </ActivitySection>

      <ActivitySection testId="section-quizzes" title="نتائج الاختبارات" icon={HelpCircle} description="محاولات منفصلة بإصدارات الأسئلة والنتائج المسجلة. الدرجة وصف لسياسة التصحيح المعتمدة، وليست إثباتًا للإتقان أو التحقق المستقل.">
        {sortedAttempts.length ? <ol className="space-y-3">{sortedAttempts.map((attempt, index) => {
          const topic = topicBySlug.get(attempt.topicSlug);
          const currentQuiz = topic?.quiz;
          const edition = compareQuizAttemptEdition(attempt, currentQuiz);
          const quizMatchesCurrent = edition === 'current';
          const latestKnownAttempt = topic && latestAttemptByTopic.get(topic.slug) === attempt;
          const historicalDestinationHelp = topic && currentQuiz && (!quizMatchesCurrent || !latestKnownAttempt)
            ? `dashboard-quiz-destination-${index}` : undefined;
          return <li key={`${attempt.topicSlug}-${attempt.quizId}-${attempt.attemptId}`} data-testid="quiz-attempt-row"
            id={latestKnownAttempt ? `dashboard-latest-quiz-${topic.slug}` : undefined} tabIndex={latestKnownAttempt ? -1 : undefined}
            className="scroll-mt-28 rounded-2xl bg-[var(--bg-card-subtle)] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><TopicLink topic={topic} prefix={topic ? '' : attempt.topicSlug} /><p className="mt-1 text-xs text-[var(--text-muted)]">{quizMatchesCurrent ? currentQuiz!.title : <>اختبار محفوظ (<bdi dir="ltr" className="[overflow-wrap:anywhere]">{attempt.quizId}</bdi>) · {QUIZ_ATTEMPT_EDITION_LABEL[edition]}</>} · نسخة الاختبار {attempt.quizVersion}</p></div><strong className="text-lg font-black" dir="ltr">{attempt.score} / {attempt.maxScore}</strong></div>
            <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">صحيح: {attempt.correctCount} · غير صحيح: {attempt.incorrectCount} · بلا إجابة: {attempt.unansweredCount} · {formatDate(attempt.submittedAt)}</p>
            <p className="mt-2 rounded-lg border border-[var(--border-color)] px-3 py-2 text-xs leading-6">{attempt.previewOnly ? 'نتيجة معاينة لفحصك الذاتي وفق سياسة التصحيح المعتمدة، وبانتظار المراجعة التعليمية للموضوع.' : 'نتيجة فحص ذاتي معتمدة ومحفوظة.'} لا تعني هذه النتيجة إكمال العمل العملي أو إتقانه، والتقييم الذاتي هو تقدير المتعلم الخاص وليس تحققًا مستقلًا؛ لا يُستنتج الإكمال أو الإتقان من الزيارات أو التمرير أو إجابات الاختبارات أو اختيارات قوائم التحقق.</p>
            <div className="flex flex-wrap gap-x-3">
              {topic && latestKnownAttempt && validRecent.some(visit => visit.slug === topic.slug) && (
                <a href={`#dashboard-visit-quiz-${topic.slug}`} aria-label={`ارجع لاختصار الزيارة: ${topic.title}`}
                  className={storageStatusLinkClass}>ارجع لاختصار الزيارة</a>
              )}
              {topic && currentQuiz && <ReaderActivityLink topic={topic} anchor={READER_ANCHORS.quiz} label={quizMatchesCurrent ? 'افتح الفحص الذاتي' : 'افتح الإصدار الحالي من الفحص'} describedBy={historicalDestinationHelp} />}
            </div>
            {historicalDestinationHelp && <p id={historicalDestinationHelp} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
              الرابط بيفتح الفحص المعروض بالدرس، مش تفاصيل هاي المحاولة. إذا ظهر تقييم سابق هناك، ممكن يكون لمحاولة ثانية.
            </p>}
          </li>;
        })}</ol> : <p className="rounded-xl bg-[var(--bg-card-subtle)] p-4 text-sm leading-6 text-[var(--text-muted)]">{emptyRecords(snapshot.quizStatus, 'لا توجد محاولات اختبار مسجلة.', 'تعذرت قراءة نتائج الاختبارات كاملة؛ لا يمكن تأكيد عدم وجود سجل.')}</p>}
        <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">حالة التخزين: {describeStorage(snapshot.quizStatus)}.</p>
      </ActivitySection>

      <ActivitySection testId={DASHBOARD_CHECKLISTS_ID} title="قوائم التحقق العملية" icon={CheckSquare} description="هذه اختيارات ذاتية محفوظة. عرض الاختيار لا يعني أن المخرج تحقق أو أنه مكتمل.">
        {snapshot.checklist.entries.length ? <ul className="space-y-3">{snapshot.checklist.entries.map((entry, index) => {
          const topic = topicBySlug.get(entry.topicSlug);
          const hasSavedShortcut = entry.kind === 'application-checklist' && topicsWithSavedChecklist.has(entry.topicSlug);
          return <li key={`${entry.kind}-${entry.topicSlug}-${index}`}
            id={hasSavedShortcut ? `dashboard-saved-checklist-${entry.topicSlug}` : undefined} tabIndex={hasSavedShortcut ? -1 : undefined}
            className="scroll-mt-28 rounded-2xl bg-[var(--bg-card-subtle)] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <div className="flex flex-wrap items-center justify-between gap-2"><TopicLink topic={topic} prefix={topic ? '' : entry.topicSlug} /><span className="rounded-full border border-[var(--border-color)] px-2 py-1 text-[10px] text-[var(--text-muted)]">{entry.kind === 'application-checklist' ? 'قائمة الموضوع الحالية' : 'قائمة محفوظة قديمة'}</span></div>
            {entry.kind === 'application-checklist' ? <ul className="mt-3 space-y-1 text-sm leading-6">{entry.selectedItems.map((item) => <li key={item} className="flex gap-2"><span aria-hidden="true">✓</span><span>{item}</span></li>)}</ul> : <ul className="mt-3 space-y-1 text-sm leading-6">{entry.historicalStates?.map((item) => <li key={item.item} className="flex gap-2"><span aria-hidden="true">{item.selected ? '✓' : '○'}</span><span>{item.item}</span></li>)}</ul>}
            {entry.sessionOnlyChanges?.length ? <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">تغييرات جلسة غير مؤكدة الحفظ: {entry.sessionOnlyChanges.map(({ item, checked }) => `${checked ? 'تحديد' : 'إلغاء التحديد'} — ${item}`).join('؛ ')}</p> : null}
            <p className="mt-2 text-xs text-[var(--text-muted)]">{entry.kind === 'application-checklist' ? `${entry.selectedItems.length} اختيار ذاتي ظاهر` : 'حالة العناصر القديمة كما خُزنت؛ لا يوجد تاريخ زمني.'} · {describeStorage(entry.storageStatus)}{entry.sessionOnly ? ' · توجد تغييرات في الذاكرة فقط' : ''}</p>
            <div className="flex flex-wrap gap-x-3">
              {hasSavedShortcut && topic && validRecent.some(visit => visit.slug === topic.slug) && (
                <a href={`#dashboard-visit-checklist-${topic.slug}`} aria-label={`ارجع لاختصار قائمة التحقق في الزيارات: ${topic.title}`}
                  className={storageStatusLinkClass}>ارجع لاختصار الزيارة</a>
              )}
              {topic && topic.checklist.length > 0 && entry.kind === 'application-checklist' && <ReaderActivityLink topic={topic} anchor={READER_ANCHORS.checklist} label="افتح قائمة التحقق" />}
            </div>
          </li>;
        })}</ul> : <p className="rounded-xl bg-[var(--bg-card-subtle)] p-4 text-sm leading-6 text-[var(--text-muted)]">{emptyRecords(snapshot.checklist.storageStatus, snapshot.checklist.unresolvedHistoricalKeys.length ? 'في عناصر قديمة محفوظة، بس ما قدرنا نربطها بقائمة تحقق حالية.' : 'لا توجد اختيارات قائمة تحقق مسجلة.', 'تعذرت قراءة بيانات القوائم كاملة؛ لا يمكن تأكيد عدم وجود سجل.')}</p>}
        {snapshot.checklist.unresolvedHistoricalKeys.length > 0 && <div className="mt-3 rounded-xl border border-amber-300 p-3 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:text-amber-200"><strong>مفاتيح قديمة غير محسومة:</strong> {snapshot.checklist.unresolvedHistoricalKeys.length} عنصرًا. حُفظت دون إسنادها إلى موضوع.</div>}
        <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">حالة التخزين: {describeStorage(snapshot.checklist.storageStatus)}.</p>
      </ActivitySection>

      <ActivitySection testId="section-assessments" title="التقييم العملي الذاتي" icon={ShieldCheck} description="يعرض أحكامك على المعايير وفق سلم التقييم المعتمد مع تواريخها وإصداراتها. يحسب الملخص كل موضوع مرة واحدة إذا كان له حكم، ولا يحسب السجلات التي مسحتَ أحكامها أو بقيت أحكامها في التاريخ فقط؛ وجود حكم محفوظ لا يعني أنه يطابق الفهرس المعروض. التقييم الذاتي هو تقدير المتعلم الخاص وليس تقييمًا مستقلاً؛ لا يقيّم التطبيق مشروعك بصورة مستقلة، ولا يُستنتج الإكمال أو الإتقان من الزيارات أو التمرير أو إجابات الاختبارات أو اختيارات قوائم التحقق.">
        {sortedAssessments.length > 0 && <p className="mb-3 text-xs leading-6 text-[var(--text-muted)]">التقييمات مرتّبة حسب آخر تعديل، من الأحدث للأقدم. الوقت المعروض حسب توقيت هذا المتصفح.</p>}
        {sortedAssessments.length ? <ol className="space-y-3">{sortedAssessments.map((record) => {
          const topic = topicBySlug.get(record.topicSlug);
          const currentAssessment = topic?.assessment;
          const assessmentMatchesCurrent = Boolean(currentAssessment && record.assessmentId === currentAssessment.id
            && record.assessmentVersion === currentAssessment.version && record.scaleId === currentAssessment.scale.id
            && record.scaleVersion === currentAssessment.scale.version);
          const matchingRatings = record.ratings.filter(rating => matchesRubricRating(record, rating, currentAssessment));
          const matchingSet = new Set(matchingRatings);
          const unmatchedCount = record.ratings.length - matchingRatings.length;
          const assessmentTitle = assessmentMatchesCurrent ? currentAssessment!.title : 'تقييم محفوظ لإصدار سابق أو مختلف';
          const hasRecentShortcut = recentAssessmentSlugs.has(record.topicSlug);
          return <li key={`${record.topicSlug}-${record.assessmentId}`} data-testid="practical-assessment-row"
            id={hasRecentShortcut ? `dashboard-saved-assessment-${record.topicSlug}` : undefined} tabIndex={hasRecentShortcut ? -1 : undefined}
            className="scroll-mt-28 rounded-2xl bg-[var(--bg-card-subtle)] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><TopicLink topic={topic} prefix={topic ? '' : record.topicSlug} /><p className="mt-1 text-xs text-[var(--text-muted)]">{assessmentTitle}{assessmentMatchesCurrent ? null : <> · <span dir="ltr">{record.assessmentId}</span></>} · نسخة التقييم {record.assessmentVersion} · نسخة سلم التقدير {record.scaleVersion}</p></div><time dateTime={record.updatedAt} className="text-xs text-[var(--text-muted)]">{formatDate(record.updatedAt)}</time></div>
            {currentAssessment && record.ratings.length > 0 && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]" data-rubric-match-summary="">
              أحكام مطابقة للمعايير والسلم المعروضَين: {matchingRatings.length} · غير مطابقة: {unmatchedCount}.
              {!assessmentMatchesCurrent && matchingRatings.length > 0 && ' تغيّر إصدار التقييم العام لا يلغي حكمًا لم تتغير هوية معياره أو نسخته أو سلّمه.'}
              {unmatchedCount > 0 && ' العدد في الملخص نشاط محفوظ، مش دليل تطابق مع النسخة المعروضة.'}
            </p>}
            {record.ratings.length ? <ul className="mt-3 space-y-2">{record.ratings.map((rating) => {
              const criterion = matchingSet.has(rating)
                ? currentAssessment?.criteria.find(item => item.id === rating.criterionId && item.version === rating.criterionVersion) : undefined;
              const level = criterion ? currentAssessment?.scale.levels.find(item => item.id === rating.ratingId) : undefined;
              return <li key={`${rating.criterionId}-${rating.criterionVersion}-${rating.scaleId}-${rating.scaleVersion}`} data-rating-match={criterion ? 'current' : currentAssessment ? 'nonmatching' : 'unknown'} className="min-w-0 rounded-lg border border-[var(--border-color)] p-3">
                <strong className="text-sm">{criterion?.name ?? (currentAssessment ? 'معيار محفوظ لإصدار سابق أو مختلف' : 'معيار محفوظ؛ المقارنة غير متاحة')}</strong>
                {criterion && level ? <span className="ms-2 text-xs text-[var(--text-muted)]">{level.label}</span> : <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">معرّف المعيار: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.criterionId}</bdi> · معرّف الحكم: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.ratingId}</bdi> · السلم: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.scaleId}</bdi>{criterion && !level ? ' · اسم الحكم غير متاح' : ' · النص الأصلي غير محفوظ هنا'}</p>}
                <p className="mt-1 text-[10px] text-[var(--text-faint)]">إصدار المعيار {rating.criterionVersion} · إصدار سلم التقدير {rating.scaleVersion} · {formatDate(rating.ratedAt)}</p>
              </li>;
            })}</ul> : <p className="mt-3 text-sm text-[var(--text-muted)]">لا توجد أحكام حالية على المعايير؛ لا يُضاف هذا السجل إلى عدد المواضيع التي قيّمتها ذاتيًا.</p>}
            {record.history.length > 0 && <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3"><summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-xs font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أحكام محفوظة لإصدارات أقدم ({record.history.length})<span className="sr-only">: {topic?.title ?? record.topicSlug}</span></summary><ul className="mt-2 space-y-1 text-xs">{record.history.map((rating, index) => {
              const sourceAssessmentId = 'assessmentId' in rating && typeof rating.assessmentId === 'string' ? rating.assessmentId : null;
              const sourceAssessmentVersion = 'assessmentVersion' in rating && typeof rating.assessmentVersion === 'number' ? rating.assessmentVersion : null;
              return <li key={`${rating.criterionId}-${rating.criterionVersion}-${rating.scaleId}-${rating.scaleVersion}-${index}`}>معيار محفوظ · <span dir="ltr">{rating.criterionId}</span> · حكم <span dir="ltr">{rating.ratingId}</span> · سلم <span dir="ltr">{rating.scaleId}</span> v{rating.scaleVersion} · إصدار المعيار {rating.criterionVersion}{sourceAssessmentId ? <> · تقييم <span dir="ltr">{sourceAssessmentId}</span>{sourceAssessmentVersion !== null ? ` v${sourceAssessmentVersion}` : ''}</> : null} · {formatDate(rating.ratedAt)}</li>;
            })}</ul></details>}
            <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">{record.previewOnly ? 'تقييم ذاتي محفوظ كمعاينة وفق سلم التقييم المعتمد؛ التقييم الذاتي هو تقدير المتعلم الخاص وليس تحققًا مستقلًا، ولا يثبت إتقانًا أو إكمالاً.' : 'تقييم ذاتي كما سُجل، وهو تقدير المتعلم الخاص وليس تحققًا مستقلًا؛ لا يثبت صحة العمل أو إتقانه.'}</p>
            <div className="flex flex-wrap gap-x-3">
              {hasRecentShortcut && topic && <a href={`#dashboard-visit-assessment-${record.topicSlug}`}
                aria-label={`ارجع لاختصار تقييم الزيارة: ${topic.title}`} className={storageStatusLinkClass}>ارجع لاختصار الزيارة</a>}
              {topic && currentAssessment && <ReaderActivityLink topic={topic} anchor={READER_ANCHORS.rubric} label={assessmentMatchesCurrent ? 'راجع تقييم تمرينك' : 'افتح التقييم الذاتي الحالي'} />}
              {topic && currentAssessment && <DashboardBlankRubricLink topic={topic} />}
            </div>
          </li>;
        })}</ol> : <p className="rounded-xl bg-[var(--bg-card-subtle)] p-4 text-sm leading-6 text-[var(--text-muted)]">{emptyRecords(snapshot.practicalStatus, 'لا توجد تقييمات ذاتية مسجلة.', 'تعذرت قراءة التقييمات العملية كاملة؛ لا يمكن تأكيد عدم وجود سجل.')}</p>}
        <details className="mt-3 rounded-xl border border-[var(--border-color)] px-3 text-sm leading-7 text-[var(--text-muted)]">
          <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو أشارك بدل حكم التقييم الذاتي؟</summary>
          <p>مثال: «قيّمت زر الحفظ» وصف لحكمك. لدليل يقدر زميل يراجعه، اربط نتيجة تجربة حفظ واحدة برقم النسخة، واكتب شو توقّعت وشو شفت. إذا ما جرّبت الحفظ، سجّل «لم يُنفّذ» بدل ما تنقل حكمك كنتيجة.</p>
          <a href={PORTFOLIO_SHEET_PATH} className="my-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قالب أدلة مشروعك الفارغ</a>
        </details>
        <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">حالة التخزين: {describeStorage(snapshot.practicalStatus)}.</p>
      </ActivitySection>

      <ActivitySection
        testId="section-badges"
        title={!snapshot.loaded ? 'الشارات المحلية' : snapshot.badgeAwards.evaluationStatus === 'enabled' ? 'شارات الإنجاز المحلية المعتمدة' : 'معاينة قواعد الشارات المقترحة'}
        icon={Sparkles}
        description={!snapshot.loaded
          ? 'حالة الشارات تعتمد على السجلات التي يمكن قراءتها من هذا المتصفح.'
          : snapshot.badgeAwards.evaluationStatus === 'enabled'
          ? 'شارات قابلة للتفسير تُقيَّم آليًا من سجلاتك المحلية المعتمدة بقرار صاحب المقرر (2026-10-20). لا تمثل اعتمادًا أو شهادة أو تقييمًا مستقلًا للمشروع.'
          : 'هذه قواعد مرشحة للمراجعة فقط. حالة المعاينة تُعاد حسابها من السجلات الحالية؛ لا توجد شارات ممنوحة قبل موافقة صاحب المقرر.'}
      >
        {!snapshot.loaded ? <p className="rounded-xl bg-[var(--bg-card-subtle)] p-4 text-sm leading-6 text-[var(--text-muted)]">{pendingRecords}</p> : snapshot.badgeAwards.evaluationStatus === 'enabled' ? <>
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-xs leading-6 text-[var(--text-muted)]">
            التقييم مفعّل بقرار موثق؛ لا تدخل نتائج المعاينة ضمن أدلة الشارات. الشارات تسجل نشاط التصفح والممارسة والتقييم الذاتي في هذا المتصفح فقط، ولا تدل على اعتماد رسمي أو شهادة أو تحقق خارجي من جودة المشروع.
          </div>
          <ul className="mt-3 space-y-3">{snapshot.badgeAwards.rules.map((result) => {
            const displayState = badgeStorageUnconfirmed ? 'unconfirmed' : result.state;
            const unconfirmedLabel = badgeStorageUnconfirmed ? 'غير مؤكدة محليًا' : 'غير مؤكدة حاليًا';
            return <li key={result.rule.id} data-testid={`badge-card-${result.rule.id}`} className="rounded-2xl bg-[var(--bg-card-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-base font-bold">{result.rule.title}</strong>
              <span data-testid={`badge-state-${result.rule.id}`} className={`rounded-full border px-2.5 py-1 text-xs font-bold ${
                displayState === 'awarded'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : displayState === 'unconfirmed'
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-[var(--border-color)] text-[var(--text-muted)]'
              }`}>
                {displayState === 'awarded' ? 'ممنوحة' : displayState === 'unconfirmed' ? unconfirmedLabel : 'لم تُمنح'} · v{result.rule.version}
              </span>
            </div>
            <p data-testid={`badge-progress-${result.rule.id}`} className="mt-2 text-xs font-bold leading-6">
              <strong>حالة المعيار:</strong> {displayState === 'unconfirmed' ? unconfirmedLabel : `${result.observedCount} / ${result.rule.threshold} ${displayState === 'awarded' ? '(مكتملة وممنوحة)' : '(غير مكتملة)'}`}
            </p>
            {result.rule.conditionDescription && (
              <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
                <strong>الشرط المنشور:</strong> {result.rule.conditionDescription}
              </p>
            )}
            {result.rule.evidenceDescription && (
              <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
                <strong>مصدر الأدلة:</strong> {result.rule.evidenceDescription}
              </p>
            )}
            {result.rule.distinctionNotice && (
              <p className="mt-1 text-xs leading-6 text-[var(--text-faint)]">
                <strong>طبيعة الشارة:</strong> {result.rule.distinctionNotice}
              </p>
            )}
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{badgeStorageUnconfirmed
              ? 'تعذّر تأكيد سجل الشارات في هذا المتصفح. النتيجة الظاهرة من الجلسة لا تثبت تسجيل شارة دائمة؛ أعد فحص سجل الشارات.'
              : result.explanation}</p>
            {!badgeStorageUnconfirmed && result.activeAward && (
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {displayState === 'unconfirmed' ? 'آخر تسجيل محفوظ، ليس تأكيدًا حاليًا:' : 'تاريخ التسجيل:'} {formatDate(result.activeAward.awardedAt)} · {result.activeAward.evidenceKeys.length} أدلة مؤهلة مسجلة · مرجع القرار: <span dir="ltr">{result.activeAward.approvalDecisionReference}</span>.
              </p>
            )}
          </li>})}</ul>
          {snapshot.badgeAwards.events.some((event) => event.status !== 'awarded') && <details className="mt-3 rounded-xl border border-[var(--border-color)] p-3">
            <summary className="cursor-pointer text-xs font-bold">سجل تغييرات الشارات السابقة ({snapshot.badgeAwards.events.filter((event) => event.status !== 'awarded').length}){badgeStorageUnconfirmed ? ' · غير مؤكد محليًا' : ''}</summary>
            <ul className="mt-2 space-y-1 text-xs">
              {snapshot.badgeAwards.events.filter((event) => event.status !== 'awarded').map((event) => {
                const reason = badgeEndReasonLabel(event.endReason);
                return (
                  <li key={event.awardId}>
                    {badgeRuleTitle(event.badgeId)} · {badgeEventStatusLabel(event.status)}{reason ? ` (${reason})` : ''} · إصدار القاعدة {event.ruleVersion} · {event.endedAt ? formatDate(event.endedAt) : ''}
                  </li>
                );
              })}
            </ul>
          </details>}
        </> : <>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">لا تثبت معاينة قواعد الشارات إتقانًا أو اعتمادًا. نتائج الفحص الذاتي التجريبية ليست دليلًا مؤهلًا لأي شارة مستقبلية، ولم تُعتمد سياسة ترحيلها.</div>
          <ul className="mt-3 space-y-3">{draftBadges.map((preview) => <li key={preview.rule.id} className="rounded-2xl bg-[var(--bg-card-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><strong>{preview.rule.title}</strong><span className="rounded-full border border-[var(--border-color)] px-2 py-1 text-[10px]">مسودة {preview.rule.version}</span></div>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{preview.rule.conditionDescription}</p>
            <p className="mt-2 text-xs leading-6"><strong>المعاينة الحالية:</strong> {preview.evidenceConfirmed ? `${preview.observedCount} / ${preview.rule.threshold}` : 'غير مؤكدة'} · {preview.resultLabel}</p>
            {preview.evidenceConfirmed && <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">سجلات فحص ذاتي محفوظة خارج المعاينة: {preview.nonPreviewEvidenceCount}. لا تمنح هذه الصفحة شارات اعتمادًا على أي من العدّين.</p>}
          </li>)}</ul>
          <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">تغيير الأدلة يغيّر نتيجة المعاينة مباشرة. لا يجري حفظ حالة شارة ثابتة أو إصدار جوائز. قواعد الإصدار والتغييرات تحتاج قرارًا موثقًا.</p>
        </>}
        {snapshot.loaded && (badgeStorageUnconfirmed || badgeRecoverySeen) && <div className="mt-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-6 text-[var(--text-main)]">
          <p role="status" aria-label="حالة سجل الشارات" aria-live="polite">{badgeStorageUnconfirmed
            ? <>حالة سجل الشارات غير مؤكدة: {describeStorage(snapshot.badgeAwards.storageStatus)}. إعادة الفحص تخص الشارات؛ لا تعيد حفظ الأدلة المعلّقة.</>
            : 'سجل الشارات المحلي متاح الآن.'}</p>
          <button type="button" onClick={retryBadgeEvidence} className="mt-2 inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-3 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أعد فحص سجل الشارات</button>
        </div>}
      </ActivitySection>
    </div>

    <section id="section-storage-status" data-testid="section-storage-status" tabIndex={-1} aria-labelledby="storage-status-title" className="mt-6 scroll-mt-28 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:p-6">
      <h2 id="storage-status-title" className="text-lg font-black">حالة السجلات المحلية</h2>
      <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">المصدر هو التخزين المحلي في المتصفح الحالي. عند تعذر القراءة، تُعرض لقطة الجلسة المتاحة مع توضيح أنها قد تكون ناقصة.</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{statusEntries.map(([label, status]) => <li key={label} className="rounded-xl bg-[var(--bg-card-subtle)] p-3"><span className="block text-xs text-[var(--text-muted)]">{label}</span><strong className="mt-1 block text-xs">{describeStorage(status)}</strong></li>)}</ul>
      <a href="#dashboard-activity-summary" className={storageStatusLinkClass}>ارجع لملخص الأنشطة</a>
      <nav aria-label="خيارات تنزيل المواد والسجلات" className="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <p className="text-sm leading-6 text-[var(--text-muted)]">إذا بدك مواد لزميل، افتح خيار المشاركة. إذا بدك لقطة لسجلاتك، افتح الخيار الشخصي. الروابط بتودّيك للخيار بس، ما بتنزّل إشي.</p>
        <div className="flex flex-wrap gap-x-3">
          <a href={`#${COURSE_MATERIALS_DOWNLOAD_ID}`} className={storageStatusLinkClass}>افتح خيار مواد المسار للمشاركة</a>
          <a href={`#${PERSONAL_ARCHIVE_ID}`} className={storageStatusLinkClass}>افتح خيار الحزمة مع سجلاتي</a>
        </div>
      </nav>
      <p className="mt-4 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-6">مؤشر الإكمال العام غير معروض؛ بقرار صاحب المقرر المعتمد (2026-10-20)، لا يتضمن التطبيق مؤشر إكمال عام أو إشارة إكمال قراءة: فتح الموضوع يسجل زيارة حديثة فقط ولا يُستنتج الإكمال أو الإتقان من الزيارات أو التمرير أو إجابات الاختبارات أو اختيارات قوائم التحقق. تُحسب وتُعرض كل فئة نشاط كسجل محلي مستقل دون دمجها في مقياس موحد.</p>
      <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">لا تعرض اللوحة إحصاءات منصة أو نتائج متعلمين آخرين أو مزامنة بين الأجهزة. <Link href="/prompts" className="font-bold text-[var(--primary)] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">انتقل إلى مكتبة البرومبتات لتعديل نص واستخدامه</Link>.</p>
    </section>

    <div className="sr-only" aria-live="polite">{snapshot.loaded ? `تم تحميل سجلات محلية: ${snapshot.quizStatus === 'available' ? `${snapshot.quizAttempts.length} محاولة فحص ذاتي` : 'عدد محاولات الفحص الذاتي غير مؤكد'}؛ ${snapshot.practicalStatus === 'available' ? `${ratedTopicCount} من المواضيع لها أحكام ذاتية` : 'عدد المواضيع المقيّمة ذاتيًا غير مؤكد'}.` : awaitingScripts ? 'قراءة السجلات المحلية تحتاج JavaScript.' : 'جارٍ تحميل السجلات المحلية.'}</div>
  </div>;
}
