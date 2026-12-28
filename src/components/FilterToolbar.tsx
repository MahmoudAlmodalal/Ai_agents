import React from 'react';
import { LayoutGrid, BarChart3, MessageSquare, Code2, CheckSquare, BookOpen, Heart } from 'lucide-react';
import { TopicCategory, ContentType } from '@/src/types/topic.ts';
import { CATEGORY_METADATA } from '@/src/data/topicCategories';

interface FilterToolbarProps {
  ready: boolean;
  selectedCategory: TopicCategory;
  onSelectCategory: (category: TopicCategory) => void;
  selectedContentType: ContentType;
  onSelectContentType: (contentType: ContentType) => void;
  totalTopicsCount: number;
  filteredCount: number | null;
  fullSearchPending?: 'loading' | 'error';
  productionOutsideFavorites?: boolean;
  hasSharedResource?: boolean;
  hasCaseStudyResource?: boolean;
  hasProductionCsvResource?: boolean;
  hasModelComparisonResource?: boolean;
  hasProductionWorksheetResource?: boolean;
  hasRubricWorksheet?: boolean;
  hasRubricPrint?: boolean;
  hasProductionLecture: boolean;
  hasProductionSupplement: boolean;
  searchQuery: string;
  onResetFilters: () => void;
  bookmarksCount: number | null;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  categoryCounts?: Record<TopicCategory, number>;
}

const CONTENT_TYPE_ICONS: Record<ContentType, React.ReactNode> = {
  all: <LayoutGrid className="w-3.5 h-3.5" />,
  diagram: <BarChart3 className="w-3.5 h-3.5" />,
  prompt: <MessageSquare className="w-3.5 h-3.5" />,
  code: <Code2 className="w-3.5 h-3.5" />,
  checklist: <CheckSquare className="w-3.5 h-3.5" />,
  glossary: <BookOpen className="w-3.5 h-3.5" />,
};

