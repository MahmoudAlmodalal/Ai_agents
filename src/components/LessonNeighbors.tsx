'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { PORTFOLIO_EVIDENCE_PATH, PRODUCTION_LECTURE_INDEX_PATH, numberedTopicPath } from '@/src/lib/productionAnchors';
import { getTopicOfflineStatus, OFFLINE_STORAGE_CHANGE_EVENT, subscribeOfflineChangesFromOtherTabs, type TopicOfflineStatus } from '@/src/lib/offlineStorage';

type Neighbor = { slug: string; title: string; number: string; stageChange?: string; legacyPending?: boolean };

function statusLabel(status?: TopicOfflineStatus) {
  if (!status) return 'جارٍ التحقّق من النسخة المحلية';
  if (status === 'saved') return 'محفوظ بدون إنترنت';
  if (status === 'unsaved') return 'لا توجد نسخة محلية متاحة';
  if (status === 'unsupported') return 'الحفظ غير مدعوم في هذا المتصفح';
  return 'لم يتم التحقّق من النسخة المحلية';
}

export function LessonNeighbors({ previous, next, position, total, currentNumber, hasContents, hasProjectNext, currentStage }: { previous?: Neighbor; next?: Neighbor; position: number; total: number; currentNumber: string; hasContents: boolean; hasProjectNext: boolean; currentStage?: { name: string; href: string } }) {
  const [offline, setOffline] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, TopicOfflineStatus>>({});
  const navigation = useRef<HTMLElement>(null);
  const connection = useRef(false);
  const onlineReturn = useRef<string | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const previousSlug = previous?.slug;
  const nextSlug = next?.slug;

  useEffect(() => {
    let revision = 0;
    let active = true;
    const slugs = [previousSlug, nextSlug].filter((slug): slug is string => Boolean(slug));

    async function refresh(background = false) {
      const id = ++revision;
      const offlineNow = !navigator.onLine;
      if (connection.current !== offlineNow) {
        connection.current = offlineNow;
        const activeElement = document.activeElement as HTMLElement | null;
        const insideNavigation = activeElement && navigation.current?.contains(activeElement);
        pendingFocus.current = null;
        if (offlineNow) {
          onlineReturn.current = insideNavigation ? activeElement.dataset.neighborOnlineAction ?? null : null;
          if (onlineReturn.current) pendingFocus.current = '[data-neighbor-offline-action]';
        } else {
          if (insideNavigation && activeElement.hasAttribute('data-neighbor-offline-action')) {
            pendingFocus.current = `[data-neighbor-online-action="${onlineReturn.current ?? 'catalog'}"]`;
          }
          onlineReturn.current = null;
        }
      }
      setOffline(offlineNow);
      if (!background || !offlineNow) setStatuses({});
      if (!offlineNow || slugs.length === 0) return;
      const entries = await Promise.all(slugs.map(async slug => [slug,
        await getTopicOfflineStatus(slug, { repairCopies: false }).catch(() => 'unverified' as const),
      ] as const));
      if (active && revision === id) setStatuses(Object.fromEntries(entries));
    }

    function refreshChanged(event: Event) {
      const slug = (event as CustomEvent<{ slug?: string }>).detail?.slug;
      if (navigator.onLine || (slug && !slugs.includes(slug))) return;
      void refresh(true);
    }

    const refreshConnection = () => { void refresh(); };
    void refresh();
    window.addEventListener('online', refreshConnection);
    window.addEventListener('offline', refreshConnection);
    window.addEventListener(OFFLINE_STORAGE_CHANGE_EVENT, refreshChanged);
    const stopOtherTabs = subscribeOfflineChangesFromOtherTabs(() => {
      if (!navigator.onLine) void refresh(true);
    });
    return () => {
      active = false;
      stopOtherTabs();
      window.removeEventListener('online', refreshConnection);
      window.removeEventListener('offline', refreshConnection);
      window.removeEventListener(OFFLINE_STORAGE_CHANGE_EVENT, refreshChanged);
    };
  }, [previousSlug, nextSlug]);

  useLayoutEffect(() => {
    const selector = pendingFocus.current;
    pendingFocus.current = null;
    // A user who moved elsewhere before the controls swapped keeps their focus.
    if (!selector || document.activeElement !== document.body) return;
    navigation.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [offline]);

  function renderNeighbor(neighbor: Neighbor, direction: 'previous' | 'next') {
    const isNext = direction === 'next';
    const Arrow = isNext ? ArrowLeft : ArrowRight;
    const href = `/learn/${neighbor.slug}`;
    const status = statuses[neighbor.slug];
    return (
      <Link
        id={isNext ? READER_ANCHORS.nextNeighbor : undefined}
        href={href}
        prefetch={offline ? false : null}
        onNavigate={(event) => {
          // Read the saved HTML directly rather than requesting a server-component payload.
          if (!navigator.onLine) {
            event.preventDefault();
            window.location.assign(href);
          }
        }}
        className={`group scroll-mt-28 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-xs transition-colors hover:border-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] min-w-0 text-start`}
      >
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[var(--text-muted)]">
          <Arrow className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>{isNext ? 'الموضوع التالي' : 'الموضوع السابق'}</span>
          <span className="whitespace-nowrap rounded border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-1.5 py-0.5">رقم <bdi dir="ltr" className="font-mono tabular-nums">{neighbor.number}</bdi></span>
        </span>
        <strong className="mt-1 block [overflow-wrap:anywhere] text-[var(--text-main)] transition-colors group-hover:text-emerald-600">{neighbor.title}</strong>
        {neighbor.stageChange && (
          <span className="no-print mt-2 inline-block rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1 text-xs font-semibold leading-5 text-[var(--text-muted)]">
            {isNext ? 'بداية مرحلة' : 'آخر موضوع من مرحلة'} «{neighbor.stageChange}»
          </span>
        )}
        {neighbor.legacyPending && <span className="mt-2 block text-xs leading-6 text-amber-700 dark:text-amber-300">القراءة متاحة؛ خطوات التطبيق والمخرجات قيد الاستكمال</span>}
        {offline && (
          <span className={`no-print mt-2 inline-block rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1 text-xs ${status === 'saved' ? 'font-bold text-emerald-800 dark:text-emerald-300' : 'text-[var(--text-muted)]'}`}>
            {statusLabel(status)}
          </span>
        )}
      </Link>
    );
  }

  return (
    <nav ref={navigation} id={READER_ANCHORS.neighbors} tabIndex={-1} className="mt-8 grid scroll-mt-24 gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:grid-cols-2" aria-label="التنقل بين المواضيع">
      <p className="text-sm leading-7 text-[var(--text-muted)] sm:col-span-2">
        ترتيب هذا الموضوع في المسار: <bdi>{position}</bdi> من <bdi>{total}</bdi>. هاد ترتيب الدرس، مش تقدّمك بالدورة.
      </p>
      {previous ? renderNeighbor(previous, 'previous') :
        <p className="p-4 text-sm text-[var(--text-muted)]">هذا أول موضوع في المسار.</p>}
      {next ? renderNeighbor(next, 'next') :
        <div className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)]">
          <p className="font-bold text-[var(--text-main)]">هذا آخر موضوع متاح في فهرس التعلّم.</p>
          <p className="mt-1">لو بتجهّز ملف إنجازك، اجمع أدلتك. ولو ناقصك دليل اختبار أو نشر أو عرض، راجع المحاضرة اللي بتساعدك.</p>
          <div className="no-print mt-2">
            {offline ? <p>روابط قالب الأدلة ومحاضرات الإنتاج تحتاج اتصالًا بالإنترنت.</p> : <>
              <p className="text-xs">محاضرات الإنتاج إلها ترقيم منفصل عن مواضيع الفهرس.</p>
              <div className="mt-1 flex flex-wrap gap-x-2">
                <Link href={PORTFOLIO_EVIDENCE_PATH} prefetch={false} data-neighbor-online-action="evidence" className="inline-flex min-h-[44px] items-center rounded px-2 font-bold text-[var(--text-main)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">قالب أدلة ملف الإنجاز</Link>
                <Link href={PRODUCTION_LECTURE_INDEX_PATH} prefetch={false} data-neighbor-online-action="lectures" className="inline-flex min-h-[44px] items-center rounded px-2 font-bold text-[var(--text-main)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">فهرس محاضرات الإنتاج</Link>
              </div>
            </>}
          </div>
        </div>}
      {!offline && <div className="no-print flex flex-wrap items-center gap-x-2 text-sm leading-7 sm:col-span-2">
        {currentStage && <a href={currentStage.href} data-neighbor-online-action="stage" aria-describedby="reader-footer-stage-online"
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          ارجع لموضع هذا الدرس في مرحلة {currentStage.name}
        </a>}
        <a href={numberedTopicPath(currentNumber)} data-neighbor-online-action="number" aria-describedby="reader-footer-number-online"
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          ارجع للموضوع <bdi dir="ltr" className="mx-1">{currentNumber}</bdi> في فهرس الأرقام
        </a>
        <Link href="/learn" prefetch={false} data-neighbor-online-action="catalog" className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--text-main)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
          افتح فهرس مواضيع المسار
        </Link>
        <p id="reader-footer-number-online" className="basis-full px-2 text-xs text-[var(--text-muted)]">فهرس الأرقام على الموقع يحتاج اتصالًا بالإنترنت؛ الرابط لا يفتح موضوعًا آخر.</p>
        {currentStage && <p id="reader-footer-stage-online" className="basis-full px-2 text-xs text-[var(--text-muted)]">الرجوع لقائمة دروس المرحلة على الموقع يحتاج اتصالًا بالإنترنت.</p>}
      </div>}
      {offline && (
        <p className="no-print text-sm leading-7 text-[var(--text-muted)] sm:col-span-2">
          أنت بدون اتصال.{' '}
          <a href="/saved" data-neighbor-offline-action="" className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--text-main)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
            عرض الدروس المحفوظة
          </a>
        </p>
      )}
      {hasProjectNext && <div className="no-print sm:col-span-2">
        <a href={`#${READER_ANCHORS.projectNext}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--text-main)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          ارجع لخيارات التطبيق والمراجعة
        </a>
      </div>}
      {hasContents && <div className="no-print sm:col-span-2">
        <a href={`#${READER_ANCHORS.contents}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--text-main)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          الرجوع إلى فهرس الدرس
        </a>
      </div>}
    </nav>
  );
}
