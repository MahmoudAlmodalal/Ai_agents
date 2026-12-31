import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePracticeExamples} from './frameworkPracticeExamples';

export const POSTGRES_PRACTICE_ID='example-postgres-practice';
export const POSTGRES_PRACTICE_TITLE='تجارب PostgreSQL المضمّنة';
export const POSTGRES_PRACTICE_LINK='افتح تجارب PostgreSQL المضمّنة';
export const POSTGRES_PRACTICE_SCOPE='هذه تجارب اختيارية على محرك PostgreSQL عبر PGlite في الذاكرة؛ ليست SQLite ولا خادم PostgreSQL خارجيًا. تحتاج Node.js 24 وnpm في مجلد تدريب مستقل، وPGlite 0.6.4 (التثبيت الأول يحتاج إنترنت). بعد تجهيز الاعتمادية شغّل كل مثال يدويًا حسب شرحه؛ مثالا تداخل الموارد وتصنيف تعارض الخدمة يفعّلان امتداد btree_gist المضمّن. لا يوجد ملف تنزيل مستقل لهذه الأمثلة ولا حزم npm مرفقة؛ انسخ الكود. النتائج لا تثبت ترحيل مشروع أو تزامنًا أو نشرًا.';
export const POSTGRES_PRACTICE_CANDIDATES=[
  {slug:'relational-erd-design',anchor:'erd-postgres-overlap-proof',filename:'postgres_resource_overlap_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4 + btree_gist',question:'هل قيد تداخل المشرف والمحطة معًا يمنع تعارض أحد الموردين؟',limit:'إدخالات وتعديلات متسلسلة في الذاكرة مع btree_gist؛ لا تزامن أو API أو ترحيل خارجي.'},
  {slug:'relational-erd-design',anchor:'erd-postgres-null-unique-proof',filename:'postgres_unique_null_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل التفرد يمنع مرجعًا مجهولًا ثانيًا داخل نفس الفريق؟',limit:'يقارن ثلاث سياسات لغياب القيمة؛ بيانات اصطناعية لا قواعد مشروع معتمدة.'},
  {slug:'postgresql-database-setup',anchor:'postgres-schema-resolution-proof',filename:'postgres_schema_resolution_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل اسم القاعدة والدور يكفيان لمعرفة الجدول الذي قرأته؟',limit:'اتصال واحد في الذاكرة؛ فحص المخطط والمسار وSET LOCAL، لا pool أو صلاحيات أو خادم خارجي.'},
  {slug:'postgresql-database-setup',anchor:'postgres-normalized-unique-proof',filename:'postgres_normalized_unique_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل نجاح التفرد على النص الخام يخفي تعارضًا بعد التطبيع داخل الفريق؟',limit:'فهرس تعبير مركب وبيانات ASCII في الذاكرة؛ لا ترحيل مشروع أو تزامن أو collation لغوي.'},
  {slug:'postgresql-database-setup',anchor:'postgres-active-unique-proof',filename:'postgres_active_unique_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل يمكن منع عضوية نشطة ثانية مع الاحتفاظ بالسجلات المؤرشفة؟',limit:'فهرس فريد جزئي وعمليات متسلسلة في الذاكرة؛ لا صلاحيات أو سجل تدقيق أو تزامن أو ترحيل خارجي.'},
  {slug:'postgresql-database-setup',anchor:'postgres-not-valid-proof',filename:'postgres_not_valid_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل إضافة CHECK تعني أن السجلات القديمة أصبحت صالحة؟',limit:'حالتا قيد عدم السالب وإلزام القيمة، تحديث حقل آخر، وقراءة الصفوف في الذاكرة؛ لا يثبت ترحيل PostgreSQL خارجي.'},
  {slug:'services-selectors',anchor:'postgres-deferred-fk-proof',filename:'postgres_deferred_fk_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل إدخال سجل يعني نجاح COMMIT، وهل التقاط خطأ يكفي لاستمرار المعاملة؟',limit:'يفصل التحقق الفوري والمؤجل والالتزام والتراجع لنقطة حفظ؛ اتصال واحد في الذاكرة لا تزامن أو أقفال.'},
  {slug:'services-selectors',anchor:'postgres-conflict-mapping-proof',filename:'postgres_conflict_mapping_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4 + btree_gist',question:'هل كل رمز تعارض في التخزين يتحول إلى رد المورد غير متاح؟',limit:'معاملة واحدة لكل محاولة وكائنات رد؛ لا HTTP أو تفويض أو تزامن أو إشعار خارجي.'},
  {slug:'services-selectors',anchor:'postgres-revision-upsert-proof',filename:'postgres_revision_upsert_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل UPSERT المشروط يحمي أحدث لقطة، وماذا يحدث عند تكرار مفتاح داخل دفعة؟',limit:'لقطات وإصدارات اصطناعية متسلسلة بمفتاح مركب؛ رفض دفعة مكررة ثم دفعة ناجحة لا تطبق كل الصفوف. لا تزامن أو HTTP أو خادم خارجي.'},
  {slug:'database-performance-engineering',anchor:'db-postgres-running-total-proof',filename:'postgres_running_total_lab.mjs',runtime:'Node.js 24 · PGlite 0.6.4',question:'هل المجموع التراكمي عند التعادل أو فلترة الفترة يطابق المجموع بعد كل حدث منذ البداية؟',limit:'خمسة أحداث اصطناعية وحركة سابقة متأخرة، إطار لكل معدّة ومقارنة فترة العرض والحساب؛ لا استعادة تاريخية، لا رصيد فعلي أو أداء أو خادم خارجي.'},
] as const;
export function postgresPracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  return resolvePracticeExamples(topics,POSTGRES_PRACTICE_CANDIDATES);
}
