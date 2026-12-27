// The authored synthetic UTF-8 inputs shared by Lecture 18's live downloads
// and extracted archives. Keep CRLF/LF explicit; never normalize their bytes.
const folder='resources/production-data';
export const PRODUCTION_CSV_GUIDE_PATH=folder+'/csv-comparison.html';
export const PRODUCTION_CSV_SAMPLE_PREFIX='release-csv-sample-';
export const productionCsvSampleAnchor=(filename:string)=>PRODUCTION_CSV_SAMPLE_PREFIX+filename.replace(/\.csv$/,'');
export const PRODUCTION_CSV_GUIDE_TITLE='عينات بيانات CSV للمحاضرة 18';
const original='assignment_id,title\r\n00017,واجب المختبر\r\n17,واجب القراءة\r\n';

function sample(filename:string,title:string,contents:string) {
  return {lesson:18,filename,title,path:folder+'/'+filename,contents,scope:'synthetic-csv-input' as const};
}

export const PRODUCTION_CSV_ID_SAMPLE=sample('assignment-id-sample.csv','عينة المعرّفات الأصلية (CRLF)',original);
export const PRODUCTION_CSV_LF_SAMPLE=sample('assignment-id-lf-sample.csv','عينة نفس المعرّفات (LF)',original.replaceAll('\r\n','\n'));
export const PRODUCTION_CSV_MULTILINE_SAMPLE=sample('assignment-multiline-sample.csv','عينة الملاحظة متعددة الأسطر',
  'assignment_id,note\r\nHW-21,"راجع المسودة, ثم أكمل\r\nالفقرة الثانية"\r\nHW-22,تمت المراجعة\r\n');
export const PRODUCTION_CSV_SAMPLES=[PRODUCTION_CSV_ID_SAMPLE,PRODUCTION_CSV_LF_SAMPLE,PRODUCTION_CSV_MULTILINE_SAMPLE] as const;
export const PRODUCTION_CSV_SAMPLE_RESOURCES=PRODUCTION_CSV_SAMPLES.map(({contents:_contents,...resource})=>resource);

// An independent hypothetical release case, not an extra downloadable sample
// and not a recorded execution of the course's three CSV inputs.
export const PRODUCTION_CSV_NULL_RELEASE_CASE={
  title:'رجع نفس عدد السجلات، هل رجع نفس معنى الملاحظات؟',
  context:'حالة افتراضية مستقلة: عقد تبادل الملاحظات يشترط استعادة المجهول والنص الفارغ والنص الحرفي NULL بقيم وأنواع مختلفة. في مصدر الاختبار ثلاثة معرّفات نصية مختلفة، لا ثلاث نسخ عن سجل واحد.',
  steps:[
    {title:'المصدر قبل التصدير',body:'N-01 ملاحظة مجهولة (None)، وN-02 نص فارغ مقصود، وN-03 النص الحرفي NULL. سجّل القيمة ونوعها لكل معرّف؛ الصف الغائب ليس حالة مجهولة.'},
    {title:'الحالة أ: الفرق ضاع في الملف',body:'الملف الأصلي يحتوي خانتين فارغتين للمعرّفين الأول والثاني، وليست فيه طريقة معتمدة للتمييز بينهما. عدد السجلات يطابق المصدر، لكن عقد التصدير خالف الشرط. لا تخمّن أي خانة كانت مجهولة عند الاستيراد.'},
    {title:'الحالة ب: الملف صحيح، والاستيراد لا',body:'في عقد بديل موثّق، حقل note_present يميّز 0 للمجهول و1 للنص المعلوم. الملف المقروء يطابق القيم الثلاث، لكن قراءة السجلات بعد الاستيراد في المثال تُرجع المعرّف الثاني مجهولًا بدل النص الفارغ. فحص الملف نجح وشرط الاستعادة فشل، حتى مع بقاء العدد والمعرّفات.'},
    {title:'قرار الإصدار',body:'إذا كان الحفاظ على المعنى شرطًا للإصدار، أوقف المسار المخالف. راجع التوافق مع مستهلكي الشكل القديم قبل اعتماد شكل جديد. لا تستنتج سبب الخلل من النتيجة وحدها.'},
  ] as const,
  evidence:'في بيئة اختبار معزولة، وثّق العقد والنسخة والمعرّفات والقيم من المصدر قبل التصدير، ثم اقرأ الملف الأصلي بالقارئ المطلوب، واستورد نسخة اختبار إن كان الاستيراد ضمن العقد، واقرأ السجل من جديد. سجّل نتيجة كل مرحلة على حدة أو «لم يُفحص». هذه حالات افتراضية وليست تشغيلًا لملف مشروع أو برنامج جداول أو قاعدة بيانات؛ مختبر Python المستقل يعمل في الذاكرة.',
} as const;
