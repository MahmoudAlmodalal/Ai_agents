import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePracticeExamples} from './frameworkPracticeExamples';
import {STANDALONE_NODE_LABS} from '../data/standaloneNodeLabs';
import {SUPPLEMENTAL_EXAMPLE_SOURCES} from '../data/supplementalExampleSources';

export const TYPESCRIPT_PRACTICE_ID='example-typescript-practice';
export const TYPESCRIPT_PRACTICE_TITLE='تجارب TypeScript لفحص الأنواع ونتائج التشغيل';
export const TYPESCRIPT_PRACTICE_LINK='افتح تجارب TypeScript الإضافية';
export const TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID='archive-typescript-practice-entry';
export const TYPESCRIPT_PRACTICE_SCOPE='اختَر سؤالًا عن التحقق من المدخلات والخرج، أو عقود الهوية والأنواع، أو اللقطات ودوال الاستدعاء. تحتاج هذه الأمثلة مترجم TypeScript (tsc) مثبتًا محليًا مع Node.js في مجلد تدريب مستقل؛ تم فحصها باستخدام TypeScript 5.9.3 وNode.js 24. اتبع أمر الترجمة وخيارات strict الموضحة داخل كل مثال، بما فيها الخيارات الإضافية للحقل الاختياري أو الوصول بالفهرس. افصل نتيجة المترجم عن نتائج تشغيل JavaScript؛ استخدم مجلد إخراج جديدًا وشغّل الناتج فقط إذا نجحت الترجمة، ولا تشغّل نسخة قديمة عند الفشل. ليست أمثلة Node.js وحده، ولا يكفي تنفيذ ملف TS دون فحص النوع. التثبيت الأول للأدوات يحتاج إنترنت إذا لم تكن متوفرة؛ الأمثلة نفسها لا تحتاج شبكة أو API. انسخ الكود من الشرح؛ لا تنزيل مستقل ولا زيادة في عدّاد المختبرات الأساسية. سجّل الإصدار والمخرجات الفعلية أو «لم يُنفّذ».';
const runtime='TypeScript 5.9 · tsc + Node.js 24';
const slug='typescript-types';
export const TYPESCRIPT_PRACTICE_CANDIDATES=[
  {slug,anchor:'ts-predicate-contract-proof',purpose:'boundary',filename:'type_predicate_lab.ts',runtime,question:'ماذا يحدث للدقة قبل Type Guard؟ وهل نجاح Type Guard بالترجمة يعني أن فحص القيم صحيح؟',limit:'strict مع 14 نص JSON و6 قيم مستقلة لفرع false؛ لا API أو عرض متصفح أو مصادقة.'},
  {slug,anchor:'ts-optional-patch-proof',purpose:'boundary',filename:'note_patch_lab.ts',runtime,question:'هل غياب الحقل مثل null أو نص فارغ؟',limit:'strict + exactOptionalPropertyTypes؛ 13 حالة استقبال و10 حالات قبل التسلسل؛ لا PATCH فعلي أو حفظ.'},
  {slug,anchor:'ts-object-projection-proof',purpose:'boundary',filename:'card_projection_lab.ts',runtime,question:'هل يزيل النوع الأضيق أو satisfies حقولًا من JSON؟',limit:'strict وفحص النص الناتج عن كائن اصطناعي؛ لا يثبت حماية بيانات وصلت للمتصفح.'},
  {slug,anchor:'ts-indexed-lookup-proof',purpose:'boundary',filename:'indexed_lookup_lab.ts',runtime,question:'هل يوجد سجل فعلًا لكل مفتاح نصي في Record؟',limit:'strict + noUncheckedIndexedAccess؛ فحص بحث محلي، لا صلاحيات أو API.'},
  {slug,anchor:'ts-status-map-proof',purpose:'identity',filename:'status_labels_lab.ts',runtime,question:'هل يغطي العرض حالات العقد الجديدة وهل القيمة الواردة معروفة؟',limit:'strict وفصل اكتمال الخريطة عن عضوية العقد عند مفتاح إضافي أو موروث؛ لا انتقال حالات حقيقي أو API.'},
  {slug,anchor:'ts-key-value-pair-proof',purpose:'identity',filename:'key_value_pair_lab.ts',runtime,question:'هل المفتاح والقيمة يحافظان على ارتباط النوع عندما يستنتج generic اتحادًا؟',limit:'strict، ثلاثة تشخيصات مترجم وتحقق JSON مستقل؛ معاينات محلية بلا HTTP أو حفظ أو صلاحيات.'},
  {slug,anchor:'ts-entity-id-proof',purpose:'identity',filename:'entity_id_lab.ts',runtime,question:'هل معرّف الطلب النصي يصلح للبحث عن المعدّة؟',limit:'strict وفحص معرّفات متصادمة ووسم JSON والعلاقة والمرجع الغائب؛ لا API أو تخزين أو صلاحيات.'},
  {slug,anchor:'ts-readonly-snapshot-proof',purpose:'state',filename:'readonly_snapshot_lab.ts',runtime,question:'هل readonly يمنع مرجع كتابة آخر ويحافظ على الكمية السابقة؟',limit:'strict وهوية الكائن وتجميد خصائص وفرق ReadonlyMap وMap المجمّدة ولقطة صفوف مستقلة؛ لا React أو API أو حفظ.'},
  {slug,anchor:'ts-state-union-proof',purpose:'state',filename:'state_union_lab.ts',runtime,question:'هل اكتمال switch بالـ never يثبت نوع حالة العرض الواصلة من JSON؟',limit:'strict، اتحاد محلي وثلاثة تشخيصات ومثال فرع جديد و15 حالة JSON؛ لا React أو HTTP أو حفظ أو صلاحيات.'},
  {slug,anchor:'ts-callback-parameter-proof',purpose:'state',filename:'callback_parameter_lab.ts',runtime,question:'هل callback الكاميرا يقبل كل أنواع المعدات تحت strict؟',limit:'strict وفرق معاملات method وخاصية الدالة، كائنان اصطناعيان وتشخيص مترجم وفحص تشغيل؛ لا JSON أو React أو API.'},
  {slug,anchor:'ts-async-callback-proof',purpose:'state',filename:'async_callback_lab.ts',runtime,question:'هل callback يرجع Promise ضمن void يعني انتظار الإكمال؟ وهل filter تنتظر نتيجة async؟',limit:'strict وتشخيص عقد Promise وبوابة وعود محلية؛ لا API أو قاعدة أو ذرية كتابة.'},
] as const;

export function typescriptPracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  const key=(item:{slug:string;anchor:string;filename:string})=>[item.slug,item.anchor,item.filename].join('#');
  const downloadable=new Set([...STANDALONE_NODE_LABS,...SUPPLEMENTAL_EXAMPLE_SOURCES].map(key));
  return resolvePracticeExamples(topics,TYPESCRIPT_PRACTICE_CANDIDATES.filter(candidate=>!downloadable.has(key(candidate))));
}
