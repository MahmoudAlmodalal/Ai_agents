import { useState } from 'react';
import type { Hosting } from '@/src/data/launchPrompts';
import { hostingLabels } from '@/src/lib/launchGuide';
import { stackQuestions, recommendStack, type StackAnswers } from '@/src/lib/workspace/stack';
import styles from './launch.module.css';

const fields = Object.keys(stackQuestions) as (keyof typeof stackQuestions)[];

export function StackAdvisor({ hosting, onAccept }: { hosting: Hosting; onAccept: (choice: Hosting) => void }) {
  const [answers, setAnswers] = useState<StackAnswers>({});
  const advice = recommendStack({ ...answers, hosting });

  return <>
    <details>
      <summary>ساعدني أختار طريقة التشغيل</summary>
      <div className={styles.box}>
        <p>جاوب عن مشروعك الحالي. الإجابات مؤقتة وتبقى داخل الصفحة. لا تُدخل أي مفاتيح أو بيانات خاصة.</p>
        {fields.map(key => <fieldset key={key}>
          <legend>{stackQuestions[key]}</legend>
          <div className="flex flex-wrap gap-x-4">
            {[true, false].map(choice => <label className={styles.confirm} key={String(choice)}>
              <input type="radio" name={'stack-' + key} checked={answers[key] === choice}
                onChange={() => setAnswers(previous => ({ ...previous, [key]: choice }))} />
              {choice ? 'نعم' : 'لا'}
            </label>)}
          </div>
        </fieldset>)}
        <div aria-live="polite" aria-atomic="true">
          {advice.question ? <p>السؤال التالي · {advice.question}</p> : <>
            <strong>اقتراحي · {hostingLabels[advice.hosting]}</strong>
            <ul className="list-disc ps-5">{advice.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
            <p>{advice.limit}</p>
            {hosting === advice.hosting && <strong>هذا هو المسار المحدّد حاليًا.</strong>}
          </>}
        </div>
        {advice.hosting !== 'undecided' && <button type="button" className={styles.soft}
          disabled={hosting === advice.hosting} onClick={() => onAccept(advice.hosting)}>
          اعتمد المسار المقترح
        </button>}
      </div>
    </details>
    {advice.conflict && <p role="alert">{advice.conflict}</p>}
  </>;
}
