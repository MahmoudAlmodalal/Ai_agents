import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePracticeExamples} from './frameworkPracticeExamples';
import {STANDALONE_NODE_LABS} from '../data/standaloneNodeLabs';
import {SUPPLEMENTAL_EXAMPLE_SOURCES} from '../data/supplementalExampleSources';

export const NODE_PRACTICE_ID='example-node-practice';
export const NODE_PRACTICE_TITLE='تجارب Node.js إضافية للقراءة والاختبار';
export const NODE_PRACTICE_LINK='افتح تجارب Node.js الإضافية';
export const NODE_PRACTICE_SCOPE='اختَر السؤال والبيئة المكتوبة على بطاقته: الأمثلة المكتوب عليها دون حزم إضافية تستخدم Node.js وحده؛ أمثلة Playwright تحتاج الحزمة ومتصفح Chromium متوافقًا في مجلد تدريب مستقل (التثبيت الأول يحتاج إنترنت). بعض الأمثلة تشغّل خادم HTTP محليًا مؤقتًا فقط، وبعضها يفحص بيانات أو DOM اصطناعيًا بلا شبكة. انسخ الكود من الشرح واتبع تعليماته؛ لا ملفات تنزيل مستقلة لهذه الأمثلة ولا زيادة في عدّاد المختبرات الأساسية. لا تثبت النتائج API أو قاعدة بيانات أو تحميلًا حيًا لمشروعك. سجّل المخرجات المرصودة أو «لم يُنفّذ».';

