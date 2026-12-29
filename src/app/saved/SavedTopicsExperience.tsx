'use client';

import React, { useEffect, useLayoutEffect, useRef, useState, type MouseEventHandler } from 'react';
import Link from 'next/link';
import {
  Trash2,
  BookOpen,
  HardDrive,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  readSavedTopicsOffline,
  type SavedTopicsReadResult,
  isOfflineStorageSupported,
  removeTopicOffline,
  clearAllOfflineSavedTopics,
  getSavedTopicOfflinePayload,
  getTopicRollbackCandidate,
  rollbackTopicOffline,
  SavedTopicMetadata,
  OFFLINE_STORAGE_CHANGE_EVENT,
  subscribeOfflineChangesFromOtherTabs,
} from '@/src/lib/offlineStorage';
import { readReaderPlace, readerPlaceKey, readerPlacesForTopic, type ReaderSection } from '@/src/lib/readerPlace';
import { readSavedLessonFragment, savedLessonFragment, readSavedPublicLookupQuery } from '@/src/lib/savedLessonFragment';
import { useToast } from '@/src/components/Toast';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { CORE_TOPIC_NUMBER_INDEX_PATH, COURSE_MATERIALS_DOWNLOAD_ID } from '@/src/lib/productionAnchors';
import { SavedLessonVersion, savedLessonVersionLabelId } from './SavedLessonVersion';
import { SavedTrainingDownload } from './SavedTrainingDownload';
import { matchSavedProductionMaterial } from '@/src/lib/savedProductionLookup';
import type { RecoveryLecture } from '@/src/lib/topicRecovery';
import { savedExampleAddress, savedExampleTitleQuery, matchSavedExampleTitles, savedExampleCodeQuery, matchSavedExampleCode, matchedSavedExampleCodeNames, type SavedReaderExample, savedTrainingFilename, matchSavedCatalogTrainingFile, matchSavedRubricPrintFilename, type SavedCatalogTrainingFile, type SavedTrainingFile } from '@/src/lib/savedTrainingFiles';
import { isExampleCodeReference } from '@/src/lib/exampleCodeFilename';
import { buildTopicSearchFields, normalizeTopicNumber, parseTopicNumberQuery, topicMatches, matchSharedTrainingResource, matchCaseStudyTrainingResource, matchProductionCsvResource, matchModelComparisonResource, matchRubricWorksheetFilename } from '@/src/utils/searchUtils';

function ignoreRepeatedDialogEnter(event: React.KeyboardEvent<HTMLElement>) {
  // Opening or closing can move focus before this physical key is released.
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
}

export type CurrentReaderPlaces = Record<string, { title: string; number: string; version: number; rubricWorksheetFilename?: string; rubricPrintFilename?: string; sections: ReaderSection[] }>;

const SAVED_SEARCH_HISTORY_KEY = 'aiAgentsSavedSearch';

const SAVED_LIBRARY_ID = 'saved-local-library';
const SAVED_OFFLINE_GUIDE_ID = 'saved-offline-guide';
const SAVED_VERSION_GUIDE_ID = 'saved-version-guide';
const savedVersionHelpLinkId = (slug: string) => savedLessonFragment(slug) + '-version-help';
const SAVED_READING_PLACE_GUIDE_ID = 'saved-reading-place-guide';
const savedTimeFormat = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });

function SavedCopyTime({ timestamp, verified }: { timestamp: number; verified: boolean }) {
  const date = new Date(timestamp);
  if (typeof timestamp !== 'number' || timestamp <= 0 || !Number.isFinite(date.getTime())) {
    return <span>وقت الحفظ غير معروف.</span>;
  }
  return <span>{verified ? 'وقت حفظ النسخة:' : 'آخر وقت حفظ مسجّل:'}{' '}
    <time dateTime={date.toISOString()}><bdi dir="auto">{savedTimeFormat.format(date)}</bdi></time>
  </span>;
}

const jumpToSavedPanel: MouseEventHandler<HTMLAnchorElement> = event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;
  // Keep the query, sort and existing history while jumping within this page.
  event.preventDefault();
  const disclosure = target.tagName === 'SUMMARY' ? target.parentElement : null;
  if (disclosure instanceof HTMLDetailsElement) disclosure.open = true;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
};

function SavedReaderPlace({ item, isOnline, current, onOpen }: {
  item: SavedTopicMetadata;
  isOnline: boolean;
  current?: CurrentReaderPlaces[string];
  onOpen: MouseEventHandler<HTMLAnchorElement>;
}) {
  const [place, setPlace] = useState<readonly [id: string, label: string] | null | undefined>(undefined);
  const resumeLink = useRef<HTMLAnchorElement>(null);
  const focusFallback = useRef<HTMLAnchorElement | null>(null);
  useLayoutEffect(() => {
    if (place || !focusFallback.current) return;
    const target = focusFallback.current;
    focusFallback.current = null;
    if (target.isConnected && document.activeElement === document.body) target.focus();
  }, [place]);
  useEffect(() => {
    let alive = true;
    let revision = 0;
    const key = readerPlaceKey(item.slug);
    const refresh = async () => {
      const currentRevision = ++revision;
      const finish = (value: NonNullable<typeof place> | null) => {
        if (!alive || revision !== currentRevision) return;
        const link = resumeLink.current;
        focusFallback.current = !value && link && document.activeElement === link
          ? link.closest('article')?.querySelector<HTMLAnchorElement>('a[data-saved-lesson-read]') ?? null
          : null;
        setPlace(value);
      };
      try {
        // Normal navigation may fetch the current version when online. A
        // shortcut on this card must be valid for either possible destination.
        if (window.localStorage.getItem(key) === null) return finish(null);
        let sections = current?.version === item.contentVersion ? current.sections : undefined;
        if (!sections) {
          if (isOnline || !item.bundleId) return finish(null);
          const payload = await getSavedTopicOfflinePayload(item.slug, item.bundleId);
          if (!payload?.learningContent || payload.contentVersion !== item.contentVersion
            || payload.bundleId !== item.bundleId) return finish(null);
          sections = readerPlacesForTopic(payload.topic, true);
        }
        const marker = readReaderPlace(window.localStorage, item.slug, item.contentVersion, sections);
        finish(marker.state === 'saved' ? sections.find(([id]) => id === marker.anchor) ?? null : null);
      } catch {
        finish(null);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === key) void refresh();
    };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) void refresh(); };
    void refresh();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      alive = false;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [item.slug, item.contentVersion, item.bundleId, isOnline, current]);

  if (!place || (isOnline && current?.version !== item.contentVersion)) {
    return place === undefined ? null : <span hidden data-saved-resume-checked="" />;
  }
  return <a ref={resumeLink} data-saved-resume-slug={item.slug} href={`/learn/${item.slug}#${place[0]}`} onClick={onOpen} aria-describedby={'saved-reading-destination ' + savedLessonVersionLabelId(item.slug)} className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
    تابع من: {place[1]}<span className="sr-only">، الدرس: {item.title}</span>
  </a>;
}

const savedReadingParts = ['explanation', 'diagram', 'steps', 'quiz', 'rubric', 'site', 'lab', 'example', 'online-example'] as const;
type SavedReadingPart = (typeof savedReadingParts)[number];
const savedReadingAttribute = (part: SavedReadingPart) => part === 'site'
  ? 'data-saved-online-reader-slug'
  : part === 'online-example' ? 'data-saved-online-example-slug' : `data-saved-offline-${part}-slug`;

