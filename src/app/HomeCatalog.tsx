'use client';

import { toggleSiteTheme } from '@/src/lib/siteThemePreference';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_PATH } from '@/src/data/productionSupplement';
import { matchDiagramDownloadFilename, matchSupplementalExampleFilename, matchLabDownloadFilename, matchProductionSupplementFilename, matchSharedTrainingResource, matchCaseStudyTrainingResource, matchProductionCsvResource, matchModelComparisonResource, matchProductionWorksheetResource, matchRubricWorksheetFilename, matchRubricPrintFilename } from '@/src/utils/searchUtils';

import React from 'react';
import { Search, HeartCrack, ArrowLeft, BookOpen, Eye, Route, Compass, Layers, Sparkles, GraduationCap } from 'lucide-react';
import { CATEGORY_METADATA, countTopicCategories } from '@/src/data/topicCategories';
import type { TopicCategory, ContentType } from '@/src/types/topic';
import { projectOutputName } from '@/src/lib/projectOutputFiles';
import { HOME_TOPIC_SEARCH_ID, matchCatalogMetadataShortcut, matchCatalogOutputShortcuts, type HomeCatalogTopic } from '@/src/lib/homeCatalog';
import type { HISTORICAL_TOPICS } from '@/src/lib/topicRegistry';

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  all: 'الكل',
  diagram: 'مخططات',
  prompt: 'برومبتات',
  code: 'أكواد',
  checklist: 'قوائم فحص',
  glossary: 'مصطلحات',
};
import { compileTopicMatcher, normalizeTechnicalSearch, normalizeTopicNumber, parseProductionLectureNumber, parseLocalLabNumberQuery, parseTopicNumberQuery, parseCatalogLessonAddress, prioritizeExactTopicMatches } from '@/src/utils/searchUtils.ts';
import { SearchHeader } from '@/src/components/SearchHeader.tsx';
import { FilterToolbar } from '@/src/components/FilterToolbar.tsx';
import { TopicCard } from '@/src/components/TopicCard.tsx';
import { AudioPlayerBar } from '@/src/components/AudioPlayerBar.tsx';
import { SPEECH_START_DEADLINE_MS } from '@/src/lib/speechPlayback';
import { showGlobalToast } from '@/src/components/Toast';
import { RecentlyViewedSection, RecentHistoryPersistenceNotice } from '@/src/components/RecentlyViewedSection.tsx';
import Link from 'next/link';
import { HistoricalSavedItems } from '@/src/components/HistoricalSavedItems';
import { EntryQuestion } from '@/src/components/EntryQuestion';
import { ProductionTrackCallout } from '@/src/components/ProductionTrackCallout';

import {
  readSavedBookmarks,
  writeSavedBookmarks,
  readSavedRecentlyViewed,
  writeSavedRecentlyViewed,
  getSavedBookmarksStatus,
  getSavedRecentlyViewedStatus,
  retrySavedRecentlyViewed,
  clearKnownRecentlyViewed,
  subscribeTopicStorage,
  type TopicStorageStatus,
} from '@/src/lib/topicStorage';
import { resolveCanonicalSlug } from '@/src/lib/topicIdentity';
import { LearnerPersistenceNotice } from '@/src/components/LearnerPersistenceNotice';
import { renderWithTechTerms } from '@/src/components/TechTermTooltip.tsx';
import { InteractiveWorkflowExample } from '@/src/components/InteractiveWorkflowExample.tsx';
import { LearnerProgressBar } from '@/src/components/LearnerProgressBar.tsx';
import { isTopicSearchFragment, readTopicSearchFragment } from '@/src/lib/topicSearchLink';
import { TopicSearchShare } from '@/src/components/TopicSearchShare';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { normalizePastedFilename } from '@/src/utils/searchUtils';
import { isExampleCodeReference, isPartialExampleCodeReference } from '@/src/lib/exampleCodeFilename';
import { findTrainingCodeReferences, type TrainingCodeReference } from '@/src/lib/trainingFileSearch';
import { useCourseCodeReferences } from '@/src/lib/useCourseCodeReferences';

import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const INITIAL_TOPIC_COUNT = 9;
const catalogReturn = createHistoryScopedNavigationReturn<{
  query: string; category: TopicCategory; contentType: ContentType; favorites: boolean; expanded: boolean; target: string;
}>();

type SearchIndex = ReturnType<typeof import('@/src/lib/homeSearchBodies').buildHomeSearchIndex>;
type FullSearchState = { status: 'idle' | 'loading' | 'error' } | { status: 'ready'; index: SearchIndex };
type PreviewModule = typeof import('@/src/components/TopicDetailModal');
type PreviewFeedback = { state: 'loading' | 'error'; slug: string; section?: 'diagram' };
let previewModule: Promise<PreviewModule> | null = null;

function loadTopicPreview() {
  if (!previewModule) {
    previewModule = import('@/src/components/TopicDetailModal')
      .catch(error => {
        previewModule = null;
        throw error;
      });
  }
  return previewModule;
}

function revealTopicResults(target: HTMLElement, behavior: ScrollBehavior = 'instant') {
  const toolbar = document.querySelector<HTMLElement>('.filter-toolbar');
  const toolbarStyle = toolbar ? window.getComputedStyle(toolbar) : null;
  const stickyTop = toolbarStyle?.position === 'sticky' ? Number.parseFloat(toolbarStyle.top) : Number.NaN;
  if (toolbar && Number.isFinite(stickyTop)) {
    // The mobile toolbar can grow with font size or when controls change.
    const clearance = stickyTop + toolbar.getBoundingClientRect().height + 12;
    window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - clearance, behavior });
    return;
  }
  target.scrollIntoView({ behavior, block: 'start' });
}

function clearSharedTopicSearch() {
  if (!isTopicSearchFragment(window.location.hash)) return;
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, '', pathname + search);
}

