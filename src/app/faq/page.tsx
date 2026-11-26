import Link from 'next/link';
import { BidiText } from '@/src/components/BidiText';
import { FaqPrintExpander } from './FaqPrintExpander';
import { FaqAnchorOpener } from './FaqAnchorOpener';
import { PrintPageButton } from '@/src/components/PrintPageButton';
export const metadata = { title: 'الأسئلة الشائعة | Ai_agents', description: 'إجابات أثناء مسار مشروع Full-Stack: الوثائق والمخططات والأدوات والتنفيذ.' };
const faqs = [
  { question: 'ما الجلسات التطبيقية الموجهة؟', answer: 'ثلاث قراءات عملية متسلسلة تلخص المسار: من الفكرة إلى توثيق معتمد (المواضيع 1–17)، ثم من تصميم Stitch إلى Frontend (18–37)، ثم من الواجهة إلى Backend منشور (38–58). كل جلسة بخطة وقت وقائمة فحص ذاتية وتكليف، وتبقى صفحات المواضيع التفصيلية مرجعًا أعمق.', href: '/learn/idea-to-documented-plan', label: 'ابدأ بالجلسة الأولى' },
  { question: 'هل BorrowHub مشروع إلزامي؟', answer: 'لا. BorrowHub مثال مرافق له قواعده الخاصة. طبّق المنهج على مشروعك وسجّل قراراته في PRD؛ لا تنقل شروط استعارة المعدات تلقائيًا.', href: '/borrowhub', label: 'دراسة BorrowHub' },
  { question: 'هل أبدأ بالبرمجة مباشرة؟', answer: 'ابدأ بتحديد المشكلة والمستخدم وMVP، ثم اكتشف المتطلبات واعتمد الوثائق والمخططات والتصميم والخطة المناسبة للمرحلة قبل تنفيذ مهمة صغيرة قابلة للتحقق.', href: '/learn/project-idea-mvp', label: 'اختيار الفكرة وMVP' },
  { question: 'هل Grill Me يكتب PRD تلقائيًا؟', answer: 'Grill Me مقابلة تدريجية تكشف القرارات الناقصة. بعد الإجابات الفعلية ووضوح الافتراضات والأسئلة نطلب PRD ونراجعه. SRS يفصل سلوك النظام وكيفية اختباره.', href: '/learn/discovery-grill-me', label: 'اكتشاف المتطلبات' },
  { question: 'هل أستخدم Mermaid أم PlantUML أم dbdiagram.io؟', answer: 'Mermaid للمخططات التي يدعمها؛ PlantUML لحالات الاستخدام UML القياسية؛ dbdiagram.io لعرض DBML كمخطط قاعدة بيانات. اختر الأداة بحسب سؤال المخطط وصيغته.', href: '/learn/diagram-lab', label: 'مختبر المخططات' },
  { question: 'ما الفرق بين Domain Model وERD؟', answer: 'Domain Model يشرح مفاهيم العمل وعلاقاتها دون فرض جداول. ERD يحدد تخزين البيانات في جداول ومفاتيح وعلاقات وقيود. مثال: الاستعارة مفهوم، وloan_requests جدول يحفظ طلباتها.', href: '/learn/relational-erd-design', label: 'تصميم ERD' },
  { question: 'لماذا لا أصمم كل الشاشات دفعة واحدة؟', answer: 'حدد جرد الشاشات أولًا ثم اعتمد شاشة مرجعية ونظام تصميم، وبعدها وسّع التصميم تدريجيًا حتى لا تكرر خطأ بصريًا في كل الشاشات.', href: '/learn/stitch-reference-screen', label: 'الشاشة المرجعية' },
  { question: 'هل Stitch ينفذ Backend؟ وهل المسار Frontend فقط؟', answer: 'نستخدم Stitch لتصميم UI/UX. مرحلة Frontend تستخدم بيانات تمثيلية وعقودًا واضحة قبل الربط، لكنها ليست نهاية المسار: المسار Full-Stack ويشمل Backend وقاعدة البيانات وAPI والمصادقة والصلاحيات والاختبار والنشر. لا تضف Backend إلى مهمة Frontend قبل مرحلته.', href: '/learn/frontend-backend-integration', label: 'ربط Frontend وBackend' },
  { question: 'ما فائدة Stitch MCP؟ وهل أستطيع العمل دونه؟', answer: 'MCP يتيح للوكيل جلب معلومات التصميم بعد الربط والصلاحيات. يمكنك بدلًا منه نقل المراجع والتوكنز يدويًا والتحقق من تطابقها؛ Skill تعليمات للعمل وAgent ينفذ بالأدوات المتاحة.', href: '/learn/stitch-mcp-integration', label: 'تكامل Stitch MCP' },
  { question: 'هل DESIGN.md بديل عن PRD؟', answer: 'لا. PRD يحدد ما نبنيه ولماذا ولمن؛ DESIGN.md يحدد النظام البصري وقواعد تطبيقه. عند التعارض، سجّل الفرق كسؤال مراجعة وارجع للمتطلبات المعتمدة قبل تغييرها؛ لا تحسم قرار منتج بالتخمين.', href: '/learn/design-md-spec', label: 'مرجع DESIGN.md' },
  { question: 'هل Spec Kit ينفذ المشروع كاملًا بضغطة؟', answer: 'نعمل على ميزة أو مرحلة محددة: مواصفات ثم توضيح وخطة ومهام وتنفيذ وتحقق. راجع المخرج مقابل معايير القبول بدل اعتماد كود الوكيل لمجرد أنه يعمل.', href: '/learn/spec-kit-workflow', label: 'سير عمل Spec Kit' },
  { question: 'كيف أتجنب نشر كلمة مرور أو API Key؟', answer: 'ضع الأسرار في إعدادات بيئة آمنة واستثنها من Git؛ لا تضعها في كود الواجهة أو PRD أو README أو لقطات الشاشة أو GitHub. متغيرات الواجهة العامة ليست مكانًا للأسرار.', href: '/learn/ai-coding-agent', label: 'العمل مع Coding Agent' },
  { question: 'كيف أتحقق من التنفيذ؟', answer: 'راجع معايير القبول والفرق في Git، ثم فحوص الأنواع والبناء والاختبارات المناسبة لمشروعك. في Full-Stack اختبر رحلة المستخدم من الواجهة عبر API إلى البيانات بما فيها حالات الخطأ والصلاحيات؛ نجاح البناء وحده لا يكفي.', href: '/learn/full-stack-journey-testing', label: 'اختبار رحلة Full-Stack' },
];
export default function FaqPage() {
  return <div className="min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8" dir="rtl"><div className="mx-auto max-w-6xl">
    <Link href="/" className="no-print mb-6 inline-flex text-sm font-bold text-[var(--primary)]">→ الرئيسية</Link>
    <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10"><h1 className="text-3xl font-black sm:text-5xl">الأسئلة الشائعة</h1><p className="mt-4 leading-8 text-[var(--text-muted)]"><BidiText text="إجابات أثناء التعلم: مشروعك ووثائقه ومخططاته، ثم التصميم وFrontend وBackend حتى التحقق والتسليم." /></p><div className="no-print mt-3 flex flex-wrap items-center gap-3">
      <Link href="/glossary" className="inline-block font-bold text-[var(--primary)]">ابحث في القاموس التقني</Link>
      <PrintPageButton />
    </div></header>
    <FaqPrintExpander />
    <FaqAnchorOpener />
    <div className="mt-6 space-y-3">{faqs.map((f, i) => <details key={f.question} id={`faq-${i + 1}`} className="faq-item scroll-mt-36 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4"><summary className="min-h-8 cursor-pointer font-bold text-[var(--text-main)]"><BidiText text={f.question} /></summary><p className="mt-3 border-t border-[var(--border-color)] pt-3 text-sm leading-7 text-[var(--text-muted)]"><BidiText text={f.answer} /></p><Link href={f.href} className="no-print mt-3 inline-block font-bold text-[var(--primary)]"><BidiText text={f.label} /> ←</Link></details>)}</div>
  </div></div>;
}
