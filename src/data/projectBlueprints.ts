import { newProject } from '@/src/lib/workspace/store';

export interface ProjectBlueprint {
  id: string;
  title: string;
  level: string;
  brief: string;
  kind: 'static' | 'server';
  requirements: string[];
  stages: { step: string; template: string; output: string }[];
  file: string;
  checks: string[];
  scope: string;
}

export const projectBlueprints: readonly ProjectBlueprint[] = [
  {
    id: 'homework-v1',
    title: 'قائمة الواجبات',
    level: 'مبتدئ',
    brief: 'أحتاج إلى تنظيم واجباتي على جهازي وإظهار ما أنجزته بعد العودة إلى القائمة.',
    kind: 'static',
    requirements: ['إضافة اسم غير فارغ', 'وضع علامة الإنجاز وإزالتها', 'حفظ اختياري في المتصفّح نفسه'],
    stages: [
      { step: 'idea', template: 'homework-analysis', output: 'مشكلة واحدة وشرط قبول' },
      { step: 'screen', template: 'homework-ux', output: 'رسم الحقل وزر الإضافة والقائمة' },
      { step: 'build', template: 'homework-frontend', output: 'واجهة تضيف واجبًا وتعرض حالته' },
      { step: 'verify', template: 'homework-testing', output: 'سجلّ اختبار الاسم الفارغ وإعادة التحميل' },
    ],
    file: '/examples/homework.html',
    checks: ['فعّل حفظ المثال وأضف «حلّ مسألة»، ثم علّمه منجزًا.', 'جرّب إدخال مسافات فقط وتأكد من رفضها.', 'أعد تحميل الملف في المتصفّح نفسه وتحقّق من علامة الإنجاز.'],
    scope: 'موقع ثابت بلا حسابات. قائمة التدريب محلية ومستقلة عن سجلات المشاريع، ولا تتزامن بين الأجهزة.',
  },
  {
    id: 'booking-v1',
    title: 'حجز موعد',
    level: 'متوسط',
    brief: 'يختار الطالب وقتًا شاغرًا في مختبر تدريبي ثم يؤكده. يحمي الخادم الحجز المشترك من التعارض.',
    kind: 'server',
    requirements: ['شاشة للأوقات', 'شاشة للتأكيد', 'رفض تكرار حجز الموعد'],
    stages: [
      { step: 'data', template: 'homework-backend', output: 'عقد طلب الحجز وردّ التعارض' },
      { step: 'design', template: 'homework-database', output: 'جدول بمفتاح فريد للموعد' },
      { step: 'verify', template: 'homework-testing', output: 'تجربة الموعد المتاح وتكراره' },
      { step: 'preflight', template: 'homework-security', output: 'خطة فحص الصلاحيات في الخادم' },
      { step: 'host', template: 'homework-deployment', output: 'خدمة ويب بقاعدة دائمة ونسخ احتياطي' },
    ],
    file: '/examples/booking.html',
    checks: ['اختر الوقت الأول وأكّد الحجز.', 'عد للأوقات واختر الموعد نفسه وتحقّق من رفض التكرار.', 'راجع عقد الطلب وجدول الاختبارات في ملف المثال.'],
    scope: 'محاكاة مؤقتة بأوقات اصطناعية. لم نختبر جهازين أو صلاحيات حقيقية. الحجز المشترك يحتاج خادمًا وقاعدة دائمة ولا يكفي رفع ملفات ثابتة.',
  },
];

export function instantiateBlueprint(blueprint: ProjectBlueprint) {
  const project = newProject(blueprint.title, blueprint.brief, blueprint.kind);
  project.decisions.blueprint = blueprint.id;
  project.launch.hosting = blueprint.kind;
  return project;
}
