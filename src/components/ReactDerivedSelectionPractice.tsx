'use client';

import { useEffect, useState } from 'react';
import { REACT_DERIVED_SELECTION_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

type Row = { id: string; name: string; quantity: number };
const CAMERA = { id: 'A', name: 'كاميرا', quantity: 2 };
const TRIPOD = { id: 'B', name: 'حامل', quantity: 3 };
const INITIAL = [CAMERA, TRIPOD];
const SNAPSHOTS = [
  { label: 'القائمة الأولى', rows: INITIAL },
  { label: 'تحديث A إلى صفر', rows: [{ ...CAMERA, quantity: 0 }, TRIPOD] },
  { label: 'قائمة بدون A', rows: [TRIPOD] },
  { label: 'إعادة A بكمية 4', rows: [{ ...CAMERA, quantity: 4 }, TRIPOD] },
];
const action = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-60 aria-pressed:border-[var(--primary)] aria-pressed:bg-[var(--bg-card-subtle)]';
const link = 'no-print inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function CardValue({ row }: { row: Row | undefined }) {
  if (!row) return <p>السجل غير موجود في القائمة الحالية.</p>;
  return <p>{row.name} <bdi dir="ltr">{row.id}</bdi> · الكمية: <bdi dir="ltr">{row.quantity}</bdi></p>;
}

export function ReactDerivedSelectionPractice() {
  const [ready, setReady] = useState(false);
  const [snapshot, setSnapshot] = useState(0);
  const rows = SNAPSHOTS[snapshot].rows;
  const [selectedId, setSelectedId] = useState(INITIAL[0].id);
  const [copied, setCopied] = useState<Row>(INITIAL[0]);
  const current = rows.find(row => row.id === selectedId);
  useEffect(() => setReady(true), []);

  function select(row: Row) {
    setSelectedId(row.id);
    setCopied(row);
  }

  function reset() {
    setSnapshot(0);
    setSelectedId(INITIAL[0].id);
    setCopied(INITIAL[0]);
  }

  return <section aria-labelledby={REACT_DERIVED_SELECTION_PRACTICE[0]} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">تمرين تفاعلي · حالة React فعلية ببيانات تدريبية</p>
    <h2 id={REACT_DERIVED_SELECTION_PRACTICE[0]} tabIndex={-1} className="mt-1 scroll-mt-28 text-lg font-black">{REACT_DERIVED_SELECTION_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">اختيار A في البداية. بدّل القائمة دون إعادة اختيار البطاقة: النموذج الأول يحتفظ بكائن وقت الاختيار، والثاني يحتفظ بالمعرّف ويقرأ آخر قائمة. في العينة نبقي المعرّف عند غياب السجل؛ هذا قرار تدريبي وليس سياسة مشروعك.</p>
    {!ready && <p className="mt-2 text-sm leading-6">التفاعل يحتاج JavaScript. التوقع بعد تحديث A إلى صفر: النسخة المخزنة تبقى 2، والقيمة المشتقة تصبح 0؛ عند إزالة A لا تبقى القيمة الحالية متاحة. هذه نتائج متوقعة، مش تشغيلًا مرصودًا.</p>}
    {ready && <div className="no-print mt-3">
      <fieldset className="min-w-0 rounded-lg border border-[var(--border-color)] p-3">
        <legend className="px-1 text-sm font-bold">بدّل نسخة البيانات التدريبية</legend>
        <div className="flex flex-wrap gap-2">
          {SNAPSHOTS.map((item, index) => <button key={item.label} type="button" className={action} aria-pressed={snapshot === index} onClick={() => setSnapshot(index)}>{item.label}</button>)}
        </div>
      </fieldset>
      <fieldset className="mt-3 min-w-0 rounded-lg border border-[var(--border-color)] p-3">
        <legend className="px-1 text-sm font-bold">اختر بطاقة موجودة</legend>
        <div className="flex flex-wrap gap-2">
          {INITIAL.map(item => {
            const row = rows.find(candidate => candidate.id === item.id);
            return <button key={item.id} type="button" className={action} aria-pressed={selectedId === item.id} disabled={!row} onClick={() => { if (row) select(row); }}>اختر {item.name} <bdi dir="ltr">{item.id}</bdi></button>;
          })}
          <button type="button" className={action} onClick={reset}>أعد التجربة من البداية</button>
        </div>
      </fieldset>
      <div role="status" aria-atomic="true" className="mt-3 grid gap-2 sm:grid-cols-2">
        <p className="sm:col-span-2 text-sm leading-6">النسخة الحالية: {SNAPSHOTS[snapshot].label} · المعرّف المختار: <bdi dir="ltr">{selectedId}</bdi></p>
        <div data-testid="react-copied-selection" className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <p className="text-sm font-bold">كائن محفوظ عند الاختيار</p><CardValue row={copied} />
        </div>
        <div data-testid="react-derived-selection" className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <p className="text-sm font-bold">مشتق من القائمة الحالية</p><CardValue row={current} />
        </div>
      </div>
    </div>}
    <p className="mt-3 text-sm leading-7">لاحظ أن صفر كمية لسجل موجود لا يساوي غياب السجل. إذا كان المطلوب الاحتفاظ بمسودة تحرير مستقلة عن بيانات القراءة، يلزم قرار منفصل للتحديث أو التعارض؛ هذا التمرين يقارن عرض بيانات حديثة فقط. لا API أو حفظ أو صلاحيات.</p>
    <a href="#react-derived-selection-proof" className={link}>ارجع للمثال المكتوب</a>
    <a href={'#' + readerExampleIndexEntryId(REACT_DERIVED_SELECTION_PRACTICE[0])} className={link}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
