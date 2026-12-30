'use client';

import { useEffect, useRef, useState } from 'react';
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
const action = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-60 aria-disabled:opacity-60 aria-pressed:border-[var(--primary)] aria-pressed:bg-[var(--bg-card-subtle)]';
const link = 'no-print inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function CardValue({ row }: { row: Row | undefined }) {
  if (!row) return <p>السجل غير موجود في القائمة الحالية.</p>;
  return <p>{row.name} <bdi dir="ltr">{row.id}</bdi> · الكمية: <bdi dir="ltr">{row.quantity}</bdi></p>;
}

// Intentionally retain the mount-time draft to show how React identity differs
// from the latest read snapshot. Neither panel performs a write.
type Draft = { sourceId: string; baseQuantity: number; quantity: number };
function initialDraft(row: Row): Draft {
  return { sourceId: row.id, baseQuantity: row.quantity, quantity: row.quantity };
}

function DraftEditor({ row, mode }: { row: Row; mode: 'unkeyed' | 'keyed' }) {
  const [draft, setDraft] = useState(() => initialDraft(row));
  const [pending, setPending] = useState<{ id: string; quantity: number; draft: Draft } | null>(null);
  const [notice, setNotice] = useState('');
  const adoptRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const differentIdentity = draft.sourceId !== row.id;
  const changedRead = !differentIdentity && draft.baseQuantity !== row.quantity;
  const edited = draft.quantity !== draft.baseQuantity;
  const needsAdoption = differentIdentity || changedRead || edited;
  const confirmationId = 'react-draft-replace-' + mode;

  useEffect(() => { if (pending) keepRef.current?.focus(); }, [pending]);
  useEffect(() => {
    if (pending && (pending.id !== row.id || pending.quantity !== row.quantity || pending.draft !== draft)) {
      // A new read invalidates this decision, even when identity stays A.
      setPending(null);
      setNotice('تغيّر السجل أو القراءة؛ ما استبدلنا المسودة. راجع القراءة الجديدة أولًا.');
    }
  }, [pending, row.id, row.quantity, draft]);

  function keepDraft() {
    setPending(null);
    adoptRef.current?.focus();
  }

  function adoptRead() {
    if (!pending) return;
    if (pending.id !== row.id || pending.quantity !== row.quantity || pending.draft !== draft) {
      setPending(null);
      setNotice('تغيّر السجل أو القراءة؛ ما استبدلنا المسودة. راجع القراءة الجديدة أولًا.');
      adoptRef.current?.focus();
      return;
    }
    setDraft(initialDraft(row));
    setPending(null);
    setNotice('بدأت مسودة جديدة محليًا من القراءة الحالية لهذه البطاقة فقط؛ ما انحفظت.');
    adoptRef.current?.focus();
  }

  return <div data-testid={`react-draft-${mode}`} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"
    onKeyDown={event => {
      if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing &&
          !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
          event.target instanceof HTMLElement && event.target.closest('button')) event.preventDefault();
    }}>
    <p className="font-bold">{mode === 'keyed' ? 'مكوّن بمفتاح معرّف السجل' : 'مكوّن دون مفتاح للسجل'}</p>
    <p>السجل المعروض: <bdi dir="ltr">{row.id}</bdi> · آخر كمية قراءة: <bdi dir="ltr">{row.quantity}</bdi></p>
    <p role="status" aria-atomic="true">مصدر المسودة: <bdi dir="ltr">{draft.sourceId}</bdi> · كمية المسودة: <bdi dir="ltr">{draft.quantity}</bdi>
      <span className="block">كمية البداية: <bdi dir="ltr">{draft.baseQuantity}</bdi> · {edited ? 'عدّلت المسودة' : 'لم تعدّلها'}</span>
      {differentIdentity ? <strong className="block">المسودة تخص سجلًا آخر؛ لا تحفظها.</strong>
        : changedRead ? <strong className="block">تغيّرت القراءة منذ بدء المسودة؛ لا تستبدلها أو تحفظها تلقائيًا.</strong> : null}
      {notice && <span className="block">{notice}</span>}
    </p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={action} onClick={() => {
        setPending(null);
        setNotice('');
        setDraft(previous => ({ ...previous, quantity: 5 }));
      }}>عدّل المسودة إلى 5 ({mode === 'keyed' ? 'بمفتاح' : 'دون مفتاح'})</button>
      <button ref={adoptRef} type="button" className={action} aria-disabled={!needsAdoption}
        aria-controls={confirmationId} aria-expanded={!!pending} onClick={() => {
          if (!needsAdoption) return;
          if (pending) { keepDraft(); return; }
          setNotice('');
          setPending({id:row.id,quantity:row.quantity,draft});
        }}>ابدأ مسودة جديدة من القراءة الحالية</button>
    </div>
    <div id={confirmationId} hidden={!pending} role="group" aria-labelledby={confirmationId+'-title'}
      aria-describedby={confirmationId+'-scope'} className="mt-2 rounded-lg border border-current p-2 text-sm"
      onKeyDown={event => {
        if(event.key==='Escape' && !event.nativeEvent.isComposing){event.preventDefault();keepDraft();}
      }}>
      <h4 id={confirmationId+'-title'} className="font-bold">استبدال هذه المسودة التجريبية؟</h4>
      <p id={confirmationId+'-scope'}>سنبدأ من القراءة: <bdi dir="ltr">{pending?.id}</bdi> · <bdi dir="ltr">{pending?.quantity}</bdi>. التأكيد يستبدل المسودة القديمة في هذا المكوّن فقط، ولا يغيّر المكوّن الآخر أو يكتب في الخادم.</p>
      <div className="flex flex-wrap gap-2">
        <button ref={keepRef} type="button" className={action} onClick={keepDraft}>خلي المسودة</button>
        <button type="button" className={action} onClick={adoptRead}>ابدأ من القراءة</button>
      </div>
    </div>
  </div>;
}

