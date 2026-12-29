'use client';

import React from 'react';
import Link from 'next/link';
import {
  Headphones,
  Heart,
  Pause,
  Play,
  Square,
  Download,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { TopicItem } from '@/src/types/topic';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { SPEECH_START_DEADLINE_MS } from '@/src/lib/speechPlayback';
import type { DiagramSources } from '@/src/utils/diagramPerspectives';
import type { TopicLearningContent } from '@/src/types/learning';
import {
  getTopicOfflineStatus,
  getSavedTopicOfflinePayload,
  saveTopicOffline,
  removeTopicOffline,
  TopicOfflineStatus,
  OFFLINE_STORAGE_CHANGE_EVENT,
  subscribeOfflineChangesFromOtherTabs,
} from '@/src/lib/offlineStorage';
import {
  readSavedBookmarks,
  writeSavedBookmarks,
  readSavedRecentlyViewed,
  writeSavedRecentlyViewed,
  getSavedBookmarksStatus,
  subscribeTopicStorage,
  type TopicStorageStatus,
} from '@/src/lib/topicStorage';
import { stripHtml } from '@/src/utils/searchUtils';
import { compareSavedContentVersion } from '@/src/lib/savedContentVersion';
import type { OfflineSaveRecovery } from '@/src/lib/offlineSaveFailure';
import { savedLessonFragment } from '@/src/lib/savedLessonFragment';
import { CopyLessonLink } from '@/src/components/CopyLessonLink';
import { CopyPageLinkScope } from '@/src/components/CopyPageLink';
import { CopyPublicSectionLink } from '@/src/components/CopyPublicSectionLink';
import type { ReaderSection } from '@/src/lib/readerPlace';
import { useToast } from '@/src/components/Toast';
import { LearnerPersistenceNotice } from '@/src/components/LearnerPersistenceNotice';

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

export function TopicReaderTools({ topic, learningContent, diagramSources, publicSections }: {
  topic: TopicItem;
  learningContent: TopicLearningContent | null;
  diagramSources: DiagramSources | null;
  publicSections: readonly ReaderSection[];
}) {
  const interactive = React.useSyncExternalStore(subscribe, onClient, onServer);
  const [isBookmarked, setIsBookmarked] = React.useState(false);
  const [offlineStatus, setOfflineStatus] = React.useState<TopicOfflineStatus>('unsaved');
  const [offlineContentVersion, setOfflineContentVersion] = React.useState<number | null>(null);
  const [offlineQuizSaved, setOfflineQuizSaved] = React.useState(false);
  const [saveFailure, setSaveFailure] = React.useState<{ message: string; recovery: OfflineSaveRecovery; updating: boolean; previousVerified: boolean } | null>(null);
  const [localSaveAction, setLocalSaveAction] = React.useState<'save' | 'update' | null>(null);
  const saveProgressRef = React.useRef<HTMLParagraphElement>(null);
  const saveKeyboardOrigin = React.useRef<HTMLButtonElement | null>(null);
  React.useLayoutEffect(() => {
    const origin = saveKeyboardOrigin.current;
    const status = saveProgressRef.current;
    if (!origin || !status || status.hidden) return;
    saveKeyboardOrigin.current = null;
    if (document.activeElement === origin || (!origin.isConnected && document.activeElement === document.body)) {
      status.focus();
    }
  }, [offlineStatus, localSaveAction]);
  const saveFailureId = React.useId();
  const reloadConnectionId = React.useId();
  const connectionNoticeId = React.useId();
  const updateScopeId = React.useId();
  const versionPairId = React.useId();
  const bookmarkHelpId = React.useId();
  const [disconnected, setDisconnected] = React.useState(false);
  React.useEffect(() => {
    const sync = () => setDisconnected(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  const [storageStatus, setStorageStatus] = React.useState<TopicStorageStatus>('loading');
  const [audioState, setAudioState] = React.useState<'stopped' | 'pending' | 'playing' | 'paused' | 'start-timeout'>('stopped');
  const [audioSupported, setAudioSupported] = React.useState(false);
  const currentUtterance = React.useRef<SpeechSynthesisUtterance | null>(null);
  const audioStartTimer = React.useRef<number | undefined>(undefined);
  const clearAudioStartTimer = React.useCallback(() => {
    window.clearTimeout(audioStartTimer.current);
    audioStartTimer.current = undefined;
  }, []);
  const audioToggleRef = React.useRef<HTMLButtonElement>(null);
  const audioStopRef = React.useRef<HTMLButtonElement>(null);
  const { showToast } = useToast();
  const versionComparison = compareSavedContentVersion(offlineContentVersion, learningContent?.contentVersion);
  const openedVersionIsOlder = versionComparison === 'opened-older';

  React.useEffect(() => {
    let active = true;
    let statusRevision = 0;
    const checkOffline = async (background = false) => {
      const revision = ++statusRevision;
      const options = { repairCopies: !background };
      const status = await getTopicOfflineStatus(topic.slug, options);
      if (background && (status === 'saving' || status === 'updating')) return;
      const payload = status === 'saved' ? await getSavedTopicOfflinePayload(topic.slug, undefined, options) : null;
      if (active && revision === statusRevision) {
        // An unrelated tab's notification must not hide a local action or its error.
        setOfflineStatus(current => background && (current === 'saving' || current === 'updating' || current === 'failed') ? current : status);
        if (background) {
          setSaveFailure(current => current?.updating && current.previousVerified !== (status === 'saved')
            ? { ...current, previousVerified: status === 'saved' }
            : current);
        }
        setOfflineContentVersion(payload?.contentVersion ?? null);
        setOfflineQuizSaved(!!payload?.learningContent?.quiz);
      }
    };
    setSaveFailure(null);
    checkOffline();

    const handleOfflineEvent = (e: Event) => {
      const custom = e as CustomEvent;
      if (custom.detail && custom.detail.slug !== topic.slug) return;
      statusRevision += 1;
      const operationStatus = custom.detail?.status as TopicOfflineStatus | undefined;
      if (operationStatus === 'saving' || operationStatus === 'updating' || operationStatus === 'failed') {
        // These events describe the operation in progress/result. Reading the
        // prior active bundle here would hide a failed replacement as "saved".
        setOfflineStatus(operationStatus);
        return;
      }
      checkOffline();
    };
    window.addEventListener(OFFLINE_STORAGE_CHANGE_EVENT, handleOfflineEvent);
    const stopOtherTabs = subscribeOfflineChangesFromOtherTabs(() => { void checkOffline(true); });

    return () => {
      active = false;
      stopOtherTabs();
      window.removeEventListener(OFFLINE_STORAGE_CHANGE_EVENT, handleOfflineEvent);
    };
  }, [topic.slug]);

  React.useEffect(() => {
    const update = () => {
      setIsBookmarked(readSavedBookmarks().includes(topic.slug));
      setStorageStatus(getSavedBookmarksStatus());
    };
    update();
    writeSavedRecentlyViewed([topic.slug, ...readSavedRecentlyViewed().filter((slug) => slug !== topic.slug)]);
    setAudioSupported(Boolean(window.speechSynthesis) && typeof window.SpeechSynthesisUtterance === 'function');
    setAudioState('stopped');
    const unsub = subscribeTopicStorage(update);
    window.addEventListener('storage', update);
    return () => {
      unsub();
      window.removeEventListener('storage', update);
      currentUtterance.current = null;
      clearAudioStartTimer();
      window.speechSynthesis?.cancel();
    };
  }, [topic.slug, clearAudioStartTimer]);

  const toggleBookmark = () => {
    const saved = readSavedBookmarks();
    const updated = saved.includes(topic.slug) ? saved.filter((slug) => slug !== topic.slug) : [...saved, topic.slug];
    writeSavedBookmarks(updated);
    setStorageStatus(getSavedBookmarksStatus());
    setIsBookmarked(updated.includes(topic.slug));
  };

  const finishAudio = (next: 'stopped' | 'start-timeout' = 'stopped') => {
    currentUtterance.current = null;
    clearAudioStartTimer();
    if (audioStopRef.current === document.activeElement) {
      audioToggleRef.current?.focus({ preventScroll: true });
    }
    setAudioState(next);
  };

  const toggleAudio = () => {
    if (audioState === 'pending') return;
    if (audioState === 'playing') {
      window.speechSynthesis.pause();
      setAudioState('paused');
      return;
    }
    if (audioState === 'paused') {
      window.speechSynthesis.resume();
      setAudioState('playing');
      return;
    }
    currentUtterance.current = null;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${topic.title}. ${topic.subtitle}. ${topic.summary}. ${stripHtml(topic.htmlContent).slice(0, 1500)}`);
    utterance.lang = 'ar-SA';
    utterance.onstart = () => {
      if (currentUtterance.current !== utterance) return;
      utterance.onstart = null;
      clearAudioStartTimer();
      setAudioState('playing');
    };
    utterance.onend = () => {
      if (currentUtterance.current === utterance) finishAudio();
    };
    utterance.onerror = (event) => {
      if (currentUtterance.current !== utterance) return;
      finishAudio();
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        showToast('تعذّر تشغيل القراءة الصوتية في هذا المتصفح.', 'error');
      }
    };
    currentUtterance.current = utterance;
    setAudioState('pending');
    audioStartTimer.current = window.setTimeout(() => {
      if (currentUtterance.current !== utterance) return;
      finishAudio('start-timeout');
      window.speechSynthesis.cancel();
    }, SPEECH_START_DEADLINE_MS);
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      if (currentUtterance.current === utterance) {
        finishAudio();
        showToast('تعذّر تشغيل القراءة الصوتية في هذا المتصفح.', 'error');
      }
    }
  };

  async function saveOffline(updating: boolean, event: React.MouseEvent<HTMLButtonElement>) {
    if (updating && openedVersionIsOlder) return;
    if (!navigator.onLine) {
      setDisconnected(true);
      return;
    }
    saveKeyboardOrigin.current = event.detail === 0 && document.activeElement === event.currentTarget ? event.currentTarget : null;
    setLocalSaveAction(updating ? 'update' : 'save');
    setSaveFailure(null);
    setOfflineStatus(updating ? 'updating' : 'saving');
    const result = await saveTopicOffline(topic, { learningContent, diagramSources, isUpdate: updating });
    if (result.success) {
      setOfflineStatus('saved');
      showToast(updating ? 'تم تحديث محتوى الموضوع والمخططات بنجاح' : 'تم حفظ الموضوع بنجاح للمطالعة بدون إنترنت');
      return;
    }
    const failure = {
      message: result.error || 'تعذّر إكمال الحفظ بدون إنترنت. جرّب مرة ثانية.',
      recovery: result.recovery ?? 'retry' as const,
      updating,
      previousVerified: false,
    };
    setSaveFailure(failure);
    setOfflineStatus('failed');
    if (updating) {
      const verified = await getTopicOfflineStatus(topic.slug, { repairCopies: false }).catch(() => 'unverified');
      if (verified === 'saved') {
        setSaveFailure((current) => current === failure ? { ...failure, previousVerified: true } : current);
      }
    }
  }

  const handleSaveOffline = (event: React.MouseEvent<HTMLButtonElement>) => saveOffline(false, event);
  const handleUpdateOffline = (event: React.MouseEvent<HTMLButtonElement>) => saveOffline(true, event);

  const handleRemoveOffline = async () => {
    const res = await removeTopicOffline(topic.slug);
    if (res.success) {
      setLocalSaveAction(null);
      setOfflineStatus('unsaved');
      showToast('تمت إزالة النسخة المحفوظة من المتصفح (سجلاتك محفوظة)');
    } else {
      showToast('تعذرت إزالة الموضوع', 'error');
    }
  };

  if (!interactive) {
    return <div className="no-print mt-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-muted)]">
      <p>أزرار الحفظ والمفضلة والنسخ تحتاج JavaScript. الشرح والفهرس بيضلّوا متاحين.</p>
      <a href="#reader-explanation" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">انتقل للشرح بدون JavaScript</a>
      <noscript>
        <div className="mt-2 border-t border-[var(--border-color)] pt-2">
          <p id="scriptless-reader-share-help">للمشاركة، انسخ عنوان أحد الرابطين من قائمة المتصفّح. الرابط بيفتح على بداية الدرس أو على الشرح فقط؛ ما فيه استعلام الصفحة الحالية ولا موضع القراءة اللي حفظته.</p>
          <nav aria-label="روابط مشاركة الدرس بدون JavaScript" aria-describedby="scriptless-reader-share-help" className="flex flex-wrap gap-x-3">
            <a href={`/learn/${encodeURIComponent(topic.slug)}`} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">رابط عام لبداية الدرس</a>
            <a href={`/learn/${encodeURIComponent(topic.slug)}#reader-explanation`} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">رابط عام للشرح الكامل</a>
          </nav>
        </div>
      </noscript>
    </div>;
  }

  const savingNow = offlineStatus === 'saving' || offlineStatus === 'updating';
  const saveProgress = offlineStatus === 'saving' ? 'جاري تجهيز نسخة الدرس. الحفظ لسه ما اكتمل.' :
    offlineStatus === 'updating' ? 'جاري تجهيز التحديث. التحديث لسه ما اكتمل.' :
    localSaveAction && offlineStatus === 'saved' ?
      (localSaveAction === 'update' ? 'اكتمل تحديث النسخة المحفوظة في هذا المتصفح.' : 'اكتمل حفظ نسخة الدرس في هذا المتصفح.') :
    localSaveAction && offlineStatus === 'failed' ? 'الحفظ ما اكتمل. راجع رسالة الخطأ وخيارات المتابعة أدناه.' : '';
  const networkAction = {
    'aria-disabled': disconnected || undefined,
    'aria-describedby': disconnected ? connectionNoticeId : undefined,
  };
  // These help pages are outside a saved copy. Keep the same anchor and
  // focus when the connection changes; only pause its navigation.
  function recoveryHelp(href: string, description?: string) {
    const guard = (event: React.MouseEvent<HTMLAnchorElement>) => {
      const offline = !navigator.onLine;
      if (disconnected || offline) event.preventDefault();
      if (offline) setDisconnected(true);
    };
    return {
      href: disconnected ? undefined : href,
      role: disconnected ? 'link' as const : undefined,
      tabIndex: disconnected ? 0 : undefined,
      'aria-disabled': disconnected || undefined,
      'aria-describedby': [description, disconnected && connectionNoticeId].filter(Boolean).join(' ') || undefined,
      onClick: guard,
      onAuxClick: guard,
    };
  }
  const buttonClass = 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-bold text-[var(--text-main)] hover:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] transition-colors cursor-pointer aria-disabled:opacity-60 aria-disabled:cursor-not-allowed';

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2 no-print">
      {/* Offline Reading Controls */}
      {disconnected && offlineStatus !== 'unsupported' && (
        <p id={connectionNoticeId} role="status" className="basis-full text-sm leading-6 text-[var(--text-muted)]">
          المتصفح بدون اتصال. تقدر تكمّل قراءة الصفحة المفتوحة، بس حفظ أو تحديث نسخة الدرس يحتاج إنترنت. انقطاع الاتصال ما بيحوّل التبويب المفتوح لنسخة محفوظة، ورجوعه ما بيحمّل إصدارًا جديدًا تلقائيًا. صفحات شرح المساعدة تحتاج اتصالًا أيضًا.
        </p>
      )}
      {offlineStatus === 'unsaved' && (
        <button
          type="button"
          onClick={handleSaveOffline}
          {...networkAction}
          className={buttonClass}
          aria-label="حفظ للمطالعة بدون إنترنت"
        >
          <Download className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>حفظ للمطالعة بدون إنترنت</span>
        </button>
      )}

      <p ref={saveProgressRef} role="status" tabIndex={-1} hidden={!saveProgress}
        className="basis-full rounded-lg text-sm font-bold leading-7 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
        {savingNow && <Loader2 className="me-1 inline h-4 w-4 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />}
        {saveProgress}
      </p>

      {offlineStatus === 'saved' && (
        <>
          {/* Use the cached document rather than a client-side route payload when offline. */}
          <a href={`/saved#${savedLessonFragment(topic.slug)}`} className={buttonClass}>اعرض نسخة هذا الدرس في المحفوظات</a>
          <button
            type="button"
            onClick={handleRemoveOffline}
            className={`${buttonClass} border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40`}
            aria-label="إزالة النسخة المحفوظة بدون إنترنت"
            title="إزالة من التخزين غير المتصل دون حذف المفضلة أو سجل القراءة"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>محفوظ بدون إنترنت (إزالة)</span>
          </button>
          <button
            type="button"
            onClick={handleUpdateOffline}
            {...networkAction}
            aria-disabled={openedVersionIsOlder || disconnected || undefined}
            className={buttonClass}
            aria-label="تحديث النسخة المحفوظة"
            aria-describedby={[versionComparison !== 'unknown' && versionPairId, updateScopeId, disconnected && connectionNoticeId].filter(Boolean).join(' ')}
            title="تحديث نص ومخططات الموضوع مع الحفاظ على النسخة السابقة في حال فشل التحديث"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>تحديث النسخة المحفوظة</span>
          </button>
          {versionComparison !== 'unknown' && (
            <p id={versionPairId} className="basis-full text-xs leading-6 text-[var(--text-muted)]">
              الإصدار المفتوح: <bdi dir="ltr">{learningContent?.contentVersion}</bdi> · الإصدار المحفوظ في هذا المتصفح: <bdi dir="ltr">{offlineContentVersion}</bdi>.
            </p>
          )}
          <p id={updateScopeId} className="basis-full text-xs leading-6 text-[var(--text-muted)]">
            {openedVersionIsOlder
              ? 'ما بنطلب تحديث من هاي الصفحة لأنها أقدم من نسختك المحفوظة. خَلّي النسخة الموجودة زي ما هي. لما تكون متصل، أعد فتح الدرس من الموقع وقارن الرقمين من جديد.'
              : 'فتح أدوات الحفظ ما بيحدّث النسخة لحاله. اضغط «تحديث النسخة المحفوظة» وأنت متصل وانتظر تأكيد اكتمالها. إذا تعذّر التحديث، افحص النسخة السابقة من المحفوظات.'}
          </p>
          {openedVersionIsOlder && <a {...recoveryHelp('/faq#faq-question-offline-restore', updateScopeId)} className={buttonClass}>
            ليش تحديث الدرس المحفوظ متوقّف؟
          </a>}
        </>
      )}

      {offlineStatus === 'failed' && (
        <div className="basis-full rounded-xl border border-rose-300 bg-rose-50/80 p-3 text-sm leading-7 text-rose-900 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-100">
          <p id={saveFailureId} role="alert">
            {saveFailure?.message ?? 'تعذّر إكمال الحفظ بدون إنترنت. جرّب مرة ثانية.'}
            {saveFailure?.previousVerified && ' ما زالت في نسخة محفوظة يمكنك فتحها.'}
          </p>
          {saveFailure?.recovery === 'reload' && disconnected && <p id={reloadConnectionId} className="mt-1">
            خليك على الصفحة المفتوحة حتى يرجع الاتصال. إعادة التحميل الآن ممكن تضيّع الشرح المفتوح إذا الدرس مش محفوظ.
          </p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {saveFailure?.recovery === 'reload' && <button type="button" onClick={() => {
              if (!navigator.onLine) {
                setDisconnected(true);
                return;
              }
              window.location.reload();
            }} className={buttonClass} aria-disabled={disconnected || undefined}
              aria-describedby={disconnected ? `${saveFailureId} ${reloadConnectionId}` : saveFailureId}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> أعد تحميل الدرس
            </button>}
            {saveFailure?.recovery === 'reload' &&
              <a {...recoveryHelp('/faq#faq-question-offline-recovery', saveFailureId)} className={buttonClass}>افتح شرح اختلاف نسخة الدرس</a>}
            {saveFailure?.recovery === 'storage' && <Link href="/saved" className={buttonClass}>إدارة النسخ المحفوظة</Link>}
            {saveFailure?.previousVerified && saveFailure.recovery !== 'storage' && <a href={`/saved#${savedLessonFragment(topic.slug)}`} className={buttonClass}>عرض النسخة في المحفوظات</a>}
            {saveFailure?.recovery !== 'reload' && <button type="button" onClick={saveFailure?.updating ? handleUpdateOffline : handleSaveOffline} className={buttonClass} aria-disabled={disconnected || undefined} aria-describedby={disconnected ? `${saveFailureId} ${connectionNoticeId}` : saveFailureId} aria-label="فشل الحفظ - انقر لإعادة المحاولة">
              <AlertCircle className="h-4 w-4" aria-hidden="true" /> إعادة المحاولة
            </button>}
          </div>
        </div>
      )}

      {offlineStatus === 'unverified' && (
        <button
          type="button"
          onClick={handleSaveOffline}
          {...networkAction}
          className={`${buttonClass} border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30`}
          aria-label="حالة الحفظ غير مؤكدة - انقر لإعادة المحاولة"
          title="تعذر التحقق من اكتمال النسخة المحفوظة بسبب خطأ مؤقت في التخزين. انقر لإعادة التأكيد أو الحفظ."
        >
          <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <span>حالة الحفظ غير مؤكدة</span>
        </button>
      )}

      {offlineStatus === 'unverified' && <a {...recoveryHelp('/faq#faq-question-offline-unverified')} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60 aria-disabled:cursor-not-allowed">شو يعني الحفظ غير مؤكد؟</a>}

      {offlineStatus === 'unsupported' && (
        <span
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-medium text-[var(--text-muted)]"
          title="المتصفح الحالي لا يوفر دعم Service Worker أو Storage API"
        >
          الحفظ غير متاح في هذا المتصفح
        </span>
      )}

      {offlineStatus === 'unsaved' && learningContent?.quiz && (
        <span className="basis-full text-xs text-[var(--text-muted)]" role="status">
          الاختبار متاح في هذه الصفحة لكنه غير محفوظ للعمل دون اتصال. الفيديوهات الخارجية تتطلب اتصالاً.
        </span>
      )}
      {offlineStatus === 'saved' && (
        <span className="basis-full text-xs text-[var(--text-muted)]" role="status">
          {offlineQuizSaved
            ? 'الاختبار محفوظ ضمن إصدار المحتوى ' + offlineContentVersion + '؛ أي نتيجة محفوظة ذاتياً وليست اعتماداً مستقلاً.'
            : 'لا يتضمن الإصدار المحفوظ اختباراً. الفيديوهات الخارجية تتطلب اتصالاً بالإنترنت.'}
          {versionComparison === 'opened-newer' && ' الصفحة المفتوحة تعرض إصدارًا أحدث من النسخة المحفوظة. تقدر تحدّثها عند الاتصال.'}
          {versionComparison === 'opened-older' && ' الصفحة المفتوحة تعرض إصدارًا أقدم من نسختك المحفوظة؛ هاد مش دليل إن نسختك بحاجة لتحديث.'}
        </span>
      )}

      <p id={bookmarkHelpId} className="basis-full text-xs leading-6 text-[var(--text-muted)]">
        المفضلة بتضيف رابط الدرس لقائمتك، ما بتحفظ نسخة للقراءة بدون نت. لهالشي استخدم زر «حفظ للمطالعة بدون إنترنت» لما يكون متاحًا.
      </p>
      <button type="button" onClick={toggleBookmark} aria-pressed={isBookmarked} aria-describedby={bookmarkHelpId} className={buttonClass}>
        <Heart className={`h-4 w-4 ${isBookmarked ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
        {isBookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
      </button>
      <CopyPageLinkScope>
        <CopyLessonLink slug={topic.slug} buttonClass={buttonClass} />
        <CopyPublicSectionLink slug={topic.slug} sections={publicSections} buttonClass={buttonClass} />
      </CopyPageLinkScope>
      {audioSupported && (
        <>
          <button ref={audioToggleRef} type="button" onClick={toggleAudio} aria-disabled={audioState === 'pending' || undefined} className={buttonClass}>
            {audioState === 'playing' ? <Pause className="h-4 w-4" aria-hidden="true" /> : audioState === 'paused' ? <Play className="h-4 w-4" aria-hidden="true" /> : <Headphones className="h-4 w-4" aria-hidden="true" />}
            {audioState === 'playing' ? 'إيقاف مؤقت' : audioState === 'paused' ? 'استئناف الاستماع' : audioState === 'pending' ? 'بانتظار بدء المقدمة' : audioState === 'start-timeout' ? 'جرّب الاستماع للمقدمة مرة ثانية' : 'الاستماع للمقدمة'}
          </button>
          {audioState !== 'stopped' && audioState !== 'start-timeout' && (
            <button ref={audioStopRef} type="button" onClick={() => { finishAudio(); window.speechSynthesis.cancel(); }} className={buttonClass}>
              <Square className="h-4 w-4" aria-hidden="true" /> إيقاف القراءة
            </button>
          )}
          <p role="status" aria-label="حالة صوت المقدمة" className={audioState === 'pending' || audioState === 'start-timeout' ? 'basis-full text-xs leading-6 text-[var(--text-muted)]' : 'sr-only'}>
            {audioState === 'pending' ? 'بانتظار المتصفح يبدأ القراءة الصوتية.'
              : audioState === 'start-timeout' ? 'المتصفح ما أكّد بدء صوت المقدمة خلال المهلة. جرّب مرة ثانية أو تابع بالشرح المكتوب.' : ''}
          </p>
          {audioState === 'start-timeout' && <a href={`#${READER_ANCHORS.explanation}`} className={buttonClass}>تابع بالشرح المكتوب</a>}
        </>
      )}
      <LearnerPersistenceNotice status={storageStatus} showExplanation={false} className="mt-2 w-full" />
    </div>
  );
}
