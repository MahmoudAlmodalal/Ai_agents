'use client';

import { useEffect, useRef, useState } from 'react';
import { FRONTEND_CATALOG_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

const equipment = [
  { id: 'BH-01', name: 'كاميرا', category: 'photo' },
  { id: 'BH-02', name: 'ميكروفون', category: 'audio' },
] as const;
type Request = { query: string; category: string; fixture: 'present' | 'empty' };
type View = { phase: 'idle' } | { phase: 'loading' | 'error' | 'success'; request: Request };
const initial: Request = { query: '', category: 'all', fixture: 'present' };
const categoryLabel = (category: string) => category === 'photo' ? 'تصوير' : category === 'audio' ? 'صوت' : 'كل التصنيفات';
const action = 'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-60';
const field = 'block w-full min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const link = 'inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function FrontendCatalogPractice() {
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Request>(initial);
  const [view, setView] = useState<View>({ phase: 'idle' });
  const focusNext = useRef<'status' | 'query' | null>(null);
  const status = useRef<HTMLHeadingElement>(null);
  const query = useRef<HTMLInputElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (focusNext.current === 'status') status.current?.focus();
    if (focusNext.current === 'query') query.current?.focus();
    focusNext.current = null;
  }, [view]);
  const sameSearch = view.phase !== 'idle' &&
    view.request.query === draft.query.trim() && view.request.category === draft.category && view.request.fixture === draft.fixture;
  const stale = (view.phase === 'success' || view.phase === 'error') && !sameSearch;
  const results = view.phase === 'success' && view.request.fixture === 'present'
    ? equipment.filter(item => item.name.includes(view.request.query) && (view.request.category === 'all' || item.category === view.request.category))
    : [];
  const filtered = view.phase !== 'idle' && (view.request.query !== '' || view.request.category !== 'all');
  const knownEmpty = view.phase === 'success' && view.request.fixture === 'empty';
  const message = view.phase === 'idle' ? 'لم تبدأ تجربة تحميل بعد.'
    : view.phase === 'loading' ? 'جارٍ تحميل النتائج التمثيلية. اختَر الرد الآن.'
    : view.phase === 'error' ? 'تعذّر تحميل النتائج التمثيلية. العدد غير معروف.'
    : results.length > 0 ? `نجح التحميل: ${results.length} من المعدات المطابقة.`
    : knownEmpty && filtered ? 'نجح التحميل، لكن الكتالوج التمثيلي فارغ حتى قبل الفلترة.'
    : filtered ? 'نجح التحميل، لكن لا توجد نتائج تطابق البحث والفلاتر.'
    : 'نجح التحميل، لكن الكتالوج التمثيلي فارغ.';
  const start = (request: Request) => {
    focusNext.current = 'status';
    setView({ phase: 'loading', request });
  };
  const complete = (phase: 'success' | 'error') => {
    if (view.phase !== 'loading') return;
    focusNext.current = 'status';
    setView({ phase, request: view.request });
  };
  return <section aria-labelledby={FRONTEND_CATALOG_PRACTICE[0]} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">مختبر واجهة · ردود تمثيلية تتحكم بها يدويًا</p>
    <h2 id={FRONTEND_CATALOG_PRACTICE[0]} tabIndex={-1} className="mt-1 scroll-mt-28 text-lg font-black">{FRONTEND_CATALOG_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">اختَر بيانات تدريبية: كاميرا في التصوير وميكروفون في الصوت، أو كتالوج فارغ. ابحث عن «كاميرا» مع تصنيف التصوير، وجرّب ردًا فاشلًا ثم إعادة المحاولة. أنت تتحكم بوقت الرد، ولا يتصل المختبر بأي API ولا يحفظ شيئًا. في هذه العينة نعرف أن مصدر «كتالوج فارغ» خالٍ أصلًا؛ لا نستنتج ذلك من رد بحث فارغ في API فعلي.</p>
    {!ready && <p className="mt-2 text-sm leading-6">التفاعل يحتاج JavaScript. الحالات المكتوبة أعلاه متاحة دون تشغيل المحاكاة.</p>}
    {ready && <div className="mt-3 space-y-3 print:hidden">
      <form className="space-y-3" onSubmit={event => {
        event.preventDefault();
        if (view.phase !== 'loading') start({ ...draft, query: draft.query.trim() });
      }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block min-w-0 text-sm font-bold">بيانات الرد التمثيلي
            <select className={field} value={draft.fixture} disabled={view.phase === 'loading'} onChange={event => setDraft({ ...draft, fixture: event.target.value as Request['fixture'] })}>
              <option value="present">معدّتان تمثيليتان</option><option value="empty">كتالوج فارغ</option>
            </select>
          </label>
          <label className="block min-w-0 text-sm font-bold">التصنيف
            <select className={field} value={draft.category} disabled={view.phase === 'loading'} onChange={event => setDraft({ ...draft, category: event.target.value })}>
              <option value="all">كل التصنيفات</option><option value="photo">تصوير</option><option value="audio">صوت</option>
            </select>
          </label>
          <label className="block min-w-0 text-sm font-bold sm:col-span-2">كلمة البحث
            <input ref={query} type="search" dir="auto" className={field} value={draft.query} disabled={view.phase === 'loading'} onChange={event => setDraft({ ...draft, query: event.target.value })} />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={view.phase === 'loading'} className={action}>ابدأ التحميل التمثيلي</button>
          <button type="button" className={action} onClick={() => { focusNext.current = 'query'; setDraft(initial); setView({ phase: 'idle' }); }}>أعد التجربة من البداية</button>
        </div>
      </form>
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h3 ref={status} tabIndex={-1} className="scroll-mt-28 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نتيجة المحاكاة</h3>
        {view.phase !== 'idle' && <p className="mt-1 text-sm leading-7 [overflow-wrap:anywhere]">الطلب المرسل: بحث «<bdi dir="auto">{view.request.query || 'بدون كلمة'}</bdi>» · {categoryLabel(view.request.category)} · {view.request.fixture === 'present' ? 'معدّتان تمثيليتان' : 'كتالوج فارغ'}.</p>}
        <p role="status" aria-atomic="true" className="mt-2 font-bold leading-7">
          {stale && <span className="block mb-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">هذه نتيجة الطلب السابق؛ المدخلات الحالية لم تُرسل بعد.</span>}
          {message}
        </p>
        {stale && (view.phase === 'success' || view.phase === 'error') && <div className="mt-2">
          <p className="text-sm leading-7">استرجاع المدخلات يترك نتيجة الطلب السابق كما هي؛ لا يبدأ تحميلًا جديدًا.</p>
          <button type="button" className={`mt-1 ${action}`} onClick={() => {
            query.current?.focus();
            setDraft({ ...view.request });
          }}>استرجع مدخلات الطلب السابق</button>
        </div>}
        {view.phase === 'loading' && <div className="mt-2 flex flex-wrap gap-2">
          <button className={action} type="button" onClick={() => complete('success')}>أرسل ردًا ناجحًا تمثيليًا</button>
          <button className={action} type="button" onClick={() => complete('error')}>أرسل ردًا فاشلًا تمثيليًا</button>
        </div>}
        {view.phase === 'error' && (sameSearch
          ? <button type="button" className={`mt-2 ${action}`} onClick={() => start(view.request)}>إعادة المحاولة لنفس البحث</button>
          : <p className="mt-2 text-sm leading-7">غيّرت مدخلات البحث؛ ابدأ تحميلًا جديدًا بدل إعادة محاولة الطلب السابق.</p>)}
        {view.phase === 'success' && results.length === 0 && filtered && !knownEmpty && sameSearch && <button type="button" className={`mt-2 ${action}`} onClick={() => { const reset = { ...view.request, query: '', category: 'all' }; setDraft(reset); start(reset); }}>امسح البحث والفلاتر</button>}
        {results.length > 0 && <ul aria-label="المعدات المطابقة" className="mt-2 space-y-2">
          {results.map(item => <li key={item.id} className="rounded-lg border border-[var(--border-color)] p-2">{item.name} · <bdi dir="ltr">{item.id}</bdi> · {categoryLabel(item.category)}</li>)}
        </ul>}
      </div>
    </div>}
    <p className="mt-3 text-sm leading-7">سجّل في مشروعك البحث والتصنيف، والرد الممثّل، والنص الظاهر ونتيجة إعادة المحاولة. ظهور قائمة من بيانات Mock لا يثبت اتصال الخادم أو صلاحيات الحساب أو حفظ بيانات فعلية.</p>
    <a href="#frontend-empty-vs-failure" className={`no-print mt-1 ${link}`}>ارجع للتمرين المكتوب</a>
    <a href={`#${readerExampleIndexEntryId(FRONTEND_CATALOG_PRACTICE[0])}`} className={`no-print mt-1 ${link}`}>ارجع لنفس المختبر في فهرس الأمثلة</a>
  </section>;
}
