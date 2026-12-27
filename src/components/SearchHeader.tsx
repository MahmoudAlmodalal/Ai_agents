import Link from 'next/link';
import React from 'react';
import { Search, Headphones, Sun, Moon, Printer, Heart, BookOpen } from 'lucide-react';
import { HOME_TOPIC_SEARCH_ID } from '@/src/lib/homeCatalog';

interface SearchHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSubmitSearch: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onToggleTTS: () => void;
  audioToggleRef?: React.Ref<HTMLButtonElement>;
  isTTSActive: boolean;
  isMobileSearchOpen: boolean;
  onToggleMobileSearch: () => void;
  bookmarksCount: number | null;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
}

const searchShell = 'catalog-search-shell flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] ps-3 focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)]';
const searchInput = 'h-[44px] min-w-0 flex-1 appearance-none border-0 bg-transparent px-1 text-start text-xs text-[var(--text-main)] outline-none [&::-webkit-search-cancel-button]:appearance-none';
const clearSearch = 'catalog-search-slot size-[44px] shrink-0 rounded-lg text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--border-color)] hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const searchIcon = 'size-3.5 shrink-0 text-[var(--text-faint)]';

// Composition Escape belongs to the text input method, not the catalog.
function isCatalogEscape(event: React.KeyboardEvent<HTMLInputElement>) {
  return event.key === 'Escape' && !event.defaultPrevented &&
    !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229 &&
    !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

type SearchSelection = { start: number; end: number; direction: 'forward' | 'backward' | 'none' };

function selectionOf(input: HTMLInputElement): SearchSelection {
  return { start: input.selectionStart ?? input.value.length,
    end: input.selectionEnd ?? input.value.length, direction: input.selectionDirection ?? 'none' };
}

function focusSearchInput(input: HTMLInputElement | null, selection?: SearchSelection) {
  if (!input) return;
  input.focus();
  if (selection) input.setSelectionRange(selection.start, selection.end, selection.direction);
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  isDark = false,
  onToggleTheme,
  onToggleTTS,
  audioToggleRef,
  isTTSActive,
  isMobileSearchOpen,
  onToggleMobileSearch,
  bookmarksCount,
  showFavoritesOnly,
  onToggleFavoritesOnly,
}) => {
  const desktopInput = React.useRef<HTMLInputElement>(null);
  const mobileInput = React.useRef<HTMLInputElement>(null);
  const mobileToggle = React.useRef<HTMLButtonElement>(null);
  const [shortcutReady, setShortcutReady] = React.useState(false);
  const pendingMobileSelection = React.useRef<SearchSelection | undefined>(undefined);
  const hiddenInputBlur = React.useRef<{ input: HTMLInputElement; selection: SearchSelection } | null>(null);
  function rememberBreakpointBlur(event: React.FocusEvent<HTMLInputElement>, desktop: boolean) {
    // A responsive display:none can blur the input before the media-query
    // listener runs. Only remember that particular blur, not a normal Tab.
    if (event.relatedTarget === null && window.matchMedia('(min-width: 48rem)').matches !== desktop) {
      hiddenInputBlur.current = { input: event.currentTarget, selection: selectionOf(event.currentTarget) };
    } else hiddenInputBlur.current = null;
  }

  React.useEffect(() => {
    if (!isMobileSearchOpen) return;
    const selection = pendingMobileSelection.current;
    pendingMobileSelection.current = undefined;
    if (window.matchMedia('(min-width: 48rem)').matches) return;
    if (selection && document.activeElement !== document.body && document.activeElement !== desktopInput.current) return;
    focusSearchInput(mobileInput.current, selection);
  }, [isMobileSearchOpen]);

  React.useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 48rem)');
    function transferFocusedSearch(event: MediaQueryListEvent) {
      const from = event.matches ? mobileInput.current : desktopInput.current;
      const blurred = hiddenInputBlur.current;
      hiddenInputBlur.current = null;
      if (!from) return;
      const selection = document.activeElement === from ? selectionOf(from)
        : document.activeElement === document.body && blurred?.input === from ? blurred.selection : undefined;
      if (!selection) return;
      if (event.matches) focusSearchInput(desktopInput.current, selection);
      else if (isMobileSearchOpen) focusSearchInput(mobileInput.current, selection);
      else {
        pendingMobileSelection.current = selection;
        onToggleMobileSearch();
      }
    }
    breakpoint.addEventListener('change', transferFocusedSearch);
    return () => breakpoint.removeEventListener('change', transferFocusedSearch);
  }, [isMobileSearchOpen, onToggleMobileSearch]);

  React.useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || !event.altKey || event.ctrlKey || event.metaKey || event.key !== '/') return;
      if (event.target instanceof HTMLElement &&
          event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
      const desktop = window.matchMedia('(min-width: 48rem)').matches;
      event.preventDefault();
      if (desktop) desktopInput.current?.focus();
      else if (isMobileSearchOpen) mobileInput.current?.focus();
      else onToggleMobileSearch();
    }
    window.addEventListener('keydown', handleShortcut);
    // Do not advertise a global shortcut before its listener exists.
    setShortcutReady(true);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [isMobileSearchOpen, onToggleMobileSearch]);

  function toggleMobile() {
    if (isMobileSearchOpen) mobileToggle.current?.focus({ preventScroll: true });
    onToggleMobileSearch();
  }

  function submit(event: React.FormEvent<HTMLFormElement>, mobile = false) {
    event.preventDefault();
    if (mobile && isMobileSearchOpen) onToggleMobileSearch();
    onSubmitSearch();
  }

  return (
    <header className="site-header-sub relative z-[var(--z-search)] bg-[var(--bg-surface)]/95 border-b border-[var(--border-color)] backdrop-blur-md transition-colors shadow-2xs">
      <p id="topic-search-query-help" className="sr-only">للبحث عن رقم محدد، اكتب مثلًا درس ٣١ أو مختبر ٥٢؛ رقم المختبر هو رقم موضوعه الأساسي. ويمكنك البحث بالمصطلح أو العنوان أو اسم ملف التدريب الكامل.</p>
      {shortcutReady && <p id="catalog-search-desktop-escape" className="sr-only">بعد انتهاء إدخال النص، Escape يمسح عبارة البحث فقط.</p>}
      <p id="catalog-search-mobile-escape" className="sr-only">بعد انتهاء إدخال النص، Escape يغلق خانة البحث بدون مسح العبارة.</p>
      <div className="header-inner max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main header: keeps compact minimum heights, wraps when text needs room. */}
        <div className="catalog-header-row min-h-[52px] sm:min-h-[60px] flex items-center justify-between gap-3">
          {/* Brand Wordmark (Right in RTL) */}
          <div className="catalog-heading flex min-w-0 flex-1 items-center gap-2 md:flex-none">
            <span className="w-8 h-8 rounded-lg bg-[var(--primary-light)] text-[var(--primary)] flex items-center justify-center shrink-0 shadow-2xs select-none">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id={HOME_TOPIC_SEARCH_ID} tabIndex={-1} className="catalog-heading-title scroll-mt-28 rounded-sm text-sm sm:text-base font-extrabold text-[var(--text-main)] truncate block leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                فهرس الموضوعات
              </h2>
              <span className="hidden sm:block text-xs text-[var(--text-muted)] font-medium truncate">
                ابحث في الدروس والمفاهيم والتطبيقات
              </span>
            </div>
          </div>

          {/* Center Search on Desktop (Hidden on mobile) */}
          <div className="catalog-desktop-search mx-1 hidden min-w-0 flex-1 items-center gap-2 md:flex lg:mx-4 lg:max-w-xl">
            <form onSubmit={submit} role="search" aria-label="بحث المواضيع" className={`${searchShell} flex-1`}>
              <Search className={searchIcon} aria-hidden="true" />
              <input
                id="catalog-search-desktop"
                ref={desktopInput}
                onBlur={event => rememberBreakpointBlur(event, true)}
                type="search"
                dir="auto"
                aria-label="ابحث في المواضيع"
                aria-describedby={shortcutReady ? "topic-search-query-help catalog-search-desktop-escape" : "topic-search-query-help"}
                aria-keyshortcuts={shortcutReady ? "Alt+/" : undefined}
                disabled={!shortcutReady}
                onKeyDown={(event) => {
                  if (isCatalogEscape(event) && searchQuery) {
                    event.preventDefault();
                    if (!event.repeat) onSearchChange('');
                  }
                }}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="اسم الدرس، رقم المختبر، اسم الملف"
                className={searchInput}
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => { onSearchChange(''); desktopInput.current?.focus(); }}
                  className={clearSearch}
                  aria-label="مسح عبارة البحث"
                >
                  مسح
                </button>
              ) : shortcutReady ? (
                <kbd dir="ltr" className="catalog-search-slot grid size-[44px] shrink-0 place-items-center text-[10px] text-[var(--text-muted)] font-mono select-none">
                  Alt+/
                </kbd>
              ) : <span aria-hidden="true" className="catalog-search-slot size-[44px] shrink-0" />}
            </form>
            <Link
              href="/glossary"
              className="min-h-[44px] min-w-[44px] px-3 rounded-lg border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5"
              title="قاموس المصطلحات البرمجية والهندسية"
              aria-label="قاموس المصطلحات"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span className="hidden lg:inline">قاموس المصطلحات</span>
            </Link>
          </div>

          {/* Action Utility Controls (Left in RTL) */}
          <div className="header-actions flex items-center gap-1.5 shrink-0 [&_button:disabled]:cursor-default [&_button:disabled]:opacity-60">
            {/* Mobile Search Toggle Button */}
            <button
              ref={mobileToggle}
              type="button"
              onClick={toggleMobile}
              aria-expanded={isMobileSearchOpen}
              aria-controls={isMobileSearchOpen ? 'mobile-topic-search' : undefined}
              aria-keyshortcuts={shortcutReady ? "Alt+/" : undefined}
              disabled={!shortcutReady}
              className={`md:hidden size-[44px] rounded-lg border transition-colors flex items-center justify-center text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-default disabled:opacity-60 ${
                isMobileSearchOpen || searchQuery
                  ? 'bg-[var(--primary-light)] border-[var(--primary-border)] text-[var(--primary)]'
                  : 'bg-[var(--bg-card-subtle)] border-[var(--border-color)] text-[var(--text-main)]'
              }`}
              title="البحث في المواضيع"
              aria-label="البحث"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Favorites View Toggle Button */}
            <button
              onClick={onToggleFavoritesOnly}
              disabled={!shortcutReady}
              className={`min-h-[44px] min-w-[44px] justify-center px-2 sm:px-2.5 rounded-lg border text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                showFavoritesOnly
                  ? 'bg-rose-700 text-white border-rose-700 shadow-2xs'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-main)] border-[var(--border-color)] hover:border-rose-300 hover:text-rose-600'
              }`}
              title="عرض المواضيع المفضلة"
              aria-label="عرض المفضلة"
              aria-describedby="catalog-header-bookmarks-count"
              aria-pressed={showFavoritesOnly}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-current' : 'fill-rose-500 stroke-none'}`}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span className="hidden sm:inline text-xs">المفضلة</span>
              <span aria-hidden="true"
                className={`text-[10px] font-mono px-1 rounded-full ${
                  showFavoritesOnly ? 'bg-black/15 text-white' : 'bg-[var(--border-color)] text-[var(--text-muted)]'
                }`}
              >
                {bookmarksCount ?? '؟'}
              </span>
              <span id="catalog-header-bookmarks-count" className="sr-only">
                {bookmarksCount === null ? 'عدد المفضلة غير مؤكّد' : `عدد المفضلة: ${bookmarksCount}`}
              </span>
            </button>

            {/* Audio TTS Button */}
            <button
              ref={audioToggleRef}
              onClick={onToggleTTS}
              disabled={!shortcutReady}
              className={`min-h-[44px] min-w-[44px] justify-center px-2 sm:px-2.5 rounded-lg border text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                isTTSActive
                  ? 'bg-[var(--action-bg)] text-[var(--action-text)] border-[var(--action-bg)] shadow-2xs'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-main)] border-[var(--border-color)] hover:bg-[var(--border-color)]'
              }`}
              title="القارئ الصوتي الذكي (Web Speech API)"
              aria-label="القارئ الصوتي"
              aria-pressed={isTTSActive}
            >
              <Headphones className="w-4 h-4" />
              <span className="hidden lg:inline">{isTTSActive ? 'صوت نشط' : 'قراءة صوتية'}</span>
            </button>

            {/* Print as PDF Button */}
            <button
              onClick={() => window.print()}
              disabled={!shortcutReady}
              className="catalog-print-control min-h-[44px] min-w-[44px] justify-center px-2 sm:px-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)] hover:bg-[var(--border-color)] hover:text-[var(--brand-primary)] text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer no-print"
              title="طباعة الدليل أو حفظ كملف PDF (Ctrl+P)"
              aria-label="طباعة كملف PDF"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9"></polyline>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <rect x="6" y="14" width="12" height="8"></rect>
              </svg>
              <span className="hidden sm:inline text-xs">طباعة PDF</span>
            </button>

            {/* Theme Toggle */}
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                disabled={!shortcutReady}
                aria-pressed={isDark}
                className="size-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)] hover:bg-[var(--border-color)] motion-safe:transition-[background-color,color,transform] motion-safe:active:scale-90 flex items-center justify-center text-sm cursor-pointer overflow-hidden"
                title="تبديل النمط النهاري / الليلي"
                aria-label="تبديل النمط"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-indigo-500" aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>

        {/* A native route works while scripts load or fail. Keep it visible
            until blur if a keyboard user focused it just before activation. */}
        <div className={`no-print ${shortcutReady ? 'hidden focus-within:block' : ''}`}>
          <p className="border-t border-[var(--border-color)] pt-2 text-xs leading-6 text-[var(--text-muted)]">
            {shortcutReady
              ? 'البحث والتصفية متاحان الآن. بتقدر تكمّل من عناوين المواضيع.'
              : 'البحث التفاعلي بحاجة إلى JavaScript، وكذلك التصفية والمفضلة والقارئ الصوتي ومعاينات الدروس. فتح الدروس الكاملة وروابط الطباعة متاح بدونها. لحدّ ما تتفعّل الأدوات، بتقدر تتصفّح العناوين أو تستخدم البحث والطباعة من قائمة المتصفح.'}
          </p>
          <a href="#topics" className="inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">استعرض عناوين المواضيع</a>
        </div>

        {/* Collapsible Mobile Search Bar (Only shown on mobile when toggled or search has text) */}
        {isMobileSearchOpen && (
          <div id="mobile-topic-search" className="mobile-search catalog-mobile-search-enter md:hidden">
            <form role="search" aria-label="بحث المواضيع" onSubmit={event => submit(event, true)} className="pb-2.5 pt-1 border-t border-[var(--border-color)]/60">
              <div className={searchShell}>
                <Search className={searchIcon} aria-hidden="true" />
                <input
                  id="catalog-search-mobile"
                  ref={mobileInput}
                  onBlur={event => rememberBreakpointBlur(event, false)}
                  type="search"
                  dir="auto"
                  aria-label="ابحث في المواضيع"
                  aria-describedby="topic-search-query-help catalog-search-mobile-escape"
                  onKeyDown={(event) => {
                    if (isCatalogEscape(event)) {
                      event.preventDefault();
                      if (!event.repeat) toggleMobile();
                    }
                  }}
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="اسم الدرس، رقم المختبر، اسم الملف"
                  className={searchInput}
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => { onSearchChange(''); mobileInput.current?.focus(); }}
                    className={clearSearch}
                    aria-label="مسح عبارة البحث"
                  >
                    مسح
                  </button>
                ) : <span aria-hidden="true" className="catalog-search-slot size-[44px] shrink-0" />}
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-2">
                <button type="submit" className="min-h-[44px] rounded-lg bg-[var(--action-bg)] px-3 py-2 text-xs font-bold text-[var(--action-text)] focus-visible:outline-2 focus-visible:outline-offset-2">اعرض النتائج</button>
                <Link
                  href="/glossary"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold"
                >
                  <BookOpen className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>قاموس المصطلحات</span>
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>
    </header>
  );
};
