'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { BidiText } from '@/src/components/BidiText';
import { normalizeTopicNumber, parseTopicNumberQuery } from '@/src/utils/searchUtils';
import { findProjectGroups, projectGroupIndex, projectLessonAnchor, matchingProjectOutputLessons, projectOutputName, type ProjectGroupLink } from '@/src/lib/projectGroupFinder';

import {createLocalNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';

const trainingReturn=createLocalNavigationReturn<{query:string}>();
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function focusInView(target: HTMLElement | null | undefined) {
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ behavior: 'instant', block: 'center' });
}

function isPlainKey(event: KeyboardEvent) {
  return !event.defaultPrevented && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229 && !event.altKey && !event.ctrlKey &&
    !event.metaKey && !event.shiftKey;
}

export function ProjectGroupIndex({ groups }: { groups: readonly ProjectGroupLink[] }) {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [returnQuery,setReturnQuery]=useState<string|null>(null);
  const root=useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const resultList = useRef<HTMLUListElement>(null);
  const suggestion = useRef<HTMLButtonElement>(null);
  const trainingLink=useRef<HTMLAnchorElement>(null);
  const status=useRef<HTMLParagraphElement>(null);
  const index = useMemo(() => projectGroupIndex(groups), [groups]);
  const results = query.trim() ? findProjectGroups(query, index) : groups;
  const exactLessonNumber = parseTopicNumberQuery(query);
  const outputName = projectOutputName(query);
  const matchedOutputPaths = outputName ? results.flatMap(group => matchingProjectOutputLessons(query, group)) : [];
  const matchingOutputCount = new Set(matchedOutputPaths.map(hit => hit.lesson.slug)).size;
  const bareNumber = results.length === 0 ? normalizeTopicNumber(query.trim()) : null;
  const lessonSuggestion = bareNumber !== null && index.some(({ numbers }) => numbers.has(bareNumber))
    ? `درس ${query.trim()}`
    : null;
  useEffect(()=>{
    const previous=trainingReturn.take(window.location.href);
    if(previous){setQuery(previous.query);setReturnQuery(previous.query);}
    setReady(true);
  },[]);
  useEffect(()=>{
    if(!ready||returnQuery===null||query!==returnQuery)return;
    const frame=requestAnimationFrame(()=>{
      for(let parent=root.current?.closest('details');parent;parent=parent.parentElement?.closest('details'))parent.open=true;
      const target=trainingLink.current??field.current;
      if(target)restoreResultFocus(target,document.getElementById(window.location.hash.slice(1)));
      setReturnQuery(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[ready,returnQuery,query]);

  function clearQuery() {
    setQuery('');
    focusInView(field.current);
  }

  function handleResultKey(event: KeyboardEvent<HTMLElement>) {
    if (!isPlainKey(event)) return;
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
    if (event.key === 'Escape' && field.current) {
      event.preventDefault();
      if (!event.repeat) focusInView(field.current);
    }
  }

  return <nav ref={root} aria-label="فهرس مجموعات خارطة المشروع" className="border-t border-[var(--border-color)] p-3 sm:p-4">
    <h3 id="project-group-index-results" tabIndex={-1} className={`mb-2 scroll-mt-28 rounded-md text-sm font-black text-[var(--text-main)] ${focus}`}>اختَر مجموعة من الخارطة</h3>
    {ready && <div role="search" aria-label="البحث في مجموعات المسار" className="mb-3">
      <label htmlFor="project-group-query" className="block text-sm font-bold text-[var(--text-main)]">ابحث عن مجموعة في المسار</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id="project-group-query" type="search" dir="auto" ref={field} value={query}
          onChange={event => setQuery(event.currentTarget.value)} onKeyDown={event => {
            if (!isPlainKey(event)) return;
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              // The key may still be held after returning from a result or suggestion.
              if (!event.repeat) clearQuery();
            } else if (event.key === 'Enter' && query.trim()) {
              if (event.repeat) {
                event.preventDefault();
                return;
              }
              const preferred = outputName ? 'a[data-project-output-match]' :
                exactLessonNumber !== null ? 'a[data-project-lesson-match]' : 'a[href]';
              const firstResult = resultList.current?.querySelector<HTMLAnchorElement>(preferred) ?? suggestion.current ?? trainingLink.current ?? status.current;
              if (!firstResult) return;
              event.preventDefault();
              focusInView(firstResult);
            }
          }} autoComplete="off"
          placeholder="مثال: درس ٣١ أو docs/SRS.md"
          aria-describedby="project-group-query-hint" aria-keyshortcuts="Enter Escape"
          className={`min-h-[44px] min-w-0 flex-1 basis-40 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm [&::-webkit-search-cancel-button]:appearance-none ${focus}`} />
        {query && <button type="button" onClick={clearQuery} onKeyDown={handleResultKey} aria-keyshortcuts="Escape"
          className={`min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focus}`}>مسح بحث المجموعات</button>}
      </div>
      <p id="project-group-query-hint" className="mt-1 text-xs leading-5 text-[var(--text-muted)]">رقم وحده يعني مجموعة. اكتب «درس ٣١» لتجد مجموعته، أو اسم/مسار ملف مخرج كامل (مثل Markdown أو DBML أو Python أو Dockerfile) لتجد كل الدروس التي تذكره ضمن مخرجاتها بالاسم، وليس أمثلة المسارات العامة بعلامة النجمة. <bdi dir="ltr">Enter</bdi> بيركّز رابط بطاقة الدرس عند البحث برقم درس صريح، أو أول مخرج مطابق عند البحث بملف، أو أول مجموعة أو اقتراح في البحث العام. إذا ما في نتيجة، بيركّز رابط فهرس ملفات التدريب عند البحث باسم ملف، أو رسالة عدم المطابقة؛ بدون ما يفعّل أي رابط. رابط المجموعة بيظل متاحًا قبل رابط البطاقة. من النتيجة أو الاقتراح أو زر المسح، <bdi dir="ltr">Escape</bdi> بيرجعك لخانة البحث بدون مسح النص. من الخانة نفسها، ضغطة جديدة على <bdi dir="ltr">Escape</bdi> بتمسح العبارة.</p>
      <p ref={status} role="status" tabIndex={-1} onKeyDown={handleResultKey} aria-keyshortcuts="Escape" className={`mt-1 text-xs leading-5 text-[var(--text-muted)] ${focus}`}>
        {results.length ? (outputName ? `المعروض: ${matchingOutputCount} موضوعًا ضمن ${results.length} مجموعة.${matchedOutputPaths.length > matchingOutputCount ? ` (${matchedOutputPaths.length} مسارات ملفات)` : ""}` : `المعروض: ${results.length} من ${groups.length} مجموعة.`)
          : lessonSuggestion ? 'ما لقينا مجموعة بهالرقم، بس في درس بنفس الرقم.'
          : outputName ? `ما لقينا ملف${outputName.endsWith('.md') ? ' Markdown' : ''} مطابقًا ضمن مخرجات الدروس. تفاصيل المسار ما زالت كاملة أدناه.`
          : 'ما لقينا مجموعة مطابقة. جرّب كلمة ثانية؛ تفاصيل المسار ما زالت كاملة أدناه.'}
      </p>
      {outputName && <p id="project-output-search-scope" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذه نتائج لمخرجات بتجهّزها في مشروعك، مش ملفات جاهزة للتنزيل. إذا تكرر الاسم بمسارات أو دروس مختلفة بتظهر كلها؛ راجع وصف المخرج وشروطه (مثل الاختياري أو Not Run). للملفات التدريبية الجاهزة افتح <Link ref={trainingLink} href="/learn/training-files" prefetch={false} onKeyDown={handleResultKey} aria-keyshortcuts="Escape"
        onClick={event=>{if(internalSameTabLink(event))trainingReturn.remember(window.location.href,{query});}}
        className={`inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline underline-offset-4 ${focus}`}>فهرس ملفات التدريب</Link>. اكتب اسمه هناك؛ عبارة بحثك لا تنتقل في الرابط أو تُحفظ في سجلاتك. الرجوع في نفس تبويب التطبيق يعيد البحث هنا.</p>}
      {lessonSuggestion && <button ref={suggestion} type="button" onKeyDown={handleResultKey} aria-keyshortcuts="Escape" onClick={() => {
        setQuery(lessonSuggestion);
        focusInView(field.current);
      }} className={`mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focus}`}>
        ابحث بصيغة «<BidiText text={lessonSuggestion} />»
      </button>}
    </div>}
    <ul ref={resultList} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {results.map(group => {
        const lesson = exactLessonNumber === null ? undefined :
          group.lessons.find(item => normalizeTopicNumber(item.number) === exactLessonNumber);
        const matchedOutputs = matchingProjectOutputLessons(query, group);
        return <li key={group.anchor} className="min-w-0">
          <a href={`#${group.anchor}`} onKeyDown={handleResultKey} aria-keyshortcuts={ready ? "Escape" : undefined}
            className={`flex min-h-[44px] ${lesson || matchedOutputs.length ? '' : 'h-full'} items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-sm font-semibold leading-6 text-[var(--text-main)] hover:underline ${focus}`}>
            <span className="shrink-0 rounded-md bg-[var(--bg-surface)] px-2 font-mono text-xs font-bold text-[var(--primary)]"><bdi dir="ltr">{group.number}</bdi></span>
            <BidiText text={group.title} className="min-w-0 break-words" />
          </a>
          {lesson && <a data-project-lesson-match href={`#${projectLessonAnchor(group.anchor, lesson.slug)}`} onKeyDown={handleResultKey} aria-keyshortcuts={ready ? "Escape" : undefined}
            className={`mt-1 flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-lg px-2 py-1 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 ${focus}`}>
            <span>اذهب لبطاقة درس <bdi dir="ltr">{lesson.number}</bdi>:</span>
            <BidiText text={lesson.title} className="min-w-0 break-words" />
          </a>}
          {matchedOutputs.map(({ lesson: item, filename }) => <a key={item.slug + ":" + filename} data-project-output-match href={`#${projectLessonAnchor(group.anchor, item.slug)}`} onKeyDown={handleResultKey} aria-keyshortcuts={ready ? "Escape" : undefined} aria-describedby="project-output-search-scope"
            className={`mt-1 flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-lg px-2 py-1 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 ${focus}`}>
            <span>مخرج الموضوع <bdi dir="ltr">{item.number}</bdi>:</span>
            <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{filename}</bdi>
            <BidiText text={item.title} className="basis-full min-w-0 break-words" />
          </a>)}
        </li>;
      })}
    </ul>
  </nav>;
}
