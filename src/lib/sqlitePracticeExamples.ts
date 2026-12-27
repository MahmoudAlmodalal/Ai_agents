import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePracticeExamples} from './frameworkPracticeExamples';
import {LOCAL_LABS} from '../data/localLabs';
import {STANDALONE_PYTHON_LABS} from '../data/standalonePythonLabs';
import {STANDALONE_FRAMEWORK_LABS} from '../data/standaloneFrameworkLabs';
import {SUPPLEMENTAL_EXAMPLE_SOURCES} from '../data/supplementalExampleSources';

export const SQLITE_PRACTICE_ID='example-sqlite-practice';
export const SQLITE_PRACTICE_TITLE='تجارب Python وSQLite إضافية';
export const SQLITE_PRACTICE_LINK='افتح تجارب Python وSQLite الإضافية';
export const SQLITE_PRACTICE_ARCHIVE_ENTRY_ID='archive-sqlite-practice-entry';
export const SQLITE_PRACTICE_SCOPE='اختَر سؤالًا عن قيود العلاقات أو سلامة الكتابة أو صحة التقارير. هذه أمثلة كاملة للنسخ من الشرح تستخدم Python ومكتبة sqlite3 القياسية فقط؛ لا تحتاج Django أو FastAPI أو خادم PostgreSQL. افحص إصدار Python حسب البطاقة ووجود sqlite3. أغلب التجارب تعمل في الذاكرة، ومثالا التخصيص وسجل الإرسال ينشئان ملفات تدريبية في مجلد مؤقت مستقل ويزيلانه بعد الإغلاق. لا تمرّر مسار قاعدة مشروعك. انسخ الكود لملف تدريبي جديد وشغّله يدويًا دون -O، ثم سجّل المخرجات المرصودة أو «لم يُنفّذ». لا يوجد ملف تنزيل مستقل لهذه الأمثلة ولا زيادة في عدّاد المختبرات الأساسية. النتائج لا تثبت تزامنًا أو ترحيل PostgreSQL أو API مشروعك.';
const memory='Python 3.11+ · SQLite :memory:';
export const SQLITE_PRACTICE_CANDIDATES=[
  {slug:'relational-erd-design',anchor:'erd-one-to-one-proof',filename:'receipt_cardinality_lab.py',runtime:memory,question:'هل وجود المفتاح الأجنبي يكفي لعلاقة واحد إلى واحد؟',limit:'قارن تعددية الإيصالات والمرجع الغائب في جداول اصطناعية؛ لا اعتماد لعلاقة مشروعك.'},
  {slug:'relational-erd-design',anchor:'erd-optional-pair-proof',filename:'optional_pair_lab.py',runtime:memory,question:'هل المرجع المركب يمنع وجود نصف الزوج عندما يكون اختياريًا؟',limit:'ثلاث قواعد بالذاكرة؛ مقارنة المرجع المركب وCHECK والإلزام، دون بيانات فعلية.'},
  {slug:'relational-erd-design',anchor:'erd-partial-unique-proof',filename:'active_assignment_lab.py',runtime:memory,question:'كيف تمنع تعيينين نشطين مع إبقاء السجلات المغلقة؟',limit:'قيود وفهرس مشروط على صفوف اصطناعية؛ لا سياسة مخزون معتمدة أو اختبار تزامن.'},
  {slug:'services-selectors',anchor:'services-conditional-stock-proof',filename:'conditional_stock.py',runtime:'Python 3.11 / 3.12 · SQLite temporary files',question:'هل يكفي رصيد نهائي صفر لإثبات عدم تخصيص آخر وحدة مرتين؟',limit:'قاعدتان مؤقتتان وتسلسل قراءتين ثم كتابتين؛ لا كتابات متزامنة أو قفل صفوف PostgreSQL.'},
  {slug:'services-selectors',anchor:'services-outbox-retry-proof',filename:'outbox_lab.py',runtime:'Python 3.11+ · SQLite temporary files',question:'هل محاولتا إرسال لنفس الحدث تنتجان أثرين بعد ضياع التأكيد؟',limit:'ملفا SQLite مؤقتان، إعادة فتح للتأكد من الأثر؛ لا إرسال شبكة أو توقف نظام تشغيل فعلي.'},
  {slug:'services-selectors',anchor:'services-seed-conflict-proof',filename:'seed_conflict_lab.py',runtime:memory,question:'هل غياب خطأ Seed يعني أن كل صف جديد أو مطابق؟',limit:'معاملة لكل صف وقراءة القيم الدقيقة؛ لا تعبئة قاعدة المشروع أو تنفيذ دفعة ذرية أو أقفال.'},
  {slug:'database-performance-engineering',anchor:'db-join-aggregate-proof',filename:'join_aggregate_lab.py',runtime:memory,question:'هل JOIN واحد يضاعف الأعداد والكميات عند ربط علاقتين؟',limit:'ثلاث جداول وعينات معلومة؛ قارن التجميع والصفوف، لا قياس سرعة حقيقي.'},
  {slug:'database-performance-engineering',anchor:'db-null-exclusion-proof',filename:'null_exclusion_lab.py',runtime:memory,question:'لماذا قد يرجع NOT IN قائمة فارغة عند وجود مرجع NULL؟',limit:'قواعد تدريب جديدة لكل حالة؛ يقارن الاستبعاد ومعرّفات النتيجة، لا سياسة توفر فعلية.'},
  {slug:'database-performance-engineering',anchor:'db-left-join-filter-proof',filename:'outer_join_lab.py',runtime:memory,question:'لماذا تختفي الصفوف بلا طلب مطابق رغم LEFT JOIN؟',limit:'ست قراءات لصفوف اصطناعية وأعداد حسب المعرّف؛ لا اختبار PostgreSQL أو سرعة.'},
  {slug:'database-performance-engineering',anchor:'db-literal-like-proof',filename:'literal_search_lab.py',runtime:memory,question:'هل تمرير كلمة البحث كمعامل يجعل % و_ أحرفًا حرفية؟',limit:'بحث LIKE وهروب الرموز في بيانات محلية؛ لا API أو لغة بحث مشروعك.'},
] as const;

export function sqlitePracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  const key=(entry:{slug:string;anchor:string})=>entry.slug+'#'+entry.anchor;
  // Optional copy-only examples may later be promoted. Keep any canonical
  // lab or separate source out of this directory even before file rendering.
  const excluded=new Set([...LOCAL_LABS,...STANDALONE_PYTHON_LABS,...STANDALONE_FRAMEWORK_LABS,...SUPPLEMENTAL_EXAMPLE_SOURCES].map(key));
  return resolvePracticeExamples(topics,SQLITE_PRACTICE_CANDIDATES.filter(candidate=>!excluded.has(key(candidate))));
}