export const NODE_PRACTICE_CANDIDATES=[
  {slug:'react-components-state',anchor:'react-sort-snapshot-proof',purpose:'node-only',filename:'sort_snapshot_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل ترتيب العرض المشتق يغيّر ترتيب المصدر المشترك؟',limit:'مصفوفات محلية ومقارنة عددية وتعادل؛ لا React render أو API أو قاعدة بيانات.'},
  {slug:'react-components-state',anchor:'react-listener-cleanup-proof',purpose:'node-only',filename:'listener_cleanup_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل إزالة المستمع بدالة جديدة تنظّف الاشتراك القديم؟',limit:'EventTarget اصطناعي؛ لا React lifecycle أو شبكة أو متصفح فعلي.'},
  {slug:'nextjs-app-router',anchor:'next-query-filter-proof',purpose:'node-only',filename:'route_filter_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل قراءة أول معامل تكفي عند تكرار الفلتر في الرابط؟',limit:'قيم URL محلية وعقد فلتر اصطناعي؛ لا Next.js routes أو API أو تاريخ متصفح.'},
  {slug:'nextjs-app-router',anchor:'next-query-encoding-proof',purpose:'node-only',filename:'query_encoding_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل يرجع نص البحث العربي والرموز مثل + و% كما أُدخلت؟',limit:'قيم URL محلية وترميز وفك مرة واحدة؛ لا Next.js router أو API أو نتائج بحث.'},
  {slug:'google-ai-studio',anchor:'mock-generation-completion-proof',purpose:'node-only',filename:'generation_completion_lab.mjs',runtime:'Node.js 24 · built-in',question:'هل JSON صالح يعني أن محاولة النموذج انتهت وصار جاهزًا للمراجعة؟',limit:'حالات اكتمال مصطنعة ونصوص محلية؛ لا مزود أو API أو استيراد أو حفظ.'},
  {slug:'google-ai-studio',anchor:'mock-stream-utf8-proof',purpose:'node-only',filename:'stream_utf8_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل يظل JSON صالحًا لو تلف حرف عربي أثناء فك القطع؟',limit:'بايتات UTF-8 اصطناعية وفك ترميز صارم؛ لا مزود أو نقل فعلي أو استيراد أو حفظ.'},
  {slug:'mcp-protocol',anchor:'mcp-display-consistency-proof',purpose:'node-only',filename:'tool_display_review_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل تطابق ملخص الأداة والبيانات يثبت صحة نطاق القراءة؟',limit:'سجل مضيف اصطناعي وصيغة ملخص ثابتة ومرجع محلي؛ لا MCP أو نموذج أو شبكة أو كتابة.'},
  {slug:'backend-architecture-api-contracts',anchor:'api-json-nonfinite-patch-proof',purpose:'node-only',filename:'json_nonfinite_patch_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل العدد غير المنتهي يتحول إلى مسح غير مقصود في JSON؟',limit:'معاينة JSON وقرار محلي؛ لا HTTP أو كتابة أو قاعدة بيانات.'},
  {slug:'backend-architecture-api-contracts',anchor:'api-json-id-precision-proof',purpose:'node-only',filename:'json_id_precision_lab.mjs',runtime:'Node.js 24 · built-in',question:'هل معرّفان مختلفان في JSON يصيران نفس الرقم بعد التحليل؟',limit:'دون حزم إضافية؛ JSON وخريطة محلية، لا API أو قاعدة بيانات فعلية.'},
  {slug:'frontend-backend-integration',anchor:'integration-response-contract-proof',purpose:'node-only',filename:'response_contract_lab.mjs',runtime:'Node.js 24 · HTTP loopback',question:'هل رد 200 يحمل المعرّف نفسه والكمية الصحيحة؟',limit:'دون حزم إضافية؛ 19 حالة قراءة HTTP محلية، لا API المشروع أو CORS.'},
  {slug:'frontend-backend-integration',anchor:'integration-response-body-proof',purpose:'node-only',filename:'response_body_lab.mjs',runtime:'Node.js 24 · HTTP loopback',question:'هل وصول 200 يكفي إذا فشل استلام جسم الرد؟',limit:'أربع قراءات GET محلية، فرق الترويسات والجسم وJSON والعقد؛ لا API مشروع أو CORS أو حفظ.'},
  {slug:'frontend-backend-integration',anchor:'api-read-revalidation-proof',purpose:'node-only',filename:'read_revalidation_lab.mjs',runtime:'Node.js 22+ · HTTP loopback',question:'هل 304 بلا جسم يعني قائمة فارغة؟ وهل نفس ETag يجيز استعمال بيانات مسار آخر؟',limit:'دون حزم إضافية؛ تسع قراءات لمسارين عامين وتمثيلات بالذاكرة، لا مخبأ متصفح أو كتابة.'},
  {slug:'frontend-backend-integration',anchor:'api-accepted-job-proof',purpose:'node-only',filename:'accepted_job_lab.mjs',runtime:'Node.js 22+ · HTTP loopback',question:'هل 202 Accepted تعني اكتمال المهمة أو جاهزية تنزيل الملف؟',limit:'ثلاث مهام ذاكرة وست قراءات HTTP محلية؛ لا طابور أو ملف أو عامل أو صلاحيات فعلية.'},
  {slug:'frontend-backend-integration',anchor:'api-rate-retry-proof',purpose:'node-only',filename:'rate_retry_lab.mjs',runtime:'Node.js 22+ · HTTP loopback',question:'هل يتسع وقت المحاولة القادمة بعد 429 ضمن الميزانية المحددة؟',limit:'دون حزم إضافية؛ ردود HTTP محلية وزمن افتراضي، لا انتظار أو حصة أو تكلفة فعلية.'},
  {slug:'frontend-backend-integration',anchor:'integration-parallel-read-proof',purpose:'node-only',filename:'parallel_read_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل رفض Promise.all يعني أن القراءات الأخرى أُلغيت؟',limit:'وعود قراءات اصطناعية وحسم مضبوط؛ لا HTTP أو واجهة أو كتابة أو إلغاء فعلي.'},
  {slug:'frontend-backend-integration',anchor:'integration-session-switch-proof',purpose:'node-only',filename:'session_switch_lab.mjs',runtime:'Node.js 22+ · built-in',question:'هل رد متأخر من جلسة منتهية يغيّر بيانات الحساب الحالي؟',limit:'دون حزم إضافية؛ حالة ووعود اصطناعية في الذاكرة، لا مصادقة أو HTTP أو متصفح فعلي.'},
  {slug:'full-stack-journey-testing',anchor:'test-async-boundary-proof',purpose:'node-only',filename:'async_test_boundary_lab.mjs',runtime:'Node.js 24 · node:test',question:'هل ظل الاختبار ناجحًا لأنه انتهى قبل التأكيد غير المتزامن؟',limit:'دون حزم إضافية؛ أربع عمليات Node بوعد يدوي، لا متصفح أو API أو CI.'},
  {slug:'full-stack-journey-testing',anchor:'test-mock-evidence-proof',purpose:'playwright',filename:'mock_evidence_lab.mjs',runtime:'Node.js 24 · Playwright + Chromium',question:'نفس رسالة Saved، هل وصل الطلب إلى الخادم وهل حُفظ السجل؟',limit:'متصفح وخادم HTTP تدريبيان محليان بذاكرة فقط؛ لا ORM أو قاعدة بيانات دائمة.'},
  {slug:'full-stack-journey-testing',anchor:'test-empty-loop-proof',purpose:'playwright',filename:'empty_loop_lab.mjs',runtime:'Node.js 24 · Playwright + Chromium',question:'هل مرّ الاختبار لأن الحلقة لم تفحص أي صف؟',limit:'ست صفحات DOM ثابتة؛ لا اختبار انتظار تحميل حي أو API أو قاعدة بيانات.'},
] as const;

export function nodePracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  const key=(item:{slug:string;anchor:string;filename:string})=>[item.slug,item.anchor,item.filename].join('#');
  const downloadable=new Set([...STANDALONE_NODE_LABS,...SUPPLEMENTAL_EXAMPLE_SOURCES].map(key));
  return resolvePracticeExamples(topics,NODE_PRACTICE_CANDIDATES.filter(candidate=>!downloadable.has(key(candidate))));
}
