'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CopyTextDirectoryScope, CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { launchSteps } from '@/src/data/launchPrompts';
import { categories, type StudioRecord } from '@/src/lib/studio/template';
import { defaultProfile, renderStudioTemplate, tools, type StudioProfile } from '@/src/lib/studio/render';
import { useWorkspace } from '@/src/lib/workspace/useWorkspace';
import type { ProjectV1 } from '@/src/lib/workspace/schema';
import { Favorites, SavedPrompts } from './SavedPrompts';
import type { ProjectStore } from '@/src/lib/workspace/store';
import styles from './studio.module.css';

export function Studio({ records }: { records: StudioRecord[] }) {
  const { ready, active, error, store, refresh, persistent } = useWorkspace();
  const [projects, setProjects] = useState<ProjectV1[]>([]);
  const [trial, setTrial] = useState(false);
  const [chosen, setChosen] = useState('');
  const [message, setMessage] = useState('');
  const [switching, setSwitching] = useState(false);
  const project = trial ? null : active;
  useEffect(() => {
    const readHash = () => setChosen(location.hash.slice(1));
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);
  useEffect(() => {
    if (!ready) return;
    let live = true;
    async function load() {
      const list = await store.list();
      const rows = list.value ?? [];
      const archived = await Promise.all(rows.map(p => store.readMeta('archived:' + p.id)));
      if (!live) return;
      if (list.status !== 'ok' || archived.some(result => result.status !== 'ok')) {
        setMessage('تعذّر فتح القائمة. راجع مشاريعي أو جرّب بلا مشروع.');
      } else setProjects(rows.filter((_, i) => !archived[i].value));
    }
    void load();
    return () => { live = false; };
  }, [ready, store, active]);

  async function switchTo(id: string) {
    setMessage('');
    setSwitching(true);
    try {
      if (id && id !== active?.id) {
        if ((await store.select(id)).status !== 'ok') {
          setMessage('تعذّر تبديل المشروع. راجع القائمة ثم أعد المحاولة.');
          return;
        }
        await refresh();
      }
      setChosen('');
      setTrial(!id);
    } finally { setSwitching(false); }
  }
  if (!ready) return <p role="status">جارٍ إعداد الاستوديو…</p>;
  if (!records.length) return <p>لا توجد قوالب حاليًا. افتح مكتبة البرومبتات.</p>;
  const stage = project && launchSteps(project.launch.hosting)[project.launch.results.length];
  const template = records.find(item => item.id === chosen) ??
    records.find(item => item.stage === stage?.id) ?? records[0];
  const group = records.filter(record => record.category === template.category);
  return (
    <>
      <section className={styles.panel}>
        <div className={styles.settings}>
          <label>المشروع النشط
            <select disabled={switching} value={project?.id ?? ''} onChange={e => void switchTo(e.target.value)}>
              <option value="">تجربة بلا مشروع</option>
              {projects.map((p, i) => <option key={p.id} value={p.id}>{i + 1} · {p.title}</option>)}
            </select>
          </label>
          <label>الفئة
            <select value={template.category} onChange={e => setChosen(records.find(r => r.category === e.target.value).id)}>
              {Array.from(new Set(records.map(record => record.category))).map(key =>
                <option key={key} value={key}>{categories[key]}</option>)}
            </select>
          </label>
          {group.length > 1 && <label>القالب
            <select value={template.id} onChange={e => setChosen(e.target.value)}>
              {group.map(r => <option key={r.id} value={r.id}>{r.goal}</option>)}
            </select>
          </label>}
        </div>
        <p>تبديل المشروع أو القالب يفرغ الحقول. اختيار مشروع يفعّله في الورشة أيضًا، وتجربة بلا مشروع تبقي اختيار الورشة كما هو.</p>
        {!persistent && <p>جلسة مؤقتة. احتفظ بنسخة قبل مغادرة الصفحة.</p>}
        <Favorites store={store} records={records} current={template.id} choose={setChosen}/>
        {(message || error) && <p role="alert">{message || error}</p>}
      </section>
      <CopyTextDirectoryScope>
        {!switching && <Editor key={JSON.stringify([project?.id, template.id])} template={template} project={project} store={store}/>}
      </CopyTextDirectoryScope>
    </>
  );
}

function Editor({ template, project, store }: { template: StudioRecord; project: ProjectV1 | null; store: ProjectStore }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [values, setValues] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false);
  const result = renderStudioTemplate(template, values, profile);
  const { example } = template;
  function insert(key: string, text: string) {
    if (values[key]?.trim() && !window.confirm('هل تستبدل النص الحالي لهذا الحقل؟')) return;
    setValues({ ...values, [key]: text });
  }
  function focusMissing() {
    setTried(true);
    document.getElementById(result.missing.length ? 'field-' + result.missing[0].key : 'technology')?.focus();
  }

  return (
    <>
    <div className={styles.columns}>
      <section className={styles.panel}>
        <p>خطوة الورشة · {template.stageTitle}</p>
        <h2>{template.goal}</h2>
        <p>{template.sourceHref ? <Link href={template.sourceHref}>{template.source}</Link> : template.source}</p>
        <nav aria-label="الدروس المرتبطة">
          {template.lessons.map((slug, i) => <Link key={slug} prefetch={false} href={'/learn/' + slug}>الدرس المرتبط {i + 1}</Link>)}
        </nav>
        {example && <details>
          <summary>مثال تدريبي للواجبات</summary>
          <p>{example.values.idea} · {example.values.detail}</p>
          <p>المتوقع — {example.expected}</p>
          <p>اختبار الرفض — {example.rejection}</p>
          <p>المشاهد — جرّب بنفسك وسجّل ما حدث.</p>
          <p>الخطوة التالية — {example.next}</p>
          <button type="button" onClick={() => {
            if (Object.values(values).some(Boolean) && !window.confirm('هل تستبدل المدخلات بقيم المثال؟')) return;
            setValues(example.values);
          }}>تجربة قيم المثال</button>
        </details>}
        <div className={styles.settings}>
          <label>الأداة
            <select value={profile.tool} onChange={e => setProfile({ ...profile, tool: e.target.value as StudioProfile['tool'] })}>
              {Object.keys(tools).map(tool => <option dir="auto" key={tool}>{tool}</option>)}
            </select>
          </label>
          <label>لغة الرد
            <select value={profile.language} onChange={e => setProfile({ ...profile, language: e.target.value })}>
              <option>العربية</option><option dir="ltr">English</option>
            </select>
          </label>
          <label>المستوى
            <select value={profile.level} onChange={e => setProfile({ ...profile, level: e.target.value })}>
              <option>مبتدئ</option><option>متوسط</option><option>متقدم</option>
            </select>
          </label>
          <label>التقنية
            <input dir="auto" id="technology" maxLength={160} value={profile.technology}
              onChange={e => setProfile({ ...profile, technology: e.target.value })}/>
          </label>
        </div>
        <p>لا تدخل مفاتيح أو معلومات شخصية. لا تُدرج بيانات المشروع إلا بالأزرار التالية.</p>
        {project && <footer>
          <button onClick={() => insert('idea', project.launch.idea)}>إدراج فكرة مشروعي</button>
          {project.decisions.requirement && <button onClick={() => insert('extra', project.decisions.requirement)}>إدراج المتطلب في السياق الإضافي</button>}
        </footer>}
        {template.fields.map(field => <label key={field.key}>
          {field.label}{field.required ? '' : ' (اختياري)'}
          <textarea rows={2} dir="auto" id={'field-' + field.key} aria-required={field.required}
            aria-invalid={tried && result.missing.includes(field)} value={values[field.key] ?? ''}
            onChange={e => setValues({ ...values, [field.key]: e.target.value })}/>
        </label>)}
      </section>
      <section className={styles.panel}>
        <h2>معاينة البرومبت</h2>
        <ul className={styles.checks}>{result.checks.map(({ label, present }) =>
          <li key={label}>{label} · {present ? 'موجود' : 'ناقص'}</li>)}</ul>
        <textarea dir="auto" readOnly rows={18} aria-label="النص الجاهز للمراجعة" value={result.text}/>
        {result.ready ? <CopyTextWithFallback key={result.text} text={result.text}/> :
          <>
            <p role={tried ? 'alert' : undefined}>{result.warnings[0]}</p>
            <button className={styles.primary} onClick={focusMissing}>أكمل الناقص قبل النسخ</button>
          </>}
      </section>
    </div>
    {project && <SavedPrompts projectId={project.id} template={template} store={store} text={result.ready ? result.text : ''} />}
    </>
  );
}
