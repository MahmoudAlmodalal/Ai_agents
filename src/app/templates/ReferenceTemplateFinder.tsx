'use client';

import Link from 'next/link';
import { matchProductionSupplementFilename, matchSharedTrainingResource, matchCaseStudyTrainingResource, matchProductionCsvResource, matchModelComparisonResource, matchProductionWorksheetResource, matchRubricWorksheetFilename, matchRubricPrintFilename, normalizeTopicNumber, parseProductionLectureNumber, parseTopicNumberQuery } from '@/src/utils/searchUtils';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { PORTFOLIO_SHEET_PATH, PRODUCTION_WORKSHEETS, PRODUCTION_WORKSHEET_DIRECTORY_ID, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { PORTFOLIO_SHEET_FILENAME } from '@/src/data/productionTrack';
import { findReferenceTemplates, normalizePastedTemplateFilename, referenceCardId } from '@/src/lib/templateStages';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';
import { isExampleCodeReference } from '@/src/lib/exampleCodeFilename';
import {exactTrainingFileMatches} from '@/src/lib/trainingFileSearch';
import type {TrainingDirectoryShortcut} from '@/src/lib/onlineTrainingFiles';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const exampleQueries = ['جرد الشاشات', 'DESIGN.md', 'رحلة المستخدم'] as const;
const templateFinderReturn = createHistoryScopedNavigationReturn<{ href: string; query: string; previous: string | null }>();
const exampleFileQueries = [
  ['مسودة مشروع', 'docs/TEST_RESULTS.md'],
  ['قالب محاضرة', 'runbook.md'],
  ['فهرس ملف الإنجاز', PORTFOLIO_SHEET_FILENAME],
] as const;

type RubricLookupTopic = { slug: string; title: string; number: string; rubricWorksheetFilename: string; rubricPrintFilename?: string };

export function ReferenceTemplateFinder({ projectDrafts, rubricTopics, trainingFiles }: { projectDrafts: readonly { id: string; path: string }[]; rubricTopics: readonly RubricLookupTopic[]; trainingFiles:readonly TrainingDirectoryShortcut[] }) {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [queryBeforeSuggestion, setQueryBeforeSuggestion] = useState<string | null>(null);
  const [returnHref, setReturnHref] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const resultsList = useRef<HTMLUListElement>(null);
  const worksheetLink = useRef<HTMLAnchorElement>(null);
  const trainingFileRecoveryLink = useRef<HTMLAnchorElement>(null);
  const firstSuggestion = useRef<HTMLButtonElement>(null);
  const firstFileSuggestion = useRef<HTMLButtonElement>(null);
  const finderRoot = useRef<HTMLDivElement>(null);
  const fragmentReturn = useRef<{from:string;to:string;query:string;link:HTMLAnchorElement}|null>(null);
  const previousUrl = useRef('');
  useEffect(()=>{
    let frame=0;
    previousUrl.current=window.location.href;
    const cancel=()=>cancelAnimationFrame(frame);
    function trackFragment(event:Event){
      const previous=previousUrl.current;
      const current=window.location.href;
      if(previous===current)return;
      previousUrl.current=current;
      cancel();
      const pending=fragmentReturn.current;
      if(!pending)return;
      if(previous===pending.from&&current===pending.to)return;
      if(previous!==pending.to||current!==pending.from){
        fragmentReturn.current=null;
        return;
      }
      if(event.type!=='popstate')return;
      frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
        if(fragmentReturn.current!==pending||window.location.href!==pending.from||field.current?.value!==pending.query)return;
        // Keep only the actual clicked action; a changed result must not
        // regain focus, and other focused controls must retain focus.
        const link=pending.link;
        if(!link.isConnected||!finderRoot.current?.contains(link)||link.href!==pending.to)return;
        const restored=document.getElementById(window.location.hash.slice(1));
        const departed=document.getElementById(new URL(pending.to).hash.slice(1));
        // Chromium may leave focus on the departed article/summary when
        // returning to an unfragmented URL. That exact target is safe to
        // replace, but a different surviving control is not.
        restoreResultFocus(link,document.activeElement===departed?departed:restored);
      });});
    }
    window.addEventListener('popstate',trackFragment);
    window.addEventListener('hashchange',trackFragment);
    window.addEventListener('keydown',cancel,true);
    window.addEventListener('pointerdown',cancel,true);
    window.addEventListener('wheel',cancel,true);
    return()=>{
      cancel();
      window.removeEventListener('popstate',trackFragment);
      window.removeEventListener('hashchange',trackFragment);
      window.removeEventListener('keydown',cancel,true);
      window.removeEventListener('pointerdown',cancel,true);
      window.removeEventListener('wheel',cancel,true);
    };
  },[]);
  function rememberLocalResult(event:MouseEvent<HTMLDivElement>){
    const link=internalSameTabLink(event);
    if(!link||!link.getAttribute('href')?.startsWith('#')||!link.hash||
       link.pathname!==window.location.pathname||link.search!==window.location.search||link.href===window.location.href)return;
    if(!document.getElementById(link.hash.slice(1)))return;
    previousUrl.current=window.location.href;
    fragmentReturn.current={from:window.location.href,to:link.href,query,link};
    // Native history contains only the public fragment, never the query.
  }
  useEffect(() => templateFinderReturn.takeAfterTraversal(window.location.href, previous => {
    if (previous) {
      setQuery(previous.query);
      setQueryBeforeSuggestion(previous.previous);
      setReturnHref(previous.href);
    }
    setReady(true);
  }), []);
  useEffect(() => {
    if (!returnHref) return;
    const frame = window.requestAnimationFrame(() => {
      const link = worksheetLink.current ?? trainingFileRecoveryLink.current;
      if (link?.href === returnHref) restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
      setReturnHref(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returnHref]);
  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    let interacted = false;
    const intent = () => { interacted = true; };
    const inputEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;
    for (const event of inputEvents) window.addEventListener(event, intent, { capture: true, passive: true });
    function align(explicitNavigation = false) {
      window.cancelAnimationFrame(frame);
      // The hydrated finder is inserted above the stages and project
      // drafts. A late layout change can move an already focused summary
      // outside the viewport even when the underlying URL is correct.
      const hash = window.location.hash;
      const stage = /^#template-(discovery|modeling|interface|build)$/.test(hash);
      const draft = hash.startsWith('#starter-');
      if (!stage && !draft) return;
      frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(hash.slice(1));
        const active = document.activeElement;
        if (!target || window.location.hash !== hash) return;
        if (draft && (target.tagName !== 'SUMMARY' || active !== target)) return;
        if (explicitNavigation ? active !== target : interacted || (active !== target && active !== document.body)) return;
        const heading = stage ? target.querySelector('h2') : target;
        const header = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
        const top = heading?.getBoundingClientRect().top ?? 0;
        if (top < header || top >= window.innerHeight) target.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    }
    const onHashChange = () => align(true);
    const onLoad = () => align();
    align();
    // Observe the actual finder height, not arbitrary page scroll events.
    // Never correct a learner's chosen scroll or focus after interaction.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      if (!interacted && window.location.hash.startsWith('#starter-')) align();
    });
    if (finderRoot.current) observer?.observe(finderRoot.current);
    window.addEventListener('load', onLoad, { once: true });
    window.addEventListener('hashchange', onHashChange);
    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('hashchange', onHashChange);
      for (const event of inputEvents) window.removeEventListener(event, intent, true);
    };
  }, [ready]);
  if (!ready) return null;

  const sharedResource = matchSharedTrainingResource(query);
  const caseResource = matchCaseStudyTrainingResource(query);
  const csvResource = matchProductionCsvResource(query);
  const comparisonResource = matchModelComparisonResource(query);
  const worksheetResource = matchProductionWorksheetResource(query);
  // Explicit wording disambiguates the core topic from the separate
  // production lecture series. Bare numbers remain ordinary text search.
  const lectureNumber = parseProductionLectureNumber(query);
  const topicNumber = parseTopicNumberQuery(query);
  const numberedTopic = topicNumber === null ? undefined
    : rubricTopics.find(topic => normalizeTopicNumber(topic.number) === topicNumber);
  const rubricPrintResource = matchRubricPrintFilename(query, rubricTopics);
  const rubricResource = matchRubricWorksheetFilename(query, rubricTopics) ?? rubricPrintResource
    ?? (numberedTopic ? matchRubricWorksheetFilename(numberedTopic.rubricWorksheetFilename, rubricTopics) : null);
  const results = lectureNumber !== null || topicNumber !== null || sharedResource || rubricResource || caseResource || csvResource || comparisonResource ? [] : findReferenceTemplates(query);
  // Accept a published Markdown name with or without its suffix; only an
  // exact, published project path may contain a slash.
  const fileQuery = normalizePastedTemplateFilename(query);
  const matchesPublishedFilename = (filename: string) => fileQuery === filename
    || (filename.endsWith('.md') && fileQuery === filename.slice(0, -3));
  const exactProjectDraft = projectDrafts.find(({ path }) => {
    const canonical = path.toLowerCase();
    return fileQuery === canonical || matchesPublishedFilename(canonical.split('/').at(-1) ?? canonical);
  });
  const exactWorksheet = PRODUCTION_WORKSHEETS.find(item =>
    (lectureNumber !== null && String(item.lesson) === lectureNumber)
    || (worksheetResource?.lesson===item.lesson && worksheetResource.filename===item.artifact)
    || matchesPublishedFilename(item.artifact));
  const isPortfolioSheet = matchesPublishedFilename(PORTFOLIO_SHEET_FILENAME);
  const supplement = matchProductionSupplementFilename(query);
  const fileMatch = rubricResource ? {
    href: rubricResource.href, label: 'افتح ' + rubricResource.title + ':', filename: rubricResource.filename,
    status: (topicNumber !== null ? 'هذا رقم موضوع أساسي، مش رقم محاضرة إنتاج. ' : '') + (rubricPrintResource ? 'نسخة HTML فارغة للطباعة، مش بطاقة مرجعية أو مسودة مشروع أو قالب محاضرة أو Markdown للتحرير. الرابط يفتح خيار الطباعة بدون تنزيل تلقائي أو تغيير تقييمك.' : 'ورقة دليل تقييم ذاتي فارغة من معايير الموضوع، مش بطاقة مرجعية أو مسودة مشروع أو قالب محاضرة. الرابط يفتح المعايير بدون تنزيل تلقائي أو تغيير تقييمك.'),
  } : comparisonResource ? {
    href: comparisonResource.href, label: 'افتح ' + comparisonResource.title + ':', filename: comparisonResource.filename,
    status: 'مادة مقارنة موديلات أصلية، مدخل اصطناعي أو قالب فارغ، مش نتيجة نموذج أو ملف مشروع. الرابط يفتح الشرح وخيار التنزيل بدون تنزيل تلقائي.',
  } : csvResource ? {
    href: csvResource.href, label: 'افتح ' + csvResource.title + ':', filename: csvResource.filename,
    status: 'عينة بيانات CSV اصطناعية للمحاضرة 18، مش قالبًا فارغًا أو مخرج مشروع أو نتيجة اختبار. الرابط يفتح شرح العينة وخيار التنزيل بدون تنزيل تلقائي.',
  } : caseResource ? {
    href: caseResource.href, label: 'افتح ' + caseResource.title + ':', filename: caseResource.filename,
    status: 'مسودات دراسة الحالة الأصلية، مش قالبًا عامًا فارغًا أو نتيجة اختبار. الرابط يفتح خيار التنزيل بدون تنزيل تلقائي.',
  } : sharedResource ? {
    href: sharedResource.href, label: 'افتح ' + sharedResource.title + ':', filename: sharedResource.filename,
    status: 'قالب تدريب عام فارغ، مش مرجعًا أو مسودة ملف مشروع أو قالب محاضرة. الرابط يفتح الشرح بدون تنزيل تلقائي.',
  } : supplement ? {
    href: supplement.href, label: `افتح مختبرًا إضافيًا للمحاضرة ${supplement.number}:`, filename: supplement.title,
    status: `هذا مختبر Python إضافي للمحاضرة ${supplement.number}، مش قالبًا فارغًا ولا مختبرًا أساسيًا. الرابط بيفتح الشرح بدون تنزيل تلقائي.`,
  } : exactProjectDraft ? {
    href: `#${exactProjectDraft.id}`, label: 'افتح مسودة المشروع', filename: exactProjectDraft.path,
    status: 'الاسم يطابق مسودة مشروع فارغة، مش بطاقة مرجعية أو قالب محاضرة.',
  } : isPortfolioSheet ? {
    href: PORTFOLIO_SHEET_PATH, label: 'افتح قالب فهرس أدلة ملف الإنجاز', filename: PORTFOLIO_SHEET_FILENAME,
    status: 'اسم الملف يطابق فهرس أدلة ملف الإنجاز. هو قالب منفصل عن قوالب المحاضرات.',
  } : exactWorksheet ? {
    href: productionWorksheetPath(exactWorksheet.lesson, exactWorksheet.id), label: 'افتح قالب المحاضرة', filename: exactWorksheet.artifact,
    status: (lectureNumber !== null ? 'هذا رقم محاضرة إنتاج، مش رقم موضوع أساسي. ' : 'اسم الملف يطابق ') + 'قالب محاضرة إنتاج فارغ، مش مخرج مشروع أو نتيجة اختبار. الرابط بيفتح القالب بدون تنزيل تلقائي.',
  } : lectureNumber !== null ? {
    href: '#' + PRODUCTION_WORKSHEET_DIRECTORY_ID, label: 'افتح فهرس قوالب محاضرات الإنتاج', filename: '',
    status: 'ما في قالب محاضرة إنتاج بهذا الرقم. راجع قوالب المحاضرات 14–20، مش ترقيم المواضيع الأساسية. الرابط يفتح الفهرس، لا ملفًا للتنزيل.',
  } : topicNumber !== null ? {
    href: '/learn/rubric-worksheets', label: 'افتح فهرس أوراق دليل التقييم', filename: '',
    status: 'ما في ورقة دليل تقييم للموضوع بهذا الرقم. راجع المواضيع الأساسية، مش ترقيم محاضرات الإنتاج. الرابط يفتح الفهرس، لا ملفًا للتنزيل.',
  } : null;
  const designDraft = !fileMatch && fileQuery === 'design.md' && results.some(result => result.id === 'design-md')
    ? projectDrafts.find(({ id }) => id === 'starter-design-evidence')
    : undefined;
  const noMatch = Boolean(query.trim()) && results.length === 0 && !fileMatch;
  // Exact template matches retain precedence. Only one published training
  // directory match can identify a card; ambiguous and unknown names stay generic.
  const trainingMatches=noMatch?exactTrainingFileMatches(query,trainingFiles)?.files??[]:[];
  const exactTrainingFile=trainingMatches.length===1?trainingMatches[0]:null;
  const offerTrainingFiles = trainingMatches.length>0||Boolean(noMatch && fileQuery && (
    isExampleCodeReference(fileQuery) || /^[a-z0-9][a-z0-9_-]{0,79}\.(?:md|zip|csv|pdf|puml|mmd)$/.test(fileQuery)
  ));
  const FileLink = fileMatch?.href.startsWith('#') ? 'a' : Link;

  function setQueryAndFocus(value: string, previous: string | null = null) {
    fragmentReturn.current=null;
    setQuery(value);
    setQueryBeforeSuggestion(previous);
    field.current?.focus();
  }

  function trySuggestion(value: string) {
    setQueryAndFocus(value, query.trim() ? query : null);
  }

  return <div ref={finderRoot} onClick={rememberLocalResult} role="search" aria-label="بحث القوالب المرجعية" className="mt-3"
    onKeyDown={event => {
      if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          !(event.target instanceof Element)) return;
      if (event.key === 'Enter' && event.repeat && event.target.closest('a[href], [data-template-suggestion], [data-template-edit]')) {
        // Moving focus from the input is not consent to activate the new target.
        event.preventDefault();
      } else if (event.key === 'Escape' && event.target.closest('a[href], [data-template-suggestion], [data-template-edit]')) {
        event.preventDefault();
        if (!event.repeat) {
          field.current?.focus({ preventScroll: true });
          field.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      }
    }}>
    <label htmlFor="reference-template-query" className="block text-sm font-bold">ابحث باسم المرجع أو اختصاره أو اسم الملف</label>
    <div className="mt-2 flex flex-wrap gap-2">
      <input ref={field} type="search" id="reference-template-query" value={query} dir="auto"
        aria-describedby="reference-template-keys" aria-keyshortcuts="Enter Escape"
        onChange={event => {
          fragmentReturn.current=null;
          setQuery(event.target.value);
          setQueryBeforeSuggestion(null);
        }} onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === 'Escape' && query) { event.preventDefault(); if (!event.repeat) setQueryAndFocus(''); }
          if (event.key === 'Enter') {
            const first = worksheetLink.current ?? resultsList.current?.querySelector('a') ?? trainingFileRecoveryLink.current ?? firstSuggestion.current ?? firstFileSuggestion.current;
            if (!first) return;
            event.preventDefault();
            if (event.repeat) return;
            first.focus({ preventScroll: true });
            first.scrollIntoView({ behavior: 'instant', block: 'center' });
          }
        }} placeholder="مثال: جرد الشاشات أو محاضرة ١٦"
        className={`min-h-[44px] min-w-0 grow basis-48 rounded-xl border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm ${focusRing}`} />
      {query && <button type="button" onClick={() => setQueryAndFocus('')} className={`min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold ${focusRing}`}>امسح البحث</button>}
    </div>
    {queryBeforeSuggestion !== null && <p className="mt-2">
      <button type="button" onClick={() => setQueryAndFocus(queryBeforeSuggestion)}
        className={`min-h-[44px] rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>استرجع بحثك قبل الاقتراح</button>
    </p>}
    <p id="reference-template-keys" className="mt-2 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr">Enter</bdi> ينقلك لرابط الملف المطابق أو لأول نتيجة. إذا ما في نتيجة لقالب والاسم أو المسار يطابق ملف تدريب منشورًا واحدًا، بينقلك لمدخله في الفهرس؛ وإلا لمدخل الفهرس العام عند البحث عن اسم ملف. لغير ذلك بينقلك لأول اقتراح بدون ما يطبّقه. لو البحث فاضي، بينقلك لأول مثال لاسم ملف؛ اضغط Enter جديدة لاختياره. <bdi dir="ltr">Escape</bdi> من النتيجة أو الاقتراح أو زر تعديل البحث بيرجّعك لخانة البحث بدون مسح النص. ضغطة جديدة من خانة البحث بتمسح النص. ممكن تلصق اسمًا مقتبسًا مثل «<bdi dir="ltr">runbook.md</bdi>»، حتى مع الفاصلة بعده، أو تكتب بعض أسماء القوالب بدون <bdi dir="ltr">.md</bdi>. لورقة دليل التقييم أو نسخة HTML للطباعة استخدم اسم الملف الكامل أو مساره المطابق داخل حزمة المواد. اكتب «محاضرة ١٦» لقالب محاضرة الإنتاج أو «درس ١٦» لورقة دليل التقييم للموضوع الأساسي. الرقم وحده لا يحدد أي مسار منهما. الرجوع مباشرة من بطاقة أو مسودة في نفس الصفحة يعيد التركيز للرابط الذي اخترته.</p>
    <p id="reference-template-search-status" role="status" className="mt-2 text-sm text-[var(--text-muted)]">
      {query.trim() ? (fileMatch?.status ?? (designDraft ? 'مطابقة DESIGN.md هون بطاقة مرجعية، مش ملف جاهز للتنزيل.' : results.length ? `${results.length} مرجع مطابق` : 'ما لقينا مرجع مطابق ضمن البطاقات. إذا بدك ملف قابل للتنزيل، شوف الأقسام تحت البحث.')) : ''}
    </p>
    {fileMatch && <FileLink ref={worksheetLink} aria-describedby="reference-template-search-status" href={fileMatch.href}
      onClick={event => {
        const link = internalSameTabLink(event);
        if (link && !fileMatch.href.startsWith('#')) {
          templateFinderReturn.remember(window.location.href, { href: link.href, query, previous: queryBeforeSuggestion });
        }
      }}
      className={`mt-2 flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] ${focusRing}`}>
      {fileMatch.label} {fileMatch.filename && <bdi dir="ltr" className={rubricResource ? 'basis-full min-w-0 text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]' : 'break-all'}>{fileMatch.filename}</bdi>}
    </FileLink>}
    {offerTrainingFiles && <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
      <p id="template-training-file-recovery-help" className="text-sm leading-6 text-[var(--text-muted)]">{exactTrainingFile?'طابقنا اسمًا أو مسارًا منشورًا واحدًا في فهرس ملفات التدريب. الرابط يفتح مدخل الملف نفسه، لا يبدأ تنزيل أو تشغيل؛ وجوده في الفهرس لا يثبت أنه محفوظ على جهازك.':trainingMatches.length>1?'الاسم أو المسار يطابق أكثر من مدخل. افتح فهرس الملفات وميّزها بمسارها؛ ما اخترنا ملفًا تلقائيًا ولا تنتقل عبارة البحث.':'لا نعرف من هون إذا الاسم متاح للتنزيل أو مثال للنسخ أو غير موجود. افتح فهرس الملفات وابحث بنفس الاسم؛ عبارة البحث ما بتنتقل تلقائيًا.'}</p>
      {exactTrainingFile&&<bdi dir="ltr" data-template-training-path="" className="mt-1 block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{exactTrainingFile.path}</bdi>}
      <Link ref={trainingFileRecoveryLink} href={exactTrainingFile?.href??"/learn/training-files"} prefetch={false}
        aria-label={exactTrainingFile?'افتح مدخل ملف التدريب: '+exactTrainingFile.filename:undefined}
        aria-describedby="template-training-file-recovery-help"
        onClick={event => {
          const link = internalSameTabLink(event);
          if (link) templateFinderReturn.remember(window.location.href, { href: link.href, query, previous: queryBeforeSuggestion });
        }}
        className={`mt-1 inline-flex min-h-[44px] min-w-0 max-w-full flex-wrap items-center gap-1 rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] ${focusRing}`}>
        {exactTrainingFile?<><span>افتح مدخل ملف التدريب:</span><bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{exactTrainingFile.filename}</bdi></>:'ابحث في فهرس أسماء ملفات التدريب'}
      </Link>
    </div>}
    {noMatch && (
      <div role="group" aria-label="جرّب بحثًا عن مرجع معروف" className="mt-2 flex flex-wrap gap-2">
        {exampleQueries.map((example, index) => <button key={example} ref={index === 0 ? firstSuggestion : undefined} data-template-suggestion dir="auto" type="button" onClick={() => trySuggestion(example)}
          className={`min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focusRing}`}>{example}</button>)}
      </div>
    )}
    {(!query.trim() || noMatch) && (
      <div role="group" aria-labelledby="reference-file-examples" aria-describedby="reference-file-examples-help" className="mt-4">
        <p id="reference-file-examples" className="text-xs font-bold">بدك ملف تشتغل عليه؟ جرّب اسم ملف متاح</p>
        <p id="reference-file-examples-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختيار المثال بيحط اسم الملف في البحث. ما بيفتحه ولا بنزّله لحاله.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[...exampleFileQueries, ...(rubricTopics[0] ? [['ورقة دليل التقييم', rubricTopics[0].rubricWorksheetFilename] as const] : []), ...(rubricTopics[0]?.rubricPrintFilename ? [['نسخة الطباعة',rubricTopics[0].rubricPrintFilename] as const] : [])].map(([kind, filename], index) => <button key={filename} ref={index === 0 ? firstFileSuggestion : undefined} data-template-suggestion type="button" onClick={() => trySuggestion(filename)}
            className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1.5 rounded-xl border border-[var(--border-color)] px-3 py-1 text-start text-sm font-bold text-[var(--primary)] ${focusRing}`}>
            <span>{kind}:</span> <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{filename}</bdi>
          </button>)}
        </div>
      </div>
    )}
    {results.length > 0 && <ul ref={resultsList} className="mt-2 grid gap-2 sm:grid-cols-2" aria-label="نتائج بحث القوالب">
      {results.map(result => <li key={result.id}>
        <a href={`#${referenceCardId(result.id)}`} className={`flex min-h-[44px] flex-wrap items-center justify-between gap-x-3 rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm font-bold ${focusRing}`}>
          <bdi dir="auto" className="break-words text-[var(--primary)]">{result.name}</bdi>
          <span className="text-xs text-[var(--text-muted)]">{result.stage}</span>
        </a>
      </li>)}
    </ul>}
    {designDraft && <aside aria-label="مسودة مرتبطة بمرجع التصميم" className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2">
      <p id="reference-design-draft-scope" className="text-sm leading-7 text-[var(--text-muted)]">إذا بدك توثّق من وين جبت قيم التصميم، افتح المسودة الفارغة. هي لتسجيل المصدر والقيم اللي تحقّقت منها، مش نسخة معتمدة من <bdi dir="ltr"><code>DESIGN.md</code></bdi>.</p>
      <a href={`#${designDraft.id}`} aria-describedby="reference-design-draft-scope" className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-2 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
        <span>افتح مسودة أدلة التصميم:</span> <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{designDraft.path}</bdi>
      </a>
    </aside>}
    {(fileMatch || results.length > 0 || offerTrainingFiles) && query.trim() && <button type="button" data-template-edit
      onClick={() => {
        field.current?.focus({ preventScroll: true });
        field.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
      }}
      className={`no-print mt-2 min-h-[44px] rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
      ارجع لتعديل البحث
    </button>}
  </div>;
}
