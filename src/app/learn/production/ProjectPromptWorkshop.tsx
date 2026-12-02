'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BEGINNER_PROMPTS, formatProjectPrompt, type ProjectContext, type ProjectPrompt } from '@/src/data/projectPrompts';
import { BEGINNER_WORKSHOP_KEY, EMPTY_PROJECT_CONTEXT, nextBeginnerStep, PROJECT_FIELD_LIMITS, readBeginnerWorkshop } from '@/src/lib/beginnerWorkshop';
import styles from './production.module.css';

const beginnerIds = BEGINNER_PROMPTS.map(item => item.id);
const arabicNumber = new Intl.NumberFormat('ar', { numberingSystem: 'arab' });

type GuidedStep = {
  open: boolean;
  completed: boolean;
  toggle: () => void;
  complete: () => void;
};

function Step({ item, context, openFirst, guide }: { item: ProjectPrompt; context: ProjectContext; openFirst: boolean; guide?: GuidedStep }) {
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
    <details className={styles.promptStep} open={guide ? guide.open : openFirst || undefined}>
      <summary id={`step-${item.id}`} onClick={guide ? event => { event.preventDefault(); guide.toggle(); } : undefined}>
        {item.title}
        {guide?.completed && <span className={styles.done}><Check size={15} aria-hidden="true" /> تم التحقق</span>}
      </summary>
      <div className={styles.promptBody}>
        <p><strong>المخرج:</strong> {item.output}</p>
        <p><strong>كمّل لما:</strong> {item.check}</p>
        <label htmlFor={`prompt-${item.id}`}>نص البرومبت</label>
        <textarea id={`prompt-${item.id}`} ref={textArea} value={text} readOnly rows={8} dir="auto" />
        <div className={styles.stepActions}>
          <button type="button" className={styles.secondary} onClick={copy} aria-label={`نسخ البرومبت: ${item.title}`}>
            <Copy size={16} aria-hidden="true" /> نسخ البرومبت
          </button>
          {guide && <button type="button" className={guide.completed ? styles.secondary : styles.primary} onClick={guide.complete}>
            {guide.completed ? 'إلغاء علامة التحقق' : 'تحققت من النتيجة، كمّل'}
          </button>}
        </div>
        <span role="status" className={styles.copyStatus}>{message}</span>
      </div>
    </details>
  );
}

