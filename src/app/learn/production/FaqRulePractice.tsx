'use client';

import { useEffect, useRef, useState } from 'react';
import { aliasedCourseFaq, exactCourseFaq, FAQ_TRAINING_CASES, FAQ_RECHECK_CASES, matchesFaqExpectation } from '@/src/data/productionFaqBaseline';
import styles from './production.module.css';

const labels = {answer:'جواب',abstain:'امتناع',clarify:'طلب توضيح'} as const;
const presetQuestions=[...FAQ_TRAINING_CASES,...FAQ_RECHECK_CASES] as const;
type QuestionId=(typeof presetQuestions)[number]['id'];

export function FaqRulePractice() {
  const [ready,setReady]=useState(false);
  const [presetId,setPresetId]=useState<QuestionId>('Q2');
  const inputRef=useRef<HTMLTextAreaElement>(null);
  const insertRef=useRef<HTMLButtonElement>(null);
  const keepRef=useRef<HTMLButtonElement>(null);
  const preset=presetQuestions.find(item=>item.id===presetId)!;
  const [question,setQuestion]=useState('');
  const [submitted,setSubmitted]=useState<string|null>(null);
  const [replacement,setReplacement]=useState<{id:QuestionId;previous:string}|null>(null);
  const [notice,setNotice]=useState('');
  useEffect(()=>setReady(true),[]);
  useEffect(()=>{if(replacement)keepRef.current?.focus();},[replacement]);
  const dirty=submitted!==null && question!==submitted;
  const canRun=ready && question.trim().length>0;
  const results=submitted===null?null:([
    {title:'القاعدة الأولى',reply:exactCourseFaq(submitted)},
    {title:'القاعدة بعد إضافة الصياغة',reply:aliasedCourseFaq(submitted)},
  ] as const);
  // An edited question may look similar but does not inherit the authored
  // acceptance criterion: only the exact submitted fixture is comparable.
  const knownCase=presetQuestions.find(item=>item.question===submitted);
  function dismissReplacement(message=''){
    setReplacement(null);
    setNotice(message);
  }
  function insertPreset(){
    if(!ready)return;
    if(question.trim() && question!==submitted && question!==preset.question){
      setNotice('');
      setReplacement({id:presetId,previous:question});
      return;
    }
    dismissReplacement();
    setQuestion(preset.question);
    inputRef.current?.focus();
  }
  function keepQuestion(){
    dismissReplacement();
    insertRef.current?.focus();
  }
  function replaceQuestion(){
    if(!replacement)return;
    // Never approve a replacement against a newer field or different preset.
    if(question!==replacement.previous || presetId!==replacement.id){
      dismissReplacement('تغيّر السؤال أو الاختيار؛ ما استبدلنا النص.');
      return;
    }
    setQuestion(preset.question);
    dismissReplacement('انحط السؤال الجاهز بالحقل؛ ما تشغّلت القاعدتان تلقائيًا.');
    inputRef.current?.focus();
  }
  function clearExercise(){
    setQuestion('');
    setSubmitted(null);
    dismissReplacement('انمسح السؤال ونتيجة التشغيل من التمرين فقط.');
    inputRef.current?.focus();
  }

  return <>
    <p>اكتب سؤالًا اصطناعيًا عن ورقة التدريب أعلاه، وتوقّع الجواب أولًا. التجربة محلية، بلا نموذج أو خدمة رسائل أو حفظ للمدخل؛ لا تكتب بيانات حقيقية. ما بنحكم على نص جديد تلقائيًا كناجح أو فاشل لأن معياره مش مسجّل.</p>
    {!ready && <p role="status">التجربة المباشرة تحتاج JavaScript. الأمثلة الثابتة أعلاه قابلة للقراءة بدونها.</p>}
    <form onSubmit={event=>{event.preventDefault();if(canRun){dismissReplacement();setSubmitted(question);}}} className="mt-2 space-y-2"
      onKeyDown={event=>{
        if(event.key==='Enter' && event.repeat && !event.nativeEvent.isComposing &&
            !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
            event.target instanceof HTMLElement && event.target.closest('button'))event.preventDefault();
      }}>
      <div className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
        <label htmlFor="faq-rule-preset" className="block font-bold">اختَر سؤالًا جاهزًا</label>
        <select id="faq-rule-preset" dir="ltr" disabled={!ready} value={presetId} aria-describedby="faq-rule-preset-preview faq-rule-preset-help"
          className="mt-1 block min-h-[44px] w-full max-w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          onChange={event=>{
            const found=presetQuestions.find(item=>item.id===event.target.value);
            if(found){
              setPresetId(found.id);
              dismissReplacement(replacement?'تغيّر الاختيار؛ ما استبدلنا السؤال.':'');
            }
          }}>
          {presetQuestions.map(item=><option key={item.id} value={item.id}>{item.id}</option>)}
        </select>
        <p id="faq-rule-preset-preview" className="mt-1 [overflow-wrap:anywhere]"><bdi dir="ltr">{preset.id}</bdi> · {preset.question}</p>
        <p id="faq-rule-preset-help" className="text-xs">اختيار السؤال بيعرض نصّه فقط. اضغط الزر لإدخاله بالحقل، وبعدها توقّع النتيجة وشغّل القاعدتين بنفسك. الأسئلة الستة أمثلة معروفة، مش تقييمًا أعمى.</p>
        <button ref={insertRef} type="button" disabled={!ready} className={styles.secondary}
          aria-expanded={!!replacement} aria-controls="faq-rule-replace-question"
          onClick={insertPreset}>ضع السؤال المختار في الحقل</button>
        <div id="faq-rule-replace-question" hidden={!replacement} role="group" aria-labelledby="faq-rule-replace-title"
          aria-describedby="faq-rule-replace-scope" className="mt-2 rounded-lg border border-current p-2 text-sm"
          onKeyDown={event=>{
            if(event.key==='Escape' && !event.nativeEvent.isComposing){
              event.preventDefault();
              keepQuestion();
            }
          }}>
          <p id="faq-rule-replace-title" className="font-bold">استبدال السؤال غير المشغّل؟</p>
          <p id="faq-rule-replace-scope">السؤال الموجود بالحقل ما تشغّل بهالصيغة. إذا استبدلته بالسؤال <bdi dir="ltr">{replacement?.id}</bdi>، رح يتغيّر النص بالحقل فقط. نتيجة التشغيل السابقة بتبقى، وما رح تشغّل القاعدتين تلقائيًا.</p>
          <div className="flex flex-wrap gap-2">
            <button ref={keepRef} type="button" className={styles.secondary} onClick={keepQuestion}>خلي سؤالي</button>
            <button type="button" className={styles.secondary} onClick={replaceQuestion}>استبدل بالسؤال الجاهز</button>
          </div>
        </div>
      </div>
      <label htmlFor="faq-rule-question" className="block font-bold">السؤال التدريبي</label>
      <textarea ref={inputRef} id="faq-rule-question" dir="auto" rows={2} maxLength={180} disabled={!ready} value={question}
        aria-describedby="faq-rule-input-help"
        className="block min-h-[44px] w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        onChange={event=>{
          setQuestion(event.target.value);
          dismissReplacement(replacement?'تغيّر نص السؤال؛ ما استبدلناه.':'');
        }} />
      <p id="faq-rule-input-help" className="text-xs">حد أقصى 180 حرفًا. تشغيل القاعدة لا يرسل السؤال ولا يخزّنه. السؤال والنتيجة ما بيظهروا بطباعة الدرس؛ الأمثلة التدريبية الثابتة بتبقى.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!canRun} className={styles.secondary}>شغّل القاعدتين</button>
        <button type="button" disabled={!ready || (!question && submitted===null)} className={styles.secondary} onClick={clearExercise}>امسح السؤال والنتيجة</button>
      </div>
      {ready && <p role="status" className="text-sm">{notice}</p>}
    </form>
    {results && <div role="group" aria-label="نتيجة آخر تشغيل للقاعدتين" className="mt-3 min-w-0 space-y-2">
      <p role="status">{dirty?'عدّلت السؤال؛ النتائج أدناه للسؤال السابق، أعد التشغيل للمقارنة الجديدة.':'اكتمل تشغيل القاعدتين المحليتين.'}</p>
      <p className="[overflow-wrap:anywhere]"><strong>السؤال الذي شغّلته:</strong> {submitted}</p>
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        {results.map(({title,reply})=><div key={title} className="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm">
          <h4 className="font-bold">{title}</h4><p>{labels[reply.kind]}: {reply.text}</p>
        </div>)}
      </div>
      {knownCase ? <details key={knownCase.id} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف معيار السؤال <bdi dir="ltr">{knownCase.id}</bdi> وقارن النتيجة</summary>
        <div className="space-y-2 border-t border-[var(--border-color)] py-2 text-sm">
          <p><strong>معيار الحالة من المصدر قبل التشغيل:</strong> {knownCase.expected}</p>
          <p>الفحص المحلي يقارن نوع الردّ، ويطابق النص حرفيًا للجواب المدعوم. راجع معنى الردّ بنفسك أيضًا. المعيار للسؤال الذي شغّلته فقط، وليس للنص الذي عدّلته بعده.</p>
          <dl className="grid gap-2 sm:grid-cols-2">
            {results.map(({title,reply})=><div key={title} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
              <dt className="font-bold">{title}</dt>
              <dd>{matchesFaqExpectation(knownCase,reply)?'طابق معيار التدريب':'لم يطابق معيار التدريب'}</dd>
            </div>)}
          </dl>
          <p>هذه مطابقة للقواعد المحلية مع معيار سؤال معروف، مش تقييمًا أعمى أو نتيجة لموديل أو لمشروعك.</p>
        </div>
      </details> : <p>ما في معيار مُعدّ مسبقًا لهذا النص بالضبط. سجّل توقعك وقارن الردّ مع ورقة المصدر؛ ما بنحسب حكم آلي لسؤال جديد.</p>}
      <p>النتيجة تخصّ تشغيل القاعدتين فقط؛ قارنها بتوقعك ومصدر التعليمات.</p>
    </div>}
  </>;
}
