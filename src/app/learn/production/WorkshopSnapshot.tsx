'use client';

import { useId, useRef, useState, type Ref } from 'react';
import type { ProjectContext, ProjectPrompt } from '@/src/data/projectPrompts';
import { nextBeginnerStep, WORKSHOP_MARK_SCOPE } from '@/src/lib/beginnerWorkshop';
import { productionWorksheetPath, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import styles from './production.module.css';

const fields = [['idea', 'فكرة المشروع'], ['stack', 'التقنيات'], ['status', 'آخر خطوة أنجزتها']] as const;
const snapshotButton = `${styles.secondary} disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline`;

export function WorkshopSnapshot({ context, completed, prompts, summaryRef }: { context: ProjectContext; completed: readonly string[]; prompts: readonly ProjectPrompt[]; summaryRef: Ref<HTMLElement> }) {
  const sourceId = useId();
  const source = useRef<HTMLTextAreaElement>(null);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const hasContent = fields.some(([key]) => context[key].trim()) || completed.length > 0;
  const nextId = nextBeginnerStep(prompts.map(step => step.id), completed);
  const next = prompts.find(step => step.id === nextId);
  const text = [
    'ملخّص ورشة البداية', '',
    ...fields.flatMap(([key, label]) => [label + ':', context[key].trim() ? context[key] : '(لم يُكتب بعد)', '']),
    'علامات التحقق الذاتي في الورشة:',
    WORKSHOP_MARK_SCOPE,
    ...prompts.map(step => `[${completed.includes(step.id) ? '✓' : ' '}] ${step.title}`),
    '', next
      ? `خطوة الاستئناف المقترحة حسب العلامات الظاهرة: ${next.title}`
      : 'كل الخطوات عليها علامة ذاتية. راجع دليل آخر تجربة وما لم يُفحص قبل التسليم.',
    'الاقتراح مبني على العلامات الظاهرة فقط، مش تقييمًا لجهوزية مشروعك.',
    '', 'هذا ملخّص للقراءة. لا يستعيد التقدّم في الموقع، ولا يثبت نتيجة اختبار أو اعتمادًا.', '',
  ].join('\n');

  function download() {
    setDownloadFailed(false);
    let url: string | undefined;
    const link = document.createElement('a');
    try {
      url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      link.href = url;
      link.download = 'project-workshop-notes.txt';
      document.body.append(link);
      link.click();
    } catch {
      setDownloadFailed(true);
    } finally {
      link.remove();
      const createdUrl = url;
      if (createdUrl) setTimeout(() => URL.revokeObjectURL(createdUrl), 1000);
    }
  }

  return <details className={`${styles.workshopHelp} no-print`}>
    <summary ref={summaryRef}>افتح ملخّص تقدّمك للنسخ أو التنزيل</summary>
    <p>الملخّص بياخد النص والعلامات الظاهرة حاليًا، حتى لو الحفظ مطفأ أو ما اشتغل. هو للقراءة، وما بيستورد التقدّم ولا يشغّل الحفظ. راجع النص قبل ما تشاركه.</p>
    {!hasContent && <p>اكتب فكرة أو علّم خطوة لتجهّز ملخّصك.</p>}
    <label className={styles.evidenceSheetLabel} htmlFor={sourceId}>نص ملخّص الورشة</label>
    <textarea className={styles.evidenceSheetText} ref={source} id={sourceId} value={text} readOnly rows={7} dir="auto" />
    <div className={styles.evidenceSheetActions}>
      <button type="button" className={snapshotButton} disabled={!hasContent} onClick={() => { source.current?.focus(); source.current?.select(); }}>تحديد الملخّص للنسخ</button>
      <button type="button" className={snapshotButton} disabled={!hasContent} onClick={download}>تنزيل الملخّص النصي</button>
    </div>
    {downloadFailed && <p role="status">تعذّر تجهيز التنزيل. استخدم زر تحديد الملخّص للنسخ اليدوي.</p>}
    {next && <div className="no-print mt-3">
      <a className={styles.secondary} href={`#step-${next.id}`} aria-describedby={`${sourceId}-resume-scope`}>
        افتح خطوة الاستئناف: {next.title}
      </a>
      <p id={`${sourceId}-resume-scope`} className="mt-1 text-sm">هذي أول خطوة بلا علامة. فتحها ما بيغيّر النص ولا بيسجّل تحقق.</p>
    </div>}
    <div className="mt-3 border-t border-[var(--border-color)] pt-2">
      <p id={`${sourceId}-evidence-scope`}><strong>بدك تسلّم دليل اختبار؟</strong> علامة الخطوة أو الملخّص مش نتيجة فحص. في القالب، اكتب أي نسخة جرّبت، شو توقّعت، وشو شفت. إذا لسه ما جرّبت، اكتب «لم يُنفّذ» والسبب. القالب فارغ وبيفتح بتبويب ثاني من غير نقل تفاصيل مشروعك.</p>
      <a className={styles.secondary} aria-describedby={`${sourceId}-evidence-scope`}
        href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} target="_blank" rel="noopener noreferrer">افتح قالب دليل الاختبار في تبويب جديد</a>
    </div>
  </details>;
}
