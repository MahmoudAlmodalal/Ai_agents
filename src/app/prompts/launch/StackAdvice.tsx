'use client';

import { useState } from 'react';
import type { Hosting } from '@/src/data/launchPrompts';
import { hostingLabels } from '@/src/lib/launchGuide';
import { questions, recommendStack, type StackAnswers } from '@/src/lib/recommendStack';
import styles from './launch.module.css';

export function StackAdvice({ hosting, onApply }: { hosting: Hosting; onApply: (value: Hosting) => void }) {
  const [answers, setAnswers] = useState<StackAnswers>({});
  const advice = recommendStack(answers, hosting);
  return (
    <details>
      <summary>ساعدني في اختيار التقنية</summary>
      <div className={styles.box}>
        <small>هذه قواعد محلية. لا تكتب أي مفتاح. يبقى اختيارك الحالي حتى توافق على الاقتراح أو تغيّره يدويًا.</small>
        {(Object.keys(questions) as Array<keyof StackAnswers>).map(key => (
          <label key={key}>{questions[key]}
            <select className="block min-h-11 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2"
              value={String(answers[key] ?? '')}
              onChange={event => setAnswers({ ...answers, [key]: event.target.value === '' ? undefined : event.target.value === 'true' })}>
              <option value="">لم أحدد</option>
              <option value="true">نعم</option>
              <option value="false">لا</option>
            </select>
          </label>
        ))}
        <div role="status">
          <strong>{advice.question ?? hostingLabels[advice.hosting]}</strong>
          {advice.reasons.map(reason => <p key={reason}>{reason}</p>)}
          <p>{advice.limit}</p>
          {advice.conflict && <strong>{advice.conflict}</strong>}
        </div>
        {advice.hosting !== 'undecided' && <button className={styles.soft} type="button"
          disabled={advice.hosting === hosting} onClick={() => onApply(advice.hosting)}>
          {advice.hosting === hosting ? 'هذا هو المسار المحدد حاليًا' : 'أوافق على اختيار هذا المسار'}
        </button>}
      </div>
    </details>
  );
}
