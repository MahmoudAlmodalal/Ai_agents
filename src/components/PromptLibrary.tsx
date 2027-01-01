'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { ArrowLeft, Download, ListOrdered, LayoutGrid, Search, Sparkles, Sliders } from 'lucide-react';
import type { PromptLibraryRecord, PromptSourceGroup } from '@/src/lib/promptLibrary';
import { buildPromptFileIndex, resolvePromptFileQuery, matchesPromptFileRole, type PromptFileMatches, type PromptFileRole } from '@/src/lib/promptFileSearch';
import { buildPromptSearchIndex, createPromptSearchMatcher } from '@/src/lib/promptLibrarySearch';
import { PromptIdentityBadges } from '@/src/components/PromptIdentityBadges';
import { BackendOriginalPrint } from '@/src/components/BackendOriginalPrint';
import { PromptCustomizerWidget } from '@/src/components/PromptCustomizerWidget';
import { STUDENT_BACKEND_PROMPTS } from '@/src/lib/promptCustomizer';
import { BACKEND_GENERATOR_ID, PROMPT_CATALOG_ID, PROMPT_LIBRARY_ANCHORS, promptCatalogCardId } from '@/src/lib/promptLibrarySections';

type TopicFilter = 'all' | 'available' | 'pending';
type ViewMode = 'list' | 'grid';

type CatalogueReturn = {
  slug: string;
  query: string;
  fileRole: PromptFileRole;
  previousSuggestionQuery: string | null;
  category: string;
  operation: string;
  sourceGroup: PromptSourceGroup | 'all';
  topicFilter: TopicFilter;
  view: ViewMode;
};

// Keep a single in-memory handoff for the actual catalog visit. An unrelated
// navigation to the catalog is not a return, even if the previous query is
// still in memory. No search text is written to URLs, history or storage.
type PendingCatalogueReturn = CatalogueReturn & {
  originHref: string;
  originEntryKey: string | undefined;
  arrivalHref: string | null;
};
let pendingCatalogueReturn: PendingCatalogueReturn | null = null;

function currentHistoryEntryKey() {
  // Where Navigation API entry keys are available, distinguish two entries
  // with the same URL. Otherwise require the actual popstate and exact URL.
  return (window as Window & { navigation?: { currentEntry?: { key?: string } } }).navigation?.currentEntry?.key;
}

function markCatalogueHistoryReturn() {
  const pending = pendingCatalogueReturn;
  if (!pending) return;
  pending.arrivalHref = window.location.href === pending.originHref &&
    (!pending.originEntryKey || currentHistoryEntryKey() === pending.originEntryKey)
    ? pending.originHref : null;
}

function markExplicitCatalogueReturn(event: globalThis.MouseEvent) {
  const pending = pendingCatalogueReturn;
  if (!pending) return;
  pending.arrivalHref = null;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey ||
      event.altKey || event.defaultPrevented || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[data-prompt-catalog-return]');
  if (!link || (link.target && link.target !== '_self') ||
      link.dataset.promptCatalogReturn !== pending.slug ||
      window.location.pathname !== `/prompts/${pending.slug}` ||
      link.origin !== window.location.origin || link.pathname !== '/prompts' ||
      link.search || (link.hash && link.hash !== '#' + PROMPT_CATALOG_ID)) return;
  pending.arrivalHref = link.href;
}

function stopCatalogueReturn() {
  document.removeEventListener('click', markExplicitCatalogueReturn, true);
  window.removeEventListener('popstate', markCatalogueHistoryReturn, true);
  pendingCatalogueReturn = null;
}

function rememberCatalogueReturn(saved: CatalogueReturn) {
  stopCatalogueReturn();
  pendingCatalogueReturn = { ...saved, originHref: window.location.href,
    originEntryKey: currentHistoryEntryKey(), arrivalHref: null };
  document.addEventListener('click', markExplicitCatalogueReturn, true);
  // Observe traversal before the router can synchronously remount the catalog.
  window.addEventListener('popstate', markCatalogueHistoryReturn, true);
}

function takeCatalogueReturn() {
  const saved = pendingCatalogueReturn;
  stopCatalogueReturn();
  if (!saved) return null;
  const exactEntry = !!saved.originEntryKey && currentHistoryEntryKey() === saved.originEntryKey &&
    window.location.href === saved.originHref;
  return exactEntry || saved.arrivalHref === window.location.href ? saved : null;
}

const backendStarterText = STUDENT_BACKEND_PROMPTS[0].rawTemplate;
const backendStarterDownload = `data:text/plain;charset=utf-8,${encodeURIComponent(backendStarterText)}`;

const SOURCE_LABELS: Record<PromptSourceGroup, string> = {
  catalog: 'الكتالوج الأساسي',
  supplementary: 'برومبت إضافي',
  'cheatsheet-core': 'قالب عام',
  'cheatsheet-stage': 'مثال مرحلي',
};

function readLibraryAnchor(): string {
  const id = window.location.hash.slice(1);
  return PROMPT_LIBRARY_ANCHORS.has(id) ? id : '';
}

