import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';

export const PYTHON_DATA_PRACTICE_ID='example-python-data-practice';
export const PYTHON_DATA_PRACTICE_TITLE='تجارب Python لعقود البيانات والإعداد';
export const PYTHON_DATA_PRACTICE_LINK='افتح تجارب Python لعقود البيانات';
export const PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID='archive-python-data-practice-entry';
export const PYTHON_DATA_PRACTICE_SCOPE='اختَر سؤالًا عن الأعداد والنصوص وCSV، أو فحص الدفعة والإعداد وعقد الطلب قبل الربط. هذه أمثلة كاملة موجودة في شرح الأساسيات وعقود API: تعمل على بيانات اصطناعية في الذاكرة بمكتبات Python القياسية فقط، دون قاعدة أو إطار عمل أو قراءة ملفات مشروعك أو اتصال HTTP. أمثلة CSV لا تفتح برنامج جداول ولا تختبر تفسير الصيغ فيه، وتجربة الإعداد لا تقرأ متغيرات جهازك. انسخ الكود لملف تدريبي جديد، وشغّله يدويًا دون -O حسب البيئة المكتوبة على البطاقة؛ مختبر assert يشغّل عمليتي Python عادية ومحسّنة بنفسه. لا يوجد ملف تنزيل مستقل لهذه الأمثلة ولا زيادة في عدّاد المختبرات الأساسية. سجّل ما رصدته أو «لم يُنفّذ»؛ نجاح عينة تدريبية لا يثبت صحة بيانات أو حماية تطبيقك.';
const runtime='Python 3.11+ · standard library';
export const PYTHON_DATA_PRACTICE_CANDIDATES=[
  {slug:'python-backend-foundation',anchor:'python-decimal-policy-proof',purpose:'values',filename:'decimal_policy_lab.py',runtime,question:'لماذا يختلف المجموع عند التقريب قبل الجمع أو بعده؟',limit:'Decimal وعقد نصي ودقة محددة في الذاكرة؛ ليست سياسة تسعير أو مبالغ مشروعك.'},
  {slug:'python-backend-foundation',anchor:'python-unicode-search-proof',purpose:'values',filename:'unicode_search_lab.py',runtime,question:'لماذا قد يبدو اسمان عربيان متطابقين لكن البحث لا يطابقهما؟',limit:'تمثيلان Unicode وتطبيع NFC على أسماء اصطناعية؛ لا بحث قاعدة بيانات أو تطبيع المعرّفات.'},
  {slug:'python-backend-foundation',anchor:'python-csv-roundtrip-proof',purpose:'csv',filename:'csv_roundtrip_lab.py',runtime,question:'هل كل سطر في CSV يعادل سجلًا، وهل بقي المعرّف كما هو؟',limit:'بايتات UTF-8 في الذاكرة مع فواصل وأسطر داخل حقل؛ لا ملفات إنتاج أو استيراد قاعدة.'},
  {slug:'python-backend-foundation',anchor:'python-csv-literal-cells-proof',purpose:'csv',filename:'csv_literal_cells_lab.py',runtime,question:'هل اقتباس جميع حقول CSV يضمن أن برنامج الجداول يعاملها كنص؟',limit:'يقارن النص المستعاد بقارئ Python فقط؛ لا تشغيل صيغ أو تطبيق جداول فعلي.'},
  {slug:'python-backend-foundation',anchor:'python-csv-null-contract-proof',purpose:'csv',filename:'csv_null_contract_lab.py',runtime,question:'كيف نفرّق بين القيمة المجهولة والنص الفارغ بعد CSV؟',limit:'حقل حالة في عقد تدريبي وبايتات ذاكرة؛ لا SQL NULL أو بيانات مصدر فعلي.'},
  {slug:'python-backend-foundation',anchor:'python-iterator-validation-proof',purpose:'runtime',filename:'iterator_validation_lab.py',runtime:'Python 3 · standard library',question:'هل نجاح all() على مولّد يضمن وجود الصفوف نفسها للخطوة التالية؟',limit:'لقطة محدودة من صفوف ثابتة الشكل؛ فحص كمية وعدد فقط بلا كتابة أو API.'},
  {slug:'python-backend-foundation',anchor:'python-mutable-default-proof',purpose:'runtime',filename:'mutable_default_lab.py',runtime,question:'هل مسودتان مختلفتان قد تشتركان في القائمة الافتراضية نفسها؟',limit:'قواميس وقوائم نصية اصطناعية في الذاكرة؛ لا عزل حسابات أو تصريح وصول أو حفظ فعلي.'},
  {slug:'python-backend-foundation',anchor:'python-assert-optimization-proof',purpose:'runtime',filename:'assert_optimization_lab.py',runtime,question:'هل يبقى رفض المدخل الخاطئ عند تشغيل Python مع -O؟',limit:'عمليتا Python محليتان بنفس خمس قيم اصطناعية؛ لا HTTP أو صلاحيات أو قاعدة بيانات.'},
  {slug:'python-backend-foundation',anchor:'python-runtime-mode-proof',purpose:'runtime',filename:'runtime_mode_lab.py',runtime,question:'هل النص False يوقف DEBUG؟ وماذا لو كان وضع التشغيل غير معروف؟',limit:'تسع خرائط نصية اصطناعية؛ لا قراءة .env أو متغيرات الجهاز أو تشغيل خادم.'},
  {slug:'backend-architecture-api-contracts',anchor:'api-request-contract-proof',purpose:'api',filename:'request_contract_lab.py',runtime,question:'هل جسم JSON سليم يعني أن الطالب مخوّل بإرسال كل حقوله؟',limit:'12 حالة لعقد مدخلات افتراضي ومعاينة، لا طلب HTTP أو إذن أو حفظ حقيقي.'},
  {slug:'backend-architecture-api-contracts',anchor:'api-list-duplicate-proof',purpose:'api',filename:'list_contract_lab.py',runtime,question:'هل تحويل قائمة JSON إلى قاموس يخفي تكرار المعرّف؟',limit:'فحص عناصر اصطناعية قبل الكتابة؛ لا اختبار API أو تفرد في قاعدة فعلية.'},
  {slug:'backend-architecture-api-contracts',anchor:'api-batch-result-proof',purpose:'api',filename:'batch_result_lab.py',runtime,question:'هل نتيجة الدفعة تطابق كل معرّف سطر رغم اختلاف ترتيب الرد؟',limit:'ردود اصطناعية لمطابقة الدفعة والسطور والكمية والملخص؛ لا إثبات HTTP أو حفظ أو إعادة محاولة.'},
  {slug:'backend-architecture-api-contracts',anchor:'api-file-byte-contract-proof',purpose:'api',filename:'file_contract_lab.py',runtime,question:'هل اسم الملف أو عدد محارفه يثبت صيغته وحجمه بالبايت؟',limit:'BytesIO وJSON اصطناعيان؛ لا فتح مسار مستخدم أو رفع ملف حقيقي.'},
] as const;
export function pythonDataPracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  return resolvePythonCopyOnlyPracticeExamples(topics,PYTHON_DATA_PRACTICE_CANDIDATES);
}
