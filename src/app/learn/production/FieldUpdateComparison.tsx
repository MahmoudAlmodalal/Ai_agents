'use client';

import { useEffect, useRef, useState } from 'react';
import { FIELD_UPDATE_FIXTURE, FIELD_UPDATE_REQUESTS, runFieldUpdateExample, type FieldUpdateMode } from '@/src/lib/fieldUpdateTraining';
import styles from './production.module.css';

function Pair({ record }: { record: { id: string; title: string; dueDate: string } }) {
  return <dl className="grid gap-1 text-sm">
    <div><dt className="inline font-bold">المعرّف: </dt><dd className="inline"><bdi dir="ltr">{record.id}</bdi></dd></div>
    <div><dt className="inline font-bold">العنوان: </dt><dd className="inline">{record.title}</dd></div>
    <div><dt className="inline font-bold">الموعد: </dt><dd className="inline">{record.dueDate}</dd></div>
  </dl>;
}

export function FieldUpdateComparison() {
  const [ready, setReady] = useState(false);
  const firstControl = useRef<HTMLButtonElement>(null);
  const [result, setResult] = useState<ReturnType<typeof runFieldUpdateExample> | null>(null);
  useEffect(() => setReady(true), []);

  const modes: { mode: FieldUpdateMode; label: string; name: string; explanation: string }[] = [
    { mode: 'replace', label: 'استبدال سجل كامل قديم', name: 'جرّب استبدال السجل القديم', explanation: 'نفترض عقدًا يقبل كل الحقول المرسلة من النسخة القديمة بدون فحص الإصدار.' },
    { mode: 'patch', label: 'تعديل الموعد المحدّد فقط', name: 'جرّب تعديل الموعد فقط', explanation: 'نفترض عقدًا يغيّر الحقل المرسل فقط، بعد اكتمال تعديل العنوان.' },
  ];

  return <div className="space-y-3">
    <p><strong>حالة تدريبية:</strong> فتح تبويبان نفس الواجب <bdi dir="ltr"><code>{FIELD_UPDATE_FIXTURE.id}</code></bdi> وكان العنوان «{FIELD_UPDATE_FIXTURE.title}» والموعد {FIELD_UPDATE_FIXTURE.dueDate}. تبويب A غيّر العنوان إلى «{FIELD_UPDATE_REQUESTS.first.title}» واكتمل تعديل العنوان. تبويب B لسه معه الاستمارة القديمة وبدّه يغيّر الموعد إلى {FIELD_UPDATE_REQUESTS.patch.dueDate} فقط.</p>
    <p><strong>توقّع قبل التشغيل:</strong> في الحالتين الموعد الجديد صحيح. لكن هل ظلّ العنوان الجديد موجودًا؟ قارن الحقلين، مش آخر حقل بس.</p>
    <div className={styles.traceCases} role="group" aria-label="العقدان التدريبيان">
      {modes.map(option => <div key={option.mode} className="min-w-0">
        <h4 className="font-bold">{option.label}</h4>
        <p>{option.explanation}</p>
        <p className="text-xs">الحقول التي يرسلها B:</p>
        <pre dir="ltr" className="rounded-lg border border-[var(--border-color)] p-2 text-xs whitespace-pre-wrap [overflow-wrap:anywhere]"><code>{JSON.stringify(FIELD_UPDATE_REQUESTS[option.mode], null, 2)}</code></pre>
        {ready && <button type="button" ref={option.mode === 'replace' ? firstControl : undefined} onClick={() => setResult(runFieldUpdateExample(option.mode))}
          className={`${styles.secondary} mt-2 w-full`}>{option.name}</button>}
      </div>)}
    </div>
    {ready && <div className="rounded-xl border border-[var(--border-color)] p-3">
      <p role="status" className="font-bold text-sm">
        {result ? result.titlePreserved ? 'محاكاة محلية: الموعد تغيّر، والعنوان الجديد بقي.' : 'محاكاة محلية: الموعد تغيّر، لكن العنوان رجع للقديم.' : 'لم تبدأ المحاكاة المحلية بعد.'}
      </p>
      {result && <div className={styles.traceCases}>
        <div><h4 className="font-bold">القيم بعد A</h4><Pair record={result.afterA} /></div>
        <div><h4 className="font-bold">القيم المقروءة محليًا بعد B</h4><Pair record={result.afterB} /></div>
      </div>}
      {result && <button type="button" className={styles.secondary} onClick={() => { setResult(null); firstControl.current?.focus(); }}>صفّر المقارنة المحلية</button>}
    </div>}
    {!ready && <p className="text-sm">تقدر تقارن المعطيات والتوقعات المكتوبة أدناه بدون JavaScript.</p>}
    <details className={styles.releaseAnswer}>
      <summary>راجع التوقّعات المكتوبة بدون تشغيل</summary>
      <div className={styles.traceCases}>
        <div><h4 className="font-bold">الاستبدال الكامل من النموذج القديم</h4><Pair record={runFieldUpdateExample('replace').afterB} /><p>الموعد طابق المطلوب، والعنوان الجديد ضاع. شرط الحفاظ على العنوان فشل في نموذج هذا العقد.</p></div>
        <div><h4 className="font-bold">تعديل الموعد فقط</h4><Pair record={runFieldUpdateExample('patch').afterB} /><p>العنوان والموعد يطابقان المتوقع في هذا التتابع المحدّد.</p></div>
      </div>
    </details>
    <p><strong>حدود المثال:</strong> كل تشغيل يبدأ من نفس بيانات التدريب ويحسب القيم بالذاكرة فقط. لا طلب API ولا قاعدة بيانات ولا حفظ فعلي. إذا عقد مشروعك يقارن إصدار السجل كاملًا، ممكن يرفض التعديل الثاني أصلًا حتى لو كان لحقل مختلف؛ لا تلغي التحقّق من الإصدار عشان تمرّر المثال. حفظ حقل واحد بهذا الترتيب ما بيثبت سلامة الكتابة المتزامنة أو حلّ تعارض حقل واحد. اتفقوا على العقد وافحصوه ببيئة اختبار معزولة.</p>
    <p><strong>في مشروعك:</strong> سجّل الإصدار، معرّف نفس السجل، الحقول المرسلة من كل تبويب وترتيب اكتمال الطلبين، واقرأ القيمتين بعد كل حفظ. اختبر الحالة نفسها لما يُعدّل الحقل نفسه أو تتداخل الكتابات؛ هاي فحوص منفصلة. اكتب «لم يُنفّذ» لو ما شغّلتها.</p>
  </div>;
}