function listenForLibraryAnchor(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

function serverLibraryAnchor() {
  return '';
}

function topicStatus(availability: PromptLibraryRecord['topicRefs'][number]['availability']): string {
  if (availability === 'available') return 'منشور';
  if (availability === 'partial') return 'قيد الاستكمال';
  return 'لم يُنشر بعد';
}

function FileMatchLabels({ matches, role }: { matches?: PromptFileMatches; role: PromptFileRole }) {
  if (!matches) return role === 'text' ? <span className="mt-2 block text-xs leading-6 text-[var(--text-muted)]">مطابقة في النص أو بيانات البرومبت، مش اسم مدخل أو مخرج مطابق.</span> : null;
  return <span className="mt-2 block min-w-0 space-y-1 text-xs leading-6" data-prompt-file-match>
    {(role !== 'output' ? matches.inputs : []).map(({ label, match }) => <span key={'input-' + label} className="block rounded-md border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1" data-match-role="input"><strong>مدخل:</strong> <bdi dir="auto" className="block [overflow-wrap:anywhere]">{label}</bdi>{match === 'named-reference' && <span className="block text-[var(--text-muted)]">اسم مرجع، مش مسار مشروع مؤكد</span>}{match === 'optional-path' && <span className="block text-[var(--text-muted)]">عند توفره فقط</span>}</span>)}
    {(role !== 'input' ? matches.outputs : []).map(({ label }) => <span key={'output-' + label} className="block rounded-md border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1" data-match-role="output"><strong>مخرج:</strong> <bdi dir="ltr" className="block text-left font-mono [overflow-wrap:anywhere]">{label}</bdi></span>)}
  </span>;
}

function SupportingCard({ prompt, fileMatches, fileRole, fileQueryActive, keyboardReady }: { prompt: PromptLibraryRecord; fileMatches?: PromptFileMatches; fileRole: PromptFileRole; fileQueryActive: boolean; keyboardReady: boolean }) {
  return (
    <Link id={promptCatalogCardId(prompt.slug)} aria-keyshortcuts={keyboardReady ? "Escape" : undefined} href={`/prompts/${prompt.slug}${fileQueryActive ? '#prompt-use-details' : ''}`} className="group scroll-mt-28 target:border-[var(--primary)] flex flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 transition hover:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PromptIdentityBadges prompt={prompt} />
        <span className="text-xs text-[var(--text-muted)]">{SOURCE_LABELS[prompt.sourceGroup]}</span>
      </div>
      <h3 className="mt-3 font-black text-[var(--text-main)] group-hover:text-emerald-600">{prompt.titleAr}</h3>
      <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{prompt.benefit}</p>
      {fileQueryActive && <FileMatchLabels matches={fileMatches} role={fileRole} />}
    </Link>
  );
}

export function PromptLibrary({ prompts }: { prompts: PromptLibraryRecord[] }) {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [fileRole, setFileRole] = useState<PromptFileRole>('both');
  const [previousSuggestionQuery, setPreviousSuggestionQuery] = useState<string | null>(null);
  const [category, setCategory] = useState('all');
  const [operation, setOperation] = useState('all');
  const [sourceGroup, setSourceGroup] = useState<PromptSourceGroup | 'all'>('all');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');
  const [view, setView] = useState<ViewMode>('list');
  const anchor = useSyncExternalStore(listenForLibraryAnchor, readLibraryAnchor, serverLibraryAnchor);
  const mainTab = anchor === BACKEND_GENERATOR_ID ? 'scaffolding' : 'catalog';
  const keyboardNavigation = useRef<{ id: string; opener: HTMLAnchorElement } | null>(null);
  const catalogue = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [returnSlug, setReturnSlug] = useState<string | null>(null);
  const restoringResult = useRef(false);

  useEffect(() => {
    const expected = pendingCatalogueReturn;
    // A router can mount this component within the popstate dispatch itself.
    // Let the native event finish before consuming its in-memory handoff,
    // and keep search controls unmounted until the decision is complete.
    const timer = window.setTimeout(() => {
      const saved = pendingCatalogueReturn === expected ? takeCatalogueReturn() : null;
      const targetAnchor = readLibraryAnchor();
      if (saved && targetAnchor !== BACKEND_GENERATOR_ID) {
        restoringResult.current = true;
        setQuery(saved.query);
        setFileRole(saved.fileRole);
        setPreviousSuggestionQuery(saved.previousSuggestionQuery);
        setCategory(saved.category);
        setOperation(saved.operation);
        setSourceGroup(saved.sourceGroup);
        setTopicFilter(saved.topicFilter);
        setView(saved.view);
        setReturnSlug(saved.slug);
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!returnSlug || mainTab !== 'catalog') return;
    const frame = requestAnimationFrame(() => {
      const result = Array.from(catalogue.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
        .find(link => link.pathname === `/prompts/${returnSlug}`);
      const active = document.activeElement;
      const id = readLibraryAnchor();
      const isCatalogLanding = id !== '' && active?.id === id;
      if (result && (active === result || active === document.body || active === document.documentElement || active?.id === 'main-content' || isCatalogLanding)) {
        result.focus({ preventScroll: true });
        result.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
      restoringResult.current = false;
      setReturnSlug(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [returnSlug, mainTab]);

  function rememberResult(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') || link.origin !== window.location.origin) return;
    const record = prompts.find(prompt => link.pathname === `/prompts/${prompt.slug}`);
    if (!record) return;
    rememberCatalogueReturn({ slug: record.slug, query, fileRole, previousSuggestionQuery, category, operation, sourceGroup, topicFilter, view });
  }

  useEffect(() => {
    if (!ready || !anchor || restoringResult.current) return;
    const frame = requestAnimationFrame(() => {
      // The restored result takes precedence over the generic catalog anchor.
      if (restoringResult.current || readLibraryAnchor() !== anchor) return;
      const target = document.getElementById(anchor);
      const action = keyboardNavigation.current;
      keyboardNavigation.current = null;
      if (!target) return;
      if (action?.id === anchor && [document.body, action.opener].includes(document.activeElement as HTMLElement)) {
        target.focus({ preventScroll: true });
      }
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor, ready]);

  function prepareAnchorFocus(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.detail !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    keyboardNavigation.current = { id, opener: event.currentTarget };
  }

  const categories = useMemo(() => Array.from(new Set(prompts.map((prompt) => prompt.category))).sort(), [prompts]);
  const operations = useMemo(() => Array.from(new Set(prompts.map((prompt) => prompt.operation))).sort(), [prompts]);
  const sourceGroups = useMemo(() => Array.from(new Set(prompts.map((prompt) => prompt.sourceGroup))), [prompts]);
  const counts = useMemo(() => prompts.reduce<Record<PromptSourceGroup, number>>((result, prompt) => {
    result[prompt.sourceGroup] += 1;
    return result;
  }, { catalog: 0, supplementary: 0, 'cheatsheet-core': 0, 'cheatsheet-stage': 0 }), [prompts]);

  const buildSteps = useMemo(() => prompts
    .filter((prompt) => prompt.buildOrder !== null)
    .sort((a, b) => (a.buildOrder ?? 0) - (b.buildOrder ?? 0)), [prompts]);
  const supporting = useMemo(() => prompts.filter((prompt) => prompt.buildOrder === null), [prompts]);
  const stepCount = buildSteps.length;

  const searchIndex = useMemo(() => buildPromptSearchIndex(prompts), [prompts]);
  const fileIndex = useMemo(() => buildPromptFileIndex(prompts), [prompts]);
  const fileQuery = useMemo(() => resolvePromptFileQuery(query, fileIndex), [query, fileIndex]);
  const matchesQuery = useMemo(() => {
    if (fileQuery && fileRole !== 'text') return (prompt: PromptLibraryRecord) => matchesPromptFileRole(fileQuery.prompts.get(prompt.slug), fileRole);
    const broad = createPromptSearchMatcher(fileQuery?.normalizedName ?? query, searchIndex);
    return (prompt: PromptLibraryRecord) => Boolean(fileQuery?.prompts.has(prompt.slug)) || broad(prompt);
  }, [query, searchIndex, fileQuery, fileRole]);
  const selectedFilters = useMemo(() => {
    const filters: { label: string; matches: (prompt: PromptLibraryRecord) => boolean; clear: () => void }[] = [];
    if (category !== 'all') filters.push({ label: 'التصنيف', matches: prompt => prompt.category === category, clear: () => setCategory('all') });
    if (operation !== 'all') filters.push({ label: 'نوع العملية', matches: prompt => prompt.operation === operation, clear: () => setOperation('all') });
    if (sourceGroup !== 'all') filters.push({ label: 'نوع المصدر', matches: prompt => prompt.sourceGroup === sourceGroup, clear: () => setSourceGroup('all') });
    if (topicFilter !== 'all') filters.push({
      label: 'توفر الموضوع المرتبط',
      matches: prompt => prompt.topicRefs.some(topic => topicFilter === 'pending' ? topic.availability === 'pending' : topic.availability !== 'pending'),
      clear: () => setTopicFilter('all'),
    });
    return filters;
  }, [category, operation, sourceGroup, topicFilter]);
  const matchesSelectedFilters = useMemo(() => (prompt: PromptLibraryRecord) => selectedFilters.every(filter => filter.matches(prompt)), [selectedFilters]);
  const matchesFilters = useMemo(() => (prompt: PromptLibraryRecord) => matchesQuery(prompt) && matchesSelectedFilters(prompt), [matchesQuery, matchesSelectedFilters]);

  const visibleSteps = useMemo(() => buildSteps.filter(matchesFilters), [buildSteps, matchesFilters]);
  const visibleSupporting = useMemo(() => supporting.filter(matchesFilters), [supporting, matchesFilters]);
  const visibleTemplates = visibleSupporting.filter((prompt) => prompt.sourceGroup === 'cheatsheet-core');
  const visibleExamples = visibleSupporting.filter((prompt) => prompt.sourceGroup !== 'cheatsheet-core');
  const visibleCount = visibleSteps.length + visibleSupporting.length;
  const hasVisibleSteps = visibleSteps.length > 0;
  const hasActiveFilters = selectedFilters.length > 0;
  const hiddenMatches = visibleCount === 0 && hasActiveFilters && query.trim() ? prompts.filter(matchesQuery) : [];
  const hiddenMatchCount = hiddenMatches.length;
  const queryHiddenByFilters = hiddenMatchCount > 0;
  const blockingFilters = hiddenMatchCount === 1 ? selectedFilters.filter(filter => !filter.matches(hiddenMatches[0])) : [];
  const canKeepSomeFilters = blockingFilters.length > 0 && blockingFilters.length < selectedFilters.length;
  const suggestions = visibleCount === 0 && !queryHiddenByFilters && query.trim()
    ? ['٢٦', 'SRS', 'ERD'].filter(phrase => {
        const matchesSuggestion = createPromptSearchMatcher(phrase, searchIndex);
        return prompts.some(prompt => matchesSelectedFilters(prompt) && matchesSuggestion(prompt));
      })
    : [];
  const sectionLinks = [
    ['prompt-build-path', 'خطوات البناء', visibleSteps.length],
    ['prompt-templates', 'القوالب المساعدة', visibleTemplates.length],
    ['prompt-examples', 'الأمثلة المكمّلة', visibleExamples.length],
  ] as const;

  function replaceQuery(next: string) {
    setPreviousSuggestionQuery(null);
    setQuery(next);
    setFileRole('both');
  }

  function clearQuery() {
    replaceQuery('');
    searchInput.current?.focus();
  }

  function trySuggestion(phrase: string) {
    setPreviousSuggestionQuery(query);
    setQuery(phrase);
    setFileRole('both');
    searchInput.current?.focus();
  }

  function undoSuggestion() {
    if (previousSuggestionQuery === null) return;
    replaceQuery(previousSuggestionQuery);
    searchInput.current?.focus();
  }

  function clearFilters() {
    setCategory('all');
    setOperation('all');
    setSourceGroup('all');
    setTopicFilter('all');
    searchInput.current?.focus();
  }

  function resetFilters() {
    replaceQuery('');
    clearFilters();
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl bg-[var(--action-bg)] p-7 text-[var(--action-text)] sm:p-10">
        <div className="mb-3 flex flex-wrap items-center gap-2 opacity-80">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-bold" data-testid="prompt-library-count">
            {prompts.length} نصًا قابلًا للنسخ · {buildSteps.length} خطوة لبناء المشروع · {supporting.length} قوالب وأمثلة مساندة
          </span>
        </div>
        <h1 className="text-3xl font-black sm:text-5xl">مكتبة البرومبتات</h1>
        <p className="mt-4 max-w-3xl leading-8 opacity-90">
          ابدأ من الخطوة 1 وامشِ بالترتيب لبناء مشروع جديد: {buildSteps.length} خطوة مرقّمة، كل خطوة بفائدتها في سطر واحد.
          القوالب العامة والأمثلة المكمّلة ({supporting.length} قالب ومثال مساند) خارج الترقيم لأنها تتكرر مع أي خطوة. النصوص تبقى كما وردت في مصادرها؛ راجع قواعد مشروعك قبل اعتماد أي نتيجة.
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-7 opacity-80">
          إجمالي النصوص المتوفرة: {prompts.length} نصًا محسوبًا آليًا ({buildSteps.length} خطوة بناء أساسية + {supporting.length} قوالب وأمثلة مساندة).
        </p>
      </header>

      <nav className="mb-6 flex flex-wrap border-b border-[var(--border-color)]" aria-label="أقسام مكتبة البرومبتات">
        <a
          href={`#${PROMPT_CATALOG_ID}`}
          aria-current={mainTab === 'catalog' ? 'location' : undefined}
          onClick={event => prepareAnchorFocus(event, PROMPT_CATALOG_ID)}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition ${
            mainTab === 'catalog'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>كتالوج برومبتات المسار ({prompts.length})</span>
        </a>
        <a
          href={`#${BACKEND_GENERATOR_ID}`}
          aria-current={mainTab === 'scaffolding' ? 'location' : undefined}
          onClick={event => prepareAnchorFocus(event, BACKEND_GENERATOR_ID)}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition ${
            mainTab === 'scaffolding'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>السقالات التفاعلية ومولّد الباك إند (9)</span>
        </a>
      </nav>

      <noscript>
        <section id={BACKEND_GENERATOR_ID} tabIndex={-1} aria-labelledby="plain-backend-prompt-title" className="no-print mb-6 scroll-mt-28 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] sm:p-5">
          <h2 id="plain-backend-prompt-title" className="text-xl font-black">قالب تخطيط الباك إند بدون JavaScript</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">المولّد التفاعلي يحتاج JavaScript. إذا كنت اخترت Django، انسخ أول قالب وحدّد فيه اسم مشروعك وفكرته وأدوار المستخدمين بعد لصقه. هذا النص للبدء بالخطة فقط، بدون تخصيص تلقائي أو حفظ بيانات.</p>
          <label htmlFor="plain-backend-prompt" className="mb-1 mt-3 block text-sm font-bold">نص برومبت التخطيط للنسخ اليدوي</label>
          <textarea id="plain-backend-prompt" readOnly rows={8} dir="auto" defaultValue={backendStarterText}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]" />
          <p id="plain-backend-download-scope" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">التنزيل فيه نفس النص الأصلي. عبّي الحقول في نسختك؛ الملف ما فيه بيانات مشروعك.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a href={backendStarterDownload} download="django-backend-planning.txt" aria-describedby="plain-backend-download-scope"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" /> نزّل نص قالب تخطيط الباك إند
            </a>
            <a href={`#${PROMPT_CATALOG_ID}`} className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لكتالوج البرومبتات</a>
          </div>
        </section>
        <BackendOriginalPrint />
      </noscript>

      {mainTab === 'scaffolding' ? (
        <div id={BACKEND_GENERATOR_ID} tabIndex={-1} className="scroll-mt-28 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
          <PromptCustomizerWidget />
        </div>
      ) : (
        <div ref={catalogue} id={PROMPT_CATALOG_ID} tabIndex={-1} onClickCapture={rememberResult}
          onKeyDownCapture={event => {
            if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const target = event.target;
            if (!(target instanceof HTMLElement)) return;
            const recovery = target.closest('[data-prompt-search-recovery], [data-prompt-return-search]');
            const result = target.closest('a[href^="/prompts/"]');
            if (event.key === 'Enter' && event.repeat && (recovery || target === searchInput.current || result)) {
              event.preventDefault();
            }
            if (event.key === 'Escape' && (recovery || result) && searchInput.current) {
              event.preventDefault();
              if (!event.repeat) {
                searchInput.current.focus({ preventScroll: true });
                searchInput.current.scrollIntoView({ behavior: 'instant', block: 'center' });
              }
            }
          }} className="space-y-6 scroll-mt-28 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
          {ready ? <section className="mb-7 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5" aria-label="البحث والتصفية">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="min-w-0 sm:col-span-2 lg:col-span-2">
            <label className="block">
              <span className="sr-only">ابحث في البرومبتات</span>
              <span dir="rtl" className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 focus-within:ring-2 focus-within:ring-emerald-500">
                <Search className="pointer-events-none h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                <input
                  ref={searchInput}
                  type="search"
                  dir="auto"
                  value={query}
                  onChange={(event) => replaceQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                    if (event.key === 'Escape' && query) {
                      event.preventDefault();
                      if (!event.repeat) clearQuery();
                    }
                    if (event.key === 'Enter' && !event.repeat && (query.trim() || hasActiveFilters)) {
                      const first = catalogue.current?.querySelector<HTMLElement>('a[href^="/prompts/"], [data-prompt-search-recovery]');
                      if (!first) return;
                      event.preventDefault();
                      first.focus({ preventScroll: true });
                      first.scrollIntoView({ behavior: 'instant', block: 'center' });
                    }
                  }}
                  placeholder="ابحث بالعنوان أو رقم الخطوة أو اسم الملف…"
                  className="min-h-[44px] min-w-0 flex-1 bg-transparent text-start text-sm text-[var(--text-main)] outline-none"
                  aria-label="ابحث في البرومبتات"
                  aria-describedby="prompt-search-hint"
                  aria-keyshortcuts="Enter Escape"
                />
              </span>
              <span id="prompt-search-hint" className="mt-1.5 block text-xs leading-6 text-[var(--text-muted)]">
                «٢٦» يبحث عن الخطوة ٢٦. «برومبت ٢٦» يبحث عن رقم النص في المصدر.
                <span className="block"><bdi dir="ltr">Enter</bdi> ينقلك لأول نتيجة أو لخيار بحث مناسب بدون تفعيله. <bdi dir="ltr">Escape</bdi> من بطاقة نتيجة أو خيار تعديل البحث بيرجعك للحقل بدون تغيير. ضغطة جديدة من الحقل بتمسح العبارة فقط.</span>
              </span>
            </label>
            {query && <button type="button" data-prompt-return-search aria-keyshortcuts="Escape" onClick={clearQuery} aria-describedby="prompt-clear-search-help"
              className="mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">امسح عبارة البحث</button>}
            {query && <span id="prompt-clear-search-help" className="sr-only">بيمسح النص فقط وبيترك الفلاتر وطريقة العرض مثل ما هم.</span>}
            {previousSuggestionQuery !== null && <div className="mt-2 flex flex-wrap items-center gap-x-2">
              <p className="text-xs leading-6 text-[var(--text-muted)]">عم بتجرّب اقتراح بحث.</p>
              <button type="button" data-prompt-return-search aria-keyshortcuts="Escape" onClick={undoSuggestion} className="min-h-[44px] rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لعبارة البحث السابقة</button>
            </div>}
        {fileQuery && <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" aria-label="مطابقة اسم ملف البرومبت">
          <p className="text-sm font-bold text-[var(--text-main)]">اسم الوثيقة المطابق: <bdi dir="ltr" className="block font-mono text-left [overflow-wrap:anywhere]">{fileQuery.path}</bdi></p>
          <p id="prompt-file-mode-help" className="text-xs leading-6 text-[var(--text-muted)]">المطابقة تعتمد أسماء المدخلات والمخرجات في بيانات الدورة، بما فيها أسماء المراجع المراجعة؛ مش فحص ملفات جهازك. الاسم المختصر مرتبط بفهرس الدورة فقط.</p>
          <label className="mt-2 block text-xs font-bold text-[var(--text-muted)]"><span className="mb-1 block">شو بدك من الوثيقة؟</span>
            <select value={fileRole} onChange={event => setFileRole(event.target.value as PromptFileRole)} aria-label="دور الوثيقة في البرومبت" aria-describedby="prompt-file-mode-help" className="min-h-[44px] w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 text-sm text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
              <option value="both">مدخل أو مخرج مطابق</option>
              <option value="input">مدخل فقط (أحتاج أحضّره)</option>
              <option value="output">مخرج فقط (أحتاج أجهّزه)</option>
              <option value="text">بحث أوسع في نصوص البرومبتات</option>
            </select>
          </label>
          <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{[...fileQuery.prompts.values()].filter(row => row.inputs.length).length} برومبت يذكره مدخلًا · {[...fileQuery.prompts.values()].filter(row => row.outputs.length).length} برومبت يذكره مخرجًا قبل الفلاتر. قد يظهر البرومبت في الدورين.</p>
        </div>}
          </div>
          <label className="text-xs font-bold text-[var(--text-muted)]">
            <span className="mb-1.5 block">التصنيف</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="min-h-[44px] w-full min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-3 text-sm text-[var(--text-main)] outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="صفِّ حسب التصنيف">
              <option value="all">كل التصنيفات</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-[var(--text-muted)]">
            <span className="mb-1.5 block">نوع العملية</span>
            <select value={operation} onChange={(event) => setOperation(event.target.value)} className="min-h-[44px] w-full min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-3 text-sm text-[var(--text-main)] outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="صفِّ حسب نوع العملية">
              <option value="all">كل العمليات</option>
              {operations.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-[var(--text-muted)]">
            <span className="mb-1.5 block">نوع المصدر</span>
            <select value={sourceGroup} onChange={(event) => setSourceGroup(event.target.value as PromptSourceGroup | 'all')} className="min-h-[44px] w-full min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-3 text-sm text-[var(--text-main)] outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="صفِّ حسب نوع المصدر">
              <option value="all">كل المصادر</option>
              {sourceGroups.map((item) => <option key={item} value={item}>{SOURCE_LABELS[item]}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-xs font-bold text-[var(--text-muted)]">
            <span>الموضوع المرتبط</span>
            <select value={topicFilter} onChange={(event) => setTopicFilter(event.target.value as TopicFilter)} className="min-h-[44px] min-w-0 max-w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="صفِّ حسب توفر الموضوع المرتبط">
              <option value="all">كل الحالات</option>
              <option value="available">له صفحة موضوع متاحة</option>
              <option value="pending">له موضوع لم ينشر بعد</option>
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-[var(--text-muted)]" aria-live="polite" aria-atomic="true">يعرض {visibleCount} من {prompts.length} برومبتًا</p>
            <div className="flex min-w-0 max-w-full flex-wrap rounded-lg border border-[var(--border-color)] p-0.5" role="group" aria-label="طريقة العرض" aria-describedby="prompt-view-help">
              <button
                type="button"
                onClick={() => { if (hasVisibleSteps) setView('list'); }}
                aria-pressed={view === 'list'}
                aria-disabled={!hasVisibleSteps || undefined}
                aria-describedby="prompt-view-help"
                className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 aria-disabled:opacity-60 ${view === 'list' ? 'bg-emerald-600 text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}
              >
                <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" /> قائمة مرقّمة
              </button>
              <button
                type="button"
                onClick={() => { if (hasVisibleSteps) setView('grid'); }}
                aria-pressed={view === 'grid'}
                aria-disabled={!hasVisibleSteps || undefined}
                aria-describedby="prompt-view-help"
                className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 aria-disabled:opacity-60 ${view === 'grid' ? 'bg-emerald-600 text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> شبكة
              </button>
            </div>
          </div>
        </div>
        <p id="prompt-view-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
          {hasVisibleSteps
            ? 'طريقة العرض بتغيّر شكل الخطوات المرقّمة فقط. البحث والفلاتر ما بيتغيّروا.'
            : 'ما في خطوات مرقّمة بالنتائج الحالية. طريقة العرض بتضلّ مثل ما كانت لما ترجع تظهر خطوات.'}
        </p>
      </section> : <p className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)]">البحث والتصفية بحاجة إلى JavaScript. تقدر تتصفّح الأقسام وتفتح نص أي برومبت من الروابط أدناه.</p>}

      {visibleCount > 0 && <nav aria-label="انتقل داخل كتالوج البرومبتات" className="flex flex-wrap gap-2">
        {sectionLinks.filter(([, , count]) => count > 0).map(([id, title, count]) => (
          <Link key={id} href={`/prompts#${id}`} prefetch={false} onClick={event => prepareAnchorFocus(event, id)} className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            {title} <span>({count})</span>
          </Link>
        ))}
      </nav>}

      {visibleCount ? (
        <>
          {visibleSteps.length > 0 && (
            <section aria-labelledby="prompt-build-path">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="prompt-build-path" tabIndex={-1} className="scroll-mt-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xl font-black text-[var(--text-main)]">{visibleSteps.length < stepCount ? 'خطوات البناء المطابقة للتصفية' : 'مسار البرومبتات — ابدأ من الخطوة 1'}</h2>
                <span className="text-xs text-[var(--text-muted)]">الخطوات المرقّمة: {visibleSteps.length} من {stepCount}</span>
              </div>
              {visibleSteps.length < stepCount && <p className="mb-3 text-sm leading-6 text-[var(--text-muted)]">هاي جزء من المسار. كل خطوة احتفظت برقمها الأصلي؛ البحث أو التصفية ما بيغيّروا ترتيب التنفيذ.</p>}
              <details className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
                <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">بعرف رقم الخطوة في المسار</summary>
                <p id="prompt-step-jump-help" className="text-xs leading-6 text-[var(--text-muted)]">بتشوف أرقام الخطوات الظاهرة حاليًا، مش أرقام البرومبت في المصدر. الاختصار بيوصّلك للبطاقة هون بدون ما يفتح نص البرومبت.</p>
                <ul aria-label="اختصارات الخطوات الظاهرة" aria-describedby="prompt-step-jump-help" className="grid grid-cols-4 gap-1.5 py-3 sm:grid-cols-8">
                  {visibleSteps.map(prompt => (
                    <li key={prompt.slug} className="min-w-0">
                      <a href={`#${promptCatalogCardId(prompt.slug)}`} aria-label={`انتقل لبطاقة الخطوة ${prompt.buildOrder}: ${prompt.titleAr}`} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><bdi dir="ltr">{prompt.buildOrder}</bdi></a>
                    </li>
                  ))}
                </ul>
              </details>
              {view === 'list' ? (
                <ol className="space-y-2" aria-label="مسار البرومبتات لبناء المشروع خطوة بخطوة">
                  {visibleSteps.map((prompt) => (
                    <li key={prompt.slug}>
                      <Link id={promptCatalogCardId(prompt.slug)} aria-keyshortcuts={ready ? "Escape" : undefined} href={`/prompts/${prompt.slug}${fileQuery ? '#prompt-use-details' : ''}`} className="group scroll-mt-28 target:border-[var(--primary)] flex items-start gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5 transition hover:border-emerald-400 hover:bg-[var(--bg-card-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:items-center sm:gap-4">
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-black text-[var(--text-main)] group-hover:text-emerald-600">{prompt.titleAr}</span>
                            <bdi className="font-mono text-xs text-[var(--text-muted)]" dir="ltr">{prompt.title}</bdi>
                            <span className="rounded-full bg-[var(--bg-card-subtle)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">{prompt.operation}</span>
                          </span>
                          <span className="mt-2 block"><PromptIdentityBadges prompt={prompt} /></span>
                          <span className="mt-1 block text-sm leading-6 text-[var(--text-muted)]">{prompt.benefit}</span>
                          {fileQuery && <FileMatchLabels matches={fileQuery.prompts.get(prompt.slug)} role={fileRole} />}
                        </span>
                        <span className="hidden shrink-0 rounded-full bg-[var(--bg-card-subtle)] px-2.5 py-1 text-xs text-[var(--text-muted)] sm:inline">{prompt.category}</span>
                        <ArrowLeft className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] transition group-hover:text-emerald-600 sm:mt-0" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {visibleSteps.map((prompt) => (
                    <Link key={prompt.slug} id={promptCatalogCardId(prompt.slug)} aria-keyshortcuts={ready ? "Escape" : undefined} href={`/prompts/${prompt.slug}${fileQuery ? '#prompt-use-details' : ''}`} className="group scroll-mt-28 target:border-[var(--primary)] flex min-h-52 flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <PromptIdentityBadges prompt={prompt} />
                        <span className="rounded-full bg-[var(--bg-card-subtle)] px-2.5 py-1 text-xs text-[var(--text-muted)]">{prompt.difficulty}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-black text-[var(--text-main)] group-hover:text-emerald-600">{prompt.titleAr}</h3>
                      <p className="mt-2 text-sm font-bold leading-6 text-[var(--text-main)]">{prompt.benefit}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--text-muted)]">{prompt.purpose}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-[var(--bg-card-subtle)] px-2.5 py-1 text-[var(--text-muted)]">{prompt.category}</span>
                        <span className="rounded-full bg-[var(--bg-card-subtle)] px-2.5 py-1 font-mono text-[var(--text-muted)]">{prompt.operation}</span>
                      </div>
                      {fileQuery && <FileMatchLabels matches={fileQuery.prompts.get(prompt.slug)} role={fileRole} />}
                      <div className="mt-auto pt-4">
                        <span className="block text-xs font-bold text-[var(--text-muted)]">الموضوعات المرتبطة</span>
                        {prompt.topicRefs.length ? (
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {prompt.topicRefs.slice(0, 2).map((topic) => (
                              <li key={topic.slug} className="rounded-lg bg-[var(--bg-card-subtle)] px-2.5 py-1 text-xs text-[var(--text-main)]">{topic.title} <span className="text-[var(--text-muted)]">· {topicStatus(topic.availability)}</span></li>
                            ))}
                            {prompt.topicRefs.length > 2 && <li className="px-1 py-1 text-xs text-[var(--text-muted)]">+{prompt.topicRefs.length - 2} موضوعات</li>}
                          </ul>
                        ) : <span className="mt-2 block text-xs text-[var(--text-muted)]">لم يُسند إلى موضوع محدد بعد</span>}
                        <span className="mt-4 inline-flex items-center text-sm font-bold text-emerald-700 group-hover:underline dark:text-emerald-400">افتح التفاصيل والنص الكامل ←</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {visibleTemplates.length > 0 && (
            <section className="mt-8" aria-labelledby="prompt-templates">
              <h2 id="prompt-templates" tabIndex={-1} className="scroll-mt-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-lg font-black text-[var(--text-main)]">قوالب مساعدة تتكرر مع كل خطوة</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">لا تدخل الترقيم لأنها ليست خطوة تُنفّذ مرة واحدة؛ استخدمها داخل أي خطوة.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visibleTemplates.map((prompt) => <SupportingCard key={prompt.slug} prompt={prompt} fileMatches={fileQuery?.prompts.get(prompt.slug)} fileRole={fileRole} fileQueryActive={Boolean(fileQuery)} keyboardReady={ready} />)}
              </div>
            </section>
          )}

          {visibleExamples.length > 0 && (
            <section className="mt-8" aria-labelledby="prompt-examples">
              <h2 id="prompt-examples" tabIndex={-1} className="scroll-mt-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-lg font-black text-[var(--text-main)]">أمثلة مكمّلة — غير مرقّمة</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">تعيد تنفيذ مراحل موجودة في المسار كاملة؛ افتحها لرؤية الشكل النهائي، ولا تعدّها خطوة إضافية.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visibleExamples.map((prompt) => <SupportingCard key={prompt.slug} prompt={prompt} fileMatches={fileQuery?.prompts.get(prompt.slug)} fileRole={fileRole} fileQueryActive={Boolean(fileQuery)} keyboardReady={ready} />)}
              </div>
            </section>
          )}
          {ready && (query.trim() || hasActiveFilters) && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-color)] pt-3">
            <button type="button" data-prompt-return-search aria-keyshortcuts="Escape" onClick={() => {
              const input = searchInput.current;
              input?.focus({ preventScroll: true });
              input?.scrollIntoView({ behavior: 'instant', block: 'center' });
            }} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              ارجع لعبارة البحث
            </button>
            <p className="text-xs leading-6 text-[var(--text-muted)]">عدّل العبارة من غير ما تعيد ضبط الفلاتر أو طريقة العرض.</p>
          </div>}
        </>
      ) : (
        <section className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] px-6 py-12 text-center" aria-labelledby="prompt-no-results-title">
          <h2 id="prompt-no-results-title" className="text-lg font-black text-[var(--text-main)]">{queryHiddenByFilters ? 'في نتائج مطابقة مخفيّة بالتصفية' : 'لا توجد نتائج مطابقة'}</h2>
          <p id="prompt-no-results-help" className="mt-2 text-sm text-[var(--text-muted)]">{queryHiddenByFilters ? <>عدد النتائج بدون تصفية: <bdi dir="ltr">{hiddenMatchCount}</bdi>. اعرضها مع الاحتفاظ بعبارة البحث وطريقة العرض.</> : 'غيّر كلمات البحث أو أعد ضبط خيارات التصفية.'}</p>
          {suggestions.length > 0 && <div role="group" aria-label="أمثلة للبحث في البرومبتات" className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm text-[var(--text-muted)]">{hasActiveFilters ? 'جرّب عبارة تطابق التصفية الحالية:' : 'جرّب رقم خطوة أو مصطلح:'}</span>
            {suggestions.map(phrase => <button key={phrase} type="button" aria-keyshortcuts="Escape" data-prompt-search-recovery="" onClick={() => trySuggestion(phrase)}
              className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-color)] px-3 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><bdi dir="ltr">{phrase}</bdi></button>)}
          </div>}
          {canKeepSomeFilters && <p id="prompt-blocking-filters" className="mt-3 text-sm leading-6 text-[var(--text-muted)]">الفلاتر اللي مخبّية النتيجة: {blockingFilters.map(filter => filter.label).join('، ')}. تقدر تشيلها وتخلي باقي الفلاتر زي ما هي.</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {canKeepSomeFilters && <button type="button" aria-keyshortcuts="Escape" data-prompt-search-recovery="" onClick={() => {
              blockingFilters.forEach(filter => filter.clear());
              searchInput.current?.focus();
            }} aria-describedby="prompt-blocking-filters" className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">شيل الفلاتر اللي مخبّية النتيجة بس</button>}
            {queryHiddenByFilters && <button type="button" aria-keyshortcuts="Escape" data-prompt-search-recovery="" onClick={clearFilters} aria-describedby="prompt-no-results-help" className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">اعرض نتائج البحث بدون تصفية</button>}
            {hasActiveFilters && query.trim() && <button type="button" data-prompt-return-search aria-keyshortcuts="Escape" onClick={clearQuery} className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-bold text-[var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">امسح عبارة البحث فقط</button>}
            <button type="button" data-prompt-return-search aria-keyshortcuts="Escape" onClick={resetFilters} className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-bold text-[var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">إعادة ضبط البحث والتصفية</button>
          </div>
        </section>
      )}
      </div>
      )}
    </div>
  );
}