const CONTENT_TYPES: { id: ContentType; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'diagram', label: 'مخططات' },
  { id: 'prompt', label: 'برومبتات' },
  { id: 'code', label: 'أكواد' },
  { id: 'checklist', label: 'قوائم فحص' },
  { id: 'glossary', label: 'مصطلحات' },
];

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  ready,
  selectedCategory,
  onSelectCategory,
  selectedContentType,
  onSelectContentType,
  totalTopicsCount,
  filteredCount,
  fullSearchPending,
  productionOutsideFavorites = false,
  hasSharedResource = false,
  hasCaseStudyResource = false,
  hasProductionCsvResource = false,
  hasModelComparisonResource = false,
  hasProductionWorksheetResource = false,
  hasRubricWorksheet = false,
  hasRubricPrint = false,
  hasProductionLecture,
  hasProductionSupplement,
  searchQuery,
  onResetFilters,
  bookmarksCount,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  categoryCounts,
}) => {
  const [showAllOptions, setShowAllOptions] = React.useState(false);
  const toggleOptions = React.useRef<HTMLButtonElement>(null);
  const firstCategory = React.useRef<HTMLButtonElement>(null);
  const moveFocusOnExpand = React.useRef(false);

  React.useEffect(() => {
    if (!showAllOptions || !moveFocusOnExpand.current) return;
    moveFocusOnExpand.current = false;
    if (document.activeElement !== toggleOptions.current || !toggleOptions.current?.getClientRects().length) return;
    firstCategory.current?.focus({ preventScroll: true });
    firstCategory.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [showAllOptions]);

  function handleFilterKey(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        !(event.target instanceof Element)) return;
    if (!event.target.closest('#topic-category-options button, #topic-content-type-options button') &&
        event.target !== toggleOptions.current) return;
    if (event.key === 'Enter' && event.repeat) {
      // Do not select a filter with the key that moved focus into the options.
      event.preventDefault();
    }
    if (event.key === 'Escape' && showAllOptions && toggleOptions.current?.getClientRects().length) {
      event.preventDefault();
      event.stopPropagation();
      toggleOptions.current.focus();
      setShowAllOptions(false);
    }
  }
  const isFiltered =
    selectedCategory !== 'all' ||
    selectedContentType !== 'all' ||
    searchQuery.trim().length > 0 ||
    showFavoritesOnly;

  return (
    <div data-options-expanded={showAllOptions} onKeyDown={handleFilterKey} className="filter-toolbar bg-[var(--bg-surface)] border-b border-[var(--border-color)] py-2.5 px-3 sm:px-6 lg:px-8 transition-colors no-print [&_button:disabled]:cursor-default [&_button:disabled]:opacity-60">
      <div className="max-w-7xl mx-auto space-y-2">
        {/* Row 1: Categories & Favorites Swipeable Chips */}
        <div id="topic-category-options" role="group" aria-label="تصفية حسب قسم الموضوع" className="category-row flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 -mx-1 px-1">
          {/* Favorites Dedicated Chip */}
          <button
            type="button"
            disabled={!ready}
            aria-pressed={showFavoritesOnly}
            aria-label="المفضلة"
            ref={firstCategory}
            aria-describedby="catalog-filter-bookmarks-count"
            onClick={onToggleFavoritesOnly}
            className={`min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] px-3 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              showFavoritesOnly
                ? 'bg-rose-700 text-white shadow-2xs'
                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/40'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>المفضلة</span>
            <span aria-hidden="true"
              className={`text-[10px] px-1 rounded-md font-mono ${
                showFavoritesOnly ? 'bg-black/15 text-white' : 'bg-rose-200/50 dark:bg-rose-900/60 text-rose-800 dark:text-rose-300'
              }`}
            >
              {bookmarksCount ?? '؟'}
            </span>
            <span id="catalog-filter-bookmarks-count" className="sr-only">
              {bookmarksCount === null ? 'عدد المفضلة غير مؤكّد' : `عدد المفضلة: ${bookmarksCount}`}
            </span>
          </button>

          <span className="h-4 w-px bg-[var(--border-color)] mx-0.5 shrink-0" aria-hidden="true" />

          {CATEGORY_METADATA.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = categoryCounts?.[cat.id] ?? (filteredCount === null || (showFavoritesOnly && bookmarksCount === null) ? '؟' : 0);
            return (
              <button
                key={cat.id}
                type="button"
                disabled={!ready}
                aria-pressed={active}
                onClick={() => {
                  if (showFavoritesOnly) onToggleFavoritesOnly();
                  onSelectCategory(cat.id);
                }}
                className={`min-h-[44px] px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white shadow-2xs'
                    : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1 rounded-md font-mono ${
                    active ? 'bg-black/15 text-white' : 'text-[var(--text-faint)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Row 2: Content Types & Results Status */}
        <div className="type-row flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-color)]/60 text-xs">
          <div id="topic-content-type-options" role="group" aria-label="تصفية حسب نوع المحتوى" className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 -mx-1 px-1">
            {CONTENT_TYPES.map((type) => {
              const active = selectedContentType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={active}
                  onClick={() => onSelectContentType(type.id)}
                  className={`min-h-[44px] px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] text-[11px] font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                    active
                      ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] border-[var(--brand-border)] font-bold'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                  }`}
                >
                  <span aria-hidden="true">{CONTENT_TYPE_ICONS[type.id]}</span>
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>

          {/* Results Badge */}
          <div className="catalog-filter-status flex items-center gap-1.5 shrink-0 text-[11px] text-[var(--text-muted)] font-medium">
            {hasRubricPrint ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">نسخة طباعة</span> : hasRubricWorksheet ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">ورقة تقييم</span> : hasProductionWorksheetResource ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">قالب محاضرة</span> : hasModelComparisonResource ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">مادة مقارنة</span> : hasProductionCsvResource ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">عينة CSV</span> : hasCaseStudyResource ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">مسودات حالة</span> : hasSharedResource ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">قالب عام</span> : hasProductionSupplement ? <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">مختبر إضافي</span> : hasProductionLecture ? (
              <span aria-hidden="true" className="whitespace-nowrap font-bold text-[var(--text-main)]">محاضرة واحدة</span>
            ) : (
              <span aria-hidden="true">
                {showFavoritesOnly ? (
                  <span className="text-rose-600 dark:text-rose-400 font-bold">المفضلة: </span>
                ) : null}
                {filteredCount === null || (showFavoritesOnly && bookmarksCount === null) ? '؟' : <>
                  <strong className="text-[var(--text-main)] font-mono">{filteredCount}</strong>/{totalTopicsCount}
                </>}
              </span>
            )}
            <span id="catalog-result-status" className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {hasRubricPrint ? 'نتيجة البحث: نسخة HTML فارغة للطباعة' : hasRubricWorksheet ? 'نتيجة البحث: ورقة دليل تقييم ذاتي فارغة' : hasProductionWorksheetResource ? 'نتيجة البحث: قالب محاضرة إنتاج فارغ' : hasModelComparisonResource ? 'نتيجة البحث: مادة مقارنة موديلات أصلية' : hasProductionCsvResource ? 'نتيجة البحث: عينة بيانات CSV اصطناعية للمحاضرة 18' : hasCaseStudyResource ? 'نتيجة البحث: ملف مسودات دراسة الحالة الأصلية' : hasSharedResource ? 'نتيجة البحث: قالب تدريب عام فارغ' : hasProductionSupplement ? `نتيجة البحث: مختبر إضافي واحد من مسار الإنتاج${productionOutsideFavorites ? ' خارج عرض المفضلة' : ''}` : hasProductionLecture ? `نتيجة البحث: محاضرة واحدة من مسار الإنتاج${productionOutsideFavorites ? ' خارج عرض المفضلة' : ''}`
                : fullSearchPending === 'error' ? 'تعذّر تحميل البحث الكامل؛ عدد النتائج غير مؤكّد'
                : fullSearchPending === 'loading' ? 'جارٍ تجهيز البحث الكامل؛ عدد النتائج غير مؤكّد'
                : filteredCount === null ? 'عدد نتائج البحث غير مؤكّد'
                : showFavoritesOnly ? bookmarksCount === null ? 'عدد نتائج المفضلة غير مؤكّد' : `المفضلة: ${filteredCount} من ${totalTopicsCount} موضوعًا`
                : `نتائج التصفية: ${filteredCount} من ${totalTopicsCount} موضوعًا`}
            </span>
            <button
              type="button"
              disabled={!ready}
              aria-expanded={showAllOptions}
              aria-controls="topic-category-options topic-content-type-options"
              ref={toggleOptions}
              onClick={event => {
                moveFocusOnExpand.current = !showAllOptions && event.detail === 0;
                setShowAllOptions(value => !value);
              }}
              className="min-h-11 shrink-0 rounded-lg border border-[var(--border-color)] px-2 text-xs font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-ring)] sm:hidden"
            >
              {showAllOptions ? 'طي الفلاتر' : 'إظهار كل الفلاتر'}
            </button>
            {isFiltered && (
              <button
                type="button"
                disabled={!ready}
                aria-label={searchQuery.trim() ? "مسح بحث المواضيع والفلاتر" : "مسح فلاتر المواضيع"}
                onClick={onResetFilters}
                className="min-h-[44px] rounded px-1 text-red-600 dark:text-red-400 font-bold hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-ring)]"
              >
                {searchQuery.trim() ? 'مسح البحث والفلاتر' : 'مسح'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