export function SavedTopicsExperience({ currentPlaces, productionLectures, catalogTrainingFiles }: { currentPlaces: CurrentReaderPlaces; productionLectures: readonly RecoveryLecture[]; catalogTrainingFiles: readonly SavedCatalogTrainingFile[] }) {
  const [query, setQuery] = useState('');
  const [versionGuideSlug, setVersionGuideSlug] = useState<string | null>(null);
  const [order, setOrder] = useState<'recent' | 'course'>('recent');
  const [linkedLesson, setLinkedLesson] = useState<string | null>(null);
  const [returnToReader, setReturnToReader] = useState<{ slug: string; part?: SavedReadingPart; resumeAnchor?: string } | null>(null);
  const handledFragment = useRef<string | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const pointerFocus = useRef<string | null>(null);
  const searchRetry = useRef<HTMLButtonElement>(null);
  const noMatchReset = useRef<HTMLButtonElement>(null);
  const noMatchPanel = useRef<HTMLDivElement>(null);
  const noMatchNetworkNotice = useRef<HTMLParagraphElement>(null);
  const displacedNoMatchHref = useRef<string | null>(null);
  const emptyActions = useRef<HTMLDivElement>(null);
  const emptyNetworkNotice = useRef<HTMLParagraphElement>(null);
  const displacedEmptyHref = useRef<string | null>(null);
  const clearButton = useRef<HTMLButtonElement>(null);
  const clearDialog = useRef<HTMLDialogElement>(null);
  const clearCancel = useRef<HTMLButtonElement>(null);
  const removeDialog = useRef<HTMLDialogElement>(null);
  const removeCancel = useRef<HTMLButtonElement>(null);
  const removeOpener = useRef<HTMLButtonElement | null>(null);
  const removeAfter = useRef<string[] | null>(null);
  const removeInFlight = useRef(false);
  const [removeCandidate, setRemoveCandidate] = useState<SavedTopicMetadata | null>(null);
  const [removing, setRemoving] = useState(false);
  const [removeFailed, setRemoveFailed] = useState(false);
  const [removePreflightRefused, setRemovePreflightRefused] = useState<'changed' | 'unverified' | null>(null);
  const savedHeading = useRef<HTMLHeadingElement>(null);
  const actionFocusTargets = useRef<string[] | null>(null);
  const recoverRetryFocus = useRef(false);
  const clearInFlight = useRef(false);
  const clearedSuccessfully = useRef(false);
  const [clearing, setClearing] = useState(false);
  const [clearFailed, setClearFailed] = useState(false);
  const [savedTopics, setSavedTopics] = useState<SavedTopicMetadata[]>([]);
  const [savedReaderAnchors, setSavedReaderAnchors] = useState<Record<string, string[]>>({});
  const [savedReaderExamples, setSavedReaderExamples] = useState<Record<string, SavedReaderExample[]>>({});
  const [trainingFiles, setTrainingFiles] = useState<Record<string, SavedTrainingFile[]>>({});
  const [readStatus, setReadStatus] = useState<SavedTopicsReadResult['status']>('ready');
  const [unverifiedSlugs, setUnverifiedSlugs] = useState<string[]>([]);
  const readId = useRef(0);
  const [rollbackCandidates, setRollbackCandidates] = useState<Record<string, { fromBundleId: string | undefined; target: SavedTopicMetadata }>>({});
  const inFlightRollbacks = useRef(new Set<string>());
  const [loading, setLoading] = useState(true);
  const [localCheckStarted, setLocalCheckStarted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const connectionHelp = useRef<HTMLElement>(null);
  const connectionStatus = useRef<HTMLDivElement>(null);
  const displacedHelpHref = useRef<string | null>(null);
  const missingCopyNotice = useRef<HTMLDivElement>(null);
  const displacedMissingCopyHref = useRef<string | null>(null);
  const displacedLessonSlug = useRef<string | null>(null);
  const [canSaveOffline, setCanSaveOffline] = useState<boolean | null>(null);
  const [storageEstimate, setStorageEstimate] = useState<{ usedMb: string; quotaMb: string } | null>(null);
  const { showToast } = useToast();

  const missingLinkedCopy = !loading && !!linkedLesson && readStatus === 'ready'
    && canSaveOffline === true && !savedTopics.some(topic => topic.slug === linkedLesson);
  const linkedCatalogTopic = linkedLesson && Object.prototype.hasOwnProperty.call(currentPlaces, linkedLesson)
    ? currentPlaces[linkedLesson] : undefined;
  const searchTerm = query.trim();
  const showSearch = savedTopics.length > 0 || (localCheckStarted && canSaveOffline === true && ((!loading && readStatus === 'ready') || Boolean(searchTerm)));
  const searchingEmptyLibrary = savedTopics.length === 0 && showSearch && Boolean(searchTerm);
  const queryNumber = parseTopicNumberQuery(searchTerm) ?? normalizeTopicNumber(searchTerm);
  const queryFilename = savedTrainingFilename(searchTerm);
  const exampleAddress = savedExampleAddress(searchTerm, typeof window === 'undefined' ? undefined : window.location.origin);
  const exampleTitleTerms = savedExampleTitleQuery(searchTerm);
  const exampleCodeQuery = savedExampleCodeQuery(searchTerm);
  const exampleSearch = exampleAddress !== null || exampleTitleTerms !== null || exampleCodeQuery !== null;
  const matchingExamples = (slug: string) => {
    const examples = Object.hasOwn(savedReaderExamples, slug) ? savedReaderExamples[slug] : [];
    if (exampleAddress) return exampleAddress.slug === slug ? examples.filter(example => example.anchor === exampleAddress.anchor) : [];
    if (exampleCodeQuery) return matchSavedExampleCode(exampleCodeQuery.filename, examples);
    return exampleTitleTerms ? matchSavedExampleTitles(exampleTitleTerms, examples) : [];
  };
  const productionMaterial = matchSavedProductionMaterial(searchTerm, productionLectures);
  const possibleCodePath = !queryFilename && !exampleSearch
    ? savedExampleCodeQuery('code: '+searchTerm)?.filename : null;
  const codeAlternativeName = !exampleSearch && !productionMaterial
    ? (queryFilename && isExampleCodeReference(queryFilename) ? queryFilename
      : possibleCodePath?.includes('/') ? possibleCodePath : null)
    : null;
  // Only verified cached headers are evidence for prioritizing the alternative.
  // The current online catalog and an unread or outdated bundle cannot invent it.
  const codeAlternativeCount = !loading && codeAlternativeName
    ? savedTopics.reduce((count,item) => count + (item.bundleId && !unverifiedSlugs.includes(item.slug)
      && Object.hasOwn(savedReaderExamples,item.slug)
      ? matchSavedExampleCode(codeAlternativeName,savedReaderExamples[item.slug]).length : 0),0)
    : 0;

  const caseResource = matchCaseStudyTrainingResource(searchTerm);
  const csvResource = matchProductionCsvResource(searchTerm);
  const comparisonResource = matchModelComparisonResource(searchTerm);
  const sharedResource = matchSharedTrainingResource(searchTerm) ?? caseResource ?? csvResource ?? comparisonResource;
  const catalogRubricPrint = React.useMemo(() => matchSavedRubricPrintFilename(searchTerm, Object.entries(currentPlaces).map(([slug, {title,number,rubricPrintFilename}])=>({slug,title,number,rubricPrintFilename}))), [searchTerm,currentPlaces]);
  const catalogRubric = React.useMemo(() => matchRubricWorksheetFilename(searchTerm, Object.entries(currentPlaces).map(([slug, { title, number, rubricWorksheetFilename }]) => ({ slug, title, number, rubricWorksheetFilename }))), [searchTerm, currentPlaces]) ?? catalogRubricPrint;
  // A ZIP-relative path is catalog guidance only; the cached-file search uses
  // the complete filename and the links actually verified in that browser.
  const rubricPathQuery = Boolean(catalogRubric && !queryFilename);
  const catalogTraining = matchSavedCatalogTrainingFile(searchTerm,catalogTrainingFiles);
  const trainingPathQuery = Boolean(catalogTraining && !queryFilename);
  const catalogTrainingTopic = catalogTraining ? currentPlaces[catalogTraining.topicSlug] : undefined;

  const matchingTrainingFile = (slug: string) => queryFilename && Object.hasOwn(trainingFiles, slug) ? trainingFiles[slug]?.find(file => file.filename.toLowerCase() === queryFilename) : undefined;
  const filteredTopics = searchTerm ? savedTopics.filter((item) =>
    exampleSearch ? Boolean(item.bundleId && matchingExamples(item.slug).length)
      || Boolean(exampleAddress?.slug === item.slug && unverifiedSlugs.includes(item.slug)) :
    sharedResource || rubricPathQuery || trainingPathQuery || productionMaterial?.kind === 'lecture' ? false : queryNumber !== null
      ? normalizeTopicNumber(item.number) === queryNumber
      : queryFilename ? Boolean(matchingTrainingFile(item.slug)) : topicMatches(searchTerm, buildTopicSearchFields([item.title, item.slug]))
  ) : savedTopics;
  const numberForOrder = (item: SavedTopicMetadata) => Number(normalizeTopicNumber(item.number) ?? Number.MAX_SAFE_INTEGER);
  const matchedTopics = order === 'course'
    ? [...filteredTopics].sort((a, b) => numberForOrder(a) - numberForOrder(b))
    : filteredTopics;
  const readableMatches = matchedTopics.filter(item => !unverifiedSlugs.includes(item.slug));
  // A missing example is not a missing lesson. Offer a read-only search
  // fallback only when the local lesson itself was verified, not an
  // unverified record or a catalog-only title.
  const savedExampleLessonRecovery = exampleAddress && !loading && readStatus === 'ready' && matchedTopics.length === 0
    ? savedTopics.find(item => item.slug === exampleAddress.slug && item.bundleId && !unverifiedSlugs.includes(item.slug))
    : undefined;
  const versionGuideCard = versionGuideSlug && !loading
    ? readableMatches.find(item => item.slug === versionGuideSlug)
    : undefined;
  const openVersionGuide = (event: React.MouseEvent<HTMLAnchorElement>, slug: string | null) => {
    jumpToSavedPanel(event);
    if (event.defaultPrevented) setVersionGuideSlug(slug);
  };
  // An exact catalog result is guidance, not a saved search hit. Only say
  // that it is absent here after a complete read and a slug check.
  const exactUnsavedCatalogLesson = !loading && readStatus === 'ready' && canSaveOffline === true
    && (queryNumber !== null || exampleAddress !== null) && matchedTopics.length === 0
    ? Object.entries(currentPlaces).find(([slug, topic]) =>
      !savedTopics.some(item => item.slug === slug) && (queryNumber !== null
        ? normalizeTopicNumber(topic.number) === queryNumber
        : exampleAddress?.slug === slug && topic.sections.some(([id])=>id===exampleAddress.anchor)))
    : undefined;

  useEffect(() => {
    const restore = () => {
      if (window.location.pathname.replace(/\/$/, '') !== '/saved') return;
      const entry = window.history.state?.[SAVED_SEARCH_HISTORY_KEY];
      const pointer = readSavedPublicLookupQuery(window.location.hash,catalogTrainingFiles);
      const savedQuery = typeof entry?.query === 'string' ? entry.query : null;
      const nextQuery = savedQuery ?? pointer ?? '';
      pointerFocus.current = pointer && savedQuery === null ? nextQuery : null;
      setQuery(nextQuery);
      setOrder(entry?.order === 'course' ? 'course' : 'recent');
    };
    const recallReadingLink = () => {
      const entry = window.history.state?.[SAVED_SEARCH_HISTORY_KEY];
      const slug = entry?.readingSlug;
      if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) return;
      const part = savedReadingParts.find(kind => kind === entry.readingPart);
      const resumeAnchor = typeof entry?.resumeAnchor === 'string' && /^#[a-z][a-z0-9_-]*$/i.test(entry.resumeAnchor) ? entry.resumeAnchor : undefined;
      const hash = window.location.hash;
      if (!hash || readSavedPublicLookupQuery(hash,catalogTrainingFiles) || ((part || resumeAnchor) && readSavedLessonFragment(hash) === slug)) setReturnToReader({ slug, part, resumeAnchor });
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) recallReadingLink();
    };
    const leaveFocusAlone = () => { pointerFocus.current = null; setReturnToReader(null); };
    const restorePublicPointer = () => { if (readSavedPublicLookupQuery(window.location.hash,catalogTrainingFiles)) restore(); };
    const inputEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;
    restore();
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'back_forward') recallReadingLink();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restorePublicPointer);
    window.addEventListener('pageshow', onPageShow);
    for (const event of inputEvents) window.addEventListener(event, leaveFocusAlone, { capture: true, passive: true });
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restorePublicPointer);
      window.removeEventListener('pageshow', onPageShow);
      for (const event of inputEvents) window.removeEventListener(event, leaveFocusAlone, true);
    };
  }, [catalogTrainingFiles]);

  useEffect(() => {
    if (loading || !showSearch || !pointerFocus.current || pointerFocus.current !== query) return;
    pointerFocus.current = null;
    if (document.activeElement === document.body && searchInput.current) {
      searchInput.current.focus({preventScroll:true});
      searchInput.current.scrollIntoView({block:'center',behavior:'instant'});
    }
  }, [loading, showSearch, query]);

  useEffect(() => {
    if (loading || !returnToReader) return;
    const { slug, part, resumeAnchor } = returnToReader;
    const hash = window.location.hash;
    const returningToLinkedCard = Boolean((part || resumeAnchor) && readSavedLessonFragment(hash) === slug);
    const returningToPublicLookup = Boolean(readSavedPublicLookupQuery(hash,catalogTrainingFiles));
    const heading = document.getElementById(savedLessonFragment(slug));
    const card = heading?.closest('article');
    const read = card?.querySelector<HTMLAnchorElement>('a[data-saved-lesson-read]');

    function restoreFocus() {
      if ((hash && !returningToLinkedCard && !returningToPublicLookup) || window.location.hash !== hash ||
          (document.activeElement !== document.body && !(returningToLinkedCard && document.activeElement === heading))) {
        setReturnToReader(null);
        return true;
      }
      if (resumeAnchor && (part === 'example' || part === 'online-example') && card && read) {
        // Multiple matches can belong to one lesson. Restore the exact
        // shortcut only if its heading is still in the verified result.
        const example = Array.from(card.querySelectorAll<HTMLAnchorElement>('a[data-saved-offline-example-slug],a[data-saved-online-example-slug]'))
          .find(link => link.hash === resumeAnchor);
        (example ?? read).focus();
      } else if (resumeAnchor && card && read) {
        // The card may render before its bookmark data is ready. Wait for its
        // result rather than focusing the generic reading link prematurely.
        const resume = card.querySelector<HTMLAnchorElement>('a[data-saved-resume-slug]');
        if (!resume && !card.querySelector('[data-saved-resume-checked]')) return false;
        (resume?.hash === resumeAnchor ? resume : read).focus();
      } else {
        const shortcutSelector = part ? `a[${savedReadingAttribute(part)}]` : null;
        const shortcut = shortcutSelector ? card?.querySelector<HTMLAnchorElement>(shortcutSelector) : null;
        (shortcut ?? read ?? searchInput.current ?? savedHeading.current)?.focus();
      }
      setReturnToReader(null);
      return true;
    }

    if (restoreFocus() || !card) return;
    const observer = new MutationObserver(() => { if (restoreFocus()) observer.disconnect(); });
    observer.observe(card, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    return () => observer.disconnect();
  }, [loading, returnToReader, catalogTrainingFiles]);

  const keepSearchInCurrentEntry = (nextQuery: string, readingSlug?: string, readingPart?: SavedReadingPart, resumeAnchor?: string) => {
    try {
      // The query stays in this history entry, not the URL or course storage.
      const state = { ...window.history.state, [SAVED_SEARCH_HISTORY_KEY]: { query: nextQuery, order, readingSlug, readingPart, resumeAnchor } };
      window.history.replaceState(state, '');
    } catch {
      // Browsers can restrict history writes. Reading the lesson still works.
    }
  };

  const rememberSearchBeforeReading: MouseEventHandler<HTMLAnchorElement> = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.currentTarget;
    const readingSlug = link.hasAttribute('data-saved-lesson-read')
      ? link.getAttribute('href')?.match(/^\/learn\/([a-z0-9-]+)$/)?.[1]
      : undefined;
    const part = savedReadingParts.find(kind => link.hasAttribute(savedReadingAttribute(kind)));
    const shortcutSlug = part ? link.getAttribute(savedReadingAttribute(part)) : null;
    const resumeSlug = link.dataset.savedResumeSlug;
    keepSearchInCurrentEntry(query, resumeSlug ?? shortcutSlug ?? readingSlug, part, resumeSlug || part === 'example' || part === 'online-example' ? link.hash : undefined);
  };

  const clearSearch = () => {
    setQuery('');
    if (window.history.state?.[SAVED_SEARCH_HISTORY_KEY] || readSavedPublicLookupQuery(window.location.hash,catalogTrainingFiles)) keepSearchInCurrentEntry('');
    searchInput.current?.focus();
  };

  const loadTopics = async (background = false, retryTrigger?: HTMLButtonElement) => {
    const id = ++readId.current;
    setLocalCheckStarted(true);
    if (!background) setLoading(true);
    const { topics: list, status, unverifiedSlugs: unverified, trainingFiles: files, readerAnchors: anchors, readerExamples: examples } = await readSavedTopicsOffline({ repairCopies: !background, includeTrainingFiles: true });
    if (id !== readId.current) return;
    if (retryTrigger && status === 'ready' && document.activeElement === retryTrigger) {
      recoverRetryFocus.current = true;
    }
    setReadStatus(status);
    setUnverifiedSlugs(unverified);
    setSavedTopics(list);
    setTrainingFiles(files ?? {});
    setSavedReaderAnchors(anchors ?? {});
    setSavedReaderExamples(examples ?? {});
    setLoading(false);

    const candidates: typeof rollbackCandidates = {};
    await Promise.all(
      list.filter(item => !unverified.includes(item.slug)).map(async (item) => {
        try {
          const candidate = await getTopicRollbackCandidate(item.slug, { repairCopies: !background });
          if (candidate?.bundleId && candidate.bundleId !== item.bundleId) {
            candidates[item.slug] = { fromBundleId: item.bundleId, target: candidate };
          }
        } catch {
          // ignore candidate error
        }
      })
    );
    if (id !== readId.current) return;
    setRollbackCandidates(candidates);

    if (typeof navigator !== 'undefined' && 'storage' in navigator && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        const usedMb = ((est.usage ?? 0) / (1024 * 1024)).toFixed(1);
        const quotaMb = ((est.quota ?? 0) / (1024 * 1024)).toFixed(0);
        setStorageEstimate({ usedMb, quotaMb });
      } catch {
        // storage estimation optional
      }
    }
  };

  useEffect(() => {
    setCanSaveOffline(isOfflineStorageSupported());
    const syncConnection = () => {
      const online = navigator.onLine;
      const active = document.activeElement;
      if (active instanceof HTMLAnchorElement) {
        if (!online && connectionHelp.current?.contains(active)) displacedHelpHref.current = active.getAttribute('href');
        if (!online && missingCopyNotice.current?.contains(active)) displacedMissingCopyHref.current = active.getAttribute('href');
        if (!online && noMatchPanel.current?.contains(active) && active.hasAttribute('data-saved-no-match-online')) {
          displacedNoMatchHref.current = active.getAttribute('href');
        }
        if (!online && emptyActions.current?.contains(active)) displacedEmptyHref.current = active.getAttribute('href');
        const part = savedReadingParts.find(kind => active.hasAttribute(savedReadingAttribute(kind)));
        const shortcutSlug = part ? active.getAttribute(savedReadingAttribute(part)) : null;
        displacedLessonSlug.current = (online
          ? active.dataset.savedResumeSlug ?? (part !== 'site' && part !== 'online-example' ? shortcutSlug : null)
          : active.dataset.savedUpdateSlug ?? (part === 'site' || part === 'online-example' ? shortcutSlug : null)) ?? null;
      }
      setIsOnline(online);
    };
    syncConnection();
    window.addEventListener('online', syncConnection);
    window.addEventListener('offline', syncConnection);
    loadTopics();
    const handleStorageChange = () => {
      loadTopics();
    };
    window.addEventListener(OFFLINE_STORAGE_CHANGE_EVENT, handleStorageChange);
    const stopOtherTabs = subscribeOfflineChangesFromOtherTabs(() => { void loadTopics(true); });
    return () => {
      readId.current += 1;
      stopOtherTabs();
      window.removeEventListener(OFFLINE_STORAGE_CHANGE_EVENT, handleStorageChange);
      window.removeEventListener('online', syncConnection);
      window.removeEventListener('offline', syncConnection);
    };
  }, []);

  useEffect(() => {
    const lessonSlug = displacedLessonSlug.current;
    displacedLessonSlug.current = null;
    const displaced = displacedHelpHref.current;
    const active = document.activeElement;
    if (lessonSlug && (active === document.body || active === document.documentElement)) {
      const card = document.getElementById(savedLessonFragment(lessonSlug))?.closest('article');
      const reader = card?.querySelector<HTMLAnchorElement>('a[data-saved-lesson-read]');
      (reader ?? (isOnline ? savedHeading.current : connectionStatus.current))?.focus();
    }
    const missingCopyHref = displacedMissingCopyHref.current;
    if (missingCopyHref) {
      if (!isOnline) {
        if (active === document.body || active === document.documentElement) missingCopyNotice.current?.focus();
        else displacedMissingCopyHref.current = null;
      } else {
        displacedMissingCopyHref.current = null;
        if (active === missingCopyNotice.current) {
          Array.from(missingCopyNotice.current?.querySelectorAll('a') ?? [])
            .find(link => link.getAttribute('href') === missingCopyHref)?.focus();
        }
      }
    }
    const noMatchHref = displacedNoMatchHref.current;
    if (noMatchHref) {
      if (!isOnline) {
        if (active === document.body || active === document.documentElement) noMatchNetworkNotice.current?.focus();
        else displacedNoMatchHref.current = null;
      } else {
        displacedNoMatchHref.current = null;
        if (active === noMatchNetworkNotice.current) {
          const destination = Array.from(noMatchPanel.current?.querySelectorAll<HTMLAnchorElement>('a[data-saved-no-match-online]') ?? [])
            .find(link => link.getAttribute('href') === noMatchHref);
          destination?.focus();
        }
      }
    }
    const emptyHref = displacedEmptyHref.current;
    if (emptyHref) {
      if (!isOnline) {
        if (active === document.body || active === document.documentElement) {
          (emptyNetworkNotice.current ?? savedHeading.current)?.focus();
        } else displacedEmptyHref.current = null;
      } else {
        displacedEmptyHref.current = null;
        if (active === emptyNetworkNotice.current) {
          Array.from(emptyActions.current?.querySelectorAll('a') ?? [])
            .find(link => link.getAttribute('href') === emptyHref)?.focus();
        }
      }
    }
    if (!displaced) return;
    if (!isOnline) {
      if (active === document.body || active === document.documentElement) connectionStatus.current?.focus();
      else displacedHelpHref.current = null;
      return;
    }
    displacedHelpHref.current = null;
    // Reconnection only restores the link if the learner stayed on the status.
    if (active === connectionStatus.current) {
      Array.from(connectionHelp.current?.querySelectorAll('a') ?? [])
        .find(link => link.getAttribute('href') === displaced)?.focus();
    }
  }, [isOnline]);

  useEffect(() => {
    const readFragment = () => {
      handledFragment.current = null;
      setLinkedLesson(readSavedLessonFragment(window.location.hash));
    };
    readFragment();
    window.addEventListener('hashchange', readFragment);
    return () => window.removeEventListener('hashchange', readFragment);
  }, []);

  useEffect(() => {
    if (!linkedLesson || loading || handledFragment.current === linkedLesson) return;
    const frame = window.requestAnimationFrame(() => {
      if (readSavedLessonFragment(window.location.hash) !== linkedLesson) return;
      const target = document.getElementById(savedLessonFragment(linkedLesson))
        ?? (missingLinkedCopy ? missingCopyNotice.current : null);
      if (!target) return;
      handledFragment.current = linkedLesson;
      if (document.activeElement !== document.body && document.activeElement !== target) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [linkedLesson, loading, missingLinkedCopy, searchTerm]);

  useEffect(() => {
    if (loading || !actionFocusTargets.current) return;
    const targets = actionFocusTargets.current;
    actionFocusTargets.current = null;
    if (document.activeElement !== document.body) return;
    const nextHeading = targets.map(slug => document.getElementById(savedLessonFragment(slug))).find(Boolean);
    (nextHeading ?? (savedTopics.length === 0 && !searchTerm ? savedHeading.current : searchInput.current) ?? savedHeading.current)?.focus();
  }, [loading, savedTopics]);

  useEffect(() => {
    if (loading || !recoverRetryFocus.current) return;
    recoverRetryFocus.current = false;
    if (document.activeElement === document.body) (searchInput.current ?? savedHeading.current)?.focus();
  }, [loading, savedTopics]);

  const currentRemoveCandidate = removeCandidate
    && readableMatches.find(item => item.slug === removeCandidate.slug && item.bundleId === removeCandidate.bundleId
      && item.savedAt === removeCandidate.savedAt && item.contentVersion === removeCandidate.contentVersion);

  function openRemoveDialog(item: SavedTopicMetadata, trigger: HTMLButtonElement) {
    const dialog = removeDialog.current;
    if (!dialog || dialog.open || removeInFlight.current || clearInFlight.current) return;
    if (typeof dialog.showModal !== 'function') {
      showToast('تعذّر فتح نافذة تأكيد إزالة النسخة في هذا المتصفح.', 'error');
      return;
    }
    setRemoveCandidate(item);
    setRemoveFailed(false);
    setRemovePreflightRefused(null);
    removeAfter.current = null;
    removeOpener.current = trigger;
    dialog.showModal();
    removeCancel.current?.focus();
  }

  function restoreRemoveFocus() {
    const opener = removeOpener.current;
    const targets = removeAfter.current;
    removeOpener.current = null;
    removeAfter.current = null;
    window.requestAnimationFrame(() => {
      if (removeDialog.current?.open) return;
      const active = document.activeElement;
      if (active !== document.body && active !== opener && !removeDialog.current?.contains(active)) return;
      const nextHeading = targets?.map(slug => document.getElementById(savedLessonFragment(slug))).find(Boolean);
      (nextHeading ?? (!targets && opener?.isConnected ? opener : null) ?? (targets?.length === 0 && !searchTerm ? savedHeading.current : searchInput.current) ?? savedHeading.current)?.focus();
    });
  }

  async function confirmRemove() {
    if (!removeDialog.current?.open || !currentRemoveCandidate || removeInFlight.current || loading || removePreflightRefused) return;
    const { slug, title } = currentRemoveCandidate;
    removeInFlight.current = true;
    setRemoving(true);
    setRemoveFailed(false);
    const index = matchedTopics.findIndex(item => item.slug === slug);
    const next = [
      ...matchedTopics.slice(index + 1).map(item => item.slug),
      ...matchedTopics.slice(0, index).reverse().map(item => item.slug),
    ];
    try {
      // The displayed card may be stale when a storage notification was
      // missed. Re-read WITHOUT repair or deletion at confirmation time.
      // This is a sequential preflight, not an atomic cross-tab purge lock.
      const fresh = await readSavedTopicsOffline({ repairCopies: false });
      const actual = fresh.topics.find(item => item.slug === slug);
      const verified = fresh.status === 'ready' && !fresh.unverifiedSlugs.includes(slug);
      if (!verified || !actual || actual.bundleId !== currentRemoveCandidate.bundleId ||
          actual.savedAt !== currentRemoveCandidate.savedAt || actual.contentVersion !== currentRemoveCandidate.contentVersion) {
        setRemovePreflightRefused(verified ? 'changed' : 'unverified');
        await loadTopics(true);
        removeCancel.current?.focus();
        return;
      }
      const result = await removeTopicOffline(slug);
      await loadTopics();
      if (!result.success) {
        setRemoveFailed(true);
        removeCancel.current?.focus();
        return;
      }
      removeAfter.current = next;
      removeDialog.current?.close();
      showToast(`تمت إزالة "${title}" من التخزين بدون إنترنت`);
    } catch {
      setRemoveFailed(true);
      removeCancel.current?.focus();
    } finally {
      removeInFlight.current = false;
      setRemoving(false);
    }
  }

  const handleRollback = async (slug: string, targetBundleId: string, title: string, trigger: HTMLButtonElement) => {
    if (inFlightRollbacks.current.has(slug)) return;
    inFlightRollbacks.current.add(slug);
    try {
      const res = await rollbackTopicOffline(slug, targetBundleId);
      if (res.success) {
        if (document.activeElement === trigger || (!trigger.isConnected && document.activeElement === document.body)) {
          actionFocusTargets.current = [slug];
        }
        showToast(`تمت استعادة النسخة السابقة لموضوع "${title}"`);
        await loadTopics();
      } else {
        if (document.activeElement === trigger || (!trigger.isConnected && document.activeElement === document.body)) {
          (document.getElementById(savedLessonFragment(slug)) ?? searchInput.current ?? savedHeading.current)?.focus();
        }
        showToast(res.reason === 'target-unavailable'
          ? 'النسخة السابقة ما عادت متاحة للاستعادة. إذا ظلّ رابط «قراءة الدرس» ظاهر، افتح النسخة اللي ما زالت متاحة.'
          : 'تعذّر تأكيد الاستعادة. راجع إصدار النسخة الظاهر على بطاقة الدرس بعد إعادة الفحص.', 'error');
        await loadTopics(true);
      }
    } finally {
      inFlightRollbacks.current.delete(slug);
    }
  };

  useEffect(() => {
    if (clearFailed && clearDialog.current?.open) clearCancel.current?.focus();
  }, [clearFailed]);

  function openClearDialog() {
    const dialog = clearDialog.current;
    if (!dialog || dialog.open || clearInFlight.current) return;
    if (typeof dialog.showModal !== 'function') {
      showToast('تعذّر فتح نافذة تأكيد الإفراغ في هذا المتصفح.', 'error');
      return;
    }
    setClearFailed(false);
    clearedSuccessfully.current = false;
    dialog.showModal();
    clearCancel.current?.focus();
  }

  async function handleClearAll() {
    if (!clearDialog.current?.open || clearInFlight.current || loading || readStatus !== 'ready' || !savedTopics.length) return;
    clearInFlight.current = true;
    setClearing(true);
    setClearFailed(false);
    try {
      const result = await clearAllOfflineSavedTopics();
      await loadTopics();
      if (!result.success) {
        setClearFailed(true);
        return;
      }
      clearedSuccessfully.current = true;
      clearDialog.current?.close();
      showToast(`تم إفراغ ${result.clearedCount} موضوعاً من التخزين المحلي`);
    } finally {
      clearInFlight.current = false;
      setClearing(false);
    }
  }

  return (
    <div className="saved-page-surface mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-[var(--text-muted)] flex flex-wrap items-center gap-2" aria-label="مسار الصفحة">
        <Link href="/" className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-1 font-medium underline underline-offset-4 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الرئيسية</Link>
        <span className="opacity-40" aria-hidden="true">/</span>
        <span className="text-[var(--text-main)] font-semibold" aria-current="page">المحتوى المحفوظ بدون إنترنت</span>
      </nav>

      {/* Header */}
      <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>مطالعة أوفلاين (PWA)</span>
              </span>
              {storageEstimate && (
                <span className="rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 font-mono">
                  المستخدم: ~{storageEstimate.usedMb} ميغابايت
                </span>
              )}
            </div>
            <h1 ref={savedHeading} tabIndex={-1} className="text-2xl sm:text-4xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">
              المواضيع المحفوظة بدون إنترنت
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] max-w-2xl">
              افتح نسخة الدرس من نفس الجهاز ونفس ملف المتصفح (البروفايل) اللي حفظت منه. النسخة ما بتنتقل لملف ثاني أو لنافذة خفية.
            </p>
            <a href={`#${SAVED_LIBRARY_ID}`} onClick={jumpToSavedPanel} className="mt-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              انتقل لقائمة الدروس المحفوظة
            </a>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
              إذا الدرس فيه مخططات محفوظة، بتقدر تشوف معايناتها وتقرأ كودها من النسخة المحلية. الاختبار المتضمّن في النسخة بيفتح بدون نت كمان. الفيديوهات والمحرّرات الخارجية تحتاج اتصالًا.
            </p>
            <p className="mt-2 max-w-2xl text-xs leading-6 text-[var(--text-muted)]">محاضرات الإنتاج 14–20 سلسلة منفصلة عن حفظ المواضيع. إذا نزّلت حزمة مواد المسار سابقًا، فيها ملفات التدريب الإضافية وقوالب المحاضرات، مش المحاضرات التفاعلية نفسها. افتحها من المجلد بعد فك الضغط.</p>
            <p id="saved-reading-destination" className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
              عند الاتصال، القراءة ممكن تفتح نسخة الموقع. بدون نت، بتفتح النسخة المحفوظة في هذا المتصفح. فتح الدرس لحاله ما بيحدّث النسخة المحفوظة.
            </p>
            <details className="mt-2 max-w-2xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm text-[var(--text-muted)]">
              <summary id={SAVED_OFFLINE_GUIDE_ID} className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2.5 font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">كيف أجرّب الدرس بدون نت من هون؟</summary>
              <ol className="list-decimal space-y-2 pb-3 ps-5 leading-6">
                <li>بعد تأكيد الحفظ، افصل الاتصال وقت ما بناسبك. من نفس ملف المتصفح، افتح المحفوظات من جديد واضغط «قراءة الدرس». تبويب كان مفتوح من قبل ما بكفّي.</li>
                <li>افتح الشي اللي رح تحتاجه: القسم، كود المخطط أو سؤال من الاختبار المحفوظ. إذا ظهر المخطط بس ما فتحت الكود، سجّل إن المعاينة فتحت والكود لسه ما جرّبته.</li>
                <li>إذا النسخة ما فتحت، ارجع للاتصال وأعد فحصها من نفس ملف المتصفح. ما في داعي تحذف بيانات المتصفح عشان تتأكد. الفيديو والمحرّر الخارجي بيضلّوا بحاجة لاتصال.</li>
              </ol>
              <a href={`#${SAVED_LIBRARY_ID}`} onClick={jumpToSavedPanel} className="mb-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لقائمة المحفوظات</a>
            </details>
            <details className="mt-2 max-w-2xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm text-[var(--text-muted)]">
              <summary id={SAVED_VERSION_GUIDE_ID} className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2.5 font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو الفرق بين الإصدار المحفوظ وإصدار الفهرس؟</summary>
              <dl className="space-y-2 pb-3 leading-6">
                <div><dt className="font-bold text-[var(--text-main)]">الإصدار المحفوظ</dt><dd>رقم النسخة اللي بتقرأها بدون نت من هذا المتصفح. فتح الدرس ما بيستبدلها.</dd></div>
                <div><dt className="font-bold text-[var(--text-main)]">إصدار الفهرس المفتوح</dt><dd>رقم من الفهرس اللي فتحته، مش فحص مباشر لآخر نسخة على الموقع. ممكن يكون الفهرس نفسه أقدم من النسخة اللي حفظتها.</dd></div>
                <div><dt className="font-bold text-[var(--text-main)]">إذا اختلف الرقم أو ما ظهر</dt><dd>إذا الفهرس بيعرض رقم أعلى، بتقدر تكمّل بالنسخة المحفوظة أو تختار تحديثها وأنت متصل. إذا رقم الفهرس أقل أو مش معروف، ما في داعي تحذف نسختك عشان المقارنة.</dd></div>
              </dl>
              <p className="pb-3 leading-6"><strong>مثال لو انقطع التحديث:</strong> كان المحفوظ <bdi dir="ltr">3</bdi> والفهرس يعرض <bdi dir="ltr">4</bdi>. إذا ما شفت تأكيد الحفظ، ارجع لبطاقة الدرس وشوف شو بتعرض كإصدار محفوظ. لو البطاقة لسه بتعرض <bdi dir="ltr">3</bdi> كنسخة جاهزة، هاي النسخة اللي بتقدر تفتحها بدون نت؛ ظهور <bdi dir="ltr">4</bdi> بالفهرس مش تأكيد إنها انحفظت. ما تحذف النسخة الجاهزة عشان تتحقّق.</p>
              {versionGuideCard && <a href={`#${savedVersionHelpLinkId(versionGuideCard.slug)}`} onClick={jumpToSavedPanel} className="mb-2 inline-flex min-h-[44px] max-w-full items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                ارجع لنفس بطاقة الدرس<span className="sr-only">: {versionGuideCard.title}</span>
              </a>}
              <a href={`#${SAVED_LIBRARY_ID}`} onClick={jumpToSavedPanel} className="mb-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لبطاقات الدروس وقارن الإصدار</a>
            </details>
            <details className="mt-2 max-w-2xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm text-[var(--text-muted)]">
              <summary id={SAVED_READING_PLACE_GUIDE_ID} className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2.5 font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ليش أحيانًا ما بيظهر «تابع من»؟</summary>
              <p className="leading-6">الاختصار بيظهر لما تكون حافظ موضع قراءة، ونقدر نتأكّد إن القسم موجود في النسخة اللي بتفتحها. عند الاتصال ممكن يختفي إذا إصدار الموقع مختلف عن المحفوظ. غياب الاختصار لحاله ما يعني إن الموضع انمسح. بتقدر تختار «قراءة الدرس» وتلاقي القسم من فهرسه.</p>
              <p className="mt-2 pb-3 leading-6">لتغيّر الموضع، افتح الدرس، اختَر قسمًا واضغط «احفظ الموضع». الاختيار بدون حفظ ما بيغيّر الرابط. إذا حفظته من تبويب ثاني في نفس ملف المتصفح، الاختصار هون بيتحدّث بدون ما يمسح بحثك.</p>
              <a href={`#${SAVED_LIBRARY_ID}`} onClick={jumpToSavedPanel} className="mb-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لقائمة الدروس بعد شرح موضع القراءة</a>
            </details>
            <div ref={connectionStatus} tabIndex={-1} role="status" aria-label="حالة الاتصال للمساعدة" className="mt-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              {!isOnline && <p className="text-sm leading-6 text-[var(--text-muted)]">المتصفح حالياً بدون اتصال. بتقدر تقرأ النسخ اللي ظهرت كمحفوظة؛ صفحات المساعدة وحفظ درس جديد أو تحديث نسخته تحتاج اتصالًا.</p>}
            </div>
            {isOnline && <nav ref={connectionHelp} aria-label="مساعدة الحفظ عند الاتصال">
            <Link href="/faq#faq-question-offline-recovery" prefetch={false} className="mt-2 inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              شو أعمل لو ما زبط الحفظ؟
            </Link>
            <Link href="/faq#faq-question-offline-preflight" prefetch={false} className="mt-2 ms-3 inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              كيف أتأكد من النسخة قبل ما أفصل النت؟
            </Link>
            <div className="mt-2 max-w-2xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 pb-2">
              <Link href={`/dashboard#${COURSE_MATERIALS_DOWNLOAD_ID}`} prefetch={false} aria-describedby="saved-share-materials-scope"
                className="inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                افتح خيار حزمة مواد الدورة للمشاركة
              </Link>
              <p id="saved-share-materials-scope" className="text-xs leading-6 text-[var(--text-muted)]">رابط النسخة المحفوظة هون ما بينقلها لزميلك. الحزمة بتضم مواد الدورة بدون سجلاتك أو تخصيصاتك، ومش نسخة من قائمة محفوظاتك. فتح الخيار ما ببلّش التنزيل.</p>
            </div>
            </nav>}
          </div>

          {readStatus === 'ready' && !loading && savedTopics.length > 0 && (
            <button
              type="button"
              ref={clearButton}
              onClick={openClearDialog}
              onKeyDown={ignoreRepeatedDialogEnter}
              aria-haspopup="dialog"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>إفراغ كل المحفوظات</span>
            </button>
          )}
        </div>

        {/* Learner record protection guarantee callout */}
        <div className="mt-6 rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 text-xs sm:text-sm leading-6 text-blue-950 dark:text-blue-200">
          <strong className="font-bold">حماية سجلاتك التعليمية: </strong>
          <span>
            إضافة الدرس إلى المفضلة ما بتحفظ نسخة بدون إنترنت. وإزالة النسخة المحلية ما بتحذف المفضلة أو سجل القراءة أو اختيارات قائمة التحقق.
          </span>
        </div>
      </header>

      <dialog
        ref={clearDialog}
        onKeyDownCapture={ignoreRepeatedDialogEnter}
        aria-labelledby="clear-offline-title"
        aria-describedby="clear-offline-scope"
        onCancel={(event) => { if (clearInFlight.current) event.preventDefault(); }}
        onClose={() => window.requestAnimationFrame(() => {
          if (clearDialog.current?.open) return;
          (clearedSuccessfully.current ? savedHeading.current : clearButton.current ?? savedHeading.current)?.focus();
        })}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 text-[var(--text-main)] shadow-xl backdrop:bg-black/60 sm:p-6"
      >
        <div tabIndex={0} role="region" aria-label="تفاصيل الإفراغ" className="saved-dialog-body focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]">
          <h2 id="clear-offline-title" className="text-lg font-black">إفراغ كل الدروس المحفوظة بدون إنترنت؟</h2>
          <div id="clear-offline-scope" className="mt-2 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
            <p>ينحذف من هذا المتصفح كل نسخ الدروس اللي حفظتها للقراءة بدون نت، حتى النسخ اللي مش ظاهرة بسبب البحث.</p>
            <p>المفضلة وسجل القراءة وإجاباتك واختياراتك تبقى كما هي.</p>
          </div>
          {readStatus === 'ready' && !loading && !clearing && <p className="mt-2 text-sm font-bold">عدد الدروس المحفوظة: {savedTopics.length}</p>}
          {clearing && <p role="status" className="mt-2 text-sm">جاري إفراغ النسخ من هذا المتصفح…</p>}
          {clearFailed && <p role="alert" className="mt-2 rounded-lg border border-rose-400 p-2 text-sm">تعذّر إكمال الإفراغ. راجع المحفوظات لمعرفة النسخ المتبقية.</p>}
        </div>
        <div className="saved-dialog-actions mt-4 flex flex-wrap gap-2">
          <button ref={clearCancel} type="button" aria-disabled={clearing} onClick={() => { if (!clearInFlight.current) clearDialog.current?.close(); }} className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">إلغاء</button>
          <button type="button" aria-disabled={clearing || loading || readStatus !== 'ready' || savedTopics.length === 0} onClick={handleClearAll} className="min-h-[44px] rounded-lg bg-rose-700 px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">إفراغ النسخ فقط</button>
        </div>
      </dialog>

      <dialog ref={removeDialog} aria-labelledby="remove-saved-title" aria-describedby="remove-saved-scope"
        onKeyDownCapture={ignoreRepeatedDialogEnter}
        onCancel={event => { if (removeInFlight.current) event.preventDefault(); }}
        onClose={restoreRemoveFocus}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 text-[var(--text-main)] shadow-xl backdrop:bg-black/60 sm:p-6">
        <div tabIndex={0} role="region" aria-label="تفاصيل إزالة النسخة" className="saved-dialog-body focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]">
          <h2 id="remove-saved-title" className="text-lg font-black">إزالة النسخة المحفوظة لهذا الدرس؟</h2>
          <div id="remove-saved-scope" className="mt-2 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
            <p className="font-bold [overflow-wrap:anywhere]">{removeCandidate?.title}</p>
            <p>بتنحذف كل النسخ المحلية لهذا الدرس من هذا المتصفح، بما فيها أي نسخة سابقة كانت متاحة للاستعادة. نسخة الموقع مش جزء من الحذف.</p>
            <p>المفضلة وموضع القراءة وإجاباتك ما بتنحذف. لقراءته بدون نت مرة ثانية، احفظه وأنت متصل.</p>
          </div>
          {removing && <p role="status" className="mt-2 text-sm">جارٍ التحقق من النسخة ثم إزالتها…</p>}
          {removeFailed && <p role="alert" className="mt-2 text-sm">لم تتأكد إزالة النسخة. راجع القائمة بعد إغلاق النافذة.</p>}
          {removePreflightRefused && <p role="alert" className="mt-2 text-sm">{removePreflightRefused === 'changed'
            ? 'تغيّرت النسخة التي كنت تراجعها قبل بدء الإزالة.'
            : 'لم نتمكّن من تأكيد النسخة الحالية قبل الإزالة.'} لم نبدأ الحذف. ألغِ وراجع القائمة وافتح تأكيدًا جديدًا.</p>}
          {!currentRemoveCandidate && !removing && !removeFailed && !removePreflightRefused && <p className="mt-2 text-sm">تغيّرت حالة النسخة. ألغِ وراجع بطاقة الدرس قبل إعادة المحاولة.</p>}
        </div>
        <div className="saved-dialog-actions mt-4 flex flex-wrap gap-2">
          <button ref={removeCancel} type="button" aria-disabled={removing} onClick={() => { if (!removeInFlight.current) removeDialog.current?.close(); }} className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">إلغاء</button>
          <button type="button" aria-disabled={removing || loading || !currentRemoveCandidate || Boolean(removePreflightRefused)} onClick={() => void confirmRemove()} className="min-h-[44px] rounded-lg bg-rose-700 px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">إزالة نسخة هذا الدرس</button>
        </div>
      </dialog>

      {/* Main List */}
      <section id={SAVED_LIBRARY_ID} tabIndex={-1} className="mt-8 scroll-mt-28 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" aria-label="المحفوظات المحلية" aria-busy={localCheckStarted && loading}
        onKeyDownCapture={event => {
          if (event.key !== 'Enter' || !event.repeat || event.nativeEvent.isComposing
            || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const target = event.target;
          // Search Enter only moves focus. A held key must not click its destination.
          if (target === searchInput.current || target === searchRetry.current || target === noMatchReset.current
            || (target instanceof HTMLElement && target.closest('a[data-saved-lesson-read], a[data-saved-offline-lab-slug], button[data-saved-training-download], a[data-saved-production-guide-link], a[data-saved-shared-guide-link], a[data-saved-rubric-guide-link], button[data-saved-rubric-name-search], a[data-saved-training-guide-link], button[data-saved-training-name-search]'))) {
            event.preventDefault();
          }
        }}>
        {missingLinkedCopy && linkedLesson && (
          <div ref={missingCopyNotice} tabIndex={-1} role="region" aria-labelledby="saved-missing-copy-title" aria-describedby={linkedCatalogTopic ? "saved-missing-copy-notice saved-missing-copy-catalog" : "saved-missing-copy-notice"}
            className="mb-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7 text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <h2 id="saved-missing-copy-title" className="font-black text-[var(--text-main)]">النسخة المطلوبة مش موجودة هون</h2>
            <p id="saved-missing-copy-notice">ما في نسخة محفوظة تطابق هذا الرابط في ملف المتصفح الحالي. إذا حفظته في ملف ثاني أو على جهاز آخر، ارجع للمكان اللي حفظت منه. الرابط بحدّ ذاته ما بينقل النسخة.</p>
            {linkedCatalogTopic && <p id="saved-missing-copy-catalog" className="mt-1">
              عنوان الدرس حسب الفهرس المفتوح: <bdi dir="auto" className="font-bold">{linkedCatalogTopic.title}</bdi>. ظهور العنوان ما يعني إن في نسخة محفوظة هون.
            </p>}
            {!isOnline && <p role="status" className="mt-1 text-xs">أنت بدون اتصال. إذا بدك تفتح الدرس من الموقع أو تحفظه هون، ارجع للاتصال أولًا.</p>}
            {isOnline && linkedCatalogTopic && <>
              <Link href={`/learn/${linkedLesson}`} prefetch={false} aria-describedby="saved-missing-copy-help"
                className="mt-2 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                افتح نفس الدرس على الموقع
              </Link>
              <p id="saved-missing-copy-help" className="mt-1 text-xs">للقراءة من الموقع فقط. إذا بدك نسخة بدون نت، احفظها من داخل الدرس وانتظر تأكيد الحفظ.</p>
              <a href={`/learn/${encodeURIComponent(linkedLesson)}#${READER_ANCHORS.saveTools}`} aria-describedby="saved-missing-save-help"
                className="mt-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                افتح أدوات حفظ نفس الدرس
              </a>
              <p id="saved-missing-save-help" className="mt-1 text-xs">هذا الرابط بيوصلك لزر الحفظ، وما بحفظ الدرس تلقائيًا.</p>
            </>}
          </div>
        )}
        {canSaveOffline !== false && readStatus !== 'ready' && (
          <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
            <h2 className="font-black">{readStatus === 'unavailable' ? 'تعذّر عرض المحفوظات المحلية' : 'لم نتمكّن من التحقّق من كل المحفوظات'}</h2>
            <p className="mt-1 text-sm leading-7">تعذّر التحقق من بعض بيانات المتصفح الآن. هذا لا يعني أن دروسك اختفت.</p>
            <button type="button" aria-disabled={loading} onClick={(event) => { if (!loading) void loadTopics(false, event.currentTarget); }} className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-current px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:opacity-60">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> أعد فحص المحفوظات
            </button>
          </div>
        )}
        {showSearch && (
          <div role="search" aria-label="المحفوظات" className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
            <label htmlFor="saved-lesson-search" className="text-sm font-bold text-[var(--text-main)]">ابحث في الدروس المحفوظة</label>
            <div className="mt-2 flex flex-wrap gap-2">
              <div className="flex min-w-0 flex-1 basis-48 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 focus-within:outline-2 focus-within:outline-offset-2">
                <Search className="pointer-events-none h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                <input
                  ref={searchInput}
                  id="saved-lesson-search"
                  type="search"
                  dir="auto"
                  autoComplete="off"
                  aria-describedby="saved-lesson-search-help"
                  aria-keyshortcuts="Enter Escape"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                    if (event.key === 'Escape' && query) {
                      event.preventDefault();
                      clearSearch();
                    } else if (event.key === 'Enter' && searchTerm && !loading) {
                      const firstReadable = readableMatches[0];
                      const card = firstReadable && document.getElementById(savedLessonFragment(firstReadable.slug))?.closest('article');
                      const read = card?.querySelector<HTMLAnchorElement>('a[data-saved-lesson-read]');
                      const exampleShortcut = exampleSearch ? card?.querySelector<HTMLAnchorElement>('a[' + savedReadingAttribute(isOnline ? 'online-example' : 'example') + ']') : null;
                      const fileShortcut = queryFilename && !isOnline ? card?.querySelector<HTMLAnchorElement>('a[data-saved-offline-lab-slug]') : null;
                      // A partial scan is not a verified no-match. Offer the
                      // existing read-only recheck first, but don't activate it.
                      const cachedDownload = queryFilename ? card?.querySelector<HTMLButtonElement>('button[data-saved-training-download]') : null;
                      const productionLink = noMatchPanel.current?.querySelector<HTMLElement>('a[data-saved-production-guide-link], a[data-saved-shared-guide-link], a[data-saved-rubric-guide-link], button[data-saved-rubric-name-search], a[data-saved-training-guide-link], button[data-saved-training-name-search]');
                      const verifiedCodeAlternative = noMatchPanel.current?.querySelector<HTMLButtonElement>('button[data-saved-verified-code-match]');
                      const exampleLessonRecovery = noMatchPanel.current?.querySelector<HTMLButtonElement>('button[data-saved-example-lesson-search]');
                      const destination = exampleShortcut ?? fileShortcut ?? cachedDownload ?? read ?? searchRetry.current ?? exampleLessonRecovery ?? verifiedCodeAlternative ?? productionLink ?? noMatchReset.current;
                      if (!destination) return;
                      event.preventDefault();
                      destination.focus({ preventScroll: true });
                      destination.scrollIntoView({ block: 'center', behavior: 'instant' });
                    }
                  }}
                  placeholder="العنوان، رقم الدرس، اسم الملف"
                  className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm text-[var(--text-main)] outline-none"
                />
              </div>
              <button
                type="button"
                onClick={clearSearch}
                hidden={!query}
                className="min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                مسح البحث
              </button>
            </div>
            {savedTopics.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">
              <label htmlFor="saved-lesson-order" className="text-sm font-bold text-[var(--text-main)]">رتّب الدروس</label>
              <select id="saved-lesson-order" value={order} onChange={event => setOrder(event.currentTarget.value === 'course' ? 'course' : 'recent')}
                aria-describedby="saved-lesson-order-help"
                className="min-h-[44px] min-w-0 max-w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2">
                <option value="recent">الأحدث حفظًا</option>
                <option value="course">حسب تسلسل الدورة</option>
              </select>
              <p id="saved-lesson-order-help" className="basis-full text-xs leading-5 text-[var(--text-muted)]">«الأحدث حفظًا» حسب وقت حفظ النسخة، مش وقت آخر قراءة أو رقم إصدارها. الوقت بتوقيت هذا الجهاز. الترتيب للعرض بس وما بيغيّر النسخ.</p>
            </div>}
            <p id="saved-lesson-search-help" className="mt-2 text-xs leading-5 text-[var(--text-muted)]">
              ابحث باسم ملف التدريب أو ورقة دليل التقييم (Markdown أو HTML للطباعة) الكامل الموجود في النسخة المحفوظة، أو الصق رابط قسم عام من نفس الموقع. رابط القسم يطابق عنوانًا موجودًا فعلًا في فهرس النسخة المحفوظة وتفتحه مباشرةً بدون اتصال. اختصار المثال من فهرس الشرح يملأ البحث بعنوان عام ولا ينقل نسخة أو يفتح الدرس تلقائيًا. للبحث بكلمات من عناوين الأمثلة المحفوظة اكتب <bdi dir="auto">مثال: مختبر</bdi>؛ لا يبحث داخل نص الكود. لاسترجاع شرح بالاسم المكتوب في رأس الكود اكتب <bdi dir="ltr">code: read_revalidation_lab.mjs</bdi> أو جزء من الاسم البسيط من أربعة أحرف على الأقل بعد «كود:»، مثل <bdi dir="auto">كود: read_revalidation_lab</bdi>. المسار التدريبي يظل مطابقًا بالكامل. هذا يبحث رؤوس الكود المطابقة في النسخة، مش رابط تنزيل. البحث باسم ملف التدريب بدون بادئة يفحص روابط التنزيل، مش فهرس الموقع. للنسخ الحديثة، يمكنك طلب تنزيل الملف مباشرة من المحفوظات حتى مع اتصال. <bdi dir="ltr">Enter</bdi> بينقلك لأول نتيجة جاهزة. إذا ما في نتيجة جاهزة، بينقلك لإعادة الفحص أو مسح البحث بدون ما يشغّل الزر. اضغط مرة جديدة عشان تفتح النتيجة أو تشغّل الزر. و<bdi dir="ltr">Escape</bdi> بمسح البحث فقط. إذا فتحت درسًا أو أدوات حفظه أو فهرس الدورة من البحث، زر الرجوع في نفس التبويب بيرجعك لنفس البحث والترتيب إذا المتصفح حفظهم. وإذا فتحت «قراءة الدرس»، بترجع لنفس الزر إذا لسه موجود.
            </p>
            {savedTopics.length === 0 && readStatus === 'ready' && !loading && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">حتى لو القائمة فاضية، ابحث باسم ملف معروف أو رقم موضوع لتشوف إرشادات الوصول له. نتيجة من الفهرس مش نسخة محفوظة.</p>}
            <p role="status" className="mt-2 text-sm text-[var(--text-muted)]">
              {!loading && <>
                {`المعروض: ${matchedTopics.length} من ${savedTopics.length}${readStatus !== 'ready' ? ' · القائمة غير مكتملة' : ''}`}
                {(exampleTitleTerms !== null || exampleCodeQuery !== null) && <span className="mt-1 block leading-6">عناوين مطابقة من النسخ المتحقق منها: <bdi dir="ltr">{readableMatches.reduce((count,item) => count + matchingExamples(item.slug).length, 0)}</bdi>.</span>}
                {searchTerm && readableMatches.length < matchedTopics.length &&
                  <span className="mt-1 block leading-6">{readableMatches.length === 0
                    ? 'في عناوين مطابقة من آخر بيانات محفوظة، بس ما في منها نسخة جاهزة للقراءة. أعد الفحص بدون مسح البحث؛ هذا مش دليل إن النسخ انحذفت.'
                    : `الجاهز للقراءة من النتائج: ${readableMatches.length} من ${matchedTopics.length}.`}</span>}
              </>}
            </p>
            {searchTerm && readStatus !== 'ready' && (
              <div className="mt-2">
                <button
                  ref={searchRetry}
                  data-saved-search-retry=""
                  type="button"
                  aria-describedby="saved-search-retry-help"
                  aria-disabled={loading}
                  onClick={(event) => { if (!loading) void loadTopics(false, event.currentTarget); }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-color)] px-3 text-start text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60"
                >
                  <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" /> أعد الفحص بدون مسح البحث
                </button>
                <p id="saved-search-retry-help" className="mt-1 text-xs leading-5 text-[var(--text-muted)]">يفحص النسخ في هذا المتصفح من جديد، وبيترك عبارة البحث والترتيب مثل ما هم.</p>
              </div>
            )}
          </div>
        )}
        <a href={`#${SAVED_OFFLINE_GUIDE_ID}`} onClick={jumpToSavedPanel} className="mb-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح دليل تجربة الدرس بدون نت</a>
        <a href={`#${SAVED_VERSION_GUIDE_ID}`} onClick={event => openVersionGuide(event, null)} className="mb-3 ms-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح شرح أرقام الإصدار</a>
        <a href={`#${SAVED_READING_PLACE_GUIDE_ID}`} onClick={jumpToSavedPanel} className="mb-3 ms-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ليش رابط «تابع من» مش ظاهر؟</a>
        {!localCheckStarted ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
            <h2 className="font-black text-[var(--text-main)]">فحص المحفوظات ما بلّش بعد</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">عرض القائمة يحتاج JavaScript. إذا بقيت هذه الرسالة، فعّل JavaScript أو جرّب إعادة تحميل الصفحة من نفس ملف المتصفح. عدم عرض القائمة ما يعني إن النسخ انحذفت.</p>
            <a href="/learn" className="mt-3 inline-flex min-h-[44px] items-center rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح فهرس الدروس عند الاتصال</a>
          </div>
        ) : loading ? (
          <div role="status" className="py-16 text-center text-sm font-bold text-[var(--text-muted)] flex items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[var(--brand-primary)]" />
            <span>جاري التحقق من التخزين المحلي...</span>
          </div>
        ) : savedTopics.length === 0 && readStatus !== 'ready' && canSaveOffline !== false && !searchingEmptyLibrary ? null : savedTopics.length === 0 && !searchingEmptyLibrary ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-8 sm:p-12 text-center">
            <HardDrive className="mx-auto h-12 w-12 text-[var(--text-muted)] opacity-50" />
            {canSaveOffline === false ? (
              <>
                <h2 className="mt-4 text-lg font-bold text-[var(--text-main)]">الحفظ غير متاح في هذا المتصفح</h2>
                <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">تقدر تقرأ الدروس أثناء الاتصال بالإنترنت، أو تستخدم متصفحًا يدعم الحفظ المحلي.</p>
              </>
            ) : (
              <>
                <h2 className="mt-4 text-lg font-bold text-[var(--text-main)]">لا توجد مواضيع محفوظة حالياً</h2>
                <p id="saved-first-lesson-help" className="mt-2 text-sm leading-7 text-[var(--text-muted)] max-w-md mx-auto">
                  افتح درسًا وأنت متصل، واضغط <strong>حفظ للمطالعة بدون إنترنت</strong>، وانتظر تأكيد اكتمال الحفظ. بعدها ارجع له من هون. الرابط تحت بيوصلك لأدوات الحفظ، وما بحفظ الدرس لحاله.
                </p>
              </>
            )}
            <p ref={emptyNetworkNotice} tabIndex={-1} className="mt-4 rounded-md text-sm text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              {isOnline ? 'إذا كنت بدون إنترنت، أعد الاتصال أولًا حتى تفتح درسًا جديدًا.' : 'أنت بدون اتصال. أعد الاتصال أولًا لاختيار درس جديد من الفهرس.'}
            </p>
            {isOnline && (
              // Load a fresh lesson document so retained assets from this route
              // cannot be mistaken for assets of the lesson being saved.
              <div ref={emptyActions} className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href={canSaveOffline ? "/learn/project-idea-mvp#" + READER_ANCHORS.saveTools : "/learn/project-idea-mvp"}
                aria-describedby={canSaveOffline ? "saved-first-lesson-help" : undefined}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--action-bg)] px-4 py-2.5 text-sm font-bold text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span>ابدأ بالموضوع الأول</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a href={CORE_TOPIC_NUMBER_INDEX_PATH} aria-describedby="saved-empty-catalog-help"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                اختَر درسًا آخر من فهرس الأرقام
              </a>
              <a href="/learn/training-files" aria-describedby="saved-empty-catalog-help"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس أسماء ملفات التدريب</a>
              <a href="/learn/rubric-worksheets" aria-describedby="saved-empty-catalog-help" className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس أوراق دليل التقييم</a>
              <p id="saved-empty-catalog-help" className="basis-full text-xs leading-6 text-[var(--text-muted)]">{canSaveOffline
                ? 'إذا بدك درسًا محدّدًا، افتحه من الفهرس واضغط زر الحفظ داخل الدرس. فتح الفهرس أو الدرس ما بحفظه تلقائيًا.'
                : 'الفهرس بيفتح الدروس للقراءة أثناء الاتصال فقط في هذا المتصفح.'}</p>
              </div>
            )}
          </div>
        ) : matchedTopics.length === 0 ? (
          <div ref={noMatchPanel} className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-center">
            <h2 className="font-bold text-[var(--text-main)]">
              {rubricPathQuery || trainingPathQuery ? 'هذا مسار في الحزمة المفكوكة' : catalogTraining ? (readStatus === 'ready' ? 'ما لقينا رابط الملف في المحفوظات' : 'فحص الملف في المحفوظات غير مكتمل') : catalogRubric ? (readStatus === 'ready' ? 'ما لقينا رابط الورقة في المحفوظات' : 'فحص الورقة في المحفوظات غير مكتمل') : readStatus === 'ready' ? 'ما في درس محفوظ مطابق' : 'ما في درس مطابق في القائمة المتاحة'}
            </h2>
            {savedTopics.length === 0 && readStatus === 'ready' && <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">لا توجد مواضيع محفوظة حالياً</p>}
            {readStatus !== 'ready' && <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">القائمة لسه مش مكتملة. عدم ظهور تطابق هون ما بيحسم إن الدرس مش محفوظ. أعد الفحص بنفس عبارة البحث قبل ما تغيّرها.</p>}
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">البحث هون في نسخ هذا المتصفح، مش في فهرس الدورة. مسح البحث ما بحذف أي نسخة.</p>
            {exampleAddress && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">ما لقينا عنوان القسم في نسخة متحقق منها هنا. قد يكون الدرس محفوظًا بإصدار ما فيه هذا العنوان أو يكون فحص النسخ غير مكتمل؛ ابحث باسم الدرس لقراءته، أو راجع فهرس أمثلة الموقع عند الاتصال.</p>}
            {savedExampleLessonRecovery && <div className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-start">
              <p id="saved-example-lesson-recovery-help" className="text-xs leading-6 text-[var(--text-muted)]">الدرس نفسه محفوظ في هذا المتصفح، لكن عنوان القسم المطلوب غير متحقق منه في نسخته. بإمكانك الرجوع لبطاقة الدرس والبحث في شرحه. الزر يغيّر البحث فقط، ما بيفتح الدرس ولا بيعدّل النسخة.</p>
              <button type="button" data-saved-example-lesson-search="" aria-describedby="saved-example-lesson-recovery-help"
                onKeyDown={event=>{if(event.key==='Enter'&&event.repeat)event.preventDefault();}}
                onClick={()=>{setQuery(savedExampleLessonRecovery.slug);searchInput.current?.focus({preventScroll:true});searchInput.current?.scrollIntoView({block:'center',behavior:'instant'});}}
                className="mt-1 inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ابحث عن الدرس المحفوظ نفسه</button>
            </div>}
            {exampleTitleTerms !== null && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">{exampleTitleTerms.length ? 'ما لقينا عنوان مثال مطابق في فهارس النسخ المتحقق منها. ابحث بكلمات أخرى؛ نتائج الموقع الحالي ليست دليلًا على توفرها محليًا.' : 'اكتب كلمة من عنوان المثال بعد مثال:، مثل مثال: مختبر.'}</p>}
            {exampleCodeQuery && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">{exampleCodeQuery.filename ? 'ما لقينا اسم الكود في رأس مثال له عنوان وفهرس متحقق منهما في النسخ المحلية. ممكن تكون النسخة أقدم أو الفحص غير مكتمل؛ لا نستنتج الاسم من الموقع.' : 'اكتب بعد كود: أو code: اسم الملف أو جزءًا من الاسم البسيط (أربعة أحرف على الأقل)، أو المسار التدريبي المحدد بالكامل، بدون مسار جهاز أو رابط.'}</p>}
            {!queryFilename && codeAlternativeName?.includes('/') && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا مسار تدريبي في رأس مثال، مش اسم ملف تنزيل.</p>}
            {queryFilename && !productionMaterial && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">بحث اسم الملف يفحص روابط التنزيل في النسخ المتحقق منها. قد يكون الدرس محفوظًا بإصدار ما فيه هذا الملف؛ ابحث بعنوان الدرس إذا أردت قراءته.</p>}
            {codeAlternativeName && <div className="mt-2">
              {codeAlternativeCount>0 && <p id="saved-verified-code-alternative" className="text-sm font-bold leading-6 text-[var(--text-main)]">لقينا اسم الكود في <bdi dir="ltr">{codeAlternativeCount}</bdi> عنوان من النسخ المتحقق منها محليًا.</p>}
              <button type="button" data-saved-verified-code-match={codeAlternativeCount>0?'':undefined}
                aria-describedby={codeAlternativeCount>0?'saved-verified-code-alternative':undefined}
                onKeyDown={event=>{if(event.key==='Enter'&&event.repeat)event.preventDefault();}}
                onClick={() => { setQuery('code: '+codeAlternativeName); searchInput.current?.focus(); }}
                className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ابحث عنه كاسم في رأس الكود</button>
              {codeAlternativeCount>0 && <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">هذا تطابق في فهرس الشرح المحفوظ، مش ملف تنزيل. افتح البحث عن رؤوس الكود حتى تشوف مكان المثال.</p>}
            </div>}
            <button
              ref={noMatchReset}
              type="button"
              onClick={clearSearch}
              className="mt-3 min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              امسح البحث واعرض القائمة
            </button>
            <button type="button"
              onClick={() => {
                searchInput.current?.focus({ preventScroll: true });
                searchInput.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
              }}
              className="ms-2 mt-3 min-h-[44px] rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              عدّل البحث بدون مسحه
            </button>
            {sharedResource && (
              <aside aria-labelledby="saved-shared-guidance-title" className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-start text-sm leading-7">
                <h3 id="saved-shared-guidance-title" className="font-bold text-[var(--text-main)]">{comparisonResource ? 'مادة مقارنة موديلات من فهرس المواد، مش نتيجة محفوظة' : csvResource ? 'عينة CSV من فهرس المواد، مش نتيجة محفوظة' : caseResource ? 'مسودات دراسة الحالة من فهرس المواد، مش نتيجة محفوظة' : 'قالب عام من فهرس المواد، مش نتيجة محفوظة'}</h3>
                <p>{sharedResource.title}: <bdi className="font-mono [overflow-wrap:anywhere]" dir="ltr">{sharedResource.filename}</bdi>. {comparisonResource ? 'مدخل اصطناعي أو قالب فارغ من دليل المقارنة؛ وجود الاسم لا يعني إن الملف محفوظ في المتصفح.' : csvResource ? 'بيانات اصطناعية للمحاضرة 18؛ وجود الاسم لا يعني إن الملف محفوظ في المتصفح.' : caseResource ? 'مسودات BorrowHub الأصلية؛ وجود الاسم لا يعني إن الملف محفوظ في المتصفح.' : 'هذا القالب للملء اليدوي، ولا يعني إن ملفًا منفصلًا محفوظ في المتصفح.'}</p>
                <p className="mt-2">إذا كانت الحزمة عندك وفكّيت ضغطها، افتح الملف من المسار:</p>
                <p><bdi className="font-mono text-xs [overflow-wrap:anywhere]" dir="ltr">{sharedResource.path}</bdi></p>
                <p id="saved-shared-guidance-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا مسار داخل الحزمة، مش فحص لوجودها على جهازك. {isOnline ? (comparisonResource ? 'الرابط يفتح شرح المادة وخيار تنزيلها بدون تنزيل أو حفظ تلقائي.' : csvResource ? 'الرابط يفتح شرح العينة وخيار تنزيلها بدون تنزيل أو حفظ تلقائي.' : caseResource ? 'الرابط يفتح خيار تنزيل الملف على الموقع بدون تنزيل أو حفظ تلقائي.' : 'الرابط يفتح القالب على الموقع بدون تنزيل أو حفظ تلقائي.') : 'تحتاج اتصالًا إذا لم تكن الحزمة عندك.'}</p>
                {isOnline && <a data-saved-no-match-online data-saved-shared-guide-link href={sharedResource.href} onClick={rememberSearchBeforeReading} aria-describedby="saved-shared-guidance-help"
                  className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  افتح {sharedResource.title} على الموقع
                </a>}
              </aside>
            )}
            {catalogRubric && (
              <aside aria-labelledby="saved-rubric-guidance-title" className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-start text-sm leading-7">
                <h3 id="saved-rubric-guidance-title" className="font-bold text-[var(--text-main)]">{catalogRubricPrint ? 'نسخة طباعة من فهرس المواد، مش نتيجة محفوظة' : 'ورقة دليل من فهرس المواد، مش نتيجة محفوظة'}</h3>
                <p className="mt-1">موضوع <bdi dir="ltr">{catalogRubric.topic.number}</bdi> · <bdi dir="auto">{catalogRubric.topic.title}</bdi></p>
                <bdi dir="ltr" className="block text-left font-mono text-xs [overflow-wrap:anywhere]">{catalogRubric.filename}</bdi>
                <p className="mt-2">{rubricPathQuery ? 'هذا مسار داخل الحزمة المفكوكة، مش اسم ملف للبحث داخل المحفوظات. ابحث باسم الورقة للتأكد من روابط النسخ المحلية.'
                  : readStatus !== 'ready' ? 'فحص النسخ المحلية مش مكتمل؛ لسه ما بنقدر نحسم وجود الورقة. أعد الفحص بنفس البحث.'
                  : savedTopics.some(item => item.slug === catalogRubric.topic.slug) ? 'في نسخة من الموضوع في هذا المتصفح، لكن ما لقينا رابط تنزيل الورقة المطلوب في النسخة المفحوصة. وجود الدرس أو رقم إصداره لا يعني وجود الورقة.'
                  : 'ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة.'}</p>
                {rubricPathQuery && <button type="button" data-saved-rubric-name-search onClick={() => { setQuery(catalogRubric.filename); searchInput.current?.focus(); }}
                  className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ابحث باسم الورقة في المحفوظات</button>}
                {catalogRubricPrint&&<p className="mt-2">هذه صيغة HTML للطباعة A4، منفصلة عن Markdown. وجود رابط Markdown أو نفس رقم الإصدار لا يثبت أن نسخة الطباعة موجودة.</p>}
                <p className="mt-2">إذا كانت عندك حزمة حديثة تضم الورقة وفكّيت ضغطها، افتح المسار التالي من مجلدها:</p>
                <bdi dir="ltr" className="block text-left font-mono text-xs [overflow-wrap:anywhere]">{catalogRubric.path}</bdi>
                <p id="saved-rubric-guidance-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا اسم ومسار من فهرس المواد المفتوح، مش فحصًا لملفات جهازك أو استعادة تقييمك. {isOnline ? 'الرابط يفتح المعايير على الموقع؛ نزّل الورقة بنفسك بعد مراجعة الإصدار. ما بيحفظ الدرس أو يستبدل نسختك تلقائيًا.' : 'تحتاج اتصالًا لفتح ورقة الموقع إذا ما كانت الحزمة عندك.'}</p>
                {isOnline && <a data-saved-no-match-online data-saved-rubric-guide-link href={catalogRubric.href} onClick={rememberSearchBeforeReading} aria-describedby="saved-rubric-guidance-help"
                  className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{catalogRubricPrint ? 'افتح خيار الطباعة على الموقع' : 'افتح معايير الورقة على الموقع'}</a>}
              </aside>
            )}
            {catalogTraining && catalogTrainingTopic && (
              <aside aria-labelledby="saved-training-guidance-title" className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-start text-sm leading-7">
                <h3 id="saved-training-guidance-title" className="font-bold text-[var(--text-main)]">{catalogTraining.kind === 'supplemental-examples' ? 'مصدر مثال إضافي من الدرس، مش نتيجة محفوظة' : 'ملف تدريب من الفهرس، مش نتيجة محفوظة'}</h3>
                <p className="mt-1">موضوع <bdi dir="ltr">{catalogTrainingTopic.number}</bdi> · <bdi dir="auto">{catalogTrainingTopic.title}</bdi></p>
                <bdi dir="ltr" className="block text-left font-mono text-xs [overflow-wrap:anywhere]">{catalogTraining.filename}</bdi>
                {catalogTraining.kind === 'supplemental-examples' && <p>هذا مثال إضافي منفصل عن المختبر الأساسي. وجود اسم الملف في الموقع لا يثبت وجود رابط التنزيل في النسخة المحلية.</p>}
                <p className="mt-2">{trainingPathQuery ? 'هذا مسار داخل الحزمة المفكوكة، مش اسم ملف للبحث داخل المحفوظات. ابحث باسم الملف للتأكد من روابط النسخ المحلية.'
                  : readStatus !== 'ready' ? 'فحص النسخ المحلية مش مكتمل؛ لسه ما بنقدر نحسم وجود الملف. أعد الفحص بنفس البحث.'
                  : savedTopics.some(item => item.slug === catalogTraining.topicSlug) ? 'في نسخة من الموضوع في هذا المتصفح، لكن ما لقينا رابط تنزيل الملف المطلوب في النسخة المفحوصة. وجود الدرس أو رقم إصداره لا يعني وجود الملف.'
                  : 'ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة.'}</p>
                {trainingPathQuery && <button type="button" data-saved-training-name-search onClick={() => { setQuery(catalogTraining.filename); searchInput.current?.focus(); }}
                  className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ابحث باسم الملف في المحفوظات</button>}
                <p className="mt-2">{catalogTraining.kind === 'core-packs'
                  ? 'إذا كانت حزمة مواد المسار عندك وفكّيتها، افتح تعليمات README للمصادر المفكوكة. اسم ZIP أعلاه هو اسم التنزيل من الموقع، مش ZIP داخل الحزمة.'
                  : 'إذا كانت عندك حزمة تضم الملف وفكّيت ضغطها، افتح هذا المسار من مجلدها:'}</p>
                <bdi dir="ltr" className="block text-left font-mono text-xs [overflow-wrap:anywhere]">{catalogTraining.path}</bdi>
                <p id="saved-training-guidance-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا اسم ومسار من فهرس المواد المفتوح، مش فحصًا لملفات جهازك. {isOnline ? 'الرابط يفتح شرح الملف على الموقع؛ نزّله بنفسك بعد مراجعة الشرح. ما بيحفظ الدرس أو يستبدل نسختك تلقائيًا.' : 'تحتاج اتصالًا لفتح شرح الملف على الموقع إذا ما كانت الحزمة عندك.'}</p>
                {isOnline && <a data-saved-no-match-online data-saved-training-guide-link href={catalogTraining.href} onClick={rememberSearchBeforeReading} aria-describedby="saved-training-guidance-help"
                  className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{catalogTraining.kind === 'supplemental-examples' ? 'افتح شرح المثال الإضافي على الموقع' : 'افتح شرح ملف التدريب على الموقع'}</a>}
              </aside>
            )}
            {productionMaterial && (
              <aside aria-labelledby="saved-production-guidance-title" className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-start text-sm leading-7">
                <h3 id="saved-production-guidance-title" className="font-bold text-[var(--text-main)]">من فهرس الإنتاج، مش نتيجة محفوظة</h3>
                <p>محاضرة <bdi dir="ltr">{productionMaterial.lecture.number}</bdi>: <strong>{productionMaterial.lecture.title}</strong>. رقم المحاضرة منفصل عن رقم الموضوع الأساسي.</p>
                <p>المحاضرة التفاعلية نفسها غير مرفقة ضمن حفظ المواضيع في هذا المتصفح.</p>
                <p className="mt-2">إذا كانت حزمة المواد عندك وفكّيت ضغطها، افتح من مجلد الحزمة:</p>
                <ul className="mt-1 space-y-2 text-xs leading-6">
                  <li><strong>دليل قراءة المختبر (الكود والمتوقع):</strong><br /><bdi className="font-mono [overflow-wrap:anywhere]" dir="ltr">{productionMaterial.readerPath}</bdi><br />اختَر محاضرة <bdi dir="ltr">{productionMaterial.lecture.number}</bdi> من فهرس القارئ.</li>
                  <li><strong>ملف التدريب:</strong><br /><bdi className="font-mono [overflow-wrap:anywhere]" dir="ltr">{productionMaterial.sourcePath}</bdi></li>
                  <li><strong>قالب المحاضرة الفارغ:</strong><br /><bdi className="font-mono [overflow-wrap:anywhere]" dir="ltr">{productionMaterial.worksheetPath}</bdi></li>
                </ul>
                <p id="saved-production-guidance-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذه مسارات داخل الحزمة بعد فكها، وليس فحصًا لوجودها على جهازك. {isOnline ? 'الرابط التالي يفتح الشرح على الموقع دون تنزيل أو حفظ تلقائي.' : 'تحتاج اتصالًا لفتح المحاضرة التفاعلية أو تنزيل الحزمة إن لم تكن عندك.'}</p>
                {isOnline && <a data-saved-no-match-online data-saved-production-guide-link href={productionMaterial.onlineHref} onClick={rememberSearchBeforeReading} aria-describedby="saved-production-guidance-help"
                  className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  {productionMaterial.kind === 'supplement' ? 'افتح شرح ملف مختبر الإنتاج على الموقع' : productionMaterial.kind === 'worksheet' ? 'افتح قالب محاضرة الإنتاج على الموقع' : 'افتح محاضرة الإنتاج على الموقع'}
                </a>}
              </aside>
            )}
            {exactUnsavedCatalogLesson && (
              <div className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-start text-sm leading-7">
                <p>في فهرس الدورة: درس <bdi dir="ltr">{exactUnsavedCatalogLesson[1].number}</bdi>، <bdi dir="auto" className="font-bold">{exactUnsavedCatalogLesson[1].title}</bdi>. ما إله نسخة محفوظة في هذا المتصفح.</p>
                <p id="saved-exact-lesson-help" className="text-xs leading-6 text-[var(--text-muted)]">{isOnline
                  ? 'الرابط بيفتح أدوات الحفظ فقط؛ لازم تضغط «حفظ للمطالعة بدون إنترنت» وتنتظر التأكيد.'
                  : 'اتصل بالإنترنت عشان تفتح أدوات حفظ هذا الدرس. ظهور اسمه هون مش معناه إنك تقدر تقرأه بدون نت.'}</p>
                {isOnline && <a data-saved-no-match-online href={`/learn/${encodeURIComponent(exactUnsavedCatalogLesson[0])}#${READER_ANCHORS.saveTools}`} onClick={rememberSearchBeforeReading}
                  aria-describedby="saved-exact-lesson-help"
                  className="mt-1 inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  افتح أدوات حفظ الدرس المطابق
                </a>}
              </div>
            )}
            {isOnline && (
              <div className="mt-2 flex flex-wrap justify-center gap-1">
              <a data-saved-no-match-online href="/learn" onClick={rememberSearchBeforeReading} className="mx-2 mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                تصفّح فهرس الدورة على الموقع
              </a>
              <a data-saved-no-match-online href="/learn/examples" onClick={rememberSearchBeforeReading} className="mx-2 mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس أمثلة الشرح على الموقع</a>
              <a data-saved-no-match-online href="/learn/training-files" onClick={rememberSearchBeforeReading} className="mx-2 mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس أسماء ملفات التدريب</a>
              <a data-saved-no-match-online href="/learn/rubric-worksheets" onClick={rememberSearchBeforeReading} className="mx-2 mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس أوراق دليل التقييم</a>
              </div>
            )}
            <p ref={noMatchNetworkNotice} tabIndex={-1}
              className={isOnline ? 'sr-only focus:not-sr-only' : 'mt-3 rounded-md text-xs leading-6 text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'}>
              {isOnline ? 'رجع الاتصال. تقدر تفتح روابط الموقع.' : 'لفتح فهرس الدورة، اتصل بالإنترنت أولًا.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {matchedTopics.map((item) => {
              const verified = !unverifiedSlugs.includes(item.slug);
              const trainingFile = matchingTrainingFile(item.slug);
              const matchedExamples = verified && item.bundleId ? matchingExamples(item.slug) : [];
              // A verified cached heading is not necessarily present in today's
              // catalog. Keep the local result, but offer a site shortcut only
              // for an exact currently indexed destination.
              const currentExampleHeading = (anchor: string) => Object.hasOwn(currentPlaces, item.slug)
                ? currentPlaces[item.slug].sections.find(([id]) => id === anchor) : undefined;
              const onlineExampleHelpId = `saved-online-example-help-${item.slug}`;
              const verifiedAnchors = Object.hasOwn(savedReaderAnchors, item.slug) ? savedReaderAnchors[item.slug] : [];
              const hasSavedSection = (anchor: string) => !isOnline && verified && Boolean(item.bundleId)
                && verifiedAnchors.includes(anchor);
              const showQuizShortcut = Boolean(item.quiz) && hasSavedSection(READER_ANCHORS.quiz);
              const offlineQuizWithoutShortcut = !isOnline && verified && item.quiz && !showQuizShortcut;
              const quizReadHintId = `saved-quiz-reading-${item.slug}`;
              const showExplanationShortcut = hasSavedSection(READER_ANCHORS.explanation);
              const showStepsShortcut = hasSavedSection(READER_ANCHORS.steps);
              const showDiagramShortcut = item.diagramCount > 0 && hasSavedSection(READER_ANCHORS.diagram);
              const showRubricShortcut = hasSavedSection(READER_ANCHORS.rubric);
              const offlineDiagramWithoutShortcut = !isOnline && verified && item.diagramCount > 0 && !showDiagramShortcut;
              const diagramReadHintId = `saved-diagram-reading-${item.slug}`;
              const candidate = rollbackCandidates[item.slug];
              const rollbackTarget = candidate?.fromBundleId === item.bundleId ? candidate?.target : undefined;
              const rollbackBundleId = rollbackTarget?.bundleId;
              const rollbackDescriptionId = savedLessonFragment(item.slug) + '-rollback-scope';
              return <article
                key={item.slug}
                className="group grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 rounded-2xl border sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:items-start border-[var(--border-color)] bg-[var(--bg-surface)] p-5 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all shadow-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 px-2 py-0.5 text-[11px] font-bold">
                      موضوع {item.number}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-medium">
                      {item.categoryName}
                    </span>
                    {verified && item.diagramCount > 0 && (
                      <span className="rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 text-[11px] font-bold">
                        معاينات المخططات محفوظة
                      </span>
                    )}
                  </div>

                  <h2 id={savedLessonFragment(item.slug)} tabIndex={-1} className="scroll-mt-28 [overflow-wrap:anywhere] text-base font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:text-lg">
                    {item.title}
                  </h2>
                  {item.subtitle && (
                    <p className="mt-1 text-xs leading-5 text-[var(--text-muted)] [overflow-wrap:anywhere]">
                      {item.subtitle}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
                    <SavedCopyTime timestamp={item.savedAt} verified={verified} />
                    {verified && !!item.sizeBytes && <span>بيانات الدرس التقريبية: ~{Math.round(item.sizeBytes / 1024)} ك.ب</span>}
                  </div>
                  {matchedExamples.length > 0 && <div className="mt-2 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-main)]">
                    {matchedExamples.map(example => <div key={example.anchor} className="[overflow-wrap:anywhere]"><p>عنوان مطابق في فهرس هذه النسخة المحفوظة: {example.label}.</p>
                      {exampleCodeQuery?.filename && matchedSavedExampleCodeNames(exampleCodeQuery.filename,example).map(name=><p key={name}>اسم مطابق في رأس الكود: <bdi className="font-mono [overflow-wrap:anywhere]" dir="ltr">{name}</bdi> · ليس رابط تنزيل.</p>)}
                    </div>)}
                    {isOnline && <>
                      <p id={onlineExampleHelpId} className="text-[var(--text-muted)]">نسخة الموقع قد تختلف عن النسخة المحفوظة. الرابط للقسم الموجود في الفهرس الحالي، مش ضمان قراءة النسخة المحلية. افصل الاتصال لفتح عنوان النسخة المحفوظة مباشرةً.</p>
                      {matchedExamples.some(example => !currentExampleHeading(example.anchor)) && <p className="mt-1 text-[var(--text-muted)]">في عنوان محفوظ لا يظهر في الفهرس الحالي. ما بننشئ رابط موقع غير متحقق منه؛ افصل الاتصال لقراءته من النسخة المحلية.</p>}
                    </>}
                  </div>}
                  {verified && trainingFile && <p className="mt-2 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-main)]">
                    ملف مطابق في هذه النسخة: <bdi dir="ltr" className="[overflow-wrap:anywhere] font-mono">{trainingFile.filename}</bdi>.
                    {trainingFile.kind === 'supplemental-example' && <span className="block text-[var(--text-muted)]">مصدر مثال إضافي مطابق للكود المعروض في نفس الحفظ، مش المختبر الأساسي أو ملف مشروع.</span>}
                    {trainingFile.kind === 'rubric' && <span className="block text-[var(--text-muted)]">ورقة دليل تقييم ذاتي فارغة من نفس الحفظ، مش اختيارات تقييمك أو ملف مشروع.</span>}
                    {trainingFile.kind === 'rubric-print' && <span className="block text-[var(--text-muted)]">نسخة HTML فارغة للطباعة من نفس الحفظ، منفصلة عن Markdown؛ لا تقييمات شخصية.</span>}
                    {isOnline && <span className="block text-[var(--text-muted)]">القراءة أثناء الاتصال قد تعرض نسخة الموقع المختلفة. {item.bundleId ? 'التنزيل من النسخ المحفوظة يفحص نفس النسخة.' : 'للوصول لنفس النسخة المحفوظة بالضبط، افتحها بدون اتصال.'}</span>}
                  </p>}
                  {verified ? <>
                    <SavedLessonVersion saved={item.contentVersion} catalog={currentPlaces[item.slug]?.version} online={isOnline} slug={item.slug} onOpen={rememberSearchBeforeReading} />
                    <a id={savedVersionHelpLinkId(item.slug)} href={`#${SAVED_VERSION_GUIDE_ID}`} onClick={event => openVersionGuide(event, item.slug)}
                      className="inline-flex min-h-[44px] scroll-mt-28 items-center rounded-lg px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      كيف أقرأ رقم الإصدار؟<span className="sr-only"> {item.title}</span>
                    </a>
                    {rollbackTarget && rollbackBundleId && (
                      <p id={rollbackDescriptionId} className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                        النسخة السابقة حُفظت بتاريخ <bdi>{new Date(rollbackTarget.savedAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</bdi>.
                        الاستعادة بتغيّر نسخة القراءة بدون نت لهالدرس في هذا المتصفح فقط. ما بتغيّر نسخة الموقع ولا بتمسح المفضلة أو محاولات الاختبار.
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                      {item.quiz ? (
                        <>
                          <span className="rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 font-bold text-emerald-800 dark:text-emerald-300">
                            اختبار هذه النسخة محفوظ · {item.quiz.questionCount} أسئلة
                          </span>
                          {item.quiz.approvalState === 'proposed' && (
                            <span className="rounded-full border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 font-medium text-amber-800 dark:text-amber-300">
                              معاينة تعليمية · سياسة التقييم مقترحة
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2.5 py-1 text-[var(--text-muted)]">
                          لا يتضمن هذا الحفظ اختباراً
                        </span>
                      )}
                      {!!item.onlineOnlyVideoCount && (
                        <span className="text-[var(--text-muted)]" data-testid="saved-video-scope">
                          مراجع فيديو خارجية: <bdi dir="ltr">{item.onlineOnlyVideoCount}</bdi>. الفيديو نفسه مش جزء من الحفظ، وفتح الرابط المعتمد يحتاج اتصالًا.
                        </span>
                      )}
                    </div>
                  </> : (
                    <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">العنوان من آخر بيانات محفوظة. محتوى النسخة مش مؤكّد قبل ما ينجح الفحص.</p>
                  )}
                </div>

                {!verified ? (
                  <div className="flex max-w-xs flex-col items-start gap-2">
                    <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">لم تُتحقّق هذه النسخة بعد</span>
                    {isOnline && Object.prototype.hasOwnProperty.call(currentPlaces, item.slug) && <>
                      <a href={`/learn/${item.slug}`} data-saved-online-reader-slug={item.slug} onClick={rememberSearchBeforeReading} aria-describedby={`saved-online-only-${item.slug}`}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-start text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                        افتح الدرس على الموقع<span className="sr-only">: {item.title}</span>
                      </a>
                      <p id={`saved-online-only-${item.slug}`} className="text-xs leading-6 text-[var(--text-muted)]">للقراءة أثناء الاتصال. فتح الدرس ما بيأكّد سلامة النسخة المحلية ولا بيعيد حفظها.</p>
                    </>}
                  </div>
                ) : <div className="flex min-w-0 flex-wrap items-center gap-2">
                  {rollbackTarget && rollbackBundleId && (
                    <button
                      type="button"
                      onClick={(event) => void handleRollback(item.slug, rollbackBundleId, item.title, event.currentTarget)}
                      className="inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 text-start text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 transition-colors shadow-2xs"
                      aria-label={`استعادة النسخة السابقة لموضوع ${item.title}، إصدار المحتوى ${rollbackTarget.contentVersion}`}
                      aria-describedby={rollbackDescriptionId}
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>استعادة النسخة السابقة · إصدار المحتوى <bdi dir="ltr">{rollbackTarget.contentVersion}</bdi></span>
                    </button>
                  )}

                  <p id={`saved-read-mode-${item.slug}`} className="basis-full text-xs leading-6 text-[var(--text-muted)]">
                    {isOnline
                      ? 'القراءة مع اتصال: ممكن تفتح نسخة الموقع. الحفظ المحلي ما بيتحدّث من مجرد القراءة.'
                      : 'القراءة بدون اتصال: المتاح هو الإصدار المحفوظ بهذا المتصفح، مش تحديث من الموقع.'}
                  </p>
                  {/* A document navigation can use the saved HTML even when
                      the network dropped before the connection indicator changed. */}
                  <a
                    href={`/learn/${item.slug}`}
                    aria-describedby={'saved-reading-destination ' + savedLessonVersionLabelId(item.slug) + ` saved-read-mode-${item.slug}` + (offlineQuizWithoutShortcut ? ` ${quizReadHintId}` : '') + (offlineDiagramWithoutShortcut ? ` ${diagramReadHintId}` : '')}
                    data-saved-lesson-read=""
                    onClick={rememberSearchBeforeReading}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-xl bg-[var(--action-bg)] px-3.5 text-xs font-bold text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] transition-colors shadow-2xs"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>قراءة الدرس</span><span className="sr-only">: {item.title}</span>
                  </a>

                  {trainingFile && item.bundleId && <SavedTrainingDownload key={item.bundleId + ':' + item.contentVersion + ':' + trainingFile.filename} item={item} file={trainingFile} />}

                  {matchedExamples.map(matchedExample => {
                    const current = currentExampleHeading(matchedExample.anchor);
                    if (isOnline && !current) return null;
                    return <a key={matchedExample.anchor} href={`/learn/${item.slug}#${matchedExample.anchor}`}
                      data-saved-offline-example-slug={isOnline ? undefined : item.slug}
                      data-saved-online-example-slug={isOnline ? item.slug : undefined}
                      onClick={rememberSearchBeforeReading}
                      aria-describedby={isOnline ? onlineExampleHelpId : savedLessonVersionLabelId(item.slug)}
                      className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      <span className="min-w-0 [overflow-wrap:anywhere]">{isOnline ? 'افتح القسم على الموقع: ' + current![1] : 'افتح القسم المحفوظ: ' + matchedExample.label}</span>
                    </a>;
                  })}
                  {!isOnline && trainingFile && <a href={`/learn/${item.slug}#${trainingFile.anchor}`}
                    data-saved-offline-lab-slug={item.slug} onClick={rememberSearchBeforeReading}
                    aria-describedby={savedLessonVersionLabelId(item.slug)}
                    className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <span className="min-w-0 [overflow-wrap:anywhere]">{trainingFile.kind === 'rubric-print' ? 'افتح خيار الطباعة المحفوظ:' : trainingFile.kind === 'rubric' ? 'افتح معايير الورقة المحفوظة:' : trainingFile.kind === 'diagram' ? 'افتح مصدر المخطط المحفوظ:' : trainingFile.kind === 'supplemental-example' ? 'افتح شرح المثال الإضافي المحفوظ:' : 'افتح مختبر الملف المحفوظ:'} <bdi dir="ltr" className={(trainingFile.kind === 'rubric' || trainingFile.kind === 'rubric-print') ? 'block text-left font-mono text-xs leading-6' : undefined}>{trainingFile.filename}</bdi></span>
                  </a>}
                  <SavedReaderPlace key={item.bundleId ?? item.contentVersion} item={item} isOnline={isOnline} current={currentPlaces[item.slug]} onOpen={rememberSearchBeforeReading} />

                  {offlineQuizWithoutShortcut && (
                    <p id={quizReadHintId} className="basis-full text-xs leading-6 text-[var(--text-muted)]">
                      فحص المفاهيم موجود في هذا الحفظ، بس رابط القسم المباشر مش مؤكّد. افتح «قراءة الدرس» ودور على فحص المفاهيم في فهرس النسخة المحفوظة.
                    </p>
                  )}
                  {offlineDiagramWithoutShortcut && (
                    <p id={diagramReadHintId} className="basis-full text-xs leading-6 text-[var(--text-muted)]">
                      معاينات المخططات محفوظة، بس رابط القسم المباشر مش مؤكّد. افتح «قراءة الدرس» ودور على المخطط في فهرس النسخة المحفوظة.
                    </p>
                  )}
                  {showExplanationShortcut && (
                    <a
                      href={`/learn/${item.slug}#${READER_ANCHORS.explanation}`}
                      data-saved-offline-explanation-slug={item.slug}
                      aria-describedby={savedLessonVersionLabelId(item.slug)}
                      onClick={rememberSearchBeforeReading}
                      className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      افتح الشرح المحفوظ مباشرة<span className="sr-only">: {item.title}</span>
                    </a>
                  )}
                  {showStepsShortcut && (
                    <a
                      href={`/learn/${item.slug}#${READER_ANCHORS.steps}`}
                      data-saved-offline-steps-slug={item.slug}
                      aria-describedby={savedLessonVersionLabelId(item.slug)}
                      onClick={rememberSearchBeforeReading}
                      className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      افتح خطوات التطبيق المحفوظة<span className="sr-only">: {item.title}</span>
                    </a>
                  )}
                  {showDiagramShortcut && (
                    <a
                      href={`/learn/${item.slug}#${READER_ANCHORS.diagram}`}
                      data-saved-offline-diagram-slug={item.slug}
                      aria-describedby={savedLessonVersionLabelId(item.slug)}
                      onClick={rememberSearchBeforeReading}
                      className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      افتح المخطط المحفوظ<span className="sr-only">: {item.title}</span>
                    </a>
                  )}
                  {showQuizShortcut && (
                    <a
                      href={`/learn/${item.slug}#${READER_ANCHORS.quiz}`}
                      data-saved-offline-quiz-slug={item.slug}
                      aria-describedby={savedLessonVersionLabelId(item.slug)}
                      onClick={rememberSearchBeforeReading}
                      className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      افتح فحص المفاهيم المحفوظ<span className="sr-only">: {item.title}</span>
                    </a>
                  )}

                  {showRubricShortcut && (
                    <a
                      href={`/learn/${item.slug}#${READER_ANCHORS.rubric}`}
                      data-saved-offline-rubric-slug={item.slug}
                      aria-describedby={savedLessonVersionLabelId(item.slug)}
                      onClick={rememberSearchBeforeReading}
                      className="inline-flex min-h-[44px] max-w-full items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      افتح معايير التمرين المحفوظة<span className="sr-only">: {item.title}</span>
                    </a>
                  )}

                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(event) => openRemoveDialog(item, event.currentTarget)}
                    onKeyDown={ignoreRepeatedDialogEnter}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] transition-colors"
                    title="إزالة من المحفوظات المحلية"
                    aria-label={`إزالة موضوع ${item.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>إزالة</span>
                  </button>
                </div>}
              </article>;
            })}
            {searchTerm && <button
              type="button"
              onClick={() => {
                const input = searchInput.current;
                input?.focus({ preventScroll: true });
                input?.scrollIntoView({ block: 'center', behavior: 'instant' });
              }}
              className="no-print inline-flex min-h-[44px] max-w-full items-center justify-self-start rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              ارجع لتعديل بحث المحفوظات
            </button>}
          </div>
        )}
      </section>
    </div>
  );
}
