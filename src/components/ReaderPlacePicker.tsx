'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from './ReaderOnlineDestinations';
import { ChevronDown } from 'lucide-react';
import { readReaderPlace, readerPlaceKey, type ReaderPlace, type ReaderSection } from '@/src/lib/readerPlace';
import { readerSectionFragmentTarget } from '@/src/lib/readerAnchors';

const controlClass = 'inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const quietNotice = 'text-sm leading-6 text-[var(--text-muted)]';
// The exact bytes observed by the displayed view stay private to this picker.
// A coarse state such as stale/invalid cannot identify the record to clear.
type ReviewedReaderPlace = ReaderPlace & { raw: string | null | undefined };

export function ReaderPlacePicker({ slug, contentVersion, sections }: {
  slug: string;
  contentVersion: number;
  sections: readonly ReaderSection[];
}) {
  const fieldId = useId();
  const hintId = useId();
  const pendingId = useId();
  const unavailableId = useId();
  const pickerRef = useRef<HTMLElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const resumeRef = useRef<HTMLAnchorElement>(null);
  const clearRef = useRef<HTMLButtonElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  const pendingLinkRef = useRef<HTMLAnchorElement>(null);
  const resetDraftRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<'summary' | 'select' | 'retry' | null>(null);
  const choseDraft = useRef(false);
  const [stored, setStored] = useState<ReviewedReaderPlace | null>(null);
  useLayoutEffect(() => {
    const destination = restoreFocus.current;
    restoreFocus.current = null;
    const active = document.activeElement;
    const disabledSaveHasFocus = active === saveRef.current && saveRef.current?.disabled;
    if (!destination || (active !== document.body && !disabledSaveHasFocus)) return;
    const field = destination === 'select' ? selectRef.current : destination === 'retry' ? retryRef.current : null;
    (field ?? summaryRef.current ?? statusRef.current)?.focus();
  }, [stored]);
  // A null draft follows the saved place. Only local choices or section jumps override it.
  const [draft, setDraft] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const getStored = useCallback((): ReviewedReaderPlace => {
    let raw: string | null | undefined;
    try {
      // Capture identity and parse the same read; a second getItem could
      // observe an unrelated update between the two.
      const result = readReaderPlace({ getItem(key) {
        raw = window.localStorage.getItem(key);
        return raw;
      } }, slug, contentVersion, sections);
      return result.state === 'saved' && !document.getElementById(result.anchor)
        ? { state: 'stale', raw } : { ...result, raw };
    } catch {
      return { state: 'unavailable', raw: undefined };
    }
  }, [slug, contentVersion, sections]);

  useEffect(() => {
    const selectCurrent = (savedPlace: ReaderPlace) => {
      const anchor = readerSectionFragmentTarget(window.location.hash.slice(1), sections, document);
      if (!choseDraft.current && anchor) {
        setDraft(savedPlace.state === 'saved' && savedPlace.anchor === anchor ? null : anchor);
        setMessage('');
      }
    };
    const selectHash = () => selectCurrent(getStored());
    const syncOnOtherTab = (event: StorageEvent) => {
      if (event.key === null || event.key === readerPlaceKey(slug)) {
        const next = getStored();
        const active = document.activeElement;
        const focusedDraftControl = active instanceof HTMLElement
          && (active === pendingLinkRef.current || active === resetDraftRef.current);
        const draftWasSaved = focusedDraftControl && next.state === 'saved' && active.dataset.readerPendingAnchor === next.anchor;
        const draftControlDisappears = focusedDraftControl && (draftWasSaved || next.state === 'unavailable'
          || (active === resetDraftRef.current && next.state !== 'saved'));
        const savedControlDisappears = (resumeRef.current !== null && active === resumeRef.current && next.state !== 'saved')
          || (clearRef.current !== null && active === clearRef.current && ['empty', 'newer', 'unavailable'].includes(next.state));
        const focusedSaveBecomesDisabled = saveRef.current !== null && active === saveRef.current && next.state === 'newer';
        const pickerControlsDisappear = next.state === 'unavailable' && pickerRef.current?.contains(active)
          && active !== retryRef.current && active !== statusRef.current;
        const focusedRetryDisappears = retryRef.current !== null && active === retryRef.current && next.state !== 'unavailable';
        restoreFocus.current = pickerControlsDisappear ? 'retry'
          : draftControlDisappears || focusedSaveBecomesDisabled ? 'select'
          : savedControlDisappears || focusedRetryDisappears ? 'summary' : null;
        setStored(next);
        setMessage(draftWasSaved ? 'انحفظ هالقسم من تبويب تاني.' : '');
      }
    };
    const initial = getStored();
    setStored(initial);
    selectCurrent(initial);
    window.addEventListener('hashchange', selectHash);
    window.addEventListener('storage', syncOnOtherTab);
    return () => {
      window.removeEventListener('hashchange', selectHash);
      window.removeEventListener('storage', syncOnOtherTab);
    };
  }, [slug, sections, getStored]);

  if (!stored) return null;
  const saved = stored.state === 'saved' ? sections.find(([id]) => id === stored.anchor) : undefined;
  const selected = draft ?? saved?.[0] ?? '';
  const pending = selected ? sections.find(([id]) => id === selected && id !== saved?.[0]) : undefined;
  // Selecting the placeholder is a local draft, not a command to remove
  // a saved place. Keep the same explicit reset path as for another section.
  const emptyDraft = Boolean(saved && selected === '');
  const regularSections = sections.filter(([id]) => id.startsWith('reader-'));
  const authoredPlaces = sections.filter(([id]) => !id.startsWith('reader-'));
  const canChangePlace = (action: 'save' | 'clear') => {
    // Re-read at the action, even if the storage event hasn't updated this tab.
    // localStorage offers no atomic compare-and-write across simultaneous tabs.
    const current = getStored();
    let notice: string;
    if (current.state === 'newer') {
      notice = 'ما تغيّر الموضع: الموضع المحفوظ يخص نسخة أحدث من هذا الدرس.';
    } else if (current.state === 'unavailable') {
      notice = 'ما تغيّر الموضع: تعذّر التحقّق منه قبل إجراء التغيير.';
    } else if (action === 'save' && current.raw !== stored.raw) {
      // A delayed action must not silently replace a different bookmark
      // (including one removed in another tab). Keep an explicit draft, but
      // let an untouched selection follow the newly reviewed saved record.
      notice = current.state === 'empty'
        ? 'ما انحفظ الموضع: الموضع المحفوظ تغيّر قبل الحفظ وانمسح من المتصفح. راجع القسم المختار قبل إعادة الحفظ.'
        : 'ما انحفظ الموضع: الموضع المحفوظ تغيّر قبل الحفظ. راجع حالة الموضع المعروضة والقسم المختار قبل إعادة الحفظ.';
    } else if (action === 'clear' && current.state === 'empty') {
      notice = 'ما في موضع محفوظ حاليًا. ما انمسح شيء من هالتبويب.';
    } else if (action === 'clear' && current.raw !== stored.raw) {
      notice = current.state === 'saved'
        ? 'ما انمسح الموضع: الموضع المحفوظ تغيّر قبل المسح. راجع رابط الرجوع الحالي، وإذا بدك تمسحه اضغط «امسح الموضع» مرة ثانية.'
        : 'ما انمسح الموضع: الموضع المحفوظ تغيّر قبل المسح. راجع الحالة الجديدة المعروضة، وإذا بدك تمسح السجل الحالي اضغط «امسح الموضع» مرة ثانية.';
    } else {
      return true;
    }
    setStored(current);
    setMessage(notice);
    window.requestAnimationFrame(() => statusRef.current?.focus());
    return false;
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canChangePlace('save')) return;
    const section = sections.find(([id]) => id === selected);
    if (!section || !document.getElementById(section[0])) {
      setMessage('اختَر قسمًا موجودًا في هذا الدرس.');
      return;
    }
    try {
      const raw = JSON.stringify({ anchor: section[0], version: contentVersion });
      window.localStorage.setItem(readerPlaceKey(slug), raw);
      setStored({ state: 'saved', anchor: section[0], raw });
      choseDraft.current = false;
      setDraft(null);
      setMessage(`انحفظ موضعك: ${section[1]}.`);
    } catch {
      setMessage(saved
        ? 'تعذّر حفظ الموضع الجديد. الموضع السابق باقي. جرّب «احفظ الموضع» مرة ثانية؛ اختيارك الحالي لسه موجود.'
        : 'تعذّر حفظ الموضع. جرّب «احفظ الموضع» مرة ثانية؛ اختيارك الحالي لسه موجود.');
    }
  };
  const clear = () => {
    if (!canChangePlace('clear')) return;
    try {
      window.localStorage.removeItem(readerPlaceKey(slug));
      setStored({ state: 'empty', raw: null });
      setMessage('انمسح موضع الرجوع فقط.');
      summaryRef.current?.focus();
    } catch {
      setMessage('تعذّر مسح موضع الرجوع.');
    }
  };

  return (
    <section ref={pickerRef} className="no-print mb-3 border-b border-[var(--border-color)] pb-2" aria-label="موضع الرجوع في هذا الدرس">
      {saved && <a ref={resumeRef} href={`#${saved[0]}`} className={`${controlClass} mb-2 text-start leading-6 text-[var(--primary)] [overflow-wrap:anywhere]`} onClick={() => {
        const target = document.getElementById(saved[0]);
        if (target?.matches('h3, h4') && !target.hasAttribute('tabindex')) target.tabIndex = -1;
      }}>
        تابع من: {saved[1]}
      </a>}
      {stored.state === 'stale' && <p className={quietNotice}>الموضع المحفوظ من نسخة ثانية أو القسم لم يعد موجودًا. اختَر موضعًا جديدًا.</p>}
      {stored.state === 'newer' && <p className={quietNotice}>في موضع محفوظ لنسخة أحدث من هذا الدرس. من النسخة الحالية تقدر تقرأ وتختار قسم، بس الحفظ والمسح متاحين من النسخة الأحدث حتى ما يضيع موضعك.</p>}
      {stored.state === 'invalid' && <p className={quietNotice}>تعذّر قراءة الموضع المحفوظ. ما تغيّر شيء؛ يمكنك اختيار موضع جديد.</p>}
      {stored.state === 'unavailable' && <>
        <p id={unavailableId} className={quietNotice}>المتصفح منع الوصول لموضع الرجوع المحفوظ. تقدر تتنقّل من الفهرس عادي.</p>
        <button ref={retryRef} aria-describedby={unavailableId} type="button" className={`${controlClass} mt-2`} onClick={() => {
          const result = getStored();
          if (result.state !== 'unavailable' && document.activeElement === retryRef.current) restoreFocus.current = 'summary';
          setStored(result);
          setMessage(result.state === 'unavailable' ? 'لسه موضع الرجوع غير متاح.' : 'صار موضع الرجوع متاحًا.');
        }}>أعد فحص موضع الرجوع</button>
      </>}
      {stored.state !== 'unavailable' && (
        <details className="group/reader-place">
          <summary ref={summaryRef} className={`${controlClass} cursor-pointer gap-2`}>
            احفظ قسم للرجوع إله <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 group-open/reader-place:rotate-180" />
          </summary>
          <p id={hintId} className={`${quietNotice} mt-2`}>الموضع في هذا المتصفح وعلى هذا الجهاز فقط. ما بحفظ الدرس للتصفح بدون إنترنت، ولا يحسبه مكتمل. فتح رابط سؤال في دليل أو فهرس بيقترح عنوان المثال فقط. بدك تضغط «احفظ الموضع» لتغييره. إذا اكتشفنا تغييرًا من تبويب آخر قبل الحفظ، راجع الموضع الحالي واختيارك قبل الضغط مرة ثانية. حفظ الموضع مش مشاركة: إذا بدك تبعت قسمًا، افتحه من الفهرس وانسخ رابطه من أدوات الدرس.</p>
          <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. فتح شرح موضع الرجوع في الأسئلة الشائعة يحتاج اتصالًا؛ اختيار القسم وحفظ الموضع والرجوع إليه متاحة داخل الدرس.">
            <ReaderOnlineDestinationLink href="/faq#faq-question-reading-place" describedBy={hintId} className="mt-1 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              كيف يشتغل موضع الرجوع؟ (عند الاتصال)
            </ReaderOnlineDestinationLink>
          </ReaderOnlineDestinations>
          <form className="mt-2 space-y-2" onSubmit={save}>
            <label htmlFor={fieldId} className="block text-sm font-bold">القسم اللي بدك ترجع له</label>
            <div className="flex flex-wrap gap-2">
              <select ref={selectRef} id={fieldId} aria-describedby={pending || emptyDraft ? `${hintId} ${pendingId}` : hintId} className={`${controlClass} min-w-0`} value={selected} onChange={event => {
                const anchor = event.target.value;
                choseDraft.current = anchor !== (saved?.[0] ?? '');
                setDraft(anchor === (saved?.[0] ?? '') ? null : anchor);
                setMessage('');
              }}>
                <option value="">اختَر قسمًا</option>
                <optgroup label="أقسام الدرس">{regularSections.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</optgroup>
                {authoredPlaces.length > 0 && <optgroup label="أمثلة محددة في الشرح">
                  {authoredPlaces.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </optgroup>}
              </select>
              <button ref={saveRef} type="submit" disabled={stored.state === 'newer'} className={`${controlClass} disabled:opacity-60`}>احفظ الموضع</button>
              {saved && (pending || emptyDraft) && <button ref={resetDraftRef} data-reader-pending-anchor={selected} type="button" className={controlClass} onClick={() => {
                choseDraft.current = false;
                setDraft(null);
                setMessage('');
                selectRef.current?.focus();
              }}>ارجع للاختيار المحفوظ</button>}
              {stored.state !== 'empty' && stored.state !== 'newer' && <button ref={clearRef} type="button" className={controlClass} onClick={clear}>امسح الموضع</button>}
            </div>
            {emptyDraft && <p id={pendingId} className={quietNotice}>ما اخترت قسمًا جديدًا. موضع الرجوع المحفوظ ما تغيّر. ارجع للاختيار المحفوظ أو اختَر قسمًا ثانيًا؛ المسح له زر منفصل.</p>}
            {pending && <div className="space-y-1">
              <p id={pendingId} className={quietNotice}>
                اختيارك الحالي مش محفوظ: {pending[1]}. {saved ? 'رابط الرجوع ما تغيّر.' : 'ما رح يظهر رابط رجوع قبل ما تحفظ الموضع.'} التنقّل ما بيستبدل القسم اللي اخترته من القائمة.
              </p>
              <a ref={pendingLinkRef} data-reader-pending-anchor={pending[0]} href={`#${pending[0]}`} aria-describedby={pendingId} className={`${controlClass} text-[var(--primary)] underline underline-offset-4`}>
                افتح القسم المختار بدون حفظ
              </a>
            </div>}
          </form>
        </details>
      )}
      <p ref={statusRef} role="status" tabIndex={-1} className={`mt-1 ${quietNotice}`}>{message}</p>
    </section>
  );
}
