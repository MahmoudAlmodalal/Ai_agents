'use client';

import { useEffect, useState } from 'react';
import type { ProjectStore } from '@/src/lib/workspace/store';
import type { StudioRecord } from '@/src/lib/studio/template';
import { addSnapshot, historyLimit, lineChanges, validHistory, type Snapshot } from '@/src/lib/studio/history';
import styles from './studio.module.css';

function useList<T>(store: ProjectStore, key: string, valid: (data: unknown) => boolean) {
  const [rows, setRows] = useState<T[]>();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    store.readMeta<T[]>(key).then(result => {
      if (!live) return;
      if (result.status !== 'ok' || (result.value !== undefined && !valid(result.value))) {
        setError('تعذّرت قراءة القائمة. احتفظ بنسخة من النص ثم أعد تحميل الصفحة.');
        return;
      }
      setRows(result.value);
      setReady(true);
    });
    return () => { live = false; };
  }, [store, key, valid]);
  async function write(next: T[]) {
    if (!ready || busy) return false;
    setBusy(true);
    const result = await store.writeMeta(key, next, rows);
    setBusy(false);
    if (result.status !== 'ok') {
      setError('تعذّر الحفظ. احتفظ بنسخة من مسودتك ثم أعد تحميل القائمة وتحقق من المساحة.');
      return false;
    }
    setRows(next);
    setError('');
    return true;
  }
  return { rows: rows ?? [], disabled: !ready || busy, error, write };
}

function validIds(value: unknown) {
  return Array.isArray(value) && value.every(id => typeof id === 'string') && value.length === new Set(value).size;
}

export function Favorites({ store, records, current, choose }: {
  store: ProjectStore; records: StudioRecord[]; current: string; choose: (id: string) => void;
}) {
  const list = useList<string>(store, 'studio:favorites:v1', validIds);
  const chosen = list.rows.includes(current);
  return <>
    <footer>
      <button type="button" aria-pressed={chosen} disabled={list.disabled} onClick={() => {
        if (chosen && !window.confirm('إزالة القالب من المفضلة؟')) return;
        void list.write(chosen ? list.rows.filter(id => id !== current) : [...list.rows, current]);
      }}>{chosen ? 'إزالة القالب من المفضلة' : 'أضف القالب للمفضلة'}</button>
      {records.filter(record => list.rows.includes(record.id)).map(record =>
        <button type="button" key={record.id} onClick={() => choose(record.id)}>★ {record.goal}</button>)}
    </footer>
    {list.error && <p role="alert">{list.error}</p>}
  </>;
}

export function SavedPrompts({ store, projectId, text, template }: {
  store: ProjectStore; projectId: string; text: string; template: StudioRecord;
}) {
  const [validate] = useState(() => (value: unknown) => validHistory(value, projectId));
  const list = useList<Snapshot>(store, 'history:' + projectId, validate);
  const [selectedId, select] = useState('');
  const [comparisonId, compare] = useState('');
  const [status, setStatus] = useState('');
  const selected = list.rows.find(item => item.id === selectedId) ?? list.rows[0];
  const other = list.rows.find(item => item.id === comparisonId && item !== selected);
  const changes = other ? lineChanges(other, selected) : [];

  async function save() {
    setStatus('');
    const replace = list.rows.length === historyLimit && window.confirm('بلغت حدّ 20 نسخة. هل تستبدل الأقدم؟');
    const item = {
      id: crypto.randomUUID(), savedAt: new Date().toISOString(), text, projectId,
      templateId: template.id, version: template.version,
    };
    const next = addSnapshot(list.rows, item, replace);
    if (next && await list.write(next)) {
      select(item.id);
      compare('');
      setStatus('أُضيفت نسخة خاصة إلى سجلّ المشروع.');
    }
  }
  async function remove() {
    if (!window.confirm('هل تحذف هذه النسخة الخاصة؟ لن يتغير القالب.')) return;
    setStatus('');
    if (await list.write(list.rows.filter(row => row !== selected))) {
      select('');
      compare('');
      setStatus('حُذفت النسخة المحددة.');
    }
  }
  const option = (row: Snapshot) => <option key={row.id} value={row.id} dir="ltr">
    {row.savedAt} · {row.templateId} v{row.version}
  </option>;
  return (
    <section className={styles.panel} aria-label="سجل البرومبتات">
      <h2>نسخ المشروع الخاصة · {list.rows.length} من {historyLimit}</h2>
      <p>النسخ إلى الحافظة لا يحفظ النص. يحفظ هذا الزر النص محليًا خارج ملف المشروع ومواد المشاركة. لا تحفظ معلومات حساسة.</p>
      <button disabled={list.disabled || !text} onClick={save}>احفظ هذه النسخة</button>
      <p role="status">{status}</p>
      {list.error && <p role="alert">{list.error}</p>}
      {selected && <>
        <label>النسخة المحفوظة، الأحدث أولًا
          <select dir="ltr" value={selected.id} onChange={e => { select(e.target.value); compare(''); }}>
            {list.rows.map(option)}
          </select>
        </label>
        <textarea dir="auto" readOnly rows={8} aria-label="نص النسخة الخاصة" value={selected.text}/>
        <footer>
          <a download="prompt.md" href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(selected.text.replace(/[\uD800-\uDFFF]/gu, '�'))}>
            تنزيل <bdi dir="ltr">Markdown</bdi>
          </a>
          <button type="button" disabled={list.disabled} onClick={remove}>حذف النسخة</button>
        </footer>
        {list.rows.length > 1 && <label>قارن التغييرات منذ نسخة سابقة
          <select dir="ltr" value={comparisonId} onChange={e => compare(e.target.value)}>
            <option value="" dir="rtl">اختر نسخة</option>
            {list.rows.filter(row => row !== selected).map(option)}
          </select>
        </label>}
        {other && (changes.length ? <ol>{changes.map(({ kind, line }, i) =>
          <li key={i}><strong>{kind}</strong> · <bdi className="whitespace-pre-wrap" dir="auto">{line || '(سطر فارغ)'}</bdi></li>)}</ol>
          : <p>النصان متطابقان.</p>)}
      </>}
    </section>
  );
}
