'use client';

import styles from './tools.module.css';

import React from 'react';
import Link from 'next/link';
import { AGENTS, AGENT_CATEGORY_LABELS, AgentCategory, LAST_VERIFIED_AGENTS } from '@/src/data/agents';
import type { ToolUsageStage } from '@/src/data/course-tool-guide';
import { normalizeArabic } from '@/src/utils/searchUtils';
import CourseToolsGuide from './CourseToolsGuide';
import { ToolSearchPhrase } from './ToolSearchPhrase';
import { ToolsSearchReturn } from './ToolsSearchReturn';
import { ResultCardIndex, resultCardFocusClass, resultCardIndexEntryId, resultCardLinkClass } from './ResultCardIndex';

type AgentFilter = 'all' | AgentCategory;
type StageFilter = 'all' | ToolUsageStage;
type ToolsReturn = { from: string; destination: string; toolName?: string; query: string; agent: AgentFilter; stage: StageFilter; openDisclosures: string[] };

// Only track known native directory controls, never arbitrary DOM contents.
const returnDisclosureIds = ['course-tools-choice-guide','course-tool-card-index','agent-directory-card-index'] as const;
function disclosure(id: string) {
  const target = document.getElementById(id)?.closest('details');
  return target instanceof HTMLDetailsElement ? target : null;
}

// The handoff exists only in this document's JS memory. No search is serialized.
let pendingToolsReturn: ToolsReturn | null = null;

const agentCardIndexId = 'agent-directory-card-index';
const agentCardId = (slug: string) => `agent-directory-card-${slug}`;

const FIRST_AGENT_SAMPLE_NAME = 'sample-scope.md';
const FIRST_AGENT_SAMPLE = '# سجل قرارات تدريبي\n\n- حالة قرار تمديد الإعارة: التمديد غير محسوم.\n';


