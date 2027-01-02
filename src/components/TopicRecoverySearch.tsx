'use client';

import { matchSharedTrainingResource, matchCaseStudyTrainingResource, matchProductionCsvResource, matchModelComparisonResource, matchProductionWorksheetResource, matchRubricWorksheetFilename, matchRubricPrintFilename, normalizePastedFilename } from '@/src/utils/searchUtils';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_PATH } from '@/src/data/productionSupplement';
import { matchProductionSupplementFilename } from '@/src/utils/searchUtils';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';
import { projectOutputName } from '@/src/lib/projectOutputFiles';
import { PRODUCTION_LECTURE_INDEX_PATH } from '@/src/lib/productionAnchors';
import { PROMPT_CATALOG_ID } from '@/src/lib/promptLibrarySections';
import { findTrainingCodeReferences } from '@/src/lib/trainingFileSearch';
import { isExampleCodeReference, isPartialExampleCodeReference } from '@/src/lib/exampleCodeFilename';
import { useCourseCodeReferences } from '@/src/lib/useCourseCodeReferences';
import { matchCurrentRecoveryPath, matchLegacyLessonGroup, matchLegacyLessonRecovery, matchLocalLabRecovery, matchProductionRecoveryLecture, matchPromptRecovery, matchRecoveryTopics, matchRecoveryOutputFile, type RecoveryTopic, type RecoveryPrompt, type RecoveryLecture, type RecoveryAliases, type RecoveryGroups } from '@/src/lib/topicRecovery';

