import type { TopicLearningContent } from '@/src/types/learning';
import { rubricEvidenceWorksheet } from './rubricEvidenceWorksheet';
import { STUDENT_PRINT_STYLE,escapePrintText,printBidiText,printWritingField } from './studentPrintLayout';

export const rubricPrintFilename=(slug:string)=>'rubric-evidence-'+slug+'-print.html';
export const rubricPrintPath=(slug:string)=>'course/topics/'+slug+'/'+rubricPrintFilename(slug);

const fields=[
  ['ما المتوقع حسب المعيار؟',1],
  ['الحالة الأولية أو الجزء الذي سأراجعه',1],
  ['ما راجعته أو اختبرته فعلاً (إن لم تُنفّذ، اكتب لم يُفحص)',1],
  ['ما شاهدته فعلاً (لا تعبّئه قبل الفحص)',2],
  ['مرجع الدليل الآمن ونسخته',1],
  ['الفرق أو السؤال غير المحسوم',1],
  ['حدود الدليل وما لم يُفحص',2],
  ['تقييمي الذاتي بعد الفحص (أتركه فارغًا إن لم أراجع الدليل)',1],
  ['الإجراء التالي أو سبب تعذّر الفحص',1],
] as const;

export function rubricPrintSheet(topic:{slug:string;title:string},content:TopicLearningContent|undefined){
  const source=rubricEvidenceWorksheet(topic,content);
  if(!source||!content)return null;
  const assessment=content.practicalAssessment;
  const outputs=new Map(assessment.outputs.map(output=>[output.id,output.description]));
  const total=assessment.criteria.length+1;
  const masthead=(n:number)=>`<header class="masthead"><span><bdi dir="ltr">Ai_agents</bdi> | سلاح العصر</span><span>دليل التقييم · <bdi dir="ltr">${n}/${total}</bdi></span></header>`;
  const identity=`<p class="note"><bdi dir="ltr">${escapePrintText(topic.slug)}</bdi> · إصدار الدرس <bdi dir="ltr">${content.contentVersion}</bdi> · التقييم <bdi dir="ltr">${escapePrintText(assessment.id)} / ${assessment.version}</bdi> · السلم <bdi dir="ltr">${escapePrintText(assessment.scale.id)} / ${assessment.scale.version}</bdi></p>`;
  const footer='<footer class="footer">ورقة فارغة من الدورة. التقييم الذاتي ليس تحققًا مستقلًا أو شهادة؛ لا تكتب أسرارًا أو بيانات مستخدمين.</footer>';
  const html=`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ورقة دليل التقييم | ${escapePrintText(topic.title)}</title>
${STUDENT_PRINT_STYLE}
<style>
  .criteria-id { font-size:.9em; }
  .scale { margin:.45em 0; padding-inline-start:1.15em; }
  .scale li { margin:.25em 0; }
  @media print {
    /* Preserve reading size and writing space; allow a long criterion to flow
       onto an extra page rather than clipping or scaling down the type. */
    .round { break-inside:auto; }
    .writing-line { min-block-size:8mm; }
    .scenario, .masthead { break-inside:avoid; }
  }
</style></head><body><main>
<div class="screen-help"><h1>ورقة دليل التقييم الذاتي للطباعة</h1><p>افتح قائمة الطباعة واختر A4. راجع المعاينة قبل الطباعة؛ اكتب بقلمك، أو استخدم ملف Markdown المنفصل للتحرير. هذه نسخة فارغة بلا سجل أو درجات شخصية، لا تحتاج شبكة ولا JavaScript.</p></div>
<section class="round" aria-labelledby="rubric-context">
${masthead(1)}
<h1 id="rubric-context">سياق المحاولة وسلّم التقييم</h1>
<h2>${printBidiText(topic.title)}</h2>
${identity}
<p>حدّد نطاق المراجعة ومصدر القاعدة قبل الفحص. احتفظ بمرجع آمن للدليل بدل نسخ ملف خاص؛ لا تسجل نتيجة قبل أن تختبرها.</p>
<dl>
${printWritingField('نسخة مشروعك أو معرّف الوثيقة',2)}
${printWritingField('بيئة المراجعة أو الاختبار وتاريخ المحاولة',2)}
${printWritingField('نطاق المراجعة ومصدر القاعدة المعتمدة',2)}
</dl>
<h2>مستويات التقييم الوصفية (بعد مراجعة الدليل)</h2>
<ul class="scale">${assessment.scale.levels.map(level=>`<li><strong>${printBidiText(level.label)}</strong> · ${printBidiText(level.description)}</li>`).join('')}</ul>
<p class="note">استخدم نفس النسخة والمعيار عند مقارنة المحاولات. إذا تغيّرت النسخة، احتفظ بالمحاولة السابقة. لا تفترض درجة ولا نجاح تنفيذ من تنزيل الورقة.</p>
${footer}
</section>
${assessment.criteria.map((criterion,index)=>`<section class="round" data-print-criterion="${index+1}" aria-labelledby="rubric-criterion-${index+1}">
${masthead(index+2)}
<h1>${printBidiText(topic.title)}</h1>
${identity}
<h2 id="rubric-criterion-${index+1}">المعيار ${index+1}: ${printBidiText(criterion.name)}</h2>
<p class="criteria-id">معرّف المعيار وإصداره: <bdi dir="ltr">${escapePrintText(criterion.id)} · ${criterion.version}</bdi></p>
<div class="scenario"><p><strong>المخرج المتوقع:</strong> ${printBidiText(outputs.get(criterion.outputId)!)}</p><p><strong>وصف المعيار:</strong> ${printBidiText(criterion.description)}</p><p class="question">سؤال الدليل: ${printBidiText(criterion.evidencePrompt)}</p></div>
<dl>${fields.map(([label,lines])=>printWritingField(label,lines)).join('')}</dl>
${footer}
</section>`).join('\n')}
</main></body></html>
`;
  return {filename:rubricPrintFilename(topic.slug),path:rubricPrintPath(topic.slug),topicSlug:topic.slug,contentVersion:source.contentVersion,assessmentVersion:source.assessmentVersion,criteria:source.criteria,scope:'blank-authored-rubric-print' as const,html};
}