function DraftIdentityPractice({ ready }: { ready: boolean }) {
  const [recordId, setRecordId] = useState('A');
  const [updated, setUpdated] = useState(false);
  const [reset, setReset] = useState(0);
  const row = recordId === 'A' ? { ...CAMERA, quantity: updated ? 4 : 2 } : TRIPOD;
  return <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
    <summary className="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">تجربة إضافية: هل مسودة تحرير A تنتقل إلى B؟</summary>
    <p className="mt-2 text-sm leading-7">هذه مسودتان تجريبيتان مستقلتان؛ غيّر كل مسودة إلى 5. ثم حدّث قراءة A إلى 4: يجب أن تبقى المسودتان 5. عند تبديل السجل صراحةً، المكوّن بمفتاح المعرّف يبدأ بمسودة B بقيمة 3، والآخر يحتفظ بمسودة A. التبديل هنا مقصود للتجربة ولا يحفظ أي شيء. في مشروعك اطلب قرارًا قبل فقد مسودة غير محفوظة. في هذه التجربة يمكنك بدء مسودة من القراءة الحالية لمكوّن واحد فقط بعد التأكيد؛ قارن كمية البداية والمسودة والقراءة، ولا تعتبر اعتماد القراءة حفظًا.</p>
    {!ready && <p className="mt-2 text-sm">هذه نتائج متوقعة فقط؛ التفاعل يحتاج JavaScript.</p>}
    {ready && <div className="no-print mt-3" data-testid="react-draft-identity">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} aria-disabled={updated || recordId !== 'A'} onClick={() => { if (!updated && recordId === 'A') setUpdated(true); }}>حدّث قراءة A إلى 4</button>
        <button type="button" className={action} onClick={() => setRecordId(id => id === 'A' ? 'B' : 'A')}>بدّل إلى {recordId === 'A' ? 'B' : 'A'} (اترك المسودة التجريبية)</button>
        <button type="button" className={action} onClick={() => { setRecordId('A'); setUpdated(false); setReset(value => value + 1); }}>أعد تجربة المسودة</button>
      </div>
      <p className="mt-2 text-sm">السجل المقصود الآن: <bdi dir="ltr">{recordId}</bdi>. التحديث لنفس المعرّف لا يعني أن مسودة التحرير صارت مؤكدة أو حديثة؛ يلزم قرار عند التعارض.</p>
      <div className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2" key={reset}>
        <DraftEditor row={row} mode="unkeyed" />
        <DraftEditor key={row.id} row={row} mode="keyed" />
      </div>
    </div>}
    <p className="mt-2 text-sm leading-7">المفتاح يحدد هوية المكوّن، وليس سياسة حفظ. لا تستخدم كمية السجل أو تاريخ التحديث كمفتاح لإجبار إعادة التركيب عند كل قراءة؛ قد تفقد مسودة صحيحة. لا API أو حفظ أو معالجة تعارض فعلي.</p>
  </details>;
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
    <DraftIdentityPractice ready={ready} />
    <p className="mt-3 text-sm leading-7">لاحظ أن صفر كمية لسجل موجود لا يساوي غياب السجل. إذا كان المطلوب الاحتفاظ بمسودة تحرير مستقلة عن بيانات القراءة، يلزم قرار منفصل للتحديث أو التعارض؛ المقارنة الأولى تخص عرض القراءة، والتجربة الإضافية توضح هوية المسودة فقط. لا API أو حفظ أو صلاحيات.</p>
    <a href="#react-derived-selection-proof" className={link}>ارجع للمثال المكتوب</a>
    <a href={'#' + readerExampleIndexEntryId(REACT_DERIVED_SELECTION_PRACTICE[0])} className={link}>ارجع لنفس التمرين في فهرس الأمثلة</a>
  </section>;
}
