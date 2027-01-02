import type {ExampleDirectoryTopic,ExampleDirectoryEntry} from './exampleDirectory';
import {resolvePracticeExamples} from './frameworkPracticeExamples';
import {STANDALONE_BROWSER_LABS} from '../data/standaloneBrowserLabs';

export const BROWSER_PRACTICE_ID='example-browser-practice';
export const BROWSER_PRACTICE_TITLE='تجارب إضافية لفحص الواجهة في المتصفح';
export const BROWSER_PRACTICE_LINK='افتح تجارب الواجهة الإضافية';
export const BROWSER_PRACTICE_SCOPE='اختَر سؤالًا من مشروعك. هاي أمثلة HTML كاملة للنسخ من الشرح، لا ملفات تنزيل مستقلة ولا زيادة في عدّاد المختبرات الأساسية. احفظ الكود في ملف تدريبي جديد وافتحه محليًا؛ بعض الأمثلة تحتاج JavaScript وبعضها HTML/CSS فقط. لا تحتاج Node.js أو خادمًا. سجّل إصدار المتصفح والحالة والمخرجات الفعلية أو «لم يُنفّذ». لا تثبت هذه النماذج عمل API أو الصلاحيات أو الحفظ أو توافق قارئ الشاشة في مشروعك.';
export const BROWSER_PRACTICE_CANDIDATES=[
  {slug:'ui-ux-roles-navigation',anchor:'role-panel-visibility-proof',purpose:'access',filename:'nav_panel_visibility_lab.html',runtime:'HTML + JS',question:'هل إزالة العنصر من شجرة إمكانية الوصول تمنع التركيز عليه؟',limit:'افحص التركيز والنقر وشجرة إمكانية الوصول؛ ليست مصادقة أو اختبار قارئ شاشة فعلي.'},
  {slug:'ux-blueprint',anchor:'ux-error-summary-proof',purpose:'access',filename:'error_summary_lab.html',runtime:'HTML + JS',question:'هل يمكن الوصول إلى الحقل الخاطئ وإصلاحه من الكيبورد؟',limit:'رسائل وتركيز في نموذج محلي؛ لا يثبت رفض طلب عند الخادم.'},
  {slug:'ux-blueprint',anchor:'ux-form-snapshot-proof',purpose:'forms',filename:'form_snapshot.html',runtime:'HTML + JS',question:'هل قفل الحقول أو إعادتها للقيم الافتراضية يغيّر اللقطة التي تقرؤها؟',limit:'لقطات DOM محلية وقفل fieldset مع استثناء legend وحقل خارجي مرتبط، وإبطال المعاينة عند reset وتغيير الافتراضي؛ لا إرسال أو حفظ.'},
  {slug:'ux-blueprint',anchor:'ux-form-multivalue-proof',purpose:'forms',filename:'form_multivalue.html',runtime:'HTML + JS',question:'هل FormData يحتفظ بالخيارين؟ وهل الغياب يساوي قائمة فارغة؟',limit:'خيارات نصية محددة في نموذج محلي؛ لا تعميم على كل حقول الطلب.'},
  {slug:'ux-blueprint',anchor:'ux-form-button-type-proof',purpose:'forms',filename:'form_button_type.html',runtime:'HTML + JS',question:'هل الضغط على المعاينة أو Enter يطلق حدث إرسال؟',limit:'عداد أحداث محلية مع منع الإرسال، لا حفظ حقيقي.'},
  {slug:'ux-blueprint',anchor:'ux-form-submitter-proof',purpose:'forms',filename:'form_submitter_lab.html',runtime:'HTML + JS',question:'هل FormData يحتفظ بإجراء حفظ المسودة أو إرسال الطلب؟',limit:'حدث submit وبيانات نموذج محلي، Enter وغياب الزر وformnovalidate للمسودة وحدها؛ لا API أو حفظ أو صلاحيات.'},
  {slug:'ux-blueprint',anchor:'ux-number-input-proof',purpose:'forms',filename:'number_input_lab.html',runtime:'HTML + JS',question:'هل الفراغ في حقل number يعني صفرًا معلومًا؟',limit:'فحص value وvalueAsNumber وvalidity محليًا في المتصفح؛ لا API أو حفظ أو قيد خادم.'},
  {slug:'stitch-reference-screen',anchor:'reference-image-fit-proof',purpose:'layout',filename:'reference_image_fit_lab.html',runtime:'HTML + CSS',question:'هل إطاران بنفس المقاس يعرضان الصورة نفسها بلا قص أو تمدد؟',limit:'صورة SVG اصطناعية؛ لا تشغيل Stitch أو اعتماد تصميم.'},
  {slug:'design-system-rules',anchor:'design-text-resize-proof',purpose:'layout',filename:'design_text_resize_lab.html',runtime:'HTML + CSS',question:'هل تبقى رسالة الخطأ كاملة عند مضاعفة حجم النص؟',limit:'مضاعفة مضبوطة 16 إلى 32 بكسل؛ ليست زوم المتصفح أو اجتياز WCAG.'},
  {slug:'interactive-prototype',anchor:'prototype-disabled-action-proof',purpose:'access',filename:'prototype_disabled_lab.html',runtime:'HTML + JS',question:'هل الزر الذي يبدو معطّلًا يمنع النقر وEnter وSpace؟',limit:'أزرار وعداد محلي؛ لا يثبت أن الخادم يمنع الإجراء.'},
  {slug:'stitch-mcp-integration',anchor:'stitch-screenshot-scale-proof',purpose:'layout',filename:'stitch_screenshot_scale_lab.html',runtime:'HTML + CSS',question:'هل لقطتان بعرض 780 بكسل تعنيان نفس عرض CSS؟',limit:'قياس لقطة جهاز من متصفح محلي؛ لا تصدير Stitch أو اعتماد توكن.'},
  {slug:'design-md-spec',anchor:'design-token-alias-proof',purpose:'layout',filename:'token_alias_lab.html',runtime:'HTML + JS',question:'هل قيمة الرمز الدلالي صحيحة عند غياب المرجع أو وجود دورة؟',limit:'قيم CSS المحسوبة لعينة واحدة؛ لا يثبت نظام تصميم كاملًا.'},
  {slug:'design-md-spec',anchor:'design-box-model-proof',purpose:'layout',filename:'design_box_model_lab.html',runtime:'HTML + CSS',question:'هل عرض 240px أو 100% يشمل الحشو والحد؟',limit:'قياس صندوق CSS اصطناعي؛ لا اعتماد لمقاسات المشروع أو اختبار تكبير النص.'},
  {slug:'tailwind-css-responsive',anchor:'tailwind-intrinsic-width-proof',purpose:'layout',filename:'intrinsic_width_lab.html',runtime:'HTML + CSS',question:'هل البطاقة الطويلة تنكمش أم يخرج النص خارج الشاشة؟',limit:'افحص عرض 320 و1280 بكسل؛ لا يثبت كل صفحات المشروع.'},
  {slug:'tailwind-css-responsive',anchor:'tailwind-container-query-proof',purpose:'layout',filename:'container_query_lab.html',runtime:'HTML + CSS',question:'هل عرض متصفح واسع يكفي لبطاقة داخل عمود ضيق؟',limit:'قياس CSS Media وContainer Queries؛ لا بناء Tailwind أو توافق كل المتصفحات.'},
  {slug:'tailwind-css-responsive',anchor:'tailwind-motion-feedback-proof',purpose:'access',filename:'motion_feedback_lab.html',runtime:'HTML + CSS',question:'هل تظل رسالة النتيجة مرئية عند تقليل الحركة؟',limit:'فحص تفضيل الحركة وopacity في عينة ثابتة؛ لا حفظ حقيقي أو إعلان قارئ شاشة أو بناء Tailwind.'},
  {slug:'tailwind-css-responsive',anchor:'tailwind-pointer-overlay-proof',purpose:'access',filename:'pointer_overlay_lab.html',runtime:'HTML + JS',question:'هل الزر الظاهر يستقبل النقر رغم الزخرفة؟ وهل إطفاء المؤشر أو aria-disabled يعطّله؟',limit:'عدادات محلية وإصابة المؤشر والكيبورد وتعطيل الإجراء؛ لا حفظ أو API أو لمس حقيقي أو بناء Tailwind.'},
  {slug:'nextjs-app-router',anchor:'next-filter-history-proof',purpose:'forms',filename:'filter_history_lab.html',runtime:'HTML + JS',question:'هل يعيد الرجوع والتحديث الفلتر والصفحة والسجل معًا؟',limit:'روابط HTML أصلية وسجلات ثابتة وتاريخ متصفح محلي؛ لا Next Link أو API أو حفظ.'},
  {slug:'ui-ux-pro-max-review',anchor:'ux-focus-obscured-proof',purpose:'access',filename:'ux_focus_obscured_lab.html',runtime:'HTML + CSS',question:'هل ترى الرابط المركّز بعد انتقال داخلي بجانب رأس ثابت؟',limit:'قياس تداخل الرأس والتركيز في عينة واحدة؛ لا اختبار قارئ شاشة أو امتثال كامل.'},
  {slug:'ui-ux-pro-max-review',anchor:'ux-label-in-name-proof',purpose:'access',filename:'ux_label_in_name_lab.html',runtime:'HTML + CSS',question:'هل يتضمن اسم الوصول نص التسمية المرئية؟',limit:'قياس اسم ووصف الوصول والكيبورد؛ لا تشغيل Voice Control أو قارئ شاشة أو امتثال كامل.'},
  {slug:'frontend-incremental-implementation',anchor:'frontend-visible-selection-proof',purpose:'forms',filename:'visible_selection.html',runtime:'HTML + JS',question:'هل الاختيار الجماعي يقصد كل المحدد أم المرئي فقط؟',limit:'معاينة نطاق بمعرّفات اصطناعية؛ لا تنفيذ إجراء جماعي.'},
  {slug:'frontend-incremental-implementation',anchor:'frontend-draft-snapshot-proof',purpose:'forms',filename:'draft_snapshot_lab.html',runtime:'HTML + JS',question:'أي نسخة يؤكد رد النجاح إذا تغيّرت المسودة أثناء الانتظار؟',limit:'لقطة طلب وحالة ذاكرة اصطناعية؛ لا API أو حفظ دائم.'},
  {slug:'frontend-incremental-implementation',anchor:'frontend-scoped-validation-proof',purpose:'forms',filename:'scoped_validation_lab.html',runtime:'HTML + JS',question:'هل يظل رمز المعدّة مفحوصًا لو تغيّر المخزن ثم عاد كما كان؟',limit:'ردود يدوية وسياق محلي ورقم مراجعة؛ لا API أو صلاحية أو حفظ أو قارئ شاشة فعلي.'},
  {slug:'frontend-incremental-implementation',anchor:'frontend-reset-baseline-proof',purpose:'forms',filename:'reset_baseline_lab.html',runtime:'HTML + JS',question:'هل إلغاء التحرير يعيد آخر لقطة مؤكدة أم القيم الافتراضية القديمة؟',limit:'نموذجان HTML أصليان محليان، حقلا نص واختيار؛ لا API أو حفظ أو React متحكم فعلي.'},
  {slug:'frontend-backend-integration',anchor:'integration-calendar-form-proof',purpose:'forms',filename:'calendar_form.html',runtime:'HTML + JS',question:'هل اليوم التقويمي يبقى نفسه عندما يتغير توقيت العرض؟',limit:'معاينة الحقل وJSON محليًا؛ لا إرسال أو قراءة من API.'},
  {slug:'integrated-project-qa',anchor:'qa-focus-after-removal-proof',purpose:'access',filename:'qa_focus_after_removal.html',runtime:'HTML + JS',question:'وين ينتقل تركيز الكيبورد إذا اختفى الصف المركّز؟',limit:'إزالة DOM اصطناعية وفحص التركيز والمعرفات؛ لا حذف فعلي أو قارئ شاشة.'},
  {slug:'integrated-project-qa',anchor:'qa-status-description-proof',purpose:'access',filename:'qa_status_description.html',runtime:'HTML + JS',question:'هل رسالة حالة الحفظ الظاهرة هي نفسها وصف الزر في شجرة الوصول؟',limit:'فحص اسم ووصف محسوبين وحالة اصطناعية؛ لا حفظ حقيقي أو API أو إعلان قارئ شاشة فعلي.'},
  {slug:'integrated-project-qa',anchor:'qa-blank-title-contract-proof',purpose:'forms',filename:'qa_blank_title_contract.html',runtime:'HTML + JS',question:'هل نجاح إعادة إنتاج عيب العنوان يعني نجاح المتطلب؟',limit:'صفوف DOM مؤقتة؛ لا API أو تحقق خادمي أو حفظ حقيقي أو قارئ شاشة فعلي.'},
] as const;
export function browserPracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  // A candidate promoted into the independent-file allowlist belongs to that
  // download directory, not this copy-only group.
  const key=(item:{slug:string;anchor:string;filename:string})=>[item.slug,item.anchor,item.filename].join('#');
  const downloadable=new Set(STANDALONE_BROWSER_LABS.map(key));
  const copyOnly=BROWSER_PRACTICE_CANDIDATES.filter(candidate=>!downloadable.has(key(candidate)));
  return resolvePracticeExamples(topics,copyOnly);
}

export const BROWSER_PRACTICE_PURPOSE_INDEX='browser-practice-purpose-index';
const PURPOSES=[
  {key:'access',label:'الوصول والكيبورد وحالات الأزرار'},
  {key:'forms',label:'النماذج والبيانات وحدود الاختيار'},
  {key:'layout',label:'التصميم والتجاوب وقياسات العرض'},
  {key:'other',label:'تجارب واجهة أخرى'},
] as const;
export type PracticeCard={slug:string;anchor:string;filename:string;runtime:string;question:string;limit:string;entry:ExampleDirectoryEntry};
export function browserPracticePurposeGroups(items:readonly PracticeCard[]){
  const purposeFor=(item:PracticeCard)=>BROWSER_PRACTICE_CANDIDATES.find(candidate=>
    candidate.slug===item.slug&&candidate.anchor===item.anchor&&candidate.filename===item.filename
  )?.purpose??'other';
  return PURPOSES.map(purpose=>({
    id:'browser-practice-purpose-'+purpose.key,
    label:purpose.label,
    items:items.filter(item=>purposeFor(item)===purpose.key),
  })).filter(group=>group.items.length>0);
}
