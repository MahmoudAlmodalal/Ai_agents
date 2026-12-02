'use client';

import { useRef, useState } from 'react';
import { Copy } from 'lucide-react';
import { formatProjectPrompt, type ProjectContext, type ProjectPrompt } from '@/src/data/projectPrompts';
import styles from './production.module.css';

function Step({ item, context, openFirst }: { item: ProjectPrompt; context: ProjectContext; openFirst: boolean }) {
  const [message, setMessage] = useState('');
  const textArea = useRef<HTMLTextAreaElement>(null);
  const text = formatProjectPrompt(item, context);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('تم النسخ');
    } catch {
      textArea.current?.focus();
      textArea.current?.select();
      setMessage('تعذّر النسخ التلقائي. النص محدد لتنسخه يدويًا.');
    }
  }

  return (
    <details className={styles.promptStep} open={openFirst || undefined}>
      <summary>{item.title}</summary>
      <div className={styles.promptBody}>
        <p><strong>المخرج:</strong> {item.output}</p>
        <p><strong>كمّل لما:</strong> {item.check}</p>
        <label htmlFor={`prompt-${item.id}`}>نص البرومبت</label>
        <textarea id={`prompt-${item.id}`} ref={textArea} value={text} readOnly rows={8} dir="auto" />
        <button type="button" className={styles.secondary} onClick={copy} aria-label={`نسخ البرومبت: ${item.title}`}>
          <Copy size={16} aria-hidden="true" /> نسخ البرومبت
        </button>
        <span role="status" className={styles.copyStatus}>{message}</span>
      </div>
    </details>
  );
}

export function ProjectPromptWorkshop({ prompts }: { prompts: readonly ProjectPrompt[] }) {
  const [context, setContext] = useState<ProjectContext>({ idea: '', stack: '', status: '' });

  return (
    <section className={styles.workshop} id="project-prompts" aria-labelledby="project-prompts-title">
      <p className={styles.eyebrow}>تعلّم بالتطبيق</p>
      <h2 id="project-prompts-title">برومبتات تطبّقها على مشروعك</h2>
      <p>املأ ما تعرفه، واترك الباقي فارغًا. انسخ برومبتًا واحدًا في كل مرة، والصقه في مساعدك، ثم أضف ملخص الخطوة المنجزة قبل نسخ التالي. لا تضع كلمات مرور أو مفاتيح أو بيانات أشخاص.</p>
      <fieldset className={styles.context}>
        <legend>خصّص البرومبتات</legend>
        <label>فكرة المشروع
          <input maxLength={240} placeholder="أي مشكلة تحب تحلها؟" value={context.idea} onChange={event => setContext(current => ({ ...current, idea: event.target.value }))} />
        </label>
        <label>تقنياتك، إن وجدت
          <input maxLength={120} placeholder="اتركها فارغة إذا ما اخترت" value={context.stack} onChange={event => setContext(current => ({ ...current, stack: event.target.value }))} />
        </label>
        <label>آخر خطوة أنجزتها
          <textarea rows={2} maxLength={600} placeholder="أبدأ من الصفر، أو اكتب نتيجة آخر خطوة" value={context.status} onChange={event => setContext(current => ({ ...current, status: event.target.value }))} />
        </label>
      </fieldset>
      <div className={styles.promptSteps}>
        {prompts.map((item, index) => <Step key={item.id} item={item} context={context} openFirst={index === 0} />)}
      </div>
    </section>
  );
}
