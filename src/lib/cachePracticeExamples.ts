import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';

export const CACHE_PRACTICE_ID='example-cache-practice';
export const CACHE_PRACTICE_TITLE='تجارب Cache والصلاحيات بمحاكاة محلية';
export const CACHE_PRACTICE_LINK='افتح تجارب Cache الإضافية';
export const CACHE_PRACTICE_ARCHIVE_ENTRY_ID='archive-cache-practice-entry';
export const CACHE_PRACTICE_SCOPE='هاي أمثلة Python 3.11+ بالمكتبة القياسية فقط، لا تحتاج تثبيت Redis أو تشغيل قاعدة أو خادم. بعضها محاكاة متسلسلة في الذاكرة أو بساعة اصطناعية، ومثال القراءات المشتركة يشغّل مهام asyncio داخل عملية واحدة. اختَر السؤال ثم انسخ المصدر الكامل إلى ملف تدريب مستقل وشغّله دون -O. كل أمثلة هذه المجموعة ترفض البدء إذا كانت تأكيدات Python معطّلة باستخدام -O أو PYTHONOPTIMIZE؛ عند ظهور Checks not run سجّل «لم يُنفّذ». لا تعتبر المحاكاة إثباتًا لأداء Redis أو اتساقه أو صلاحيات مشروعك أو تنسيق عمليات موزعة؛ اختبر تلك الأمور بشكل مستقل إذا قررت اعتماد الخدمة. لا تنقل إعدادات وهمية إلى مشروع فعلي، ولا تمسح مفاتيح Redis حقيقية. هذه الأمثلة للنسخ من الشرح، لا تنزيل مستقل ولا زيادة في عدّاد المختبرات الأساسية. سجّل المخرجات الفعلية أو «لم يُنفّذ».';
const memory='Python 3.11+ · in-memory fixture';
const slug='redis-optional-infrastructure';
export const CACHE_PRACTICE_CANDIDATES=[
  {slug,anchor:'cache-late-refill-proof',filename:'cache_late_fill_lab.py',runtime:memory,question:'هل يمكن لقراءة قديمة أن تملأ المفتاح بعد إبطاله؟',limit:'ترتيب خطوات مضبوط يدويًا؛ لا threads أو Redis أو تزامن أو زمن فعلي.'},
  {slug,anchor:'cache-shared-miss-proof',filename:'cache_shared_miss_lab.py',runtime:'Python 3.11+ · asyncio',question:'كم قراءة مصدر تنفذ عند ثلاث قراءات لمفتاح غائب؟',limit:'مهام asyncio فعلية؛ إلغاء منتظر وإلغاء الجميع مع استمرار المهمة، وفشل مفتاح مستقل، ومهلة منتظر مقابل مهلة المصدر؛ لا تنسيق موزع أو قياس زمن.'},
  {slug,anchor:'cache-confirmed-absence-proof',filename:'negative_cache_lab.py',runtime:'Python 3.11+ · simulated clock',question:'هل غياب المفتاح أو فشل المصدر أو انتهاء الغياب يعني أن العنصر غير موجود؟',limit:'ساعة وقواميس اصطناعية وعدّ قراءات المصدر؛ لا Redis أو فشل شبكة حقيقي.'},
  {slug,anchor:'cache-filter-key-proof',filename:'cache_filter_key_lab.py',runtime:memory,question:'هل نفس رابط القائمة يعيد نفس النتيجة مع فلتر مختلف؟',limit:'كتالوج ثابت وقراءات مصطنعة؛ لا أداء أو صلاحيات أو API.'},
  {slug,anchor:'cache-schema-version-proof',filename:'cache_schema_version_lab.py',runtime:memory,question:'هل يبقى رد Cache صالحًا عند تغيّر عقد البيانات؟',limit:'قيم JSON محلية وإصداران؛ لا Redis أو نشر أو اختبار تزامن فعلي.'},
  {slug:'auth-permissions',anchor:'auth-cache-scope-proof',filename:'protected_cache_demo.py',runtime:memory,question:'هل مفتاح لكل حساب يكفي بعد سحب إذن المستخدم؟',limit:'هويتان ونتائج اصطناعية؛ لا مصادقة أو تفويض أو Redis فعلي.'},
] as const;

export function cachePracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  return resolvePythonCopyOnlyPracticeExamples(topics,CACHE_PRACTICE_CANDIDATES);
}
