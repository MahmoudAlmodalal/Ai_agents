import { scoreTaskClassification, TASK_CLASSIFICATION_CASES } from '@/src/data/aiClassificationExample';
import styles from './production.module.css';

const groups = [
  {ids:'M-01 · M-02', label:'مهمتان واضحتان في المصدر', a:'لا مهمة', b:'في مهمة'},
  {ids:'M-03 · M-04', label:'ملاحظتان لا تحتويان مهمة', a:'لا مهمة', b:'في مهمة'},
  {ids:'M-05 – M-20', label:'١٦ ملاحظة لا تحتوي مهمة', a:'لا مهمة', b:'لا مهمة'},
] as const;
const ratio = (value: {numerator:number;denominator:number}|null) => value
  ? <bdi dir="ltr">{value.numerator}/{value.denominator} = {Math.round(100*value.numerator/value.denominator)}%</bdi>
  : 'غير قابلة للحساب (المقام صفر)';

export function TaskClassificationExample(){
  const scores = (['decisionA','decisionB'] as const).map(key => scoreTaskClassification(
    TASK_CLASSIFICATION_CASES.map(({id,actual,[key]:suggested})=>({id,actual,suggested}))
  )!);
  return <>
    <p><strong>مثال حسابي افتراضي:</strong> قبل التقييم صنّفنا ٢٠ ملاحظة مستقلة بالمعرّف: اثنتان فيهما مهمة صريحة، و١٨ لا تحتوي أي مهمة. لكل ملاحظة قرار ثنائي صريح «في مهمة» أو «لا مهمة»، ولا يوجد رد مفقود أو حكم مجهول في هذه العينة. نفس النصوص والمعيار في الجولتين؛ لا استدعاء نموذج فعلي.</p>
    <ul aria-label="حالات التصنيف المفترضة" className="mt-2 grid gap-2">
      {groups.map(group=><li key={group.ids} className="min-w-0 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
        <bdi dir="ltr" className="font-mono">{group.ids}</bdi><p className="font-bold">{group.label}</p><p>أ: {group.a} · ب: {group.b}</p>
      </li>)}
    </ul>
    <p className="mt-2"><strong>توقّع:</strong> لو حكمت بالجودة حسب عدد التصنيفات الصحيحة فقط، هل تستطيع تمييز الجولتين؟ كم مهمة حقيقية فاتت، وكم ملاحظة بلا مهمة صنّفناها غلط؟</p>
    <details className={styles.releaseAnswer}>
      <summary>اكشف الفرق بين الدقّة والاسترجاع وصحة الاقتراحات</summary>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {scores.map((s,i)=><section key={i} className="min-w-0 rounded-xl border border-[var(--border-color)] p-3" aria-labelledby={'task-classification-result-'+i}>
          <h3 id={'task-classification-result-'+i} className="font-black">الجولة {i===0?'أ':'ب'}</h3>
          <dl className="mt-2 space-y-2 text-sm leading-7">
            <div><dt>مهمة اكتشفها (TP)</dt><dd>{s.tp}</dd></div>
            <div><dt>ملاحظة بلا مهمة رفضها صح (TN)</dt><dd>{s.tn}</dd></div>
            <div><dt>اقتراح خاطئ لملاحظة بلا مهمة (FP)</dt><dd>{s.fp}</dd></div>
            <div><dt>مهمة ما اكتشفها (FN)</dt><dd>{s.fn}</dd></div>
            <div><dt>الدقّة الإجمالية (Accuracy)</dt><dd>{ratio(s.accuracy)}</dd></div>
            <div><dt>صحة التصنيفات الإيجابية (Precision)</dt><dd>{ratio(s.precision)}</dd></div>
            <div><dt>استرجاع المهام الحقيقية (Recall)</dt><dd>{ratio(s.recall)}</dd></div>
          </dl>
        </section>)}
      </div>
      <p>الدقّة الإجمالية متساوية: ٩٠٪. الجولة أ فوّتت المهمتين أصلًا ولم تقترح أي مهمة؛ Precision هنا غير قابلة للحساب، مش ١٠٠٪ ولا صفرًا. الجولة ب اكتشفت المهمتين (Recall = 100%) لكن اقترحت مهمتين غير مدعومتين أيضًا (Precision = 50%).</p>
      <p>قبل التقييم حدّد أيهما أشد أثرًا في مشروعك: اقتراح مهمة غير موجودة أو تفويت مهمة. اتفق على شروط القبول لكل نوع خطأ، ولا تعتمد الجولة ب تلقائيًا بسبب ارتفاع الاسترجاع. حتى التصنيف الصحيح لا يثبت عنوان المهمة أو موعدها، ولا يجيز حفظها قبل تأكيد الطالب.</p>
      <p>إذا تعذّر فتح المصدر أو لم يصل رد، لا تحسب الحالة «لا مهمة». سجّل عدد الحالات ذات المرجع والقرار المؤكّدين من إجمالي المجموعة، وما بقي غير محسوم، واحسب النسب للحالات المحكّمة فقط مع وسمها كذلك. لا تعمّم نتيجة فئة نادرة من مهمتين على كل المستخدمين. لم يُشغّل نموذج أو تُختبر رحلة الحفظ.</p>
    </details>
  </>;
}
