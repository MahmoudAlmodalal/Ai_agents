'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReaderSection } from '@/src/lib/readerPlace';
import { loadNotebook, noteSection, saveNotebook, type ReaderNote } from '@/src/lib/workspace/notes';
import { useWorkspace } from '@/src/lib/workspace/useWorkspace';

const control = 'min-h-11 min-w-11 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 font-bold text-[var(--primary)]';
const field = 'block w-full min-h-11 min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2';

type Props = {slug: string; sections: readonly ReaderSection[]; start: {section: string; quote: string}; close: () => void};

export default function ReaderNotesDialog({ slug, sections, start, close }: Props) {
  const { store, ready, persistent, enable, error } = useWorkspace();
  const [book, setBook] = useState<Awaited<ReturnType<typeof loadNotebook>>>();
  const [draft, setDraft] = useState({ ...start, note: '', id: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const text = useRef<HTMLTextAreaElement>(null);
  const list = book?.value?.notes ?? [];
  const edited = list.find(item => item.id === draft.id);
  const reload = useCallback(async () => {
    setBook(undefined);
    setMessage('');
    setBook(await loadNotebook(store, slug));
  }, [slug, store]);

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => { if (ready) void reload(); }, [ready, reload]);

  function clear() {
    setDraft({ section: start.section, quote: '', note: '', id: '' });
    setMessage('');
  }

  async function write(rows: ReaderNote[], deleting = false) {
    if (busy || book?.status !== 'ok') return;
    setBusy(true);
    const result = await saveNotebook(store, slug, book.value, rows);
    setBusy(false);
    if (result.status === 'ok') {
      setBook(result);
      clear();
      setMessage(deleting ? 'حُذفت الملاحظة.' : persistent ? 'حُفظت الملاحظة على هذا الجهاز.' : 'حُفظت الملاحظة في هذه الجلسة فقط.');
    } else if (result.status === 'conflict') {
      setMessage('تغيّرت الملاحظات في تبويب آخر. انسخ مسودّتك ثم أعد تحميل القائمة للمقارنة.');
    } else {
      setMessage('تعذّر الحفظ. انسخ مسودّتك وراجع المساحة أو أذونات المتصفّح ثم أعد المحاولة.');
    }
  }

  function submit() {
    if (!draft.note.trim() || Array.from(draft.note).length > 2000 || Array.from(draft.quote).length > 240) {
      setMessage('اكتب ملاحظة من ١ إلى ٢٠٠٠ محرف واختصر الاقتباس إلى ٢٤٠ محرفًا.');
      return;
    }
    if (!sections.some(([id]) => id === draft.section)) {
      setMessage('اختر قسمًا متاحًا لإعادة ربط الملاحظة.');
      return;
    }
    const row: ReaderNote = {
      id: edited?.id ?? crypto.randomUUID(), topicSlug: slug, sectionId: draft.section, quote: draft.quote,
      note: draft.note, updatedAt: new Date().toISOString(), revision: (edited?.revision ?? 0) + 1,
    };
    void write([row, ...list.filter(item => item.id !== row.id)]);
  }

  return <dialog className="studio-dialog no-print space-y-3 [overflow-wrap:anywhere]" ref={dialog} onClose={close}
    aria-labelledby="private-notes-title">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="private-notes-title">ملاحظاتي الخاصة</h2>
      <button className={control} type="button" onClick={() => dialog.current?.close()}>إغلاق</button>
    </div>
    <p>تُحفظ منفصلة عن المشروع ولا تدخل في البحث أو ملفات المشاركة.</p>
    {!book ? <p role="status">جارٍ فتح الدفتر…</p> : book.status !== 'ok'
      ? <p role="alert">تعذّرت قراءة الدفتر أو إصداره غير مدعوم. احتفظ بالأصل وجرّب متصفّحك السابق.</p>
      : <>
        <p>{persistent ? 'الحفظ محلي في هذا المتصفّح.' : 'جلسة مؤقتة. انسخ ملاحظاتك قبل التحديث أو مغادرة الصفحة.'}</p>
        {!persistent && !list.length && <button type="button" className={control} disabled={busy} onClick={async () => {
          setBusy(true);
          await enable();
          setBusy(false);
        }}>أوافق على حفظ مساحة العمل على هذا الجهاز</button>}
        {error && <p role="alert">{error}</p>}
        <form onSubmit={event => { event.preventDefault(); submit(); }}>
          <label>قسم الملاحظة
            <select className={field} value={draft.section} onChange={e => setDraft({ ...draft, section: e.target.value })}>
              {!draft.section && <option value="">اختر قسمًا بديلًا</option>}
              {sections.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label>الاقتباس الاختياري (٢٤٠ محرفًا)
            <textarea dir="auto" className={field} value={draft.quote} onChange={e => setDraft({ ...draft, quote: e.target.value })} />
          </label>
          <label>نص الملاحظة (٢٠٠٠ محرف)
            <textarea ref={text} rows={3} dir="auto" className={field} value={draft.note}
              onChange={e => setDraft({ ...draft, note: e.target.value })} />
          </label>
          <button className={control} disabled={busy}>{edited ? 'احفظ التعديل' : 'احفظ الملاحظة'}</button>
          {edited && <button type="button" disabled={busy} className={control} onClick={clear}>إلغاء التعديل</button>}
        </form>
        <p role="status">{message}</p>
        <button type="button" className={control} disabled={busy} onClick={() => {clear(); void reload();}}>أعد تحميل القائمة</button>
        <ul className="space-y-3">
          {list.map(item => {
            const section = noteSection(item, sections);
            return <li key={item.id} className="space-y-2 rounded-xl border border-[var(--border-color)] p-3">
              {section ? <a className={control + ' inline-flex items-center'} href={'#' + section[0]}
                onClick={() => dialog.current?.close()}>افتح الموضع · {section[1]}</a>
                : <p>اختفى القسم. عدّل الملاحظة لإعادة ربطها.</p>}
              {item.quote && <blockquote dir="auto" className="whitespace-pre-wrap border-s-2 ps-2">{item.quote}</blockquote>}
              <p dir="auto" className="whitespace-pre-wrap">{item.note}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={control} disabled={busy} onClick={() => {
                  setDraft({ section: section?.[0] ?? '', quote: item.quote, note: item.note, id: item.id });
                  setMessage('');
                  text.current?.focus();
                }}>{section ? 'تعديل' : 'أعد الربط'}</button>
                <button type="button" className={control} disabled={busy} onClick={() => {
                  if (window.confirm('هل تريد حذف الملاحظة واقتباسها؟')) void write(list.filter(row => row.id !== item.id), true);
                }}>حذف</button>
              </div>
            </li>;
          })}
        </ul>
      </>}
  </dialog>;
}
