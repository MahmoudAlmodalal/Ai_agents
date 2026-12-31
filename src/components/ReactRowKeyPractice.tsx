'use client';

import { useEffect, useState } from 'react';
import { REACT_ROW_KEY_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

const equipment = [
  { id: 'BH-01', name: 'كاميرا' },
  { id: 'BH-02', name: 'ميكروفون' },
] as const;

const action = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const link = 'inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

type Equipment = typeof equipment[number];

function Row({ item, shownKey }: { item: Equipment; shownKey: string }) {
  // Deliberately local state so the difference in React identity is visible.
  const [selected, setSelected] = useState(false);
  return <SelectionRow item={item} shownKey={shownKey} selected={selected} onChange={setSelected} />;
}

function SelectionRow({ item, shownKey, selected, onChange }: { item: Equipment; shownKey: string; selected: boolean; onChange: (checked: boolean) => void }) {
  return <li className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
    <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md px-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--focus-ring)]">
      <input type="checkbox" checked={selected} onChange={event => onChange(event.currentTarget.checked)} aria-label={`${item.name} ${item.id}`} className="h-5 w-5 shrink-0 accent-[var(--primary)]" />
      <span className="min-w-0 font-bold">{item.name} <bdi dir="ltr" className="text-xs">{item.id}</bdi></span>
    </label>
    <p className="px-1 text-xs text-[var(--text-muted)]"><bdi dir="ltr">key = {shownKey}</bdi></p>
  </li>;
}

function Rows({ items, usePosition }: { items: readonly Equipment[]; usePosition: boolean }) {
  const id = usePosition ? 'row-key-position' : 'row-key-id';
  return <section aria-labelledby={id} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
    <h3 id={id} className="font-bold">{usePosition ? 'المفتاح حسب الموقع' : 'المفتاح حسب المعرّف'}</h3>
    <ul className="mt-2 space-y-2">
      {items.map((item, index) => {
        const rowKey = usePosition ? index : item.id;
        // Position key is intentionally the counterexample; both lists use the same Row.
        return <Row key={rowKey} item={item} shownKey={String(rowKey)} />;
      })}
    </ul>
  </section>;
}

// Both lists use stable item keys. Only the ownership of selection differs.
function RemovalPractice() {
  const [showCamera, setShowCamera] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Equipment['id'][]>([]);
  const [resetVersion, setResetVersion] = useState(0);
  const visible = equipment.filter(item => showCamera || item.id !== 'BH-01');
  const visibleIds = new Set(visible.map(item => item.id));
  const hiddenSelectedIds = selectedIds.filter(id => !visibleIds.has(id));
  const clearHidden = () => {
    if (!hiddenSelectedIds.length) return;
    // Explicit policy choice, not an automatic side effect of filtering.
    setSelectedIds(ids => ids.filter(id => visibleIds.has(id)));
  };
  return <section aria-labelledby="row-key-removal" className="mt-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
    <h3 id="row-key-removal" className="font-bold">تجربة ثانية: اختفى الصف ورجع بنفس المفتاح</h3>
    <p className="mt-2 leading-7">علّم الكاميرا في المجموعتين. أخفها بالفلتر ثم أظهرها. المجموعتان تستخدمان معرّف المعدّة كمفتاح ثابت؛ الاختلاف هو مكان حفظ حالة التحديد.</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" className={action} onClick={() => setShowCamera(value => !value)}>{showCamera ? 'أخفِ الكاميرا بالفلتر' : 'أظهر الكاميرا من جديد'}</button>
      <button type="button" className={action} onClick={() => { setShowCamera(true); setSelectedIds([]); setResetVersion(value => value + 1); }}>صفّر تجربة الفلتر</button>
      {!showCamera && <button type="button" className={action + ' aria-disabled:opacity-60'} aria-disabled={hiddenSelectedIds.length === 0} aria-describedby="row-key-hidden-selection" onClick={clearHidden}>ألغِ تحديد المخفي عند الأب</button>}
    </div>
    <p aria-live="polite" className="mt-2 text-sm leading-6">{showCamera ? 'الكاميرا ظاهرة في القائمتين.' : 'أُزيل صف الكاميرا من القائمتين، وليس من قاعدة بيانات.'} {hiddenSelectedIds.length > 0 ? 'الأب ما زال يحتفظ بمعرّف الكاميرا المحدد.' : ''}</p>
    {!showCamera && <p id="row-key-hidden-selection" className="mt-2 text-sm leading-6" aria-live="polite" aria-atomic="true">عدد المحدّد المخفي عند الأب: <bdi dir="ltr">{hiddenSelectedIds.length}</bdi>. {hiddenSelectedIds.length ? 'الإلغاء يزيل المحدّد المخفي فقط.' : 'لا يوجد اختيار مخفي للإلغاء.'} اختيار الصف المرئي لا يتغير بهذه العملية.</p>}
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <section aria-labelledby="row-key-removal-local" className="min-w-0 rounded-xl border border-[var(--border-color)] p-3">
        <h4 id="row-key-removal-local" className="font-bold">حالة داخل الصف</h4>
        <ul key={resetVersion} className="mt-2 space-y-2">
          {visible.map(item => <Row key={item.id} item={item} shownKey={item.id} />)}
        </ul>
      </section>
      <section aria-labelledby="row-key-removal-parent" className="min-w-0 rounded-xl border border-[var(--border-color)] p-3">
        <h4 id="row-key-removal-parent" className="font-bold">حالة المعرّفات عند الأب</h4>
        <ul className="mt-2 space-y-2">
          {visible.map(item => <SelectionRow key={item.id} item={item} shownKey={item.id} selected={selectedIds.includes(item.id)} onChange={checked => setSelectedIds(ids => checked ? [...ids.filter(id => id !== item.id), item.id] : ids.filter(id => id !== item.id))} />)}
        </ul>
      </section>
    </div>
    <p className="mt-3 text-sm leading-7">الاختيار المحلي يبدأ من جديد بعد إزالة المكوّن، أما الأب الباقي في العرض فيحتفظ بمعرّف الكاميرا. هذه سياسة تدريبية للحفاظ على الاختيار عند الفلترة؛ إذا بدك تجرّب سياسة ثانية، أخفِ الكاميرا واضغط زر إلغاء تحديد المخفي عند الأب. التحديد المرئي يبقى كما هو، وعند إظهار الكاميرا ترجع غير محددة. ما غيّرنا الفلتر تلقائيًا ولا حذفنا سجلًا؛ راجع هويات العناصر قبل أي تنفيذ فعلي.</p>
  </section>;
}