export function ProjectPromptWorkshop({ prompts, guided = false }: { prompts: readonly ProjectPrompt[]; guided?: boolean }) {
  const [context, setContext] = useState<ProjectContext>(EMPTY_PROJECT_CONTEXT);
  const [completed, setCompleted] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(prompts[0]?.id ?? null);
  const [remember, setRemember] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [ready, setReady] = useState(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!guided) return;
    try {
      const saved = readBeginnerWorkshop(window.localStorage.getItem(BEGINNER_WORKSHOP_KEY), beginnerIds);
      if (saved) {
        setContext(saved.context);
        setCompleted(saved.completed);
        setActive(nextBeginnerStep(beginnerIds, saved.completed));
        setRemember(true);
      }
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, [guided]);

  useEffect(() => {
    if (!guided || !ready || !remember) return;
    try {
      window.localStorage.setItem(BEGINNER_WORKSHOP_KEY, JSON.stringify({ context, completed }));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [guided, ready, remember, context, completed]);

  function changeRemember(value: boolean) {
    setRemember(value);
    if (!value) {
      try {
        window.localStorage.removeItem(BEGINNER_WORKSHOP_KEY);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    }
  }

  function advance(id: string) {
    if (completed.includes(id)) {
      setCompleted(completed.filter(item => item !== id));
      return;
    }
    const updated = [...completed, id];
    const next = nextBeginnerStep(beginnerIds, updated);
    setCompleted(updated);
    setActive(next);
    requestAnimationFrame(() => {
      if (next) document.getElementById(`step-${next}`)?.focus();
      else summaryRef.current?.focus();
    });
  }

  const next = nextBeginnerStep(beginnerIds, completed);

  return (
    <section className={styles.workshop} id="project-prompts" aria-labelledby="project-prompts-title">
      <p className={styles.eyebrow}>تعلّم بالتطبيق</p>
      <h2 id="project-prompts-title">برومبتات تطبّقها على مشروعك</h2>
      <p>املأ ما تعرفه، واترك الباقي فارغًا. انسخ برومبتًا واحدًا والصقه في مساعدك. قبل ما تكمل، جرّب النتيجة واكتب ملخصها في «آخر خطوة أنجزتها». لا تضع كلمات مرور أو مفاتيح أو بيانات أشخاص.</p>
      {guided && <div className={styles.workshopProgress}>
        <p tabIndex={-1} ref={summaryRef} role="status">
          <strong>{arabicNumber.format(completed.length)} من {arabicNumber.format(prompts.length)} خطوات تحقّقت منها</strong>
          {!next && ' · راجع تعليمات التشغيل ثم تابع إلى المحاضرة ١٤.'}
        </p>
        <progress value={completed.length} max={prompts.length} aria-label="تقدّمك في مسار المبتدئين" />
        <label><input type="checkbox" disabled={!ready} checked={remember} onChange={event => changeRemember(event.target.checked)} /> احفظ تقدّمي وفكرتي على هذا المتصفح</label>
        <p>{storageError ? 'المتصفح لم يسمح بتحديث الحفظ. احتفظ بنسخة من ملخصك خارج هذه الصفحة.' : 'الحفظ اختياري، على هذا المتصفح فقط. إلغاء الاختيار يمسح النسخة المحفوظة.'}</p>
      </div>}
      <fieldset className={styles.context}>
        <legend>خصّص البرومبتات</legend>
        <label>فكرة المشروع
          <input maxLength={PROJECT_FIELD_LIMITS.idea} placeholder="أي مشكلة تحب تحلها؟" value={context.idea} onChange={event => setContext(current => ({ ...current, idea: event.target.value }))} />
        </label>
        <label>تقنياتك، إن وجدت
          <input maxLength={PROJECT_FIELD_LIMITS.stack} placeholder="اتركها فارغة إذا ما اخترت" value={context.stack} onChange={event => setContext(current => ({ ...current, stack: event.target.value }))} />
        </label>
        <label>آخر خطوة أنجزتها
          <textarea rows={2} maxLength={PROJECT_FIELD_LIMITS.status} placeholder="مثال: حدّدت المستخدم والمشكلة، ولسه ما كتبت كود" value={context.status} onChange={event => setContext(current => ({ ...current, status: event.target.value }))} />
        </label>
      </fieldset>
      {guided && <details className={styles.workshopHelp}>
        <summary>علقت أو مش عارف تبدأ؟</summary>
        <ul>
          <li>لو مش معك فكرة، فكر بمهمة واحدة تعملها يدويًا. اترك خانة الفكرة فارغة وانسخ البرومبت الأول ليبدأ معك بسؤال.</li>
          <li>لو مساعدك ما عنده وصول لجهازك، اطلب منه يذكر مكان كل ملف وأمر واحد تنفذه أنت، ثم ارجع له بالنتيجة.</li>
          <li>لو ظهر خطأ، اكتب شو توقعت وشو صار. شارك نص الخطأ بعد إزالة أي بيانات خاصة، وجرّب تعديلًا واحدًا قبل ما تكمل.</li>
        </ul>
      </details>}
      <div className={styles.promptSteps}>
        {prompts.map((item, index) => <Step key={item.id} item={item} context={context} openFirst={index === 0} guide={guided ? {
          open: active === item.id,
          completed: completed.includes(item.id),
          toggle: () => setActive(active === item.id ? null : item.id),
          complete: () => advance(item.id),
        } : undefined} />)}
      </div>
    </section>
  );
}