export default function HomeCatalog({ topics: TOPICS, firstTopicGoal, proposedGroupCount, historicalTopics, productionLectures }: {
  topics: HomeCatalogTopic[];
  firstTopicGoal: string;
  proposedGroupCount: number;
  historicalTopics: typeof HISTORICAL_TOPICS;
  productionLectures: readonly { number: string; title: string; href: string }[];
}) {
  const firstTopic = TOPICS[0];
  const index = React.useMemo(() => ({
    bySlug: new Map(TOPICS.map(topic => [topic.slug, topic])),
    byId: new Map(TOPICS.map(topic => [topic.id, topic])),
  }), [TOPICS]);
  const findTopic = React.useCallback((id: string) =>
    index.bySlug.get(resolveCanonicalSlug(id)) ?? index.byId.get(id) ?? index.bySlug.get(id), [index]);
  // State: Search & Filters
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [selectedCategory, setSelectedCategory] = React.useState<TopicCategory>('all');
  const [selectedContentType, setSelectedContentType] = React.useState<ContentType>('all');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = React.useState<boolean>(false);
  const toggleMobileSearch = React.useCallback(() => setIsMobileSearchOpen(prev => !prev), []);
  const [isExpanded, setIsExpanded] = React.useState<boolean>(false);
  const [catalogReady, setCatalogReady] = React.useState(false);
  const topicGrid = React.useRef<HTMLDivElement>(null);
  const emptyCatalogResults = React.useRef<HTMLDivElement>(null);
  const fullSearchFallback = React.useRef<HTMLElement>(null);
  const lectureResult = React.useRef<HTMLAnchorElement>(null);
  const moveTopicGridFocus = React.useRef(false);
  const pendingGridFocus = React.useRef<{ origin: Element | null; waitingAt: HTMLElement | null } | null>(null);
  const [gridFocusRequest, setGridFocusRequest] = React.useState(0);
  const favoriteRemovalFocus = React.useRef<{ opener: HTMLButtonElement; index: number } | null>(null);
  const [returnTarget, setReturnTarget] = React.useState<{ key: string; from: string } | null>(null);
  const [pendingSharedSearch, setPendingSharedSearch] = React.useState<string | null>(null);

  // State: Bookmarks / Favorites (stored in localStorage via canonical slugs adapter)
  const [bookmarks, setBookmarks] = React.useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = React.useState<boolean>(false);
  const [storageStatus, setStorageStatus] = React.useState<TopicStorageStatus>('loading');

  // State: Modal Detail Reader
  const [activeTopicId, setActiveTopicId] = React.useState<string | null>(null);
  const previewOpener = React.useRef<HTMLElement | null>(null);
  const previewFavoriteCardIndex = React.useRef<number | null>(null);
  const previewOptions = React.useRef<HTMLDivElement>(null);
  const previewLessonLink = React.useRef<HTMLAnchorElement>(null);
  const [previewDiagramRequested, setPreviewDiagramRequested] = React.useState(false);
  const loadedPreview = React.useRef<PreviewModule | null>(null);
  const previewRequest = React.useRef(0);
  const [preview, setPreview] = React.useState<PreviewModule | null>(null);
  const Preview = preview?.TopicPreviewPresence;
  const [previewFeedback, setPreviewFeedback] = React.useState<PreviewFeedback | null>(null);

  React.useEffect(() => () => { previewRequest.current += 1; }, []);

  const cancelPendingPreview = React.useCallback(() => {
    previewRequest.current += 1;
    setPreviewFeedback(null);
    if (previewOpener.current?.isConnected) previewOpener.current.focus({ preventScroll: true });
  }, []);

  // Pending/error Escape belongs only to the feedback state. Remove this
  // listener in the same commit that replaces feedback with the actual
  // preview; otherwise a stale pending handler can consume its first Escape.
  React.useLayoutEffect(() => {
    if (!previewFeedback) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      const active = document.activeElement;
      if (active !== document.body && active !== previewOpener.current && !previewOptions.current?.contains(active)) return;
      event.preventDefault();
      cancelPendingPreview();
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [previewFeedback, cancelPendingPreview]);

  React.useEffect(() => {
    // Offer the normal reader immediately after failure, but leave learners
    // who moved to another control (for example search) where they are.
    if (previewFeedback?.state === 'error' && previewOpener.current
      && document.activeElement === previewOpener.current) previewLessonLink.current?.focus({ preventScroll: true });
  }, [previewFeedback]);

  // State: Recently Viewed Topics (tracks last 5 topics, stored in localStorage via adapter)
  const [recentlyViewed, setRecentlyViewed] = React.useState<string[]>([]);
  const [recentHistoryStatus, setRecentHistoryStatus] = React.useState<TopicStorageStatus>('loading');
  const recentHistoryFocusBeforeSync = React.useRef<HTMLElement | null>(null);
  React.useLayoutEffect(() => {
    const previous = recentHistoryFocusBeforeSync.current;
    recentHistoryFocusBeforeSync.current = null;
    // A storage refresh may remove the focused card or the entire section.
    // Restore focus only if that exact element disappeared and no other
    // control received focus before this render. Confirm/cancel have their
    // own explicit focus destinations.
    if (previous && !previous.isConnected && document.activeElement === document.body) {
      (document.getElementById('recent-history-heading') ?? document.getElementById(HOME_TOPIC_SEARCH_ID))?.focus();
    }
  }, [recentlyViewed]);


  React.useEffect(() => {
    const readSavedData = () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement
        && active.closest('[data-recent-history-scope]')
        && !active.closest('[data-recent-history-confirmation]')) {
        recentHistoryFocusBeforeSync.current = active;
      }
      setBookmarks(readSavedBookmarks());
      setRecentlyViewed(readSavedRecentlyViewed());
      setRecentHistoryStatus(getSavedRecentlyViewedStatus());
      setStorageStatus(getSavedBookmarksStatus());
    };
    readSavedData();
    const unsub = subscribeTopicStorage(readSavedData);
    window.addEventListener('storage', readSavedData);
    window.addEventListener('pageshow', readSavedData);
    return () => {
      unsub();
      window.removeEventListener('storage', readSavedData);
      window.removeEventListener('pageshow', readSavedData);
    };
  }, []);

  React.useEffect(() => {
    function restoreSharedSearch() {
      const fragment = window.location.hash;
      const shared = readTopicSearchFragment(fragment);
      if (!shared) return;
      setReturnTarget(null);
      setSearchQuery(shared.query);
      setSelectedCategory(shared.category);
      setSelectedContentType(shared.contentType);
      setShowFavoritesOnly(false);
      setPendingSharedSearch(fragment);
    }
    restoreSharedSearch();
    window.addEventListener('hashchange', restoreSharedSearch);
    return () => window.removeEventListener('hashchange', restoreSharedSearch);
  }, []);

  React.useEffect(() => {
    if (!catalogReady || !pendingSharedSearch) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === pendingSharedSearch && document.activeElement === document.body) {
        const target = document.getElementById('active-filter-bar');
        target?.focus({ preventScroll: true });
        if (target) revealTopicResults(target);
      }
      setPendingSharedSearch(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [catalogReady, pendingSharedSearch]);

  // Track a visit only once there is something to show in the reader.
  const openLoadedTopic = React.useCallback((slug: string, section?: 'diagram') => {
    setPreviewFeedback(null);
    setActiveTopicId(slug);
    setPreviewDiagramRequested(section === 'diagram');
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== slug);
      const updated = writeSavedRecentlyViewed([slug, ...filtered]);
      setRecentHistoryStatus(getSavedRecentlyViewedStatus());
      setStorageStatus(getSavedBookmarksStatus());
      return updated;
    });
  }, []);

  const handleOpenTopic = React.useCallback((topicId: string, section?: 'diagram', opener?: HTMLElement) => {
    if (opener) {
      const sameOpener = previewOpener.current === opener;
      previewOpener.current = opener;
      if (!showFavoritesOnly || !sameOpener) previewFavoriteCardIndex.current = null;
      // Remember the original Favorites card while it is still in the DOM.
      // It may disappear after a save in another tab, with no local click.
      if (showFavoritesOnly) {
        const index = Array.from(topicGrid.current?.children ?? []).findIndex(card => card.contains(opener));
        if (index >= 0) previewFavoriteCardIndex.current = index;
      }
    }
    const slug = resolveCanonicalSlug(topicId);
    const request = ++previewRequest.current;
    if (loadedPreview.current) {
      openLoadedTopic(slug, section);
      return;
    }

    setPreviewFeedback({ state: 'loading', slug, section });
    void loadTopicPreview().then(module => {
      if (request !== previewRequest.current) return;
      loadedPreview.current = module;
      setPreview(module);
      openLoadedTopic(slug, section);
    }, () => {
      if (request === previewRequest.current) setPreviewFeedback({ state: 'error', slug, section });
    });
  }, [openLoadedTopic, showFavoritesOnly]);

  // Clear recently viewed history
  const handleClearRecentlyViewed = React.useCallback((confirmedSlugs: readonly string[]) => {
    const result = clearKnownRecentlyViewed(confirmedSlugs);
    setRecentlyViewed(result.list);
    setRecentHistoryStatus(result.status);
    return result.outcome ?? 'failed';
  }, []);

  const retryRecentHistory = React.useCallback(() => {
    const result = retrySavedRecentlyViewed();
    setRecentlyViewed(result.list);
    setRecentHistoryStatus(result.status);
  }, []);

  // State: Dark Mode (defaults to user preference or localStorage)
  const [isDark, setIsDark] = React.useState<boolean>(false);

  // State: Audio TTS
  const [ttsCurrentTopic, setTtsCurrentTopic] = React.useState<HomeCatalogTopic | null>(null);
  const activeUtterance = React.useRef<SpeechSynthesisUtterance | null>(null);
  const audioStartTimer = React.useRef<number | undefined>(undefined);
  const [ttsStatus, setTTSStatus] = React.useState<'idle' | 'pending' | 'playing' | 'paused' | 'failed' | 'start-timeout' | 'ended' | 'stopped'>('idle');
  const [ttsRate, setTtsRate] = React.useState<number>(1.0);
  const [isTTSActive, setIsTTSActive] = React.useState<boolean>(false);
  const audioToggle = React.useRef<HTMLButtonElement>(null);
  const audioOpener = React.useRef<HTMLButtonElement | null>(null);
  const ttsIndex = ttsCurrentTopic ? TOPICS.findIndex(item => item.id === ttsCurrentTopic.id) : -1;
  const previousAudioTopic = ttsIndex > 0 ? TOPICS[ttsIndex - 1] : null;
  const nextAudioTopic = ttsIndex >= 0 ? TOPICS[ttsIndex + 1] ?? null : null;

  // Follow the global Navbar theme without overwriting it when returning home.
  React.useEffect(() => {
    const syncTheme = () => setIsDark(document.documentElement.dataset.theme === 'dark');
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => setIsDark(toggleSiteTheme());

  const clearAudioStartTimer = React.useCallback(() => {
    window.clearTimeout(audioStartTimer.current);
    audioStartTimer.current = undefined;
  }, []);

  React.useEffect(() => () => {
    clearAudioStartTimer();
    activeUtterance.current = null;
    window.speechSynthesis?.cancel();
  }, [clearAudioStartTimer]);

  // Toggle bookmark handler with persistence
  const handleToggleBookmark = (topicIdOrSlug: string) => {
    const slug = resolveCanonicalSlug(topicIdOrSlug);
    setBookmarks((prev) => {
      const exists = prev.includes(slug);
      const updated = exists ? prev.filter((id) => id !== slug) : [...prev, slug];
      const saved = writeSavedBookmarks(updated);
      setStorageStatus(getSavedBookmarksStatus());
      return saved;
    });
  };

  const verifiedBookmarksCount = storageStatus === 'available' ? bookmarks.length : null;
  const hasSearchQuery = searchQuery.trim().length > 0;
  const requestedLesson = parseTopicNumberQuery(searchQuery);
  const requestedAddress = parseCatalogLessonAddress(searchQuery);
  const requestedLabFile = matchLabDownloadFilename(searchQuery, TOPICS);
  const requestedDiagramFile = matchDiagramDownloadFilename(searchQuery, TOPICS);
  const requestedExampleFile = matchSupplementalExampleFilename(searchQuery, TOPICS);
  const requestedLabNumber = parseLocalLabNumberQuery(searchQuery);
  const requestedLabTopic = requestedLabNumber === null ? undefined
    : TOPICS.find(topic => normalizeTopicNumber(topic.number) === requestedLabNumber);
  const labNumberUnavailable = requestedLabNumber !== null && !(requestedLabTopic?.localLabAnchor || requestedLabTopic?.diagramSourceAnchor);
  const lectureNumber = parseProductionLectureNumber(searchQuery);
  const requestedSupplement = matchProductionSupplementFilename(searchQuery);
  const rubricPrintResource = React.useMemo(() => matchRubricPrintFilename(searchQuery, TOPICS), [searchQuery, TOPICS]);
  const rubricResource = React.useMemo(() => matchRubricWorksheetFilename(searchQuery, TOPICS), [searchQuery, TOPICS]) ?? rubricPrintResource;
  const sharedResource = matchSharedTrainingResource(searchQuery);
  const caseResource = matchCaseStudyTrainingResource(searchQuery);
  const csvResource = matchProductionCsvResource(searchQuery);
  const comparisonResource = matchModelComparisonResource(searchQuery);
  const worksheetResource = matchProductionWorksheetResource(searchQuery);
  const catalogResource = rubricResource ?? sharedResource ?? caseResource ?? csvResource ?? comparisonResource ?? worksheetResource;
  const requestedProductionLecture = requestedSupplement ?? productionLectures.find(item => item.number === lectureNumber);
  const productionLecture = showFavoritesOnly ? undefined : requestedProductionLecture;
  const outsideFavoritesLecture = showFavoritesOnly ? requestedProductionLecture : undefined;
  const hasTextSearch = hasSearchQuery && requestedLesson === null && requestedLabNumber === null && requestedAddress === null && !requestedProductionLecture && !requestedLabFile && !requestedDiagramFile && !requestedExampleFile && !catalogResource;
  const projectFilename = hasTextSearch ? projectOutputName(searchQuery) : null;
  const matchingOutputChoices = React.useMemo(() => matchCatalogOutputShortcuts(projectFilename, TOPICS), [TOPICS, projectFilename]);
  const matchingOutputs = React.useMemo(() => new Map(matchingOutputChoices.map(({topic,outputs})=>[topic.id,outputs])), [matchingOutputChoices]);
  const candidateCodeName=normalizePastedFilename(searchQuery);
  const codeIndexNeeded=Boolean(hasTextSearch && !matchingOutputs.size && candidateCodeName &&
    (isExampleCodeReference(candidateCodeName)||(isPartialExampleCodeReference(candidateCodeName)&&/[_\-.]/.test(candidateCodeName))));
  const {state:codeIndex,retry:retryCodeIndex}=useCourseCodeReferences(codeIndexNeeded);
  const codePending=codeIndexNeeded && codeIndex.status!=='ready' && codeIndex.status!=='error';
  const codeLookup=React.useMemo(()=>codeIndexNeeded&&codeIndex.status==='ready'
    ?findTrainingCodeReferences(searchQuery,codeIndex.entries):[],[codeIndexNeeded,codeIndex,searchQuery]);
  const matchingCode=React.useMemo(()=>{
    const result=new Map<string,TrainingCodeReference[]>();
    for(const reference of codeLookup){
      const slug=reference.href.slice('/learn/'.length).split('#')[0];
      const group=result.get(slug)??[];
      group.push(reference);result.set(slug,group);
    }
    return result;
  },[codeLookup]);
  // Exact or partial source matches need no authored-body search. If the
  // public index cannot be loaded, fall back to ordinary text results and
  // mark the code lookup unconfirmed rather than claiming a missing example.
  const needsFullTextSearch=hasTextSearch&&!codePending&&!matchingCode.size;
  // Load full authored search text only for textual queries. Number/lecture/lab
  // lookups and reading aloud remain available without this deferred chunk.
  const [fullSearch, setFullSearch] = React.useState<FullSearchState>({ status: 'idle' });
  const [searchAttempt, retrySearch] = React.useState(0);
  const loadedIndex = React.useRef<{ topics: typeof TOPICS; index: SearchIndex } | null>(null);
  React.useEffect(() => {
    if (!needsFullTextSearch || loadedIndex.current?.topics === TOPICS) return;
    let active = true;
    setFullSearch({ status: 'loading' });
    void import('@/src/lib/homeSearchBodies').then(module => {
      if (!active) return;
      const index = module.buildHomeSearchIndex(TOPICS);
      loadedIndex.current = { topics: TOPICS, index };
      setFullSearch({ status: 'ready', index });
    }).catch(() => {
      if (active) setFullSearch({ status: 'error' });
    });
    return () => { active = false; };
  }, [needsFullTextSearch, searchAttempt, TOPICS]);
  const searchIncomplete = codePending || (needsFullTextSearch && (fullSearch.status !== 'ready' || loadedIndex.current?.topics !== TOPICS));
  const metadataShortcut = searchIncomplete && !codePending && fullSearch.status === 'error' ? matchCatalogMetadataShortcut(searchQuery, TOPICS) : null;
  const searchableTopics = needsFullTextSearch && !searchIncomplete && fullSearch.status === 'ready' ? fullSearch.index : null;


  const searchMatches = React.useMemo(() => {
    const matchesQuery = compileTopicMatcher(searchQuery);
    const matches = TOPICS.filter((topic) => {
      if (requestedProductionLecture || catalogResource || searchIncomplete) return false;
      if (requestedLesson !== null) return normalizeTopicNumber(topic.number) === requestedLesson;
      if (requestedAddress !== null) return topic.slug === requestedAddress;
      if (requestedLabFile) return topic.id === requestedLabFile.id;
      if (requestedDiagramFile) return topic.id === requestedDiagramFile.topic.id;
      if (requestedExampleFile) return topic.id === requestedExampleFile.topic.id;
      if (matchingCode.size) return matchingCode.has(topic.slug);
      if (requestedLabNumber !== null) return Boolean(topic.localLabAnchor || topic.diagramSourceAnchor) && normalizeTopicNumber(topic.number) === requestedLabNumber;
      const searchFields = searchableTopics?.get(topic.id);
      return matchingOutputs.has(topic.id) || !searchFields || matchesQuery(searchFields);
    });
    const ranked = hasTextSearch ? prioritizeExactTopicMatches(searchQuery, matches) : matches;
    if (!matchingOutputs.size) return ranked;
    return [...ranked.filter(topic => matchingOutputs.has(topic.id)), ...ranked.filter(topic => !matchingOutputs.has(topic.id))];
  }, [hasTextSearch, searchIncomplete, searchQuery, searchableTopics, requestedLesson, requestedAddress, requestedLabNumber, requestedLabFile, requestedDiagramFile, requestedExampleFile, requestedProductionLecture, catalogResource, matchingOutputs, matchingCode, TOPICS]);

  const searchScopedTopics = React.useMemo(() => showFavoritesOnly
    ? searchMatches.filter(topic => bookmarks.includes(topic.slug) || bookmarks.includes(topic.id))
    : searchMatches, [showFavoritesOnly, searchMatches, bookmarks]);

  const candidateTopics = React.useMemo(() => selectedContentType === 'all'
    ? searchScopedTopics
    : searchScopedTopics.filter(topic => topic.contentTypes.includes(selectedContentType)), [searchScopedTopics, selectedContentType]);

  // Derived category counts before selected-category restriction
  const categoryCounts = React.useMemo(() => {
    return countTopicCategories(candidateTopics);
  }, [candidateTopics]);

  // Filtered Topics with category filter applied
  const filteredTopics = React.useMemo(() => {
    if (selectedCategory === 'all') return candidateTopics;
    return candidateTopics.filter((topic) => topic.category === selectedCategory);
  }, [candidateTopics, selectedCategory]);

  // Show a targeted recovery even when incidental matches still fill the grid.
  const exactQuery = hasTextSearch ? normalizeTechnicalSearch(searchQuery) : requestedAddress ? normalizeTechnicalSearch(requestedAddress) : '';
  const exactCandidates = showFavoritesOnly && storageStatus !== 'available' ? searchScopedTopics : searchMatches;
  const exactTopic = exactQuery ? exactCandidates.find(topic =>
    normalizeTechnicalSearch(topic.title) === exactQuery || normalizeTechnicalSearch(topic.slug) === exactQuery) : undefined;
  const visibleOutputMatch = matchingOutputs.size > 0 && filteredTopics.some(topic => matchingOutputs.has(topic.id));
  const outputTopic = matchingOutputs.size > 0 && !visibleOutputMatch
    ? exactCandidates.find(topic => matchingOutputs.has(topic.id))
    : undefined;
  const codeTopic=matchingCode.size&&!filteredTopics.some(topic=>matchingCode.has(topic.slug))?exactCandidates.find(topic=>matchingCode.has(topic.slug)):undefined;
  const preferredTopic = exactTopic ?? outputTopic ?? codeTopic;
  const hiddenExactTopic = preferredTopic && filteredTopics.length > 0 && !filteredTopics.includes(preferredTopic) ? preferredTopic : undefined;
  const hiddenOutput = hiddenExactTopic && matchingOutputs.get(hiddenExactTopic.id);
  const exactBlockedByCategory = hiddenExactTopic && selectedCategory !== 'all' && hiddenExactTopic.category !== selectedCategory;
  const exactBlockedByType = hiddenExactTopic && selectedContentType !== 'all' && !hiddenExactTopic.contentTypes.includes(selectedContentType);
  const exactBlockedByFavorites = hiddenExactTopic && showFavoritesOnly && storageStatus === 'available'
    && !searchScopedTopics.includes(hiddenExactTopic);
  const exactBlockingFilters = [
    ...(exactBlockedByCategory ? ['فلتر القسم'] : []),
    ...(exactBlockedByType ? ['فلتر نوع المحتوى'] : []),
    ...(exactBlockedByFavorites ? ['عرض المفضلة فقط'] : []),
  ];

  const canRevealWithoutCategory = selectedCategory !== 'all' && candidateTopics.length > 0;
  const canRevealWithoutType = selectedContentType !== 'all'
    && searchScopedTopics.some(topic => selectedCategory === 'all' || topic.category === selectedCategory);
  const revealScopes = [
    ...(canRevealWithoutCategory ? ['category' as const] : []),
    ...(canRevealWithoutType ? ['type' as const] : []),
    ...(!canRevealWithoutCategory && !canRevealWithoutType ? ['both' as const] : []),
  ];

  const canSearchOutsideFavorites = showFavoritesOnly && hasSearchQuery && !filteredTopics.length
    && !requestedProductionLecture
    && searchMatches.some(topic => (selectedCategory === 'all' || topic.category === selectedCategory)
      && (selectedContentType === 'all' || topic.contentTypes.includes(selectedContentType)));

  const isFiltered =
    selectedCategory !== 'all' ||
    selectedContentType !== 'all' ||
    searchQuery.trim().length > 0 ||
    showFavoritesOnly;

  const visibleTopics = React.useMemo(() => {
    if (isFiltered || isExpanded) {
      return filteredTopics;
    }
    return filteredTopics.slice(0, INITIAL_TOPIC_COUNT);
  }, [filteredTopics, isFiltered, isExpanded]);


  // A storage event can remove a preceding favorite before the opener
  // itself disappears. Track its latest actual position while connected,
  // then keep that slot for the dismissal fallback. Never move focus here:
  // the open preview still owns it.
  React.useLayoutEffect(() => {
    const opener = previewOpener.current;
    if (!showFavoritesOnly || !activeTopicId || !opener?.isConnected) return;
    const index = Array.from(topicGrid.current?.children ?? []).findIndex(card => card.contains(opener));
    if (index >= 0) previewFavoriteCardIndex.current = index;
  }, [showFavoritesOnly, activeTopicId, visibleTopics]);

  function getPreviewFallback() {
    const index = previewFavoriteCardIndex.current;
    previewFavoriteCardIndex.current = null;
    if (index === null) return null;
    const cards = topicGrid.current?.children;
    const next = cards?.[Math.min(index, cards.length - 1)]?.querySelector<HTMLAnchorElement>('h3 a[href]');
    return next ?? document.getElementById('catalog-empty-results-title');
  }

  function handleCatalogBookmark(topicId: string, opener: HTMLButtonElement) {
    const slug = resolveCanonicalSlug(topicId);
    if (showFavoritesOnly && document.activeElement === opener && bookmarks.includes(slug)) {
      const index = visibleTopics.findIndex(topic => topic.slug === slug);
      if (index >= 0) favoriteRemovalFocus.current = { opener, index };
    }
    handleToggleBookmark(topicId);
  }

  React.useEffect(() => {
    const pending = favoriteRemovalFocus.current;
    if (!pending) return;
    favoriteRemovalFocus.current = null;
    const activeElement = document.activeElement;
    if (!showFavoritesOnly || pending.opener.isConnected || (activeElement !== document.body && activeElement !== document.documentElement)) return;

    // Move to a reading link, not another Remove button. If filters leave
    // no visible cards, focus the actual empty or no-match explanation.
    const next = topicGrid.current?.children[Math.min(pending.index, visibleTopics.length - 1)]
      ?.querySelector<HTMLAnchorElement>('h3 a[href]');
    const target = next ?? document.getElementById('catalog-empty-results-title');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: 'instant', block: 'center' });
  }, [showFavoritesOnly, visibleTopics]);

  React.useEffect(() => {
    const from = window.location.href;
    return catalogReturn.takeAfterTraversal(from, restored => {
      if (restored && window.location.href === from) {
        setPendingSharedSearch(null);
        setSearchQuery(restored.query);
        setSelectedCategory(restored.category);
        setSelectedContentType(restored.contentType);
        setShowFavoritesOnly(restored.favorites);
        setIsExpanded(restored.expanded);
        setReturnTarget({ key: restored.target, from });
      }
      setCatalogReady(true);
    });
  }, []);

  React.useEffect(() => {
    if (!returnTarget || (searchIncomplete && (codePending || fullSearch.status !== 'error')) || (showFavoritesOnly && storageStatus === 'loading')) return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.href !== returnTarget.from) { setReturnTarget(null); return; }
      const grid = topicGrid.current;
      const links = [grid, emptyCatalogResults.current, fullSearchFallback.current].flatMap(region =>
        Array.from(region?.querySelectorAll<HTMLElement>('[data-catalog-result]') ?? []));
      const lectureLink = lectureResult.current;
      const target = lectureLink && lectureLink.dataset.catalogResult === returnTarget.key
        ? lectureLink : links.find(link => link.dataset.catalogResult === returnTarget.key);
      // The learner may remove this favorite in the reader before returning.
      // Keep the restored filters and land on a real remaining reading target.
      const fallback = showFavoritesOnly
        ? grid?.querySelector<HTMLElement>('h3 a[href]') ?? document.getElementById('catalog-empty-results-title')
        : null;
      const destination = target ?? fallback ?? document.getElementById('active-filter-bar');
      if (destination?.isConnected) restoreResultFocus(destination);
      setReturnTarget(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returnTarget, visibleTopics, requestedProductionLecture, catalogResource, showFavoritesOnly, storageStatus, searchIncomplete, fullSearch.status, codePending]);

  function rememberCatalogResult(event: React.MouseEvent<HTMLElement>) {
    rememberCatalogTarget(internalSameTabLink(event)?.dataset.catalogResult);
  }

  function rememberCatalogTarget(target?: string) {
    if (target) catalogReturn.remember(window.location.href, {
      query: searchQuery, category: selectedCategory, contentType: selectedContentType,
      favorites: showFavoritesOnly, expanded: isExpanded, target,
    });
  }

  // Keep the reader in the catalog when the expand/collapse control is replaced.
  React.useEffect(() => {
    if (!moveTopicGridFocus.current) return;
    moveTopicGridFocus.current = false;
    const grid = topicGrid.current;
    if (!grid) return;
    const target = isExpanded
      ? grid.children[INITIAL_TOPIC_COUNT]?.querySelector<HTMLElement>('h3 a[href]') ?? grid
      : grid;
    target.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    revealTopicResults(target, reduceMotion ? 'instant' : 'smooth');
  }, [isExpanded]);

  const toggleTopicGrid = () => {
    moveTopicGridFocus.current = true;
    setIsExpanded((expanded) => !expanded);
  };

  // Active topic object for modal
  const activeTopic = React.useMemo(() => {
    if (!activeTopicId) return null;
    return preview?.getPreviewTopic(activeTopicId) ?? null;
  }, [activeTopicId, preview]);

  const activeIndex = React.useMemo(() => {
    if (!activeTopic) return -1;
    return TOPICS.findIndex((t) => t.slug === activeTopic.slug || t.id === activeTopic.id);
  }, [activeTopic, TOPICS]);

  // Resolve Recently Viewed Topic Objects (max 5)
  const recentlyViewedTopics = React.useMemo(() => {
    return recentlyViewed
      .map(findTopic)
      .filter((t): t is HomeCatalogTopic => Boolean(t));
  }, [recentlyViewed, findTopic]);

  const handleNavigateTopic = (direction: 'next' | 'prev') => {
    if (activeIndex === -1) return;
    const targetIdx = direction === 'next' ? activeIndex + 1 : activeIndex - 1;
    if (targetIdx >= 0 && targetIdx < TOPICS.length) {
      handleOpenTopic(TOPICS[targetIdx].slug);
    }
  };

  // Smooth scroll to results
  const scrollToResults = React.useCallback(() => {
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const target = document.getElementById('active-filter-bar') || document.getElementById('topics');
        if (target) revealTopicResults(target, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
      });
    }
  }, []);

  const handleSelectCategory = React.useCallback((category: TopicCategory) => {
    setReturnTarget(null);
    setSelectedCategory(category);
    scrollToResults();
  }, [scrollToResults]);

  const handleSelectContentType = React.useCallback((contentType: ContentType) => {
    setReturnTarget(null);
    setSelectedContentType(contentType);
    scrollToResults();
  }, [scrollToResults]);

  const handleSearchChange = React.useCallback((query: string) => {
    pendingGridFocus.current = null;
    if (!query.trim()) clearSharedTopicSearch();
    setReturnTarget(null);
    setSearchQuery(query);
  }, []);

  const focusCatalogSearch = () => {
    const desktop = window.matchMedia('(min-width: 48rem)').matches;
    if (!desktop && !isMobileSearchOpen) {
      setIsMobileSearchOpen(true);
      return;
    }
    document.getElementById(desktop ? 'catalog-search-desktop' : 'catalog-search-mobile')?.focus();
  };

  const editCatalogSearch = () => <button type="button" onClick={focusCatalogSearch}
    className="mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
    ارجع لتعديل البحث
  </button>;

  const handleSubmitSearch = React.useCallback(() => {
    requestAnimationFrame(() => {
      const target = document.getElementById('shared-resource-search-result') ?? document.getElementById('production-lecture-search-result') ?? document.getElementById('active-filter-bar') ?? document.getElementById('topics');
      target?.focus({ preventScroll: true });
      if (target) revealTopicResults(target);
    });
  }, []);

  const handleToggleFavoritesOnly = React.useCallback(() => {
    setReturnTarget(null);
    setShowFavoritesOnly((prev) => {
      const next = !prev;
      if (next) scrollToResults();
      return next;
    });
  }, [scrollToResults]);

  const clearTopicFilters = () => {
    setReturnTarget(null);
    clearSharedTopicSearch();
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedContentType('all');
    setIsExpanded(false);
  };

  const handleResetFilters = () => {
    clearTopicFilters();
    setShowFavoritesOnly(false);
  };

  const focusTopicGrid = () => {
    pendingGridFocus.current = { origin: document.activeElement, waitingAt: null };
    setGridFocusRequest(request => request + 1);
  };

  // The result can still be absent when a filter action removes its own
  // button while the full-text index is loading. Keep focus on the stable
  // status bar first, then hand it to the actual result after that render.
  // A learner who has moved elsewhere must not be pulled back by the load.
  React.useLayoutEffect(() => {
    const pending = pendingGridFocus.current;
    if (!pending) return;
    const active = document.activeElement;
    if (pending.waitingAt ? active !== pending.waitingAt
      : active !== pending.origin && active !== document.body && active !== document.documentElement) {
      pendingGridFocus.current = null;
      return;
    }
    const status = document.getElementById('active-filter-bar');
    if (searchIncomplete && (codePending || fullSearch.status !== 'error')) {
      if (!pending.waitingAt && status) {
        status.focus({ preventScroll: true });
        revealTopicResults(status);
        pending.waitingAt = status;
      }
      return;
    }
    pendingGridFocus.current = null;
    const destination = topicGrid.current ?? lectureResult.current ?? document.getElementById('catalog-empty-results-title') ?? status;
    if (!destination) return;
    destination.focus({ preventScroll: true });
    revealTopicResults(destination);
  }, [gridFocusRequest, searchIncomplete, fullSearch.status, codePending]);

  const resetFiltersAndFocusResults = (keepFavorites: boolean) => {
    if (keepFavorites) clearTopicFilters();
    else handleResetFilters();
    focusTopicGrid();
  };

  const revealFilteredSearchMatches = (scope: 'category' | 'type' | 'both') => {
    clearSharedTopicSearch();
    if (scope !== 'type') setSelectedCategory('all');
    if (scope !== 'category') setSelectedContentType('all');
    focusTopicGrid();
  };

  // TTS Helper Functions
  const stopTTS = (nextStatus: 'idle' | 'stopped' = 'idle') => {
    activeUtterance.current = null;
    clearAudioStartTimer();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setTTSStatus(nextStatus);
  };

  const closeTTS = (returnFocus = false) => {
    stopTTS();
    setIsTTSActive(false);
    if (returnFocus) {
      for (const target of [audioOpener.current, audioToggle.current]) {
        if (!target?.isConnected || target.disabled || target.closest('[inert], [hidden]') || !target.getClientRects().length) continue;
        target.focus();
        if (document.activeElement === target) break;
      }
    }
    audioOpener.current = null;
  };

  const playTTSForTopic = (topic: HomeCatalogTopic, rate = ttsRate, opener?: HTMLButtonElement | null) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      showGlobalToast('القراءة الصوتية غير متاحة في هذا المتصفح. تقدر تفتح الدرس وتقرأ النص.', 'info', 6500);
      return;
    }
    if (opener) audioOpener.current = opener;
    stopTTS();
    setTtsCurrentTopic(topic);
    setIsTTSActive(true);
    setTTSStatus('pending');

    const plainText = `${topic.title}. ${topic.subtitle}. ${topic.summary}. ${topic.speechExcerpt}`;
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = 'ar-SA';
    utterance.rate = rate;
    activeUtterance.current = utterance;

    utterance.onstart = () => {
      if (activeUtterance.current !== utterance) return;
      clearAudioStartTimer();
      setTTSStatus('playing');
    };
    utterance.onend = () => {
      if (activeUtterance.current !== utterance) return;
      activeUtterance.current = null;
      clearAudioStartTimer();
      setTTSStatus('ended');
    };
    const fail = () => {
      if (activeUtterance.current !== utterance) return;
      activeUtterance.current = null;
      clearAudioStartTimer();
      setTTSStatus('failed');
    };
    utterance.onerror = fail;
    audioStartTimer.current = window.setTimeout(() => {
      if (activeUtterance.current !== utterance) return;
      // Invalidate first, since cancel() may synchronously report an error.
      activeUtterance.current = null;
      clearAudioStartTimer();
      setTTSStatus('start-timeout');
      window.speechSynthesis.cancel();
    }, SPEECH_START_DEADLINE_MS);

    try {
      const synthesis = window.speechSynthesis;
      synthesis.speak(utterance);
      if (activeUtterance.current === utterance && synthesis.paused) synthesis.resume();
    } catch {
      fail();
    }
  };

  const pauseTTS = () => {
    if (ttsStatus === 'playing' && window.speechSynthesis?.speaking) {
      window.speechSynthesis.pause();
      setTTSStatus('paused');
    }
  };

  const resumeTTS = () => {
    if (window.speechSynthesis && ttsStatus === 'paused' && activeUtterance.current?.rate === ttsRate) {
      window.speechSynthesis.resume();
      setTTSStatus('playing');
    } else if (ttsCurrentTopic) {
      playTTSForTopic(ttsCurrentTopic);
    } else if (TOPICS.length > 0) {
      playTTSForTopic(TOPICS[0]);
    }
  };

  return (
    <>
      {/* 1. Onboarding Hero & Pathways directly under Navbar */}
      {!showFavoritesOnly && (
        <div className="home-onboarding max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          {/* Hero Section */}
          <section className="home-hero mb-6 sm:mb-8" aria-labelledby="home-hero-title">
            <div className="home-hero-copy">
              <span className="home-hero-kicker"><span dir="ltr" className="font-brand">Ai_agents</span> · سلاح العصر</span>
              <h1 id="home-hero-title" className="home-hero-title">
                من فكرة أولية إلى منتج برمجي <em>تقدر تختبره وتطلقه</em>
              </h1>
              <p className="home-hero-description">
                ابدأ من مشكلة حقيقية، واستخدم وكلاء الذكاء الاصطناعي لتخطيط الحل وبنائه. بعد ما يشتغل التطبيق، تعلّم كيف تراجعه وتختبره وتنشره، وتشرح قراراتك بأدلة من مشروعك.
              </p>
              <div className="home-hero-actions">
                <Link href={`/learn/${firstTopic.slug}`} className="home-hero-button home-hero-button-primary min-h-[44px]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>ابدأ بالموضوع الأول</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  disabled={!catalogReady}
                  className="home-hero-button home-hero-button-secondary min-h-[44px] disabled:cursor-default disabled:opacity-60"
                  onClick={(event) => handleOpenTopic(firstTopic.id, undefined, event.currentTarget)}
                  aria-haspopup="dialog"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>معاينة سريعة</span>
                </button>
              </div>
              <div className="home-hero-facts" aria-label="معلومات المسار">
                <span className="home-hero-fact">المدة الرسمية للبرنامج: 40 ساعة.</span>
                <span className="home-hero-fact"><strong dir="ltr">{TOPICS.length}</strong> موضوعًا متاحًا</span>
                <span className="home-hero-fact"><strong dir="ltr">{proposedGroupCount}</strong> مراحل لبناء المشروع</span>
                <span className="home-hero-fact"><Route className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" /> يمكنك فتح أي موضوع مباشرة</span>
              </div>
              <Link href="/start#project-path" className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-md">
                استكشف خارطة رحلة المشروع <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="home-lesson-card" aria-label="معاينة الموضوع الأول">
              <div className="home-lesson-topline">
                <span dir="ltr" className="home-lesson-label">TOPIC 01 · START HERE</span>
                <span dir="ltr">Ai_agents / 01</span>
              </div>
              <h2>{renderWithTechTerms(firstTopic.title)}</h2>
              <p className="home-lesson-subtitle">{renderWithTechTerms(firstTopic.subtitle)}</p>
              <p className="home-lesson-goal">{renderWithTechTerms(firstTopicGoal)}</p>
              {firstTopic.outputs[0] && (
                <div className="home-lesson-output">
                  <small>مخرجك الأول</small>
                  <code dir="ltr">{firstTopic.outputs[0]}</code>
                </div>
              )}
              <p className="home-lesson-footer">ابدأ بمشروعك أنت، وكل موضوع يبني على مخرج واضح.</p>
            </div>
          </section>

          <ProductionTrackCallout />

          {/* Interactive Mini-Example */}
          <InteractiveWorkflowExample className="mb-6 sm:mb-8" />

          {/* New Section: كيف تبدأ حسب مستواك؟ */}
          <section className="mb-6 sm:mb-8" aria-labelledby="start-by-level-title">
            <div className="mb-4">
              <span className="text-xs font-bold text-[var(--primary)] uppercase tracking-wider">
                توجيه مخصص للمتعلم
              </span>
              <h2 id="start-by-level-title" className="text-xl sm:text-2xl font-black text-[var(--text-main)] mt-1">
                كيف تبدأ حسب مستواك؟
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                اختر المسار الأنسب لخبرتك وهدفك الحالي للوصول إلى المحتوى العملي الأكثر فائدة لك مباشرة.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {/* بطاقة 1: مبتدئ تماماً (أول مشروع لي) */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between hover:border-[var(--primary-border)] hover:shadow-sm transition-all">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                      <Compass className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100/60 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
                      المسار التأسيسي
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[var(--text-main)]">مبتدئ تمامًا (أول مشروع لي)</h3>
                  <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                    {renderWithTechTerms('نبدأ معك خطوة بخطوة من الصفر: صياغة فكرة مشروع حقيقية، تحديد نطاق النسخة الأولى (MVP)، وطرح أسئلة التحدي لبلورة الفكرة قبل كتابة الكود.')}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--border-color)]/60 flex flex-col gap-2">
                  <Link
                    href="/learn/project-idea-mvp"
                    className="w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--action-bg)] text-[var(--action-text)] text-xs font-bold hover:bg-[var(--action-bg-hover)] transition-colors"
                  >
                    <span>ابدأ بفكرة المشروع (Topic 01)</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/start"
                    className="w-full inline-flex min-h-[44px] items-center justify-center gap-1 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] font-semibold"
                  >
                    <span>دليل البداية وخطوات الطالب الأولى ←</span>
                  </Link>
                </div>
              </div>

              {/* بطاقة 2: لدي فكرة وأريد التخطيط والتصميم */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between hover:border-[var(--primary-border)] hover:shadow-sm transition-all">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                      <Layers className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100/60 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300">
                      المعمارية والتصميم
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[var(--text-main)]">لدي فكرة وأريد التخطيط والتصميم</h3>
                  <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                    {renderWithTechTerms('فكرتك واضحة؟ انتقل مباشرة لتوثيق المتطلبات (PRD)، نمذجة مسارات النظام ومخططات UML وقواعد البيانات (ERD)، ثم تصميم الواجهات في Stitch.')}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--border-color)]/60 flex flex-col gap-2">
                  <Link
                    href="/learn/stitch-to-frontend"
                    className="w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--action-bg)] text-[var(--action-text)] text-xs font-bold hover:bg-[var(--action-bg-hover)] transition-colors"
                  >
                    <span>جلسة تصميم الواجهات و <bdi dir="ltr">Stitch</bdi></span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/diagrams"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-center text-xs font-semibold text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-main)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <span>افتح دليل اختيار المخططات <span aria-hidden="true">←</span></span>
                  </Link>
                </div>
              </div>

              {/* بطاقة 3: أريد برومبتات ومخططات جاهزة */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between hover:border-[var(--primary-border)] hover:shadow-sm transition-all">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
                      <Sparkles className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-100/60 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300">
                      أدوات ومخرجات جاهزة
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[var(--text-main)]">أريد برومبتات ومخططات جاهزة</h3>
                  <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                    تبحث عن قوالب برومبتات مهندسة ومجربة لتوجيه وكلاء الذكاء الاصطناعي، أو مخططات تفاعلية جاهزة للنسخ والتعديل المباشر لمشروعك؟
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--border-color)]/60 flex flex-col gap-2">
                  <Link
                    href="/prompts"
                    className="w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--action-bg)] text-[var(--action-text)] text-xs font-bold hover:bg-[var(--action-bg-hover)] transition-colors"
                  >
                    <span>استكشف مكتبة البرومبتات</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/learn/diagram-lab"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-center text-xs font-semibold text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-main)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <span>جرّب مختبر المخططات التفاعلي <span aria-hidden="true">←</span></span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 2. Search Header and Filter Toolbar placed below Hero & Pathways */}
      <SearchHeader
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSubmitSearch={handleSubmitSearch}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        audioToggleRef={audioToggle}
        onToggleTTS={() => {
          if (isTTSActive) closeTTS();
          else playTTSForTopic((activeTopic && findTopic(activeTopic.slug)) || firstTopic, ttsRate, audioToggle.current);
        }}
        isTTSActive={isTTSActive}
        isMobileSearchOpen={isMobileSearchOpen}
        onToggleMobileSearch={toggleMobileSearch}
        bookmarksCount={verifiedBookmarksCount}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavoritesOnly={handleToggleFavoritesOnly}
      />

      <FilterToolbar
        ready={catalogReady}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        selectedContentType={selectedContentType}
        onSelectContentType={handleSelectContentType}
        totalTopicsCount={TOPICS.length}
        filteredCount={searchIncomplete ? null : filteredTopics.length}
        fullSearchPending={searchIncomplete ? (!codePending && fullSearch.status === 'error' ? 'error' : 'loading') : undefined}
        productionOutsideFavorites={Boolean(outsideFavoritesLecture)}
        hasSharedResource={Boolean(sharedResource)}
        hasCaseStudyResource={Boolean(caseResource)}
        hasProductionCsvResource={Boolean(csvResource)}
        hasModelComparisonResource={Boolean(comparisonResource)}
        hasProductionWorksheetResource={Boolean(worksheetResource)}
        hasRubricWorksheet={Boolean(rubricResource)}
        hasRubricPrint={Boolean(rubricPrintResource)}
        hasProductionLecture={Boolean(requestedProductionLecture && !requestedSupplement)}
        hasProductionSupplement={Boolean(requestedProductionLecture && requestedSupplement)}
        searchQuery={searchQuery}
        onResetFilters={() => resetFiltersAndFocusResults(false)}
        bookmarksCount={verifiedBookmarksCount}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavoritesOnly={handleToggleFavoritesOnly}
        categoryCounts={searchIncomplete || (showFavoritesOnly && verifiedBookmarksCount === null) ? undefined : categoryCounts}
      />

      {/* 3. Main Topic Explorer */}
      <div className={`page-shell catalog-result-shell flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-6 ${isTTSActive ? 'pb-32 sm:pb-28' : 'pb-10'}`} style={isTTSActive && activeTopic ? { paddingBottom: '9rem' } : undefined}>
        {/* Favorites Active Banner */}
        {showFavoritesOnly && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs dark:border-rose-900/50 dark:bg-rose-950/40">
            <div className="min-w-0">
              <p className="font-bold text-rose-800 dark:text-rose-200">
                <span aria-hidden="true">❤️ </span>
                {verifiedBookmarksCount === null
                  ? 'المفضلة: العدد غير مؤكّد'
                  : `المفضلة: ${verifiedBookmarksCount} محفوظة${searchIncomplete ? ' · نتائج البحث غير مؤكّدة' : ` · ${filteredTopics.length} ظاهرة`}`}
              </p>
              <p id="catalog-favorites-exit-hint" className="mt-1 leading-5 text-[var(--text-muted)]">الخروج من المفضلة ما بيمسح المحفوظات، وبخلّي البحث وفلاتر القسم والنوع زي ما هي.</p>
            </div>
            <button
              type="button"
              aria-describedby="catalog-favorites-exit-hint"
              onClick={() => {
                setShowFavoritesOnly(false);
                focusTopicGrid();
              }}
              className="min-h-[44px] max-w-full cursor-pointer rounded-lg px-2.5 py-1 text-start text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] dark:text-rose-300 dark:hover:bg-rose-900/50"
            >
              اطلع من عرض المفضلة <span aria-hidden="true">←</span>
            </button>
          </div>
        )}

        {!showFavoritesOnly && <EntryQuestion />}

        {/* Guided practice session: one page across design → frontend */}
        {!showFavoritesOnly && (
          <Link
            href="/learn/stitch-to-frontend"
            className="mb-4 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-2xs transition-colors hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/20 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white" aria-hidden="true">
                <Route className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  جلسة تطبيقية · 3 ساعات · تجمع المواضيع 18–37
                </p>
                <p className="mt-0.5 text-sm font-black text-[var(--text-main)]">
                  من تصميم Stitch إلى Frontend احترافي
                </p>
                <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
                  فحص المشروع، خطة Next.js، دورة Spec Kit، ومراجعة UI/UX Pro Max — ثم تنفيذ مهمة واحدة قابلة للمراجعة.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[var(--action-bg)] px-4 py-2 text-xs font-black text-[var(--action-text)] sm:self-auto">
              افتح الجلسة
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        )}

        {/* Persistence status notice */}
        <LearnerPersistenceNotice status={storageStatus} className="mb-4" />

        {/* Recently Viewed Section (tracks last 5 topics opened) */}
        {!showFavoritesOnly && (
          <>
            <RecentHistoryPersistenceNotice status={recentHistoryStatus} onRetry={retryRecentHistory} />
            <RecentlyViewedSection
              topics={recentlyViewedTopics}
              onClear={handleClearRecentlyViewed}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
            />
          </>
        )}

        <HistoricalSavedItems bookmarks={bookmarks} recentlyViewed={recentlyViewed} historicalTopics={historicalTopics} findTopic={findTopic} />

        {/* Active Filter Indicator Bar */}
        {isFiltered && (
          <div
            id="active-filter-bar" tabIndex={-1} role="group" aria-label="نتائج تصفية المواضيع"
            className="mb-4 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:px-4 rounded-xl border border-[var(--primary-border,var(--border-color))] bg-[var(--primary-light)]/40 text-xs shadow-2xs scroll-mt-56 md:scroll-mt-36 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[var(--text-main)] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" aria-hidden="true" />
                الفلتر النشط:
              </span>
              {selectedCategory !== 'all' && (
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] font-semibold text-[var(--text-main)]">
                  قسم: {CATEGORY_METADATA.find((c) => c.id === selectedCategory)?.label ?? selectedCategory}
                </span>
              )}
              {selectedContentType !== 'all' && (
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] font-semibold text-[var(--text-main)]">
                  نوع: {CONTENT_TYPE_LABELS[selectedContentType] ?? selectedContentType}
                </span>
              )}
              {searchQuery.trim().length > 0 && (
                <span className="min-w-0 break-all rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 font-semibold text-[var(--text-main)]">
                  {rubricPrintResource ? 'بحث باسم نسخة الطباعة' : rubricResource ? 'بحث باسم ورقة دليل التقييم' : worksheetResource ? 'بحث باسم قالب محاضرة الإنتاج' : comparisonResource ? 'بحث باسم مادة مقارنة الموديلات' : csvResource ? 'بحث باسم عينة CSV' : caseResource ? 'بحث باسم ملف مسودات دراسة الحالة' : sharedResource ? 'بحث باسم قالب عام' : requestedSupplement ? 'بحث باسم ملف مختبر إضافي' : requestedProductionLecture ? 'بحث برقم محاضرة الإنتاج' : requestedLabFile ? 'بحث باسم ملف التدريب' : requestedDiagramFile ? 'بحث باسم مصدر المخطط' : requestedExampleFile ? 'بحث باسم مصدر مثال إضافي' : matchingCode.size ? 'بحث باسم كود داخل الشرح' : requestedLabNumber !== null ? (requestedLabTopic?.diagramSourceAnchor ? 'بحث برقم تمرين المصدر' : 'بحث برقم المختبر') : requestedAddress !== null ? 'بحث برابط درس' : requestedLesson === null ? 'بحث' : 'بحث برقم الدرس'}: &quot;{searchQuery}&quot;
                </span>
              )}
              {showFavoritesOnly && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-900 font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                  ❤️ المفضلة
                </span>
              )}
              <span className="text-[11px] text-[var(--text-muted)] font-mono">
                {rubricPrintResource ? 'نسخة طباعة فارغة' : rubricResource ? 'ورقة تقييم فارغة' : worksheetResource ? 'قالب محاضرة فارغ' : comparisonResource ? 'مادة مقارنة الموديلات' : csvResource ? 'عينة CSV اصطناعية' : caseResource ? 'ملف مسودات دراسة الحالة' : sharedResource ? 'قالب عام منفصل' : requestedSupplement ? (outsideFavoritesLecture ? 'مختبر إضافي خارج عرض المفضلة' : 'مختبر إضافي من مسار الإنتاج') : requestedProductionLecture ? (outsideFavoritesLecture ? 'محاضرة خارج عرض المفضلة' : 'نتيجة من مسار الإنتاج') : searchIncomplete ? 'عدد النتائج غير مؤكّد' : showFavoritesOnly && verifiedBookmarksCount === null ? 'عدد المواضيع المفضلة المطابقة غير مؤكّد' : `(${filteredTopics.length} من أصل ${TOPICS.length} موضوعاً)`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => resetFiltersAndFocusResults(false)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[var(--action-bg)] hover:bg-[var(--action-bg-hover)] text-[var(--action-text)] text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1 shrink-0"
            >
              {hasSearchQuery ? 'إعادة ضبط البحث والفلاتر' : 'إعادة ضبط الفلاتر'}
            </button>
            {hasSearchQuery && !showFavoritesOnly && (
              <TopicSearchShare state={{ query: searchQuery, category: selectedCategory, contentType: selectedContentType }} />
            )}
          </div>
        )}

        {/* Learner Progress Bar at top of topics index */}
        <LearnerProgressBar
          topics={TOPICS}
          selectedCategory={selectedCategory}
          className="mb-6"
        />

        {codeIndexNeeded&&codeIndex.status==='error'&&<div className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-6" role="status">
          تعذّر تحميل فهرس أسماء الكود. البحث النصي ممكن يلاقي درسًا، لكن نتيجة البحث باسم الكود غير مؤكّدة.
          <button type="button" onClick={()=>{document.getElementById('active-filter-bar')?.focus({preventScroll:true});retryCodeIndex();}} className="ms-2 min-h-[44px] rounded-lg px-2 font-bold text-[var(--primary)] underline">أعد تحميل فهرس أسماء الكود</button>
        </div>}
        {/* Dynamic Topic Grid */}
        {hiddenExactTopic && exactBlockingFilters.length > 0 && (
          <aside aria-label="الدرس المطابق مخفي بفلتر" className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-main)]">
            <p>{hiddenOutput ? <>الملف <code className="[overflow-wrap:anywhere]"><bdi dir="ltr">{hiddenOutput.join(" · ")}</bdi></code> من مخرجات درس: </> : 'في درس مطابق بالضبط: '}<bdi dir="auto" className="font-bold">{hiddenExactTopic.title}</bdi>. مخبّيه {exactBlockingFilters.join(' و')}.</p>
            {exactBlockedByFavorites && <p className="mt-1 text-xs text-[var(--text-muted)]">عرض الدرس خارج المفضلة ما بيمسح أي درس حفظته.</p>}
            <button type="button" onClick={() => {
              clearSharedTopicSearch();
              if (exactBlockedByCategory) setSelectedCategory('all');
              if (exactBlockedByType) setSelectedContentType('all');
              if (exactBlockedByFavorites) setShowFavoritesOnly(false);
              focusTopicGrid();
            }}
              className="mt-1 inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اعرض الدرس المطابق مع إبقاء البحث</button>
          </aside>
        )}
        {outsideFavoritesLecture && (
          <aside aria-labelledby="outside-favorites-lecture-title" className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
            <h3 id="outside-favorites-lecture-title" className="text-sm font-bold text-[var(--text-main)]">{requestedSupplement ? 'مختبر إضافي خارج قائمة المفضلة' : 'محاضرة مطابقة خارج قائمة المفضلة'}</h3>
            <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{requestedSupplement ? 'المفضلة بتعرض المواضيع الأساسية فقط. افتح شرح المختبر بدون تغيير المفضلة أو البحث، وبدون تنزيل تلقائي.' : 'المفضلة بتعرض مواضيع المسار الأساسي، وترقيم محاضرات الإنتاج منفصل. افتح المحاضرة من هون بدون ما تغيّر المفضلة أو تمسح البحث.'}</p>
            <Link ref={lectureResult} id="production-lecture-search-result" href={outsideFavoritesLecture.href} prefetch={false} data-catalog-result={requestedSupplement ? `production-supplement:${requestedSupplement.title}` : `production:${outsideFavoritesLecture.number}`} onClickCapture={rememberCatalogResult}
              className="mt-2 inline-flex min-h-[44px] scroll-mt-56 items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:scroll-mt-36">
              <span className="min-w-0 [overflow-wrap:anywhere]">{requestedSupplement ? 'مختبر إضافي للمحاضرة' : 'محاضرة'} <bdi dir="ltr">{outsideFavoritesLecture.number}</bdi> · {requestedSupplement ? <bdi dir="ltr">{requestedSupplement.title}</bdi> : outsideFavoritesLecture.title}</span>
            </Link>
            {editCatalogSearch()}
          </aside>
        )}
        {catalogResource ? (
          <section aria-labelledby="shared-resource-search-title" className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
            <h3 id="shared-resource-search-title" className="font-black text-[var(--text-main)]">{rubricPrintResource ? 'نسخة HTML فارغة للطباعة' : rubricResource ? 'ورقة دليل تقييم ذاتي فارغة' : worksheetResource ? 'قالب محاضرة إنتاج فارغ' : comparisonResource ? 'مادة مقارنة موديلات أصلية' : csvResource ? 'عينة بيانات CSV للمحاضرة 18' : caseResource ? 'مسودات دراسة الحالة الأصلية' : 'قالب تدريب عام فارغ'}</h3>
            <p id="shared-resource-search-description" className="mt-1 text-sm leading-7 text-[var(--text-muted)]">{rubricPrintResource ? 'لقينا نسخة HTML للطباعة من معايير الموضوع. مش Markdown للتحرير، ولا تقييمًا محفوظًا أو ملفًا من جهازك. هذا اختصار خارج الفلاتر والمفضلة؛ يفتح خيار الطباعة دون تنزيل أو طباعة تلقائية.' : rubricResource ? 'لقينا ورقة معايير هذا الموضوع في فهرس المواد. هي نسخة فارغة، مش تقييمك المحفوظ أو ملف من مشروعك. هذا اختصار للورقة خارج فلاتر المواضيع والمفضلة؛ يفتح قسم المعايير بدون تنزيل تلقائي أو تغيير الفلاتر.' : worksheetResource ? 'لقينا قالب المحاضرة الفارغ، مش ورقة تقييم ذاتي أو مخرج مشروع أو نتيجة اختبار. ترقيم محاضرات الإنتاج منفصل عن المواضيع الأساسية؛ هذا اختصار خارج فلاتر المواضيع والمفضلة يفتح القالب دون تنزيل تلقائي أو تغيير الفلاتر.' : comparisonResource ? 'مدخل اصطناعي أو قالب فارغ منشور للمقارنة، مش نتيجة نموذج أو ملف مشروع. هذا اختصار خارج فلاتر المواضيع والمفضلة؛ يفتح الشرح وخيار التنزيل بدون تنزيل تلقائي أو تغيير الفلاتر.' : csvResource ? 'عينة بيانات اصطناعية منشورة للمحاضرة 18، مش قالبًا فارغًا أو مخرج مشروع أو نتيجة اختبار. هذا اختصار خارج فلاتر المواضيع والمفضلة؛ يفتح شرح العينة وخيار تنزيلها بدون تنزيل تلقائي أو تغيير الفلاتر.' : caseResource ? 'ملف واحد فيه مسودات قبول BorrowHub الأصلية، مش نتائج اختبار أو اختياراتك أو ملف من جهازك. هذا اختصار خارج فلاتر المواضيع والمفضلة؛ يفتح خيار تنزيل الملف بدون تنزيل تلقائي أو تغيير الفلاتر.' : 'لقينا اسم ملف منشور في فهرس المواد، مش درس أو محاضرة أو نتيجة محفوظة. فلاتر المواضيع والمفضلة لا تنطبق على القالب؛ الرابط بيفتح شرحه بدون تنزيل تلقائي أو تغيير الفلاتر.'}</p>
            {rubricResource && <p className="mt-1 text-sm font-bold text-[var(--text-main)]">{rubricResource.topic.title}</p>}
            <Link ref={lectureResult} id="shared-resource-search-result" aria-describedby="shared-resource-search-description" href={catalogResource.href} prefetch={false} data-catalog-result={`shared-resource:${catalogResource.filename}`} onClickCapture={rememberCatalogResult}
              className="mt-2 inline-flex min-h-[44px] max-w-full scroll-mt-56 items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:scroll-mt-36">
              <span className="min-w-0 [overflow-wrap:anywhere]">افتح {catalogResource.title}: <bdi dir="ltr" className={rubricResource ? 'block text-left font-mono text-xs leading-6' : undefined}>{catalogResource.filename}</bdi></span>
            </Link>
            {editCatalogSearch()}
          </section>
        ) : searchIncomplete ? (
          <section ref={fullSearchFallback} onClickCapture={rememberCatalogResult} aria-labelledby="catalog-full-search-title" className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
            <h3 id="catalog-full-search-title" className="font-black text-[var(--text-main)]">
              {codePending ? 'جارٍ تجهيز فهرس أسماء الكود…' : fullSearch.status === 'error' ? 'تعذّر تحميل نصوص البحث الكامل' : 'جارٍ تجهيز نصوص البحث الكامل…'}
            </h3>
            <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">
              {codePending ? 'نحمّل فهرس الأسماء العامة فقط؛ عبارة البحث تبقى على هذا الجهاز.' : fullSearch.status === 'error' ? 'ما قدرنا نفحص كل نصوص الدروس. هذا لا يعني أن نتائج البحث صفر.' : 'سنبحث في نصوص الدروس كاملة على هذا الجهاز. عبارة البحث والفلاتر ستبقى كما هي.'}
            </p>
            {metadataShortcut && <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
              <p className="text-sm leading-7 text-[var(--text-main)]">
                {metadataShortcut.outputs.length ? <>لقينا {metadataShortcut.outputs.length > 1 ? "مسارات الملفات" : "اسم الملف"} <bdi className="[overflow-wrap:anywhere]" dir="ltr">{metadataShortcut.outputs.join(" · ")}</bdi> ضمن مخرجات درس واحد في الفهرس.</> : 'لقينا اسمًا أو معرّفًا مطابقًا لدرس واحد في الفهرس.'}
              </p>
              <p id="catalog-shortcut-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">هذا اختصار من الفهرس العام، مش نتيجة بحث كامل. ممكن يكون خارج الفلاتر أو المفضلة الحالية؛ فتحه لا يغيّرها ولا ينزّل ملفًا. راجع شروط المخرج في الدرس.</p>
              <Link id="catalog-exact-metadata-shortcut" prefetch={false}
                href={`/learn/${metadataShortcut.topic.slug}${metadataShortcut.outputs.length ? '#' + READER_ANCHORS.outputs : ''}`}
                data-catalog-result={`${metadataShortcut.topic.slug}:${metadataShortcut.outputs.length ? 'outputs' : 'title'}`}
                aria-describedby="catalog-shortcut-scope"
                className="mt-1 inline-flex min-h-[44px] max-w-full items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <span className="min-w-0 [overflow-wrap:anywhere]">{metadataShortcut.outputs.length ? 'شوف مخرجات درس: ' : 'اقرأ الدرس: '}<bdi dir="auto">{metadataShortcut.topic.title}</bdi></span>
              </Link>
            </div>}
            {!codePending && fullSearch.status === 'error' && matchingOutputChoices.length > 1 && <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
              <p className="text-sm leading-7 text-[var(--text-main)]">لقينا اسم الملف ضمن مخرجات <bdi dir="ltr">{matchingOutputChoices.length}</bdi> موضوعًا في الفهرس. اختَر الدرس اللي تحتاجه، بدل ما نختار واحدًا عنك.</p>
              <p id="catalog-output-choices-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">هذه اختصارات من الفهرس العام، مش نتائج بحث كامل. ممكن تكون خارج الفلاتر أو المفضلة الحالية؛ فتحها لا يغيّرها ولا ينزّل ملفًا. راجع الشروط المرفقة بالمخرجات في الدرس.</p>
              <ul aria-label="مخرجات مطابقة من الفهرس العام" className="mt-2 grid gap-2 sm:grid-cols-2">
                {matchingOutputChoices.map(({topic,outputs}) => <li key={topic.id} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
                  <Link prefetch={false} href={`/learn/${topic.slug}#${READER_ANCHORS.outputs}`} data-catalog-result={`${topic.slug}:outputs`}
                    aria-describedby="catalog-output-choices-scope"
                    className="flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <span className="basis-full min-w-0 [overflow-wrap:anywhere]">شوف مخرجات الموضوع <bdi dir="ltr">{topic.number}</bdi>: <bdi dir="auto">{topic.title}</bdi></span>
                    {outputs.map(output => <bdi key={output} dir="ltr" className="basis-full min-w-0 [overflow-wrap:anywhere] font-mono">{output}</bdi>)}
                  </Link>
                </li>)}
              </ul>
            </div>}
            {!codePending && fullSearch.status === 'error' && <button type="button" onClick={() => {
              document.getElementById('active-filter-bar')?.focus({ preventScroll: true });
              setFullSearch({ status: 'loading' });
              retrySearch(n => n + 1);
            }} className="mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب تحميل البحث مرة ثانية</button>}
            {!codePending && fullSearch.status === 'error' && <div className="flex flex-wrap gap-2">
              {editCatalogSearch()}
              <a href="/learn#learn-stage-index" data-catalog-result="empty:stages" className="mt-2 inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح الدروس حسب المرحلة</a>
            </div>}
          </section>
        ) : labNumberUnavailable ? (
          <div ref={emptyCatalogResults} onClickCapture={rememberCatalogResult} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
            <h3 id="catalog-empty-results-title" tabIndex={-1} className="rounded-md font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              {requestedLabTopic ? 'هذا الموضوع موجود، لكن لا يوجد له مختبر مفهرس' : 'لا يوجد موضوع بهذا الرقم في المسار الأساسي'}
            </h3>
            <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">
              بحث المختبر يشير لرقم الموضوع الأساسي <bdi dir="ltr">{requestedLabNumber}</bdi>، مش رقم محاضرة الإنتاج. {requestedLabTopic && <>تقدر تقرأ <bdi dir="auto" className="font-bold">{requestedLabTopic.title}</bdi> مباشرةً؛ ممكن يكون فيه أمثلة أخرى غير مفهرسة كمختبر تشغيل محلي.</>}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {requestedLabTopic && <Link href={`/learn/${requestedLabTopic.slug}`} prefetch={false} data-catalog-result={`${requestedLabTopic.slug}:lab-fallback`} className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقرأ الموضوع كاملاً</Link>}
              <Link href="/learn#learn-local-labs" prefetch={false} data-catalog-result="empty:labs" className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف فهرس المختبرات المتاحة</Link>
            </div>
            {editCatalogSearch()}
          </div>
        ) : productionLecture ? (
          <section aria-labelledby="production-lecture-search-title" className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
            <h3 id="production-lecture-search-title" className="font-black text-[var(--text-main)]">{requestedSupplement ? 'مختبر إضافي من مسار الإنتاج' : 'محاضرة من مسار الإنتاج'}</h3>
            <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">{requestedSupplement ? `هذا ملف تدريب إضافي للمحاضرة ${requestedSupplement.number}، مش من مختبرات المواضيع الأساسية أو القوالب. الرابط بيفتح الشرح بدون تنزيل أو تشغيل تلقائي، وفلاتر المواضيع لا تنطبق عليه.` : 'ترقيم المحاضرات مستقل عن ترقيم المواضيع وفلاترها.'}</p>
            <Link ref={lectureResult} id="production-lecture-search-result" href={productionLecture.href} prefetch={false} data-catalog-result={requestedSupplement ? `production-supplement:${requestedSupplement.title}` : `production:${productionLecture.number}`} onClickCapture={rememberCatalogResult} className="mt-2 inline-flex min-h-[44px] scroll-mt-56 items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:scroll-mt-36">
              <span className="min-w-0 [overflow-wrap:anywhere]">{requestedSupplement ? 'مختبر إضافي للمحاضرة' : 'محاضرة'} <bdi dir="ltr">{productionLecture.number}</bdi> · {requestedSupplement ? <bdi dir="ltr">{requestedSupplement.title}</bdi> : productionLecture.title}</span>
            </Link>
            {editCatalogSearch()}
          </section>
        ) : visibleTopics.length > 0 ? (
          <>
            <noscript>
              <div className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7 text-[var(--text-muted)]">
                <p>روابط القراءة بتشتغل بدون JavaScript، بس البحث والتصفية في هذه الصفحة ما بيشتغلوا. إذا بتدور على درس أو محاضرة إنتاج، افتح الفهرس المناسب. أسماء ملفات التدريب موجودة في فهرس المختبرات؛ استخدم بحث المتصفح هناك.</p>
                <div className="mt-1 flex flex-wrap gap-x-3">
                  <a href="/learn#learn-stage-index" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح الدروس حسب المرحلة</a>
                  <a href="/learn#learn-local-labs" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح أسماء ملفات المختبرات</a>
                  <a href="/learn/production#lectures" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح محاضرات الإنتاج السبع</a>
                  <a href={PRODUCTION_SUPPLEMENT_DIRECTORY_PATH} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح مختبرات الإنتاج الإضافية</a>
                  <a href="/start#start-next-action" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح بطاقة خطوتي الجاية</a>
                  <a href="/learn#learn-local-lab-log-title" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح سجل المختبر الفارغ</a>
                </div>
              </div>
            </noscript>
            <p id="catalog-local-lab-scope" className="sr-only">يفتح شرح المختبر والكود داخل الدرس. لا يشغّل الكود ولا ينزّل ملفًا ولا يحفظ موضع القراءة تلقائيًا.</p>
            <p id="catalog-diagram-source-scope" className="sr-only">تمرين مصدر مخطط مستقل، ليس مختبر تشغيل برمجيًا. يفتح الشرح؛ لا يصيّر الرسم ولا ينزّل ملفًا تلقائيًا.</p>
            <p id="catalog-bookmark-scope" className="sr-only">المفضلة بتضيف رابط الدرس لقائمتك، وما بتحفظ نسخة للقراءة بدون نت.</p>
            <div ref={topicGrid} onClickCapture={rememberCatalogResult} id="topics" tabIndex={-1} role="group" aria-label="المواضيع" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 scroll-mt-56 md:scroll-mt-36 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              {visibleTopics.map((topic) => (
                <div key={topic.id}>
                  <TopicCard
                    ready={catalogReady}
                    topic={topic}
                    searchQuery={searchQuery}
                    matchingOutputs={matchingOutputs.get(topic.id)}
                    matchingLabFilename={requestedLabFile?.id === topic.id ? requestedLabFile.labDownloadFilename : undefined}
                    matchingDiagramFile={requestedDiagramFile?.topic.id === topic.id ? requestedDiagramFile.file : undefined}
                    matchingExampleFile={requestedExampleFile?.topic.id === topic.id ? requestedExampleFile.file : undefined}
                    matchingCodeReferences={matchingCode.get(topic.slug)}
                    onOpenTopic={handleOpenTopic}
                    onListenTopic={(opener) => playTTSForTopic(topic, ttsRate, opener)}
                    isCurrentlySpeaking={ttsStatus === 'playing' && ttsCurrentTopic?.id === topic.id}
                    isBookmarked={bookmarks.includes(topic.slug) || bookmarks.includes(topic.id)}
                    onToggleBookmark={handleCatalogBookmark}
                  />
                </div>
              ))}
            </div>

            {/* Keep a native route to the full catalog even before hydration. */}
            {!isFiltered && filteredTopics.length > INITIAL_TOPIC_COUNT && (
              <div id="catalog-list-actions" className="mt-8 flex flex-col items-center justify-center gap-3">
                {catalogReady && (
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls="topics"
                    onClick={toggleTopicGrid}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${isExpanded
                      ? 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--border-color)]'
                      : 'bg-[var(--action-bg)] text-[var(--action-text)] shadow-sm hover:bg-[var(--action-bg-hover)]'}`}
                  >
                    <span>{isExpanded
                      ? 'طي القائمة والعودة للمواضيع التأسيسية الأولى'
                      : `عرض باقي المواضيع (${filteredTopics.length - INITIAL_TOPIC_COUNT} موضوعاً متبقياً)`}</span>
                    <ArrowLeft className={`h-4 w-4 shrink-0 ${isExpanded ? 'rotate-[90deg]' : 'rotate-[-90deg]'}`} aria-hidden="true" />
                  </button>
                )}
                <div className="text-center text-xs text-[var(--text-muted)]">
                  <p>{isExpanded ? 'بتقدر كمان تتصفّح المواضيع حسب المرحلة.' : `هون أول ${INITIAL_TOPIC_COUNT} مواضيع. بتقدر تلاقي باقي المواضيع مرتّبة حسب المرحلة في الفهرس.`}</p>
                  <a href="/learn#learn-stage-index" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    مسار التعلم الشامل
                  </a>
                </div>
              </div>
            )}
          </>
        ) : showFavoritesOnly && bookmarks.length === 0 && storageStatus !== 'available' ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-center">
            <h3 id="catalog-empty-results-title" tabIndex={-1} className="rounded-md font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              {storageStatus === 'loading' ? 'جارٍ التحقق من المفضلة' : 'تعذّر التحقق من المفضلة'}
            </h3>
            {storageStatus !== 'loading' && <p className="mt-2 text-sm text-[var(--text-muted)]">ما قدرنا نقرأ قائمة المفضلة الآن. هذا لا يعني أنها فارغة.</p>}
            <button type="button" onClick={() => resetFiltersAndFocusResults(false)} className="mt-3 min-h-11 rounded-xl bg-[var(--action-bg)] px-4 text-sm font-bold text-[var(--action-text)] focus-visible:outline-2 focus-visible:outline-offset-2">
              استعراض كافة المواضيع
            </button>
          </div>
        ) : showFavoritesOnly && bookmarks.length === 0 && requestedLabNumber === null ? (
          /* Empty Favorites State */
          <div className="text-center py-12 px-4 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl shadow-2xs">
            <div aria-hidden="true" className="mb-3 flex justify-center">
              <HeartCrack className="w-10 h-10 text-rose-400" />
            </div>
            <h3 id="catalog-empty-results-title" tabIndex={-1} className="mb-1 rounded-md text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:text-base">
              قائمة المفضلة فارغة حالياً
            </h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto mb-4 leading-normal">
              انقر على رمز القلب <span className="text-rose-500 font-bold">❤️</span> في أي بطاقة لحفظ الموضوع في قائمة المفضلة والرجوع إليه بسرعة.
            </p>
            <button
              type="button"
              onClick={() => resetFiltersAndFocusResults(false)}
              className="min-h-11 rounded-xl bg-[var(--action-bg)] px-4 text-xs font-bold text-[var(--action-text)] transition-colors hover:bg-[var(--action-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              استعراض كافة المواضيع
            </button>
          </div>
        ) : (
          /* Empty Search State */
          <div ref={emptyCatalogResults} onClickCapture={rememberCatalogResult} className="text-center py-10 px-4 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl shadow-2xs">
            <div aria-hidden="true" className="mb-2 flex justify-center">
              <Search className="w-10 h-10 text-[var(--text-faint)]" />
            </div>
            <h3 id="catalog-empty-results-title" tabIndex={-1} className="mb-1 rounded-md text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:text-base">
              {showFavoritesOnly ? 'لا توجد مواضيع مفضلة مطابقة' : 'لم نعثر على نتائج مطابقة'}
            </h3>
            <p className="mx-auto mb-4 max-w-sm break-words text-xs leading-6 text-[var(--text-muted)]">
              {hasSearchQuery ? (
                <>لا توجد نتائج لعبارة <bdi dir="auto" className="font-bold text-[var(--text-main)]">«{searchQuery.trim()}»</bdi> ضمن العرض الحالي.</>
              ) : 'لا توجد نتائج مع الفلاتر الحالية.'}
              {showFavoritesOnly && (verifiedBookmarksCount === null
                ? ' حالة تخزين المفضلة غير مؤكّدة.'
                : ' مواضيعك المفضلة ما زالت محفوظة.')}
            </p>
            {hasSearchQuery && searchScopedTopics.length > 0 && <div className="mb-3">
              <p className="mb-1 text-xs leading-6 text-[var(--text-muted)]">في نتائج مطابقة، بس فلتر القسم أو نوع المحتوى مخبّيها. بتقدر تظهرها بدون مسح عبارة البحث{showFavoritesOnly && ' أو الخروج من المفضلة'}.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {revealScopes.map(scope => <button key={scope} type="button" onClick={() => revealFilteredSearchMatches(scope)}
                  className="min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  {scope === 'category' ? 'اعرض النتائج بدون فلتر القسم'
                    : scope === 'type' ? 'اعرض النتائج بدون فلتر نوع المحتوى'
                      : 'اعرض نتائج البحث بدون فلتر القسم والنوع'}
                </button>)}
              </div>
            </div>}
            <button
              type="button"
              onClick={() => resetFiltersAndFocusResults(showFavoritesOnly)}
              className="min-h-[44px] rounded-xl bg-[var(--action-bg)] px-4 text-xs font-bold text-[var(--action-text)] transition-colors hover:bg-[var(--action-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {showFavoritesOnly
                ? (hasSearchQuery ? 'مسح البحث والفلاتر وعرض المفضلة' : 'إزالة الفلاتر وعرض المفضلة')
                : (hasSearchQuery ? 'إعادة ضبط البحث والفلاتر' : 'إعادة ضبط الفلاتر')}
            </button>
            {canSearchOutsideFavorites && <div className="mt-3">
              <p className="mb-1 text-xs leading-6 text-[var(--text-muted)]">في دروس بتطابق البحث والفلاتر الحالية خارج المفضلة. عرضها ما بيمسح عبارة البحث أو أي درس محفوظ.</p>
              <button type="button" onClick={() => {
                setShowFavoritesOnly(false);
                focusTopicGrid();
              }} className="min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                اعرض النتائج خارج المفضلة
              </button>
            </div>}
            {hasSearchQuery && editCatalogSearch()}
            {hasSearchQuery && !showFavoritesOnly && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
              إذا بتتذكّر المرحلة بس مش اسم الدرس، جرّب التصفّح بدل البحث.
              {' '}<Link prefetch={false} data-catalog-result="empty:stages" href="/learn#learn-stage-index" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح الدروس حسب المرحلة</Link>
            </p>}
            {hasSearchQuery && !showFavoritesOnly && projectFilename && !projectFilename.endsWith('.md') && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
              ما لقينا درسًا مطابقًا في العرض الحالي. لو تقصد ملف تدريب جاهز (مش مخرج مشروعك)، راجع أسماء ملفات التدريب المنشورة.
              {' '}<Link prefetch={false} data-catalog-result="empty:training-files" href="/learn/training-files" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس ملفات التدريب</Link>
            </p>}
            {hasSearchQuery && !showFavoritesOnly && projectFilename?.endsWith('.md') && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
              شكله اسم ملف. فهرس القوالب بيفصل المسودات المتاحة عن الملفات المرجعية غير المرفوعة.
              {' '}<Link prefetch={false} data-catalog-result="empty:files" href="/templates#project-drafts-file-index" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس أسماء المسودات</Link>
            </p>}
          </div>
        )}
      </div>

      {/* 4. Footer */}
      <footer className="mt-auto border-t border-[var(--border-color)] bg-[var(--bg-surface)] py-3 px-3 text-center text-xs text-[var(--text-muted)] no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <p>
            Ai_agents — الدليل الهندسي لبناء وبرمجة المشاريع ونمذجة الأنظمة بالذكاء الاصطناعي · فكّر بوضوح. ابنِ بثقة. © {new Date().getFullYear()}
          </p>
          <div className="flex items-center gap-2 text-[10px] text-[var(--text-faint)]">
            <span>إغلاق المعاينة: <kbd className="font-mono text-[var(--text-muted)] bg-[var(--border-color)] px-1 rounded">Esc</kbd></span>
          </div>
        </div>
      </footer>

      <div className="fixed inset-x-3 bottom-3 z-[var(--z-header)] mx-auto max-w-md no-print" dir="rtl">
        <div id="preview-load-feedback" role="status" className={previewFeedback ? 'rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm shadow-lg' : 'sr-only'}>
          {previewFeedback?.state === 'loading' && <p>جارٍ فتح المعاينة… اضغط Esc من زر المعاينة للإلغاء.</p>}
          {previewFeedback?.state === 'error' && <p>تعذّر تحميل المعاينة. ما تسجّلت زيارة من هذه المحاولة.</p>}
        </div>
        {previewFeedback?.state === 'error' && (
          <div ref={previewOptions} role="group" aria-label="خيارات المعاينة" className="mt-1 flex flex-wrap gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 shadow-lg">
            <Link ref={previewLessonLink} aria-describedby="preview-load-feedback" href={`/learn/${previewFeedback.slug}${previewFeedback.section === 'diagram' ? '#' + READER_ANCHORS.diagram : ''}`} className="inline-flex min-h-11 items-center rounded-lg bg-[var(--action-bg)] px-3 text-xs font-bold text-[var(--action-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح الدرس الكامل</Link>
            <button type="button" className="min-h-11 rounded-lg border border-[var(--border-color)] px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" onClick={() => {
              previewOpener.current?.focus({ preventScroll: true });
              handleOpenTopic(previewFeedback.slug, previewFeedback.section, previewOpener.current ?? undefined);
            }}>جرّب المعاينة مرة ثانية</button>
            <button type="button" className="min-h-11 rounded-lg px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" onClick={cancelPendingPreview}>إغلاق الرسالة</button>
          </div>
        )}
      </div>

      {/* 5. Deep Detail Reader Modal */}
      {Preview && (
        <Preview detail={activeTopic ? {
          topic: activeTopic,
          onClose: () => setActiveTopicId(null),
          onNavigateTopic: handleNavigateTopic,
          nextTopic: activeIndex >= 0 ? TOPICS[activeIndex + 1] : undefined,
          previousTopic: activeIndex > 0 ? TOPICS[activeIndex - 1] : undefined,
          totalTopics: TOPICS.length,
          catalogIsFiltered: isFiltered,
          openDiagramInitially: previewDiagramRequested,
          opener: previewOpener.current,
          getFallbackReturnTarget: getPreviewFallback,
          onOpenFullLesson: () => rememberCatalogTarget(previewOpener.current?.dataset.catalogResult),
          onListen: (t, opener) => { const catalogTopic = findTopic(t.slug); if (catalogTopic) playTTSForTopic(catalogTopic, ttsRate, opener); },
          isCurrentlySpeaking: ttsStatus === 'playing' && ttsCurrentTopic?.id === activeTopic.id,
          isBookmarked: bookmarks.includes(activeTopic.slug) || bookmarks.includes(activeTopic.id),
          bookmarkStatus: storageStatus,
          onToggleBookmark: handleToggleBookmark,
        } : null} />
      )}

      {/* 6. Floating Audio Narration Bar */}
      {isTTSActive && (
        <AudioPlayerBar
          currentTopic={ttsCurrentTopic}
          status={ttsStatus}
          onPlay={resumeTTS}
          onPause={pauseTTS}
          onStop={() => stopTTS('stopped')}
          onNext={nextAudioTopic ? () => playTTSForTopic(nextAudioTopic) : undefined}
          onPrev={previousAudioTopic ? () => playTTSForTopic(previousAudioTopic) : undefined}
          onClose={() => closeTTS(true)}
          rate={ttsRate}
          onRateChange={(newRate) => {
            setTtsRate(newRate);
            if ((ttsStatus === 'playing' || ttsStatus === 'pending') && ttsCurrentTopic) {
              playTTSForTopic(ttsCurrentTopic, newRate);
            }
          }}
        />
      )}
    </>
  );
}