export function ReactRowKeyPractice() {
  const [ready, setReady] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  useEffect(() => setReady(true), []);
  const items = reversed ? [...equipment].reverse() : equipment;
  return <section aria-labelledby={REACT_ROW_KEY_PRACTICE[0]} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">تمرين تفاعلي · حالة React فعلية ببيانات تدريبية</p>
    <h2 id={REACT_ROW_KEY_PRACTICE[0]} tabIndex={-1} className="mt-1 scroll-mt-28 text-lg font-black">{REACT_ROW_KEY_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">علّم كاميرا BH-01 في القائمتين، ثم بدّل الترتيب. المكوّن نفسه يحتفظ بتحديده محليًا؛ الاختلاف الوحيد بين القائمتين هو المفتاح. التحديد هنا للتدريب، لا يرسل طلب استعارة ولا يحفظ أي سجل.</p>
    {!ready && <p className="mt-2 text-sm leading-6">التفاعل يحتاج JavaScript. اقرأ الحالة المكتوبة وتوقّع النتيجة من المثال أعلاه.</p>}
    {ready && <div className="print:hidden">
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={action} onClick={() => setReversed(value => !value)}>بدّل ترتيب الصفوف</button>
        <button type="button" className={action} onClick={() => { setReversed(false); setResetVersion(value => value + 1); }}>أعد التجربة من البداية</button>
      </div>
      <p role="status" aria-atomic="true" className="mt-2 text-sm leading-6">الترتيب الحالي: {items.map(item => item.name).join(' ثم ')}.</p>
      <div key={resetVersion} className="mt-3 grid gap-3 sm:grid-cols-2">
        <Rows items={items} usePosition={true} />
        <Rows items={items} usePosition={false} />
      </div>
      <RemovalPractice />
    </div>}
    <p className="mt-3 text-sm leading-7">في مشروعك جرّب صفين لهما حالة داخلية، وأعد ترتيب القائمة. سجّل المعرّف الذي بقي محددًا في كل حالة؛ لا تكتفِ بصورة القائمة أو عدد الصفوف. هذا لا يثبت سلوك الخادم أو نجاح اختبار مشروعك الحقيقي.</p>
    <a href="#react-list-key-identity" className={`no-print mt-1 ${link}`}>ارجع للمثال المكتوب</a>
    <a href={`#${readerExampleIndexEntryId(REACT_ROW_KEY_PRACTICE[0])}`} className={`no-print mt-1 ${link}`}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