export default function ToolsPage() {
  const [ready, setReady] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filter, setFilter] = React.useState<AgentFilter>('all');
  const [stage, setStage] = React.useState<StageFilter>('all');
  const [returnLink, setReturnLink] = React.useState<Pick<ToolsReturn, 'destination' | 'toolName' | 'openDisclosures'> | null>(null);
  const allAgentsButton = React.useRef<HTMLButtonElement>(null);
  const agentResultsHeading = React.useRef<HTMLHeadingElement>(null);
  const directorySearch = React.useRef<HTMLInputElement>(null);
  const references = React.useRef<HTMLElement>(null);
  const cats: AgentFilter[] = ['all', 'cli-agent', 'ide-agent', 'vscode-extension', 'autonomous-agent', 'free-tier'];

  React.useEffect(() => {
    setReady(true);
    const saved = pendingToolsReturn;
    pendingToolsReturn = null;
    if (saved?.from !== window.location.href) return;
    setSearchQuery(saved.query);
    setFilter(saved.agent);
    setStage(saved.stage);
    setReturnLink({ destination: saved.destination, toolName: saved.toolName, openDisclosures: saved.openDisclosures });
  }, []);

  React.useEffect(() => {
    if (!returnLink) return;
    let frame = 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      setReturnLink(null);
    };
    const inputEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;
    for (const event of inputEvents) window.addEventListener(event, finish, { capture: true, passive: true });
    frame = requestAnimationFrame(() => {
      // Filters have restored; open only the disclosures the learner had
      // open before following the reference, so the exact link can receive
      // focus. Input events cancel this restoration before the frame.
      for (const id of returnDisclosureIds) {
        const target = disclosure(id);
        if (target) target.open = returnLink.openDisclosures.includes(id);
      }
      const links = returnLink.toolName
        ? document.querySelectorAll<HTMLAnchorElement>('a[data-course-tool-topic]')
        : references.current?.querySelectorAll<HTMLAnchorElement>('a[href]');
      const link = Array.from(links ?? []).find(item => item.href === returnLink.destination
        && item.dataset.courseToolTopic === returnLink.toolName);
      const active = document.activeElement;
      const restoredFragment = document.getElementById(window.location.hash.slice(1));
      if (!link || (active !== document.body && active !== document.documentElement && active !== link
          && active !== restoredFragment && active?.id !== 'main-content')) {
        finish();
        return;
      }
      link.focus({ preventScroll: true });
      link.scrollIntoView({ behavior: 'instant', block: 'center' });

      // Browser/router scroll restoration can land after the first focus.
      // Check briefly, but never pull the viewport back after learner input.
      const deadline = performance.now() + 180;
      function keepVisible(now: number) {
        if (!link?.isConnected || document.activeElement !== link) {
          finish();
          return;
        }
        const { top, bottom } = link.getBoundingClientRect();
        const header = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
        if (top < header || bottom > window.innerHeight) {
          link.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
        if (now < deadline) frame = requestAnimationFrame(keepVisible);
        else finish();
      }
      frame = requestAnimationFrame(keepVisible);
    });
    return () => {
      cancelAnimationFrame(frame);
      for (const event of inputEvents) window.removeEventListener(event, finish, true);
    };
  }, [returnLink]);

  function rememberReference(event: React.MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    if (link.pathname === window.location.pathname) return;
    pendingToolsReturn = {
      from: window.location.href,
      destination: link.href,
      toolName: link.dataset.courseToolTopic,
      query: searchQuery,
      agent: filter,
      stage,
      openDisclosures: returnDisclosureIds.filter(id => disclosure(id)?.open),
    };
  }

  const normQuery = normalizeArabic(searchQuery.trim());
  const queryWords = normQuery ? normQuery.split(' ').filter(Boolean) : [];

  const queryMatches = AGENTS.filter((a) => {
    if (queryWords.length === 0) return true;

    const haystack = [
      a.slug,
      a.nameEn,
      a.nameAr,
      a.vendor,
      a.category,
      a.categoryAr,
      a.platform,
      a.pricingAr,
      a.freeOfferAr,
      a.install ?? '',
      a.setupNotice?.text ?? '',
      ...a.strengths,
      ...a.limits,
      a.bestForAr,
    ]
      .map(normalizeArabic)
      .join(' ');

    return queryWords.every((word) => haystack.includes(word));
  });
  const searchCountByCategory = new Map<AgentCategory, number>();
  for (const match of queryMatches) {
    searchCountByCategory.set(match.category, (searchCountByCategory.get(match.category) ?? 0) + 1);
  }
  const shown = filter === 'all' ? queryMatches : queryMatches.filter(agent => agent.category === filter);
  const hiddenMatches = queryMatches.length - shown.length;

  function showAllAgentCategories() {
    setFilter('all');
    if (hiddenMatches === 0) {
      allAgentsButton.current?.focus();
      return;
    }
    agentResultsHeading.current?.focus({ preventScroll: true });
    agentResultsHeading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return (
    <div className={`${styles.page} min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8`} dir="rtl">
      <div className="mx-auto max-w-6xl" onKeyDown={event => {
        if (!ready || event.defaultPrevented || event.key !== 'Escape' || event.nativeEvent.isComposing ||
            event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
            !(event.target instanceof Element) || !event.target.closest('[data-tools-search-return]')) return;
        event.preventDefault();
        if (event.repeat) return;
        directorySearch.current?.focus({ preventScroll: true });
        directorySearch.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
      }}>
        <Link href="/" className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          → الرئيسية
        </Link>
        <CourseToolsGuide interactive={ready} searchQuery={searchQuery} onSearchChange={setSearchQuery} searchRef={directorySearch} selectedStage={stage} onStageChange={setStage} onTopicClick={rememberReference} />
        <section aria-label="دليل وكلاء البرمجة التكميلي">
          <header ref={references} onClickCapture={rememberReference} className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
            <h2 id="coding-agent-guide-title" tabIndex={-1} className="scroll-mt-28 rounded-md text-2xl font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">دليل وكلاء البرمجة التكميلي</h2>
            <p className="mt-4 max-w-4xl leading-8 text-[var(--text-muted)]">
              قارن الخيارات عند بدء كود الفرونت واختر أداة واحدة. تاريخ المراجعة العامة أدناه، وتظهر التصحيحات الموثقة على بطاقاتها. راجع المصدر الرسمي للميزات والتوافق والسعر وحدود المجاني والتثبيت. لا تتطلب الدورة كل هذه الأدوات.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <Link href="/models" className="inline-flex min-h-[44px] items-center rounded-full bg-emerald-600 px-4 py-2 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                دليل الموديلات التكميلي ←
              </Link>
              <span className="rounded-full bg-[var(--bg-card-subtle)] px-3 py-2 text-[var(--text-muted)]">
                {AGENTS.length} وكيلا
              </span>
              <span className="rounded-full bg-[var(--bg-card-subtle)] px-3 py-2 text-[var(--text-muted)]">
                تاريخ آخر مراجعة تحريرية: 18 أكتوبر 2026 ({LAST_VERIFIED_AGENTS})
              </span>
            </div>
            <p id="agent-or-model-comparison" className="mt-3 text-sm leading-7 text-[var(--text-muted)]">إذا بدك تعرف مين بقرأ الملفات أو بطلب إذن قبل تعديلها، قارن إعدادات الوكيل نفسه. إذا بدك تقارن جودة الجواب، جرّب الموديلين على نفس المهمة والمدخلات؛ مقارنة وكيلين بإعدادات مختلفة ما بتعزل أثر الموديل.</p>
            <nav aria-label="مراجعة قبل توصيل الأدوات" className="mt-4 flex flex-wrap gap-2">
              <Link href="/learn/agent-skills#skill-prompt-rule-title" className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ميّز بين البرومبت والقاعدة والمهارة</Link>
              <Link href="/learn/mcp-protocol#mcp-folder-scope-title" className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع صلاحية القراءة قبل توصيل MCP</Link>
              <Link prefetch={false} href="/models#model-trial-template" aria-describedby="agent-or-model-comparison" className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قالب مقارنة الجواب على نفس المهمة</Link>
              <a href="#course-tools-stage-table" className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لجدول اختيار الأداة حسب المرحلة</a>
            </nav>
            <section aria-labelledby="first-agent-trial" className="mt-4 space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-muted)] sm:p-4">
              <h3 id="first-agent-trial" className="scroll-mt-28 text-base font-black text-[var(--text-main)]">قبل الشغل الحقيقي: جرّب قراءة ملف واحد</h3>
              <p><strong className="text-[var(--text-main)]">حضّر تجربة صغيرة:</strong> استخدم مجلدًا تدريبيًا منفصلًا فيه ملف اصطناعي واحد، من غير ربط حسابات المشروع. استخدم وضع القراءة فقط إذا أداتك بتدعمه، وتحقّق من الإعداد نفسه؛ كتابة «لا تعدّل» مش قفل للكتابة.</p>
              <details className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
                <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">حضّر ملف التدريب الاصطناعي</summary>
                <p id="first-agent-file-help" className="text-xs leading-6">نزّل الملف وحطّه وحده في مجلّد التدريب. محتوى الملف للمقارنة بعد التجربة؛ لا تلصقه في الطلب حتى تقدر تفرّق بين قراءة الملف وتكرار الجواب اللي أعطيته.</p>
                <pre aria-label="محتوى ملف التدريب الاصطناعي" className="my-2 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg bg-[var(--bg-card-subtle)] p-2 font-mono text-xs leading-6">{FIRST_AGENT_SAMPLE}</pre>
                <a href={`data:text/markdown;charset=utf-8,${encodeURIComponent(FIRST_AGENT_SAMPLE)}`} download={FIRST_AGENT_SAMPLE_NAME}
                  aria-describedby="first-agent-file-help" className="mb-2 inline-flex min-h-[44px] max-w-full flex-wrap items-center gap-x-1 rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  نزّل ملف التدريب: <bdi dir="ltr">{FIRST_AGENT_SAMPLE_NAME}</bdi>
                </a>
              </details>
              <p><strong className="text-[var(--text-main)]">الطلب:</strong> «اقرأ <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>sample-scope.md</code></bdi> فقط. انقل حالة قرار تمديد الإعارة والسطر اللي استندت إله. إذا الملف ما فتح، احكِ إنه ما انقرأ بدل ما تخمّن.» لا تكتب الحالة المتوقّعة في نص الطلب.</p>
              <dl className="space-y-1">
                <div><dt className="inline font-bold text-[var(--text-main)]">إذا قرأ الملف:</dt>{' '}<dd className="inline">قارن السطر بجملتك الأصلية «التمديد غير محسوم». تطابقه دليل على هذه القراءة فقط، مش على قدرة الوكيل يعدّل بأمان أو على جاهزية مشروعك.</dd></div>
                <div><dt className="inline font-bold text-[var(--text-main)]">إذا الوصول تعذّر:</dt>{' '}<dd className="inline">سجّل «القراءة تعذّرت؛ نتيجة المقارنة غير مؤكّدة». لا توسّع الوصول لمجلدات المشروع ولا تحتسب تخمينًا صحيحًا كقراءة.</dd></div>
              </dl>
              <p id="first-agent-trial-scope" className="text-xs leading-6">هاي خطة تدريب ببيانات اصطناعية. ما شغّلنا وكيلًا ولا فحصنا صلاحيات أداة بعينها.</p>
              <Link href="/learn/ai-coding-agent#agent-scope-exercise" prefetch={false} aria-describedby="first-agent-trial-scope" className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع تمرين تحديد صلاحيات الوكيل</Link>
            </section>
          </header>

          {ready && <div role="group" aria-label="تصفية حسب نوع الوكيل" aria-describedby="agent-category-count-help" className="mt-6 flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                ref={c === 'all' ? allAgentsButton : undefined}
                type="button"
                onClick={() => setFilter(c)}
                aria-pressed={filter === c}
                aria-controls="agent-directory-results"
                className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
                  filter === c
                    ? 'bg-[var(--primary)] text-white'
                    : 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-card-subtle)]'
                }`}
              >
                {c === 'all'
                  ? `الكل (${queryMatches.length})`
                  : `${AGENT_CATEGORY_LABELS[c]} (${searchCountByCategory.get(c) ?? 0})`}
              </button>
            ))}
            <p id="agent-category-count-help" className="basis-full text-xs leading-6 text-[var(--text-muted)]">الأعداد بتبيّن كم وكيل بطابق بحثك في كل فئة. من غير بحث، بتعرض عدد بطاقات الفئة في الدليل.</p>
          </div>}

          <h2 ref={agentResultsHeading} id="agent-directory-results-heading" tabIndex={-1} data-tools-search-return={ready ? "" : undefined} aria-keyshortcuts={ready ? "Escape" : undefined} className="mt-4 scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نتائج دليل الوكلاء</h2>
          {ready && <div className="mt-2"><ToolsSearchReturn searchRef={directorySearch} resultList="الوكلاء" /></div>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
            <span aria-live="polite">
              عدّاد وكلاء البرمجة المعروضين: {shown.length} من {AGENTS.length} وكيل
              {filter !== 'all' && (
                <span className="mr-2 font-normal text-[var(--primary)]">
                  (الفئة المحددة: {AGENT_CATEGORY_LABELS[filter]})
                </span>
              )}
              {queryWords.length > 0 && (
                <span className="mr-2 font-normal text-[var(--primary)]">
                  (المطابقة للبحث: <ToolSearchPhrase text={searchQuery} />)
                </span>
              )}
            </span>
            <span className="text-xs font-normal text-[var(--text-muted)]">
              تاريخ آخر مراجعة تحريرية: 18 أكتوبر 2026 ({LAST_VERIFIED_AGENTS})
            </span>
          </div>

          <ResultCardIndex interactive={ready} id={agentCardIndexId} title="افتح فهرس الوكلاء المعروضين"
            label="روابط بطاقات الوكلاء المعروضة"
            note="بتنتقل لبطاقة الوكيل ضمن النتائج الحالية. الرابط ما بيفتح موقع الوكيل ولا بيغيّر البحث أو الفئة."
            items={shown.map(agent => ({ id: agentCardId(agent.slug), name: agent.nameEn }))} />

          {shown.length === 0 ? (
            <div
              id="agent-directory-results"
              role="status"
              aria-live="polite"
              className="mt-6 rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center"
            >
              <p className="text-base font-bold text-[var(--text-main)]">
                لا يوجد وكلاء يطابقون خيارات البحث والتصفية الحالية{queryWords.length > 0 && <> (<ToolSearchPhrase text={searchQuery} />)</>}.
              </p>
              <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                {hiddenMatches > 0
                  ? <>عدد النتائج في الفئات الأخرى: <strong>{hiddenMatches}</strong>. اعرضها بدون ما تمسح عبارة البحث.</>
                  : <>اقتراح الخطوة التالية: ما في نتائج مطابقة حتى في الفئات الأخرى. جرّب تعديل عبارة البحث أو امسحها.</>}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {queryWords.length > 0 && <ToolsSearchReturn searchRef={directorySearch} resultList="الوكلاء" edit />}
                {queryWords.length > 0 && (
                  <button
                    type="button"
                    onClick={() => { setSearchQuery(''); directorySearch.current?.focus(); }}
                    className="min-h-[44px] rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    مسح كلمة البحث
                  </button>
                )}
                {filter !== 'all' && (
                  <button
                    type="button"
                    onClick={showAllAgentCategories}
                    className="min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-main)] hover:bg-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    {hiddenMatches > 0 ? 'اعرض النتائج في كل الفئات' : 'ألغِ فلتر الفئة فقط'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div id="agent-directory-results" className="mt-6 grid gap-4 md:grid-cols-2">
              {shown.map((a) => (
                <article key={a.slug} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 id={agentCardId(a.slug)} tabIndex={-1} data-tools-search-return={ready ? "" : undefined} aria-keyshortcuts={ready ? "Escape" : undefined} className={`font-black text-[var(--text-main)] ${resultCardFocusClass}`}>
                      {a.nameAr} <span className="font-mono text-xs font-normal text-[var(--text-muted)]" dir="ltr">{a.nameEn}</span>
                    </h2>
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {a.categoryAr}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{a.vendor} · {a.platform}</p>

                  {a.setupNotice ? (
                    <div className="mt-3 rounded-xl border border-amber-400/60 bg-amber-50 p-3 text-xs leading-6 text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">
                      <strong className="block">{a.setupNotice.kind === 'retired' ? 'مرجع تاريخي: توقف الدعم' : 'تحديث مسار الإعداد'}</strong>
                      <p className="mt-1">{a.setupNotice.text}</p>
                      <a href={a.setupNotice.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center font-bold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                        {a.setupNotice.kind === 'retired' ? 'إعلان إيقاف Roo Code' : 'إعلان Google عن الانتقال'}
                      </a>
                      {a.setupNotice.kind === 'migration' && (
                        <a href={a.officialUrl} target="_blank" rel="noreferrer" className="ms-2 inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                          دليل بدء Antigravity CLI
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                      السعر والعرض المجاني والتثبيت معروضة داخل التفاصيل أدناه مع الحذر التحريري وتاريخ المراجعة.
                    </p>
                  )}

                  <details className="mt-3 rounded-xl bg-[var(--bg-card-subtle)] p-3 text-xs leading-6 text-[var(--text-muted)]">
                    <summary className={`min-h-[44px] cursor-pointer py-2 font-bold text-[var(--text-main)] ${resultCardFocusClass}`}>
                      المميزات والحدود والسعر والتثبيت والأنسب
                    </summary>

                    <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-50/50 p-2.5 text-[11px] leading-5 text-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
                      <strong>حذر تحريري:</strong> {a.setupNotice
                        ? 'تصحيح الإعداد يستند إلى الإعلان الرسمي المرتبط أعلاه، وليس إلى اختبار تثبيت أو تحقق من أهلية حسابك.'
                        : `بيانات السعر والعرض المجاني وأمر التثبيت استنادًا إلى مراجعة سابقة (${LAST_VERIFIED_AGENTS} — 18 أكتوبر 2026) ولم تُختبر في هذه النسخة؛ راجع المصدر الرسمي للميزات والتوافق والسعر الحالي.`}
                    </div>

                    <dl className="mt-3 space-y-2">
                      <div>
                        <dt className="inline font-bold text-[var(--text-main)]">السعر: </dt>
                        <dd className="inline">{a.pricingAr}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[var(--text-main)]">العرض المجاني: </dt>
                        <dd className="inline">{a.freeOfferAr}</dd>
                      </div>
                      {a.install && <div>
                        <dt className="block font-bold text-[var(--text-main)]">التثبيت: </dt>
                        <dd className="mt-1">
                          <code className="block overflow-x-auto rounded-lg bg-slate-950 p-2 font-mono text-[11px] text-emerald-300" dir="ltr">
                            {a.install}
                          </code>
                        </dd>
                      </div>}
                      <div>
                        <dt className="font-bold text-[var(--text-main)]">المميزات:</dt>
                        <dd>
                          <ul className="list-disc pr-4">
                            {a.strengths.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold text-[var(--text-main)]">الحدود:</dt>
                        <dd>
                          <ul className="list-disc pr-4">
                            {a.limits.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-emerald-700 dark:text-emerald-300">الأنسب لـ: </dt>
                        <dd className="inline">{a.bestForAr}</dd>
                      </div>
                    </dl>
                  </details>

                  {!a.setupNotice && <a href={a.officialUrl} target="_blank" rel="noreferrer" aria-label={`الموقع الرسمي: ${a.nameEn}`} className="mt-3 flex min-h-[44px] min-w-[44px] flex-col justify-center gap-1 rounded-lg border border-[var(--border-color)] px-2 py-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <span>الموقع الرسمي: <bdi dir="ltr">{a.nameEn}</bdi></span>
                    <bdi dir="ltr" className="max-w-full self-start [overflow-wrap:anywhere] font-normal">{a.officialUrl}</bdi>
                  </a>}
                  <a data-tools-search-return={ready ? "" : undefined} aria-keyshortcuts={ready ? "Escape" : undefined} href={`#${resultCardIndexEntryId(agentCardId(a.slug))}`} className={`mt-2 ${resultCardLinkClass}`}>ارجع لنفس الوكيل في الفهرس</a>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
