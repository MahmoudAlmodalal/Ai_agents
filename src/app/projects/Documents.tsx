'use client';

import { useState } from 'react';
import { documentWarnings, generators, requirementFields, runChoices } from '@/src/lib/workspace/documents';
import type { ProjectV1 } from '@/src/lib/workspace/schema';
import styles from './projects.module.css';

type Props = { project: ProjectV1; save: (p: ProjectV1, expected?: number) => Promise<boolean> };

export function Documents({ project, save }: Props) {
  const [base, setBase] = useState<ProjectV1 | null>(null);
  const [inputs, setInputs] = useState<ProjectV1['decisions']>({});
  const [drafts, setDrafts] = useState<ProjectV1['documents']>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const pending = {
    ...project, decisions: { ...project.decisions, ...inputs }, documents: { ...project.documents, ...drafts },
  };
  // Only merge unrelated changes (for example task moves) into a dirty editor.
  const overlap = base && (
    JSON.stringify(base.documents) !== JSON.stringify(project.documents) ||
    JSON.stringify(base.decisions) !== JSON.stringify(project.decisions) ||
    base.launch.idea !== project.launch.idea || base.title !== project.title
  );
  async function submit() {
    setBusy(true);
    try {
      if (await save(pending, overlap ? base.revision : project.revision)) {
        setBase(null);
        setInputs({});
        setDrafts({});
        setNotice('حُفظت المدخلات والمسودات المختارة في المشروع.');
      } else setNotice('تعذّر الحفظ. احتفظ بنسخة من النص قبل المحاولة مجددًا.');
    } finally { setBusy(false); }
  }

  return (
    <section aria-labelledby="documents-title">
      <h2 id="documents-title">وثائقي</h2>
      <p>سجّل قراراتك ثم راجع المسودات. تظهر المعلومات الناقصة بعبارة «غير محدد». لا تدخل أسرارًا أو معلومات شخصية.</p>
      {overlap && <p role="alert">تغيّر مصدر الوثائق بعد بدء التحرير. احفظ مسودتك كنسخة مستقلة قبل المتابعة.</p>}
      <fieldset disabled={busy}>
        <div className={styles.grid}>
          {Object.entries(requirementFields).map(([key, label]) => <label key={key}>{label}
            <textarea maxLength={2000} dir="auto" rows={2} value={pending.decisions[key] ?? ''}
              onChange={e => { setBase(base ?? project); setInputs({ ...inputs, [key]: e.target.value }); setNotice(''); }}/>
          </label>)}
        </div>
        <label>أمر التشغيل المؤكّد من ملفات المشروع
          <select dir="ltr" value={pending.decisions.run ?? ''}
            onChange={e => { setBase(base ?? project); setInputs({ ...inputs, run: e.target.value }); setNotice(''); }}>
            <option dir="rtl" value="">غير محدد</option>
            {runChoices.map(command => <option key={command}>{command}</option>)}
          </select>
        </label>
        <p>أضف المسودات التي تريدها ثم احفظها. راجع المتطلب <bdi dir="ltr">FR-001</bdi> والشاشة <bdi dir="ltr">UI-001</bdi> قبل مشاركة القصة.</p>
        {Object.entries(generators).map(([key, generate]) => {
          const doc = pending.documents[key];
          const generated = generate(pending);
          const text = doc?.edited ?? doc?.generated ?? generated;
          function update(edited: string | null) {
            const source = edited !== null && doc ? doc : { generated, sourceRevision: project.revision };
            setBase(base ?? project);
            setDrafts({ ...drafts, [key]: { ...source, edited } });
            setNotice('');
          }
          return <details key={key}>
            <summary><bdi dir="ltr">{key}.md</bdi> · {doc ? 'مراجعة المسودة' : 'معاينة'}</summary>
            {documentWarnings(pending, key as keyof ProjectV1['documents']).map(message =>
              <p key={message} role="alert">{message}</p>)}
            <label>نص <bdi dir="ltr">{key}.md</bdi>
              <textarea rows={10} dir="auto" value={text} onChange={e => update(e.target.value)} />
            </label>
            <button type="button" onClick={() => {
              if (doc?.edited != null && !window.confirm('إعادة التوليد تستبدل تحريرك لهذه المسودة. هل تتابع؟')) return;
              update(null);
            }}>{doc ? 'إعادة توليد المسودة' : 'إضافة المسودة للمشروع'}</button>
            {text.trim() && <a download={key + '.md'}
              href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(text.replace(/[\uD800-\uDFFF]/gu, '�'))}>
              تنزيل <bdi dir="ltr">{key}.md</bdi>
            </a>}
          </details>;
        })}
        <button type="button" className={styles.primary} onClick={submit}>حفظ المدخلات والمسودات</button>
      </fieldset>
      <p role="status">{notice || (Object.keys(inputs).length || Object.keys(drafts).length ? 'احفظ التغييرات قبل تبديل المشروع.' : '')}</p>
    </section>
  );
}
