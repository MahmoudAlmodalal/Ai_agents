'use client';

import { useEffect, useState } from 'react';
import { aliasedCourseFaq, exactCourseFaq, FAQ_TRAINING_CASES } from '@/src/data/productionFaqBaseline';
import styles from './production.module.css';

const labels = {answer:'جواب',abstain:'امتناع',clarify:'طلب توضيح'} as const;

export function FaqRulePractice() {
  const [ready,setReady]=useState(false);
  const [question,setQuestion]=useState('');
  const [submitted,setSubmitted]=useState<string|null>(null);
  useEffect(()=>setReady(true),[]);
  const dirty=submitted!==null && question!==submitted;
  const canRun=ready && question.trim().length>0;
  const results=submitted===null?null:([
    {title:'القاعدة الأولى',reply:exactCourseFaq(submitted)},
    {title:'القاعدة بعد إضافة الصياغة',reply:aliasedCourseFaq(submitted)},
  ] as const);
  return <>
    <p>اكتب سؤالًا اصطناعيًا عن ورقة التدريب أعلاه، وتوقّع الجواب أولًا. التجربة محلية، بلا نموذج أو خدمة رسائل أو حفظ للمدخل؛ لا تكتب بيانات حقيقية. ما بنحكم على نص جديد تلقائيًا كناجح أو فاشل لأن معياره مش مسجّل.</p>
    {!ready && <p role="status">التجربة المباشرة تحتاج JavaScript. الأمثلة الثابتة أعلاه قابلة للقراءة بدونها.</p>}
    <form onSubmit={event=>{event.preventDefault();if(canRun)setSubmitted(question);}} className="mt-2 space-y-2">
      <label htmlFor="faq-rule-question" className="block font-bold">السؤال التدريبي</label>
      <textarea id="faq-rule-question" dir="auto" rows={2} maxLength={180} disabled={!ready} value={question}
        aria-describedby="faq-rule-input-help"
        className="block min-h-[44px] w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        onChange={event=>setQuestion(event.target.value)} />
      <p id="faq-rule-input-help" className="text-xs">حد أقصى 180 حرفًا. تشغيل القاعدة لا يرسل السؤال ولا يخزّنه. السؤال والنتيجة ما بيظهروا بطباعة الدرس؛ الأمثلة التدريبية الثابتة بتبقى.</p>
      <button type="button" disabled={!ready} className={styles.secondary} onClick={()=>setQuestion(FAQ_TRAINING_CASES[1].question)}>ضع صياغة السؤال Q2 في الحقل</button>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!canRun} className={styles.secondary}>شغّل القاعدتين</button>
        <button type="button" disabled={!ready || (!question && submitted===null)} className={styles.secondary} onClick={()=>{setQuestion('');setSubmitted(null);}}>امسح السؤال والنتيجة</button>
      </div>
    </form>
    {results && <div role="group" aria-label="نتيجة آخر تشغيل للقاعدتين" className="mt-3 min-w-0 space-y-2">
      <p role="status">{dirty?'عدّلت السؤال؛ النتائج أدناه للسؤال السابق، أعد التشغيل للمقارنة الجديدة.':'اكتمل تشغيل القاعدتين المحليتين.'}</p>
      <p className="[overflow-wrap:anywhere]"><strong>السؤال الذي شغّلته:</strong> {submitted}</p>
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        {results.map(({title,reply})=><div key={title} className="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm">
          <h4 className="font-bold">{title}</h4><p>{labels[reply.kind]}: {reply.text}</p>
        </div>)}
      </div>
      <p>نتيجة تشغيل القاعدة، مش حكم جودة آلي. قارنها بتوقعك ومصدر التعليمات.</p>
    </div>}
  </>;
}
