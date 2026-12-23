import type { TopicItem } from "@/src/types/topic";

export const LAB_RUNTIME_GROUPS = [
  { id: 'python', label: 'Python', commands: ['python --version', 'python -c "import sqlite3; print(sqlite3.sqlite_version)"'], note: 'إذا كان الأمر عندك python3 استخدمه بدل python. افحص sqlite3 فقط للمختبرات التي تحتاجه؛ لا تحتاج خادم قاعدة بيانات.' },
  { id: 'bash', label: 'Bash', commands: ['bash --version', 'git --version', 'stat --version'], note: 'افحص Git لمختبر Git، وGNU stat لمختبر Linux. وجود Bash وحده لا يثبت توفّر الأداة الثانية؛ مختبر الصلاحيات يتطلب Linux / GNU stat.' },
  { id: 'node', label: 'Node.js', commands: ['node --version'], note: 'مختبر HTTP يستخدم Node.js 22 أو أحدث وخادمًا تدريبيًا محليًا؛ لا يتطلب حسابًا خارجيًا.' },
] as const;
type LabRuntimeFamily = typeof LAB_RUNTIME_GROUPS[number]['id'];

export function localLabRuntimeGroups<T extends { family: LabRuntimeFamily }>(labs: readonly T[]) {
  return LAB_RUNTIME_GROUPS.flatMap(group => {
    const members = labs.filter(lab => lab.family === group.id);
    return members.length ? [{ ...group, members }] : [];
  });
}

// A curated subset of exercises with complete copyable, locally runnable source.
export const LOCAL_LABS = [
  { slug: 'github-docs-collaboration', family: 'bash', anchor: 'github-local-remote-lab', name: 'Git: الفرق بين Commit وPush', runtime: 'Bash · Git 2.32+', evidence: 'قارن معرّف التعديل المحلي ومعرّف المستودع التدريبي قبل الدفع وبعده.', limit: 'مستودع مؤقت على نفس الجهاز؛ لا يرفع إلى GitHub.' },
  { slug: 'relational-erd-design', family: 'python', anchor: 'erd-foreign-key-local-lab', name: 'ERD: المفتاح الأجنبي وإلزامية العلاقة', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'قارن قبول 1 و99 وNULL والصفوف المخزنة عند تفعيل القيد وتعطيله في اتصال تدريبي مستقل.', limit: 'قاعدتان في الذاكرة؛ لا يثبت ترحيل PostgreSQL أو قيود المشروع.' },
  { slug: 'python-backend-foundation', family: 'python', anchor: 'python-type-hints-lab', name: 'Python: التلميح النوعي وفحص المدخل', runtime: 'Python 3.11+', evidence: 'قارن تلميح النوع وحده بفحص سبع قيم JSON وفق قاعدة الحقل.', limit: 'ملف تدريبي فقط، دون حزم أو قاعدة بيانات.' },
  { slug: 'backend-architecture-api-contracts', family: 'python', anchor: 'api-pagination-tie-local-lab', name: 'API: الترقيم والمؤشر المركّب', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'قارن المعرّفات بين OFFSET والوقت وحده والوقت مع المعرّف بعد إضافة عنصر جديد.', limit: 'قاعدة في الذاكرة؛ لا يثبت API أو صلاحياته أو تجميد البيانات.' },
  { slug: 'services-selectors', family: 'python', anchor: 'services-transaction-rollback-lab', name: 'Rollback: حفظ عمليتين معًا', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'اقرأ الكمية وسجلات الحركة قبل الفشل وبعد التراجع وبعد النجاح.', limit: 'قاعدة في الذاكرة؛ لا يثبت قفل الصفوف أو التزامن.' },
  { slug: 'frontend-backend-integration', family: 'node', anchor: 'fetch-status-local-lab', name: 'HTTP: وصول الرد وحالته وتحليل JSON', runtime: 'Node.js 22+', evidence: 'قارن ردود 200 و404 و502 وإلغاء طلب قبل إرساله.', limit: 'خادم محلي مؤقت على 127.0.0.1؛ لا يثبت API المشروع أو جلسة المتصفح.' },
  { slug: 'database-performance-engineering', family: 'python', anchor: 'db-query-count-lab', name: 'N+1: عدّ الاستعلامات مع JOIN', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'قِس عدد الاستعلامات وقارن الصفوف وترتيبها على 5 و20 معدّة.', limit: 'قاعدة في الذاكرة؛ عدّ القراءة لا يثبت سرعة الشاشة.' },
  { slug: 'redis-optional-infrastructure', family: 'python', anchor: 'cache-aside-clock-local-lab', name: 'Cache-aside: الإبطال وحدّ TTL', runtime: 'Python 3.11+', evidence: 'قارن الاسم وحالة hit/miss وعدّ قراءات المصدر عند 25 و59 و60 ثانية ثم بعد مسح المخبأ.', limit: 'قاموسان وساعة تدريبية؛ لا يختبر Redis أو الشبكة أو التزامن.' },
  { slug: 'linux-server-operations', family: 'bash', anchor: 'linux-umask-local-lab', name: 'Linux: أوضاع إنشاء الملفات مع umask', runtime: 'Bash · Linux / GNU stat', evidence: 'قارن أوضاع الملفات والمجلدات الجديدة مع 077 و027، ثم أعد قراءة الوضع السابق.', limit: 'مجلد تدريب جديد، لا يغيّر صلاحيات النظام ولا يثبت وصول حساب الخدمة.' },
  { slug: 'project-operations-runbook', family: 'python', anchor: 'operations-restore-local-lab', name: 'Backup وRestore: قارن نقطة البيانات المستعادة', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'اقرأ السجلات المستعادة وقارنها بالمصدر بعد إضافة سجل أحدث.', limit: 'ثلاث ملفات تدريب مؤقتة؛ لا يثبت تعافي التطبيق أو زمن الإنتاج.' },
] as const;

