import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';

export const SQLITE_PRACTICE_ID='example-sqlite-practice';
export const SQLITE_PRACTICE_TITLE='تجارب Python وSQLite إضافية';
export const SQLITE_PRACTICE_LINK='افتح تجارب Python وSQLite الإضافية';
export const SQLITE_PRACTICE_ARCHIVE_ENTRY_ID='archive-sqlite-practice-entry';
export const SQLITE_PRACTICE_SCOPE='اختَر سؤالًا عن قيود العلاقات أو سلامة الكتابة أو صحة التقارير. هذه أمثلة كاملة للنسخ من الشرح تستخدم Python ومكتبة sqlite3 القياسية فقط؛ لا تحتاج Django أو FastAPI أو خادم PostgreSQL. افحص إصدار Python حسب البطاقة ووجود sqlite3. أغلب التجارب تعمل في الذاكرة، وأمثلة التخصيص وسجل الإرسال والتزام مفتاح العملية تنشئ ملفات تدريبية في مجلد مؤقت مستقل وتزيلها بعد الإغلاق. لا تمرّر مسار قاعدة مشروعك. انسخ الكود لملف تدريبي جديد وشغّله يدويًا دون -O، ثم سجّل المخرجات المرصودة أو «لم يُنفّذ». لا يوجد ملف تنزيل مستقل لهذه الأمثلة ولا زيادة في عدّاد المختبرات الأساسية. النتائج لا تثبت تزامنًا أو ترحيل PostgreSQL أو API مشروعك.';
const memory='Python 3.11+ · SQLite :memory:';
export const SQLITE_PRACTICE_CANDIDATES=[
  {slug:'relational-erd-design',anchor:'erd-one-to-one-proof',purpose:'relations',filename:'receipt_cardinality_lab.py',runtime:memory,question:'هل وجود المفتاح الأجنبي يكفي لعلاقة واحد إلى واحد؟',limit:'قارن تعددية الإيصالات والمرجع الغائب في جداول اصطناعية؛ لا اعتماد لعلاقة مشروعك.'},
  {slug:'relational-erd-design',anchor:'erd-optional-pair-proof',purpose:'relations',filename:'optional_pair_lab.py',runtime:memory,question:'هل المرجع المركب يمنع وجود نصف الزوج عندما يكون اختياريًا؟',limit:'ثلاث قواعد بالذاكرة؛ مقارنة المرجع المركب وCHECK والإلزام، دون بيانات فعلية.'},
  {slug:'relational-erd-design',anchor:'erd-partial-unique-proof',purpose:'relations',filename:'active_assignment_lab.py',runtime:memory,question:'كيف تمنع تعيينين نشطين مع إبقاء السجلات المغلقة؟',limit:'قيود وفهرس مشروط على صفوف اصطناعية؛ لا سياسة مخزون معتمدة أو اختبار تزامن.'},
  {slug:'services-selectors',anchor:'services-conditional-stock-proof',purpose:'write',filename:'conditional_stock.py',runtime:'Python 3.11 / 3.12 · SQLite temporary files',question:'هل يكفي رصيد نهائي صفر لإثبات عدم تخصيص آخر وحدة مرتين؟',limit:'قاعدتان مؤقتتان وتسلسل قراءتين ثم كتابتين؛ لا كتابات متزامنة أو قفل صفوف PostgreSQL.'},
  {slug:'services-selectors',anchor:'services-outbox-retry-proof',purpose:'write',filename:'outbox_lab.py',runtime:'Python 3.11+ · SQLite temporary files',question:'هل محاولتا إرسال لنفس الحدث تنتجان أثرين بعد ضياع التأكيد؟',limit:'ملفا SQLite مؤقتان، إعادة فتح للتأكد من الأثر؛ لا إرسال شبكة أو توقف نظام تشغيل فعلي.'},
  {slug:'services-selectors',anchor:'services-seed-conflict-proof',purpose:'write',filename:'seed_conflict_lab.py',runtime:memory,question:'هل غياب خطأ Seed يعني أن كل صف جديد أو مطابق؟',limit:'معاملة لكل صف وقراءة القيم الدقيقة؛ لا تعبئة قاعدة المشروع أو تنفيذ دفعة ذرية أو أقفال.'},
  {slug:'services-selectors',anchor:'services-batch-atomicity-proof',purpose:'write',filename:'batch_atomicity_lab.py',runtime:'Python 3.11 / 3.12 · SQLite :memory:',question:'بعد فشل صف وسط دفعة، هل تراجع الباقي أم التزم جزء منها؟',limit:'ثلاث قواعد ذاكرة بحدود SQL صريحة؛ تراجع أو قبول صفوف مستقل، لا استيراد فعلي أو تزامن.'},
  {slug:'services-selectors',anchor:'services-replay-atomicity-proof',purpose:'write',filename:'replay_atomicity_lab.py',runtime:'Python 3.11+ · SQLite temporary files',question:'هل التزام الطلب قبل مفتاح التكرار ينتج طلبًا ثانيًا عند إعادة المحاولة؟',limit:'ملفا SQLite مؤقتان وإعادة فتح وحقن فشل، لا HTTP أو توقف نظام أو تزامن.'},
  {slug:'services-selectors',anchor:'services-read-failure-proof',purpose:'report',filename:'selector_read_failure_lab.py',runtime:memory,question:'هل قائمة فارغة تعني نجاح القراءة أم أن الاستثناء اختفى؟',limit:'قاعدتا SQLite بالذاكرة واتصال مغلق وخطأ تحويل مصطنع؛ لا HTTP أو قاعدة مشروع أو صلاحية.'},
  {slug:'database-performance-engineering',anchor:'db-join-aggregate-proof',purpose:'report',filename:'join_aggregate_lab.py',runtime:memory,question:'هل JOIN واحد يضاعف الأعداد والكميات عند ربط علاقتين؟',limit:'ثلاث جداول وعينات معلومة؛ قارن التجميع والصفوف، لا قياس سرعة حقيقي.'},
  {slug:'database-performance-engineering',anchor:'db-weighted-mean-proof',purpose:'report',filename:'weighted_mean_lab.py',runtime:memory,question:'هل متوسط متوسطات المجموعات يساوي المتوسط المعلوم لكل الصفوف؟',limit:'10 مواضع قياس اصطناعية، مقارنة المقام والقسمة والتغطية؛ لا قياس سرعة أو PostgreSQL.'},
  {slug:'database-performance-engineering',anchor:'db-null-exclusion-proof',purpose:'report',filename:'null_exclusion_lab.py',runtime:memory,question:'لماذا قد يرجع NOT IN قائمة فارغة عند وجود مرجع NULL؟',limit:'قواعد تدريب جديدة لكل حالة؛ يقارن الاستبعاد ومعرّفات النتيجة، لا سياسة توفر فعلية.'},
  {slug:'database-performance-engineering',anchor:'db-left-join-filter-proof',purpose:'report',filename:'outer_join_lab.py',runtime:memory,question:'لماذا تختفي الصفوف بلا طلب مطابق رغم LEFT JOIN؟',limit:'ست قراءات لصفوف اصطناعية وأعداد حسب المعرّف؛ لا اختبار PostgreSQL أو سرعة.'},
  {slug:'database-performance-engineering',anchor:'db-literal-like-proof',purpose:'report',filename:'literal_search_lab.py',runtime:memory,question:'هل تمرير كلمة البحث كمعامل يجعل % و_ أحرفًا حرفية؟',limit:'بحث LIKE وهروب الرموز في بيانات محلية؛ لا API أو لغة بحث مشروعك.'},
  {slug:'database-performance-engineering',anchor:'db-latest-reading-proof',purpose:'report',filename:'latest_reading_lab.py',runtime:'Python 3.11+ · SQLite ≥3.25 :memory:',question:'هل آخر معرّف أو أكبر وقت يحددان أحدث حالة لكل معدّة؟',limit:'قراءات اصطناعية وتعادل وتأخر وحد عمر وCSV بالذاكرة؛ لا رصد فعلي أو واجهة أو توفر أو أداء.'},
  {slug:'database-performance-engineering',anchor:'db-order-contract-proof',purpose:'report',filename:'order_contract_lab.py',runtime:memory,question:'هل يتغير أول صفين من نفس البيانات عند تعادل الترتيب؟',limit:'خمس صفوف ثابتة ومسارا فهرسة في SQLite بالذاكرة؛ لا أداء أو PostgreSQL أو API.'},
] as const;

export function sqlitePracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  return resolvePythonCopyOnlyPracticeExamples(topics,SQLITE_PRACTICE_CANDIDATES);
}