const MAX_SHOWN = 5;
const recoveryReturn = createHistoryScopedNavigationReturn<{ query: string; href: string; expanded: boolean; previous: string | null }>();
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function isPlainKey(event: KeyboardEvent, key: 'Enter' | 'Escape') {
  return event.key === key && !event.defaultPrevented && !event.nativeEvent.isComposing &&
    event.nativeEvent.keyCode !== 229 &&
    !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

export function TopicRecoverySearch({ topics, prompts, aliases, groups, lectures }: { topics: RecoveryTopic[]; prompts: RecoveryPrompt[]; lectures: readonly RecoveryLecture[]; aliases: RecoveryAliases; groups: RecoveryGroups }) {
  const [failedPath, setFailedPath] = useState('');
  const [query, setQuery] = useState('');
  const [queryBeforeSuggestion, setQueryBeforeSuggestion] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);
  const [returnHref, setReturnHref] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  const firstResult = useRef<HTMLAnchorElement>(null);
  const firstSuggestion = useRef<HTMLButtonElement>(null);
  const firstAdditionalResult = useRef<HTMLAnchorElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const codeDirectory = useRef<HTMLAnchorElement>(null);
  const setCodeDirectory = useCallback((node: HTMLAnchorElement | null) => {
    const previous = codeDirectory.current;
    if (node) {
      codeDirectory.current = node;
      return;
    }
    // The temporary directory link disappears once the real index is ready.
    // Restore focus only if it was the learner's current control.
    if (previous && document.activeElement === previous && searchInput.current?.isConnected) {
      searchInput.current.focus({ preventScroll: true });
      searchInput.current.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
    codeDirectory.current = null;
  }, []);
  function replaceQuery(value: string, previous: string | null = null) {
    setQuery(value);
    setQueryBeforeSuggestion(previous);
    setExpanded(false);
    setReturnHref(null);
    searchInput.current?.focus({preventScroll:true});
    searchInput.current?.scrollIntoView({behavior:"instant",block:"center"});
  }
  const clearQuery = () => replaceQuery('');
  useEffect(() => {
    const from = window.location.href;
    setFailedPath(window.location.pathname);
    // A fresh same-URL client entry is not a browser Back traversal.
    // Keep the search hidden until the history-entry decision is resolved.
    return recoveryReturn.takeAfterTraversal(from, previous => {
      if (window.location.href !== from) return;
      if (previous) {
        setQuery(previous.query);
        setExpanded(previous.expanded);
        setQueryBeforeSuggestion(previous.previous);
        setReturnHref(previous.href);
      }
      setReady(true);
    });
  }, []);
  function rememberResult(event: MouseEvent<HTMLAnchorElement>) {
    const link = internalSameTabLink(event);
    const href = link?.getAttribute('href');
    if (href) recoveryReturn.remember(window.location.href, { href, query, expanded, previous: queryBeforeSuggestion });
  }

  const exactAddress = !query.trim() ? matchCurrentRecoveryPath(failedPath, topics, prompts, aliases, lectures) : null;
  const rubricPrintResource = matchRubricPrintFilename(query, topics);
  const rubricResource = matchRubricWorksheetFilename(query, topics) ?? rubricPrintResource;
  const sharedResource = matchSharedTrainingResource(query);
  const caseResource = matchCaseStudyTrainingResource(query);
  const csvResource = matchProductionCsvResource(query);
  const comparisonResource = matchModelComparisonResource(query);
  const worksheetResource = matchProductionWorksheetResource(query);
  const catalogResource = rubricResource ?? sharedResource ?? caseResource ?? csvResource ?? comparisonResource ?? worksheetResource;
  const promptLookup = catalogResource ? null : matchPromptRecovery(query, prompts);
  const lectureLookup = promptLookup || catalogResource ? null : matchProductionRecoveryLecture(query, lectures);
  const lecture = lectureLookup?.lecture;
  const supplementLookup = catalogResource ? null : matchProductionSupplementFilename(query);
  const labLookup = !catalogResource && !promptLookup && !lectureLookup && !supplementLookup ? matchLocalLabRecovery(query, topics) : null;
  const legacyLesson = !catalogResource && !promptLookup && !lectureLookup && !supplementLookup && !labLookup ? matchLegacyLessonRecovery(query, aliases, topics) : null;
  const legacyGroup = !catalogResource && !promptLookup && !lectureLookup && !supplementLookup && !labLookup && !legacyLesson ? matchLegacyLessonGroup(query, groups, topics) : null;
  const candidateCodeName = normalizePastedFilename(query);
  const codeNameQuery = candidateCodeName && (isExampleCodeReference(candidateCodeName) ||
    (isPartialExampleCodeReference(candidateCodeName) && /[_\-.]/.test(candidateCodeName)));
  const possibleOutput = catalogResource || promptLookup || lectureLookup || supplementLookup || labLookup || legacyLesson || legacyGroup ? null : matchRecoveryOutputFile(query, topics);
  // A real named project output keeps its established meaning. Only
  // offer public code examples when the other explicit lookups do not match.
  const codeIndexNeeded = Boolean(!catalogResource && !promptLookup && !lectureLookup && !supplementLookup && !labLookup && !legacyLesson && !legacyGroup && !possibleOutput?.length && codeNameQuery);
  const {state:codeIndex,retry:retryCodeIndex}=useCourseCodeReferences(codeIndexNeeded);
  const codeIndexPending=codeIndexNeeded&&codeIndex.status!=='ready';
  useEffect(() => {
    // A previous direct result or output fallback may not exist until the
    // public index returns. Keep the return target while loading; don't
    // lose keyboard focus by consuming the restoration prematurely.
    if (!returnHref || (codeIndexPending && codeIndex.status!=='error')) return;
    const frame = window.requestAnimationFrame(() => {
      const result = Array.from(panel.current?.querySelectorAll<HTMLAnchorElement>('a[data-recovery-result]') ?? [])
        .find(link => link.getAttribute('href') === returnHref);
      if (result) {
        restoreResultFocus(result);
        setReturnHref(null);
      } else if (!codeIndexPending) setReturnHref(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returnHref, codeIndexPending, codeIndex.status]);
  const codeLookup=codeIndexNeeded&&codeIndex.status==='ready'
    ?findTrainingCodeReferences(query,codeIndex.entries):[];
  const outputLookup = codeLookup.length || codeIndexPending ? null : possibleOutput;
  const markdownOutputQuery = projectOutputName(query)?.endsWith('.md');
  const outputPathCount = outputLookup?.reduce((count, result) => count + result.filenames.length, 0) ?? 0;
  const results = catalogResource || promptLookup || lectureLookup || supplementLookup || labLookup || codeLookup.length || codeIndexPending || outputLookup !== null ? [] : legacyLesson ? [legacyLesson] : legacyGroup?.matches ?? matchRecoveryTopics(query, topics);
  const showExamples = ready && Boolean(query.trim()) && !catalogResource && !promptLookup && !lectureLookup && !supplementLookup && !labLookup && !legacyGroup && !codeLookup.length && !codeIndexPending && outputLookup === null && results.length === 0;
  const canExpand = !legacyGroup && (results.length > MAX_SHOWN || codeLookup.length > MAX_SHOWN);
  const shownResults = legacyGroup || expanded ? results : results.slice(0, MAX_SHOWN);
  const status = rubricPrintResource ? 'لقينا نسخة HTML فارغة للطباعة من معايير الموضوع، مش Markdown للتحرير ولا تقييمًا محفوظًا. الرابط يفتح خيار الطباعة بدون تنزيل تلقائي.' : rubricResource ? 'لقينا ورقة دليل تقييم ذاتي فارغة من معايير الموضوع، مش تقييمًا محفوظًا أو ملف مشروع. الرابط يفتح المعايير بدون تنزيل تلقائي.' : worksheetResource ? 'لقينا قالب محاضرة إنتاج فارغ، مش ورقة تقييم ذاتي أو مخرج مشروع أو نتيجة اختبار. ترقيم محاضرات الإنتاج منفصل. الرابط يفتح القالب بدون تنزيل تلقائي.' : comparisonResource ? 'لقينا مادة مقارنة موديلات أصلية، مدخل اصطناعي أو قالب فارغ، مش نتيجة نموذج أو ملف مشروع. الرابط يفتح الشرح وخيار التنزيل بدون تنزيل تلقائي.' : csvResource ? 'لقينا عينة بيانات CSV اصطناعية للمحاضرة 18، مش مخرج مشروع أو اختبارًا منفذًا. الرابط يفتح شرح العينة وخيار التنزيل بدون تنزيل تلقائي.' : caseResource ? 'لقينا ملف مسودات دراسة الحالة الأصلية، مش فحصًا منفذًا أو نتيجة طالب. الرابط يفتح خيار التنزيل بدون تنزيل تلقائي.' : sharedResource ? 'لقينا قالب تدريب عام فارغ من فهرس المواد، مش درس أو ملف مشروع جاهز. الرابط يفتح الشرح بدون تنزيل تلقائي.' : promptLookup
    ? (promptLookup.prompt ? 'لقينا البرومبت في المكتبة. الرابط بيفتح نسخته المنشورة هون.' : 'لم نجد برومبت منشورًا بهذا الرابط. افتح مكتبة البرومبتات وابحث بالعنوان.')
    : lectureLookup
    ? (lecture ? 'لقينا المحاضرة في مسار الإنتاج. ترقيمها منفصل عن المواضيع الأساسية.' : 'لم نجد محاضرة إنتاج بهذا الرقم. فهرس المحاضرات المنشورة فيه المحاضرات ١٤–٢٠.')
    : supplementLookup
    ? `لقينا ملف مختبر إضافي للمحاضرة ${supplementLookup.number}، منفصل عن مختبرات المواضيع وقوالب المحاضرات. الرابط يفتح الشرح بدون تنزيل أو تشغيل تلقائي.`
    : labLookup
    ? (labLookup.kind === 'diagram-source' ? 'لقينا تمرين مصدر المخطط لهذا الموضوع، وهو منفصل عن المختبرات البرمجية. الرابط يفتح الشرح والمصادر، ما بيصيّر الرسم ولا بينزّل الملف تلقائيًا.'
      : labLookup.kind === 'diagram-file' ? 'لقينا مصدر المخطط النصي؛ الرابط يفتح الشرح والمصدر، ولا يصيّر الرسم أو ينزّل الملف تلقائيًا.'
      : labLookup.kind === 'supplemental-example-file' ? 'لقينا مصدر مثال إضافي داخل الدرس، مش المختبر الأساسي ولا مخرج مشروع. الرابط بيفتح الشرح، والتنزيل والتشغيل بإجراء منفصل.'
      : labLookup.kind === 'lab-file' ? 'لقينا اسم ملف التدريب في الفهرس. افتح المختبر لتعريف الملف وتعليمات التشغيل؛ الرابط لا ينزّل أو يشغّل إشي تلقائيًا.'
      : labLookup.href ? 'لقينا مختبر التشغيل المحلي للموضوع الأساسي. الرابط يفتح الشرح والكود، ما بيشغّل المختبر.'
      : labLookup.topic ? 'هذا الموضوع موجود، لكن لا يوجد له مختبر مفهرس. تقدر تقرأ الدرس أو تختار مختبرًا من الفهرس.'
        : 'لا يوجد موضوع بهذا الرقم في المسار الأساسي. افتح فهرس المختبرات المتاحة.')
    : codeIndexPending
    ? (codeIndex.status==='error'?'تعذّر تحميل فهرس أسماء الكود. النتيجة غير مؤكّدة، وليست دليلًا أن المثال مش موجود.':'جارٍ تحميل فهرس أسماء الكود العامة… تقدر تفتح الفهرس العام لو بدك، أو تنتظر نتيجة البحث.')
    : codeLookup.length
    ? `لقينا ${codeLookup.length} من أسماء الكود المفهرسة فعليًا. هاي أمثلة للقراءة والنسخ، مش ملفات تنزيل أو ملفات على جهازك.${canExpand && !expanded ? ' نعرض أول خمس نتائج.' : ''}`
    : outputLookup !== null
    ? (outputLookup.length ? `لقينا اسم الملف ضمن مخرجات ${outputLookup.length} موضوعًا.${outputPathCount > outputLookup.length ? ` (${outputPathCount} مسارات ملفات)` : ''} هاي مخرجات بتجهّزها في مشروعك، مش ملفات جاهزة للتنزيل؛ اختَر الدرس المناسب وراجع شروط المخرج.` : markdownOutputQuery ? 'لم نجد اسم ملف Markdown مطابقًا ضمن مخرجات الدروس. جرّب اسم الملف المعتمد أو راجع فهرس القوالب.' : 'لم نجد اسم ملف مطابقًا ضمن مخرجات الدروس. لا نتوقع وجوده من مسار عام بعلامة النجمة. لو تقصد ملف تدريب جاهز راجع فهرس ملفات التدريب.')
    : legacyLesson
    ? 'لقينا الدرس المنشور المقابل للرابط القديم. الرابط بيفتح الدرس من بدايته، بدون الجزء القديم من الرابط.'
    : legacyGroup
    ? 'هالرابط القديم كان يجمع أكثر من درس. اختَر من الدروس المنشورة أدناه؛ ما اخترنا واحدًا عنك.'
    : !query.trim()
    ? 'ابحث بعنوان الدرس أو رقمه، أو اسم ملف مخرج (مثل docs/database.dbml)، أو اسم ملف كود (حتى بدون امتداد)، أو اكتب مختبر ٥٢، أو الصق رابط الدرس أو المحاضرة أو البرومبت.'
    : canExpand
      ? expanded
        ? `نعرض كل الدروس المطابقة: ${results.length}.`
        : `وجدنا ${results.length} درسًا؛ نعرض أول ${MAX_SHOWN}. تقدر تعرض الباقي أو تضيّق البحث.`
      : results.length
        ? `عدد الدروس المطابقة: ${results.length}.`
        : 'لم نجد درسًا مطابقًا. جرّب كلمة من العنوان أو افتح فهرس الموضوعات أدناه.';

  return <section ref={panel} aria-labelledby="recovery-search-title" className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5"
    onKeyDown={event => {
      if (!ready || !(event.target instanceof Element) ||
          !event.target.closest('[data-recovery-result], [data-recovery-result-control]')) return;
      // Holding Enter must not oscillate the expansion or activate a newly focused result.
      if (event.repeat && isPlainKey(event, 'Enter')) {
        event.preventDefault();
        return;
      }
      if (!isPlainKey(event, 'Escape')) return;
      event.preventDefault();
      if (event.repeat) return;
      searchInput.current?.focus({ preventScroll: true });
      searchInput.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }}>
    <h2 id="recovery-search-title" className="text-lg font-black text-[var(--text-main)]">دور على الدرس اللي كنت بدك تفتحه</h2>
    {exactAddress && <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2">
      <p id="recovery-current-link-hint" className="text-xs leading-6 text-[var(--text-muted)]">لقينا صفحة منشورة تطابق عنوان الصفحة. افتحها إذا هي اللي قصدتها. الرابط بيفتحها من البداية، بدون الجزء القديم من العنوان.</p>
      <Link ref={firstResult} data-recovery-result onClick={rememberResult} href={exactAddress.href}
        aria-describedby="recovery-current-link-hint"
        className={`flex min-h-[44px] min-w-0 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
        <span className="min-w-0 [overflow-wrap:anywhere]">{exactAddress.kind} · <bdi dir="auto">{exactAddress.title}</bdi></span>
      </Link>
    </div>}
    <form role="search" aria-label="استعادة رابط درس" className="mt-3" hidden={!ready}
      onSubmit={(event) => {
        event.preventDefault();
        const target = codeIndexPending ? codeDirectory.current : firstResult.current ?? firstSuggestion.current;
        target?.focus({preventScroll:true});
        target?.scrollIntoView({behavior:"instant",block:"center"});
      }}>
      <label htmlFor="recovery-query" className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
        <Search className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
        اسم الدرس أو رقمه
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={searchInput} id="recovery-query" type="search" dir="auto" autoComplete="off" maxLength={240} value={query}
          aria-describedby="recovery-search-hint" aria-keyshortcuts="Enter Escape"
          onChange={(event) => { setQuery(event.target.value); setQueryBeforeSuggestion(null); setExpanded(false); setReturnHref(null); }}
          onKeyDown={(event) => {
            if (!isPlainKey(event, 'Escape') || !query) return;
            event.preventDefault();
            // A held Escape that just returned from a result must not clear the query.
            if (!event.repeat) clearQuery();
          }}
          placeholder="درس، مختبر، محاضرة أو اسم ملف"
          className={`min-h-[44px] min-w-0 flex-1 basis-36 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-main)] [&::-webkit-search-cancel-button]:appearance-none ${focusRing}`} />
        {query && <button type="button" onClick={clearQuery} className={`min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focusRing}`}>مسح البحث</button>}
      </div>
      <p id="recovery-search-hint" className="mt-2 text-xs leading-6 text-[var(--text-muted)]"><kbd dir="ltr">Enter</kbd> ينقلك لأول نتيجة بدون ما يفتحها، أو لأول اقتراح إذا ما في نتيجة؛ اضغطه من جديد على النتيجة أو الاقتراح لتفعيله. اختيار الاقتراح يغيّر نص البحث فقط، وتقدر تسترجع بحثك السابق. من النتيجة أو الاقتراح أو زرّ العرض، <kbd dir="ltr">Escape</kbd> يرجّعك لخانة البحث بدون تغييرها. من الخانة نفسها، ضغطة جديدة على <kbd dir="ltr">Escape</kbd> بتمسح البحث. الرجوع مباشرة بزر المتصفح يستعيد البحث والاقتراح السابق في نفس التبويب، أما فتح الصفحة من جديد فيبدأ بحثًا فارغًا.</p>
      <p id="recovery-search-status" role="status" aria-live="polite" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">{status}</p>
    </form>
    {queryBeforeSuggestion !== null && <button type="button" data-recovery-result-control
      onClick={() => replaceQuery(queryBeforeSuggestion)}
      className={`mt-2 min-h-[44px] rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>استرجع بحثك قبل الاقتراح</button>}
    {showExamples && <div className="mt-3">
      <p id="recovery-try-examples" className="text-xs leading-6 text-[var(--text-muted)]">أو جرّب مثالًا يوضّح الفرق بين رقم الدرس أو مختبره ورقم محاضرة الإنتاج. المثال يغيّر نص البحث فقط، وما بيفتح صفحة.</p>
      <ul aria-labelledby="recovery-try-examples" className="mt-1 flex flex-wrap gap-2">
        {['درس ٢٠', 'محاضرة ٢٠', 'مختبر ٥٢'].map((example,index) => <li key={example}>
          <button type="button" ref={index===0?firstSuggestion:undefined} data-recovery-result-control onClick={() => replaceQuery(example,query)}
            className={`min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] ${focusRing}`}>
            جرّب «{example}»
          </button>
        </li>)}
      </ul>
    </div>}
    {catalogResource && <Link ref={firstResult} aria-describedby="recovery-search-status" data-recovery-result onClick={rememberResult} href={catalogResource.href} prefetch={false} className={`mt-3 flex min-h-[44px] min-w-0 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
      <span className="min-w-0 [overflow-wrap:anywhere]">افتح {catalogResource.title}: <bdi dir="ltr" className={rubricResource ? 'block text-left font-mono text-xs leading-6' : undefined}>{catalogResource.filename}</bdi></span>
    </Link>}
    {promptLookup && <Link ref={firstResult} data-recovery-result onClick={rememberResult}
      href={promptLookup.prompt ? `/prompts/${promptLookup.prompt.slug}` : `/prompts#${PROMPT_CATALOG_ID}`}
      className={`mt-3 flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
      <span className="min-w-0 break-words">{promptLookup.prompt ? `برومبت · ${promptLookup.prompt.title}` : 'افتح فهرس البرومبتات'}</span>
    </Link>}
    {lectureLookup && <Link ref={firstResult} data-recovery-result onClick={rememberResult} href={lecture?.href ?? PRODUCTION_LECTURE_INDEX_PATH} className={`mt-3 flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
      <span className="min-w-0 break-words">{lecture ? <>محاضرة <bdi dir="ltr">{lecture.number}</bdi> · {lecture.title}</> : 'افتح فهرس محاضرات الإنتاج'}</span>
    </Link>}
    {supplementLookup && <Link ref={firstResult} data-recovery-result onClick={rememberResult} href={supplementLookup.href} prefetch={false}
      className={`mt-3 flex min-h-[44px] min-w-0 items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
      <span className="min-w-0 [overflow-wrap:anywhere]">مختبر إضافي للمحاضرة <bdi dir="ltr">{supplementLookup.number}</bdi> · <bdi dir="ltr">{supplementLookup.title}</bdi></span>
    </Link>}
    {labLookup && <div className="mt-3 space-y-2">
      <Link ref={firstResult} data-recovery-result onClick={rememberResult}
        href={labLookup.href ?? (labLookup.topic ? `/learn/${labLookup.topic.slug}` : '/learn#learn-local-labs')}
        prefetch={false}
        className={`flex min-h-[44px] min-w-0 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
        <span className="min-w-0 break-words">{labLookup.href && labLookup.topic ? <>{(labLookup.kind === 'diagram-source' || labLookup.kind === 'diagram-file') ? 'تمرين مصدر مخطط للموضوع' : labLookup.kind === 'supplemental-example-file' ? 'مصدر مثال إضافي للموضوع' : 'مختبر الموضوع'} <bdi dir="ltr">{labLookup.topic.number}</bdi> · {labLookup.topic.title}{(labLookup.kind === 'lab-file' || labLookup.kind === 'diagram-file' || labLookup.kind === 'supplemental-example-file') && <> · <bdi dir="ltr">{labLookup.filename ?? labLookup.topic.labDownloadFilename}</bdi></>}</>
          : labLookup.topic ? <>اقرأ الموضوع <bdi dir="ltr">{labLookup.topic.number}</bdi> · {labLookup.topic.title}{(labLookup.kind === 'lab-file' || labLookup.kind === 'diagram-file' || labLookup.kind === 'supplemental-example-file') && <> · <bdi dir="ltr">{labLookup.filename ?? labLookup.topic.labDownloadFilename}</bdi></>}</> : 'افتح فهرس المختبرات المتاحة'}</span>
      </Link>
      {labLookup.topic && !labLookup.href && <Link data-recovery-result onClick={rememberResult} href="/learn#learn-local-labs" prefetch={false}
        className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح فهرس المختبرات المتاحة</Link>}
    </div>}
    {codeIndexPending && <div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7">
      {codeIndex.status==='error'&&<button type="button" data-recovery-result-control onClick={() => {
        // The retry button is removed in the loading state. Keep the query
        // and move focus before that happens; never navigate automatically.
        searchInput.current?.focus({ preventScroll: true });
        searchInput.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
        retryCodeIndex();
      }} className={`min-h-[44px] px-2 text-sm font-bold text-[var(--primary)] underline ${focusRing}`}>أعد تحميل فهرس أسماء الكود</button>}
      <Link ref={setCodeDirectory} data-recovery-result onClick={rememberResult} href="/learn/examples" prefetch={false} className={`inline-flex min-h-[44px] items-center px-2 text-sm font-bold text-[var(--primary)] underline ${focusRing}`}>افتح فهرس أمثلة الشرح</Link>
    </div>}
    {codeLookup.length > 0 && <ul id="recovery-code-matches" aria-label="أمثلة الكود المطابقة" className="mt-3 space-y-2">
      {(expanded ? codeLookup : codeLookup.slice(0,MAX_SHOWN)).map((reference,index)=><li key={reference.key} className="min-w-0">
        <Link ref={index===0 ? firstResult : index===MAX_SHOWN ? firstAdditionalResult : undefined} data-recovery-result onClick={rememberResult} href={reference.href} prefetch={false}
          className={`flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
          <span className="basis-full min-w-0 break-words">افتح مثال الكود: موضوع <bdi dir="ltr">{reference.number}</bdi> · {reference.label}</span>
          <bdi dir="ltr" className="basis-full min-w-0 [overflow-wrap:anywhere] font-mono">{reference.filename}</bdi>
        </Link>
      </li>)}
    </ul>}
    {outputLookup !== null && <div className="mt-3 space-y-2">
      {outputLookup.length > 0 ? <ul className="space-y-2" aria-label="مخرجات الدروس المطابقة">
        {outputLookup.map(({topic, filenames, href}, index) => <li key={topic.slug} className="min-w-0">
          <Link ref={index === 0 ? firstResult : undefined} data-recovery-result onClick={rememberResult} href={href} prefetch={false}
            className={`flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
            <span className="basis-full min-w-0 break-words">افتح مخرجات الموضوع <bdi dir="ltr">{topic.number}</bdi>: {topic.title}</span>
            {filenames.map(filename => <bdi key={filename} dir="ltr" className="basis-full min-w-0 [overflow-wrap:anywhere] font-mono">{filename}</bdi>)}
          </Link>
        </li>)}
      </ul> : markdownOutputQuery ? <Link ref={firstResult} data-recovery-result onClick={rememberResult} href="/templates#project-drafts-file-index" prefetch={false}
        className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح فهرس أسماء المسودات والقوالب</Link> : null}
      <p className="text-xs leading-6 text-[var(--text-muted)]">لملفات التدريب الجاهزة للتنزيل، افتح <Link ref={!outputLookup.length && !markdownOutputQuery ? firstResult : undefined} data-recovery-result onClick={rememberResult} href="/learn/training-files" prefetch={false} className={`inline-flex min-h-[44px] items-center rounded-lg px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>فهرس ملفات التدريب</Link>.</p>
    </div>}
    {legacyGroup && <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
      العنوان القديم: <bdi dir="auto" className="font-bold">{legacyGroup.title}</bdi>
    </p>}
    {canExpand && <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" data-recovery-result-control aria-expanded={expanded} aria-controls={codeLookup.length ? "recovery-code-matches" : "recovery-matching-lessons"}
        onClick={() => setExpanded(value => !value)}
        className={`min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-start text-sm font-bold text-[var(--primary)] ${focusRing}`}>
        {expanded ? 'اعرض أول خمس نتائج فقط' : codeLookup.length ? 'اعرض كل أمثلة الكود المطابقة' : 'اعرض كل الدروس المطابقة'}
      </button>
      {expanded && <button type="button" data-recovery-result-control onClick={() => {
        firstAdditionalResult.current?.focus({ preventScroll: true });
        firstAdditionalResult.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
      }} className={`min-h-[44px] rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
        انتقل للنتائج الإضافية
      </button>}
    </div>}
    {results.length > 0 && <ul id="recovery-matching-lessons" className="mt-3 space-y-2" aria-label={legacyGroup ? 'الدروس المنشورة من العنوان القديم' : 'الدروس المطابقة'}>
      {shownResults.map((topic, index) => <li key={topic.slug}>
        <Link ref={index === 0 ? firstResult : canExpand && index === MAX_SHOWN ? firstAdditionalResult : undefined} data-recovery-result onClick={rememberResult} href={`/learn/${topic.slug}`} className={`flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
          <span dir="ltr" className="shrink-0 font-mono text-xs text-[var(--text-muted)]">{topic.number}</span>
          <span dir="auto" className="min-w-0 break-words">{topic.title}</span>
        </Link>
      </li>)}
    </ul>}
    <div className="mt-3 border-t border-[var(--border-color)] pt-3">
      <p className="text-sm leading-7 text-[var(--text-muted)]">بتقدر كمان تتصفّح الفهرس حسب نوع الرابط:</p>
      <ul className="mt-1 flex flex-wrap gap-x-3" aria-label="فهارس استعادة روابط الدورة">
        {[
          { href: '/learn#learn-stage-index', title: 'كل الدروس حسب المرحلة' },
          { href: '/learn#learn-local-labs', title: 'فهرس المختبرات المحلية' },
          { href: '/learn/examples', title: 'فهرس أمثلة الشرح وأسماء الكود' },
          { href: '/learn/training-files', title: 'فهرس أسماء ملفات التدريب' },
          { href: '/learn#learn-diagram-sources', title: 'فهرس مصادر المخططات' },
          { href: '/learn/rubric-worksheets', title: 'فهرس أوراق دليل التقييم' },
          { href: PRODUCTION_LECTURE_INDEX_PATH, title: 'فهرس محاضرات الإنتاج' },
          { href: PRODUCTION_SUPPLEMENT_DIRECTORY_PATH, title: 'مختبرات الإنتاج الإضافية' },
          { href: `/prompts#${PROMPT_CATALOG_ID}`, title: 'فهرس البرومبتات' },
        ].map(({ href, title }) => <li key={href} className="min-w-0">
          <a href={href} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{title}</a>
        </li>)}
      </ul>
    </div>
  </section>;
}