export function includedLocalLabs(topics: readonly Pick<TopicItem, 'slug' | 'number' | 'htmlContent'>[]) {
  // The archive can contain a subset of lessons. Only list actual authored targets.
  return LOCAL_LABS.flatMap(lab => {
    const topic = topics.find(item => item.slug === lab.slug);
    return topic?.htmlContent.includes(`id="${lab.anchor}"`)
      ? [{ ...lab, number: topic.number, path: `course/topics/${lab.slug}/lesson.html` }]
      : [];
  });
}

export function localLabDirectoryLinkId(slug: string) {
  return `learn-lab-${slug}`;
}

export const LOCAL_LAB_LOG_FILENAME = 'local-lab-evidence.md';

export const LOCAL_LAB_LOG = `# سجل مختبر محلي — نسخة فارغة

هذا سجل تدريب مستقل، مش تقرير اختبار لمشروعك الحقيقي. انسخ القالب لكل تشغيل؛ لا تضع أسرارًا أو بيانات حقيقية أو سجلات مستخدمين.

## قبل التشغيل

- اسم المختبر / رقم الموضوع:
- رابط المثال أو معرّف نسخة الكود:
- تاريخ ووقت التجربة والمنطقة الزمنية:
- النظام وإصدار أداة التشغيل الفعلي:
- المدخلات التدريبية أو حالة البداية:
- ماذا أتوقع أن يظهر؟
- أمر التشغيل الفعلي أو خطواته:

## بعد التشغيل

- حالة التنفيذ: لم يُنفّذ
- المخرجات الفعلية: [اتركها فارغة حتى تشغّل الكود]
- معرّف الشاهد أو مسار الملف بعد مراجعة محتواه:
- المطابقة مع المتوقع: لم يُتحقق منها
- الفرق أو الخطأ المرصود إن وُجد:
- ما الذي لم يثبته المختبر؟
- خطوة إعادة الفحص أو سبب عدم التشغيل:

إذا أعدت التجربة، احفظ سجل المحاولة السابقة واذكر ما غيّرته. لا تنقل النتائج المتوقعة إلى خانة المخرجات الفعلية.

لأدلة مشروعك الحقيقي، نفّذ فحوصه المعزولة وسجّلها في تقرير نتائجه بدل الاعتماد على هذا المختبر.
`;
