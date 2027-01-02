import type {ExampleDirectoryTopic} from './exampleDirectory';

export const FRAMEWORK_PRACTICE_ID='example-framework-practice';
export const FRAMEWORK_PRACTICE_TITLE='تجارب إضافية في أطر Python';
export const FRAMEWORK_PRACTICE_LINK='افتح تجارب أطر Python الإضافية';
export const FRAMEWORK_PRACTICE_SCOPE='هاي اختصارات لأمثلة الكود الكاملة الموجودة داخل الشرح، وليست مختبرات جديدة في عدّاد الملفات الجاهزة. انسخ الكود إلى ملف تدريبي مستقل؛ لا يوجد ملف تنزيل مستقل لهذه الأمثلة. اختَر الإطار الذي تستخدمه فقط. كل أمثلة المجموعة ترفض البدء عند تعطيل تأكيدات Python عبر -O أو PYTHONOPTIMIZE؛ رسالة Checks not run تعني «لم يُنفّذ». سجّل «لم يُنفّذ» أيضًا إذا تعذر التشغيل. لا تحتاج قاعدة بيانات خارجية أو خادم شبكة.';
export const FRAMEWORK_PRACTICE_CANDIDATES=[
  {slug:'django-backend',anchor:'django-historical-model-proof',purpose:'django',filename:'django_historical_model_lab.py',runtime:'Django 5.2 · SQLite',question:'هل Model الحالي يطابق تاريخ المخطط داخل RunPython؟ وهل الترحيل قابل للعكس؟',limit:'عمليات Migration وProjectState على صفين في الذاكرة؛ لا سجل تطبيق migrations أو PostgreSQL أو استعادة مشروع.'},
  {slug:'django-backend',anchor:'django-delete-policy-proof',purpose:'django',filename:'django_delete_policy_lab.py',runtime:'Django 5.2 · SQLite',question:'هل on_delete في Django يحدد إجراء ON DELETE في SQL؟',limit:'ثلاث معدات ومسودات وإيصال اصطناعي؛ فحص قيد فعلي والتزام وتراجع وحذف ORM؛ لا سياسة احتفاظ أو صلاحيات أو PostgreSQL أو API.'},
  {slug:'django-backend',anchor:'django-related-filter-proof',purpose:'django',filename:'django_related_filter_lab.py',runtime:'Django 5.2 · SQLite',question:'هل شرطا الفلترة يطابقان نفس الطلب، وهل ترتيب annotate/filter أو حقل مرتبط يغيّر العضوية والعد؟',limit:'خمسة معدات وستة طلبات اصطناعية؛ فحص العضوية والعد المشروط وترتيب annotate/filter، distinct مع ترتيب مرتبط وتجميع؛ لا صلاحيات أو PostgreSQL أو API.'},
  {slug:'django-backend',anchor:'django-f-expression-proof',purpose:'django',filename:'django_f_expression_lab.py',runtime:'Django 5.2 · SQLite',question:'لماذا قد يزيد F الكمية مرة ثانية عند حفظ عنوان فقط؟',limit:'أربعة سجلات اصطناعية في SQLite بالذاكرة، قراءة متسلسلة؛ لا إصدار آخر أو تزامن أو API أو PostgreSQL.'},
  {slug:'django-backend',anchor:'django-create-or-compare-proof',purpose:'django',filename:'django_create_or_compare_lab.py',runtime:'Django 5.2 · SQLite',question:'هل created=False مع get_or_create يعني وصول قيمة defaults الجديدة؟',limit:'صفّان في SQLite بالذاكرة، نطاق تفرد مركب ومقارنة متسلسلة؛ لا صلاحيات أو تزامن أو API.'},
  {slug:'django-backend',anchor:'django-queryset-cache-proof',purpose:'django',filename:'django_queryset_cache_lab.py',runtime:'Django 5.2 · SQLite',question:'هل تحديث كائن واحد يعيد تقييم عضوية QuerySet قديمة؟',limit:'قياس قراءات متسلسلة في SQLite بالذاكرة؛ لا PostgreSQL أو API أو cache موزع.'},
  {slug:'django-backend',anchor:'django-update-invariant-proof',purpose:'django',filename:'django_update_invariant_lab.py',runtime:'Django 5.2 · SQLite',question:'هل قيد التطبيق في save يمنع QuerySet.update وbulk_update من تخزين سجل مخالف؟',limit:'جدولان وصفّان لكل منهما في SQLite بالذاكرة؛ لا migration أو PostgreSQL أو API أو تزامن.'},
  {slug:'django-backend',anchor:'django-bulk-conflicts-proof',purpose:'django',filename:'django_bulk_conflicts_lab.py',runtime:'Django 5.2 · SQLite',question:'هل طول bulk_create أو عدد bulk_update يؤكّد حفظ كل هوية؟',limit:'صفوف اصطناعية ودفعة متسلسلة على SQLite بالذاكرة؛ لا تعميم إلى محرك آخر أو API أو تزامن.'},
  {slug:'django-backend',anchor:'django-partial-save-proof',purpose:'django',filename:'django_partial_save_lab.py',runtime:'Django 5.2 · SQLite',question:'هل حفظنا الحقل المشتق، وهل تغيّر وقت التعديل فعلًا؟',limit:'صفّان في SQLite بالذاكرة وأوقات UTC ثابتة؛ استدعاء save بقائمة فارغة دون SQL، لا سجل تدقيق أو ترحيل PostgreSQL أو تزامن.'},
  {slug:'services-selectors',anchor:'services-atomic-catch-proof',purpose:'django',filename:'atomic_catch_lab.py',runtime:'Django 5.2 · SQLite',question:'أين نلتقط الخطأ حتى تبقى المعاملة قابلة للاستخدام؟',limit:'معاملات على SQLite بالذاكرة؛ لا يثبت قفل صفوف PostgreSQL.'},
  {slug:'services-selectors',anchor:'services-rollback-instance-proof',purpose:'django',filename:'django_rollback_instance_lab.py',runtime:'Django 5.2 · SQLite',question:'هل التراجع يعيد قيم الكائن أو يثبت أن معرّفه ما زال موجودًا؟',limit:'معاملة معزولة وتعاقب قراءة في SQLite؛ لا أثر خارجي أو تزامن أو API.'},
  {slug:'services-selectors',anchor:'services-on-commit-proof',purpose:'django',filename:'commit_callback_lab.py',runtime:'Django 5.2 · SQLite',question:'متى يبدأ التنبيه بعد الحفظ، وكيف نميّز تشغيله التمثيلي في الاختبار عن الالتزام الحقيقي؟',limit:'تنبيه ممثل بقائمة Python؛ الاختبار المعزول يميز المحاكاة من الالتزام، لا يثبت وصول بريد أو رسالة.'},
  {slug:'database-performance-engineering',anchor:'db-django-prefetch-filter-proof',purpose:'django',filename:'django_prefetch_filter_lab.py',runtime:'Django 5.2 · SQLite',question:'هل filter بعد prefetch ينفذ استعلامًا لكل فئة، وهل قراءة القائمة المحمّلة تبقى قديمة بعد تعديل؟',limit:'قياس SELECT مع علاقة عكسية وتعديل تدريبي واحد بالذاكرة؛ لا زمن أو PostgreSQL أو API أو تزامن.'},
  {slug:'fastapi-backend',anchor:'fastapi-alias-contract-proof',purpose:'fastapi',filename:'fastapi_alias_contract_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل أسماء الطلب والرد الفعلي تطابق الحقول في OpenAPI؟',limit:'7 معاينات ASGI وقراءة مواصفة؛ توافق قديم ورفض أسماء زائدة واختلاف الاسم العام، لا قاعدة أو مصادقة أو HTTP خارجي.'},
  {slug:'fastapi-backend',anchor:'fastapi-background-proof',purpose:'fastapi',filename:'fastapi_background_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل 202 accepted يثبت نجاح العمل الخلفي؟',limit:'3 هويات وقراءات ASGI متسلسلة؛ رسائل الرد قبل العمل وسجل الإشعار المحلي؛ لا طابور دائم أو تسليم أو تعطل عملية أو خادم شبكة.'},
  {slug:'fastapi-backend',anchor:'fastapi-response-boundary-proof',purpose:'fastapi',filename:'fastapi_response_boundary_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل JSONResponse المباشر يمر بالتحقق والتصفية مثل dict مع response_model؟',limit:'ردود ASGI اصطناعية وتحقق صريح؛ أثر كتابة في الذاكرة رغم 500، لا قاعدة بيانات أو تفويض أو خادم خارجي.'},
  {slug:'fastapi-backend',anchor:'fastapi-partial-patch-proof',purpose:'fastapi',filename:'fastapi_patch_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل غياب الحقل في PATCH يساوي null أو false؟',limit:'طلبات ASGI وسجل بالذاكرة؛ لا يثبت حفظ قاعدة بيانات.'},
  {slug:'fastapi-backend',anchor:'fastapi-merged-invariant-proof',purpose:'fastapi',filename:'fastapi_merged_invariant_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل يمكن أن يخالف السجل الكامل قاعدة رغم صحة حقل PATCH وحده؟',limit:'10 تعديلات و10 قراءات ASGI بذاكرة فقط؛ لا DB أو صلاحيات أو تزامن.'},
  {slug:'fastapi-backend',anchor:'fastapi-dependency-cleanup-proof',purpose:'fastapi',filename:'fastapi_dependency_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل ينغلق المورد في النجاح والفشل؟',limit:'موارد ذاكرة وطلبات متتالية؛ لا يثبت تحرير اتصال قاعدة بيانات أو التزامن.'},
  {slug:'fastapi-backend',anchor:'fastapi-lifespan-proof',purpose:'fastapi',filename:'fastapi_lifespan_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل إنشاء TestClient يثبت startup؟ وهل حالة الطلب تعزل المورد المتغير؟',limit:'ASGI وBytesIO محليان؛ طلبات متسلسلة وفشل بدء وخروج، لا DB أو خادم شبكة أو workers.'},
  {slug:'fastapi-backend',anchor:'fastapi-query-cardinality-proof',purpose:'fastapi',filename:'fastapi_query_cardinality_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'متى يمثل معامل query المتكرر قائمة، وماذا يحدث عند كتابة اسم المعامل خطأ؟',limit:'22 معاينة ASGI محلية تشمل أسماء مرمّزة؛ لا بحث قاعدة بيانات أو API أو proxy.'},
  {slug:'fastapi-backend',anchor:'fastapi-route-order-proof',purpose:'fastapi',filename:'fastapi_route_order_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل توثيق مسار current يضمن اختياره أو يطابق المعالج عند تكرار GET؟',limit:'تسعة طلبات وخمس قراءات مواصفة ASGI في الذاكرة؛ لا مصادقة أو قاعدة بيانات أو خادم شبكة.'},
  {slug:'auth-permissions',anchor:'auth-action-scope-proof',purpose:'fastapi',filename:'auth_action_scope_lab.py',runtime:'FastAPI · Pydantic v2 · TestClient',question:'هل السماح بالقراءة يجيز تعديل المورد نفسه؟',limit:'هوية اختبارية وسجل ذاكرة؛ إعادة فحص إذن الفعل وملكية المورد بعد التغيير، لا مسار نقل ملكية أو مصادقة أو قاعدة حقيقية.'},
] as const;

// Curate only destinations with a uniquely indexed authored heading and the
// exact filename explicitly present in that bounded code header. The archive
// passes only topics actually included in that bundle.
export function resolvePracticeExamples<T extends {slug:string;anchor:string;filename:string}>(topics:readonly ExampleDirectoryTopic[],candidates:readonly T[]){
  const entries=topics.flatMap(topic=>topic.entries);
  return candidates.flatMap(candidate=>{
    const matches=entries.filter(entry=>entry.slug===candidate.slug&&entry.anchor===candidate.anchor);
    return matches.length===1&&matches[0].codeFilenames.length===1&&matches[0].codeFilenames[0]===candidate.filename
      ? [{...candidate,entry:matches[0]}]:[];
  });
}

export function frameworkPracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  return resolvePracticeExamples(topics,FRAMEWORK_PRACTICE_CANDIDATES);
}
