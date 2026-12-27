import Link from 'next/link';
import { coursePageMetadata } from '@/src/app/metadata';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { PRODUCTION_LESSONS } from '@/src/data/productionTrack';
import { DEMO_CASE_STUDY_PATH, NO_MODEL_DECISION_PATH, PRODUCTION_NUMBERING_PATH, TEST_EVIDENCE_WORKSHEET_ID, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { PROJECT_STARTER_DRAFTS } from '@/src/data/projectStarterDrafts';
import { borrowHubCaseId } from '../borrowhub/scenarioLab';
export const metadata = coursePageMetadata(
  'عن الدورة',
  'تعرّف على مسار هندسة البرمجيات التطبيقي، ونقاط البداية، ومخرجات المشروع. استخدام وكيل للبرمجة لا يشترط إضافة نموذج ذكاء اصطناعي للمنتج.',
);

const count = new Intl.NumberFormat('ar', { numberingSystem: 'arab' });
const action = 'inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const jumpHeading = 'scroll-mt-28 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';
const overviewLinks = [
  ['about-starting-point', 'من وين أبدأ؟'],
  ['about-course-scope', 'أي فهرس أفتح؟'],
  ['about-example-title', 'شو رح أبني؟'],
  ['about-no-model', 'هل المنتج بحاجة لذكاء اصطناعي؟'],
] as const;

function OverviewReturn({ section }: { section: string }) {
  return <a href="#about-overview-index" aria-label={`ارجع لفهرس الصفحة من قسم ${section}`} className={`mt-2 ${action}`}>ارجع لفهرس الصفحة</a>;
}


const startingPoints = [
  {
    id: 'idea',
    title: 'لسه ما عندك فكرة؟',
    description: 'ابدأ بتحديد شخص ومشكلة وحدة بتقدر تلاحظها. مش لازم تختار أدوات الذكاء الاصطناعي أو تثبّتها هسّا.',
    href: '/start#start-no-idea',
    label: 'ابدأ باختيار فكرة',
  },
  {
    id: 'inherited',
    title: 'استلمت كود، بس ما جرّبته؟',
    description: 'أول خطوة هي توثيق محاولة تشغيل النسخة اللي استلمتها، مش افتراض إنها جاهزة لأن فيها كود أو صور.',
    href: '/start#start-existing-code-route',
    label: 'ابدأ بمحاولة تشغيل موثّقة',
  },
  {
    id: 'working',
    title: 'جرّبت ميزة وشفت نتيجتها على جهازك؟',
    description: 'خد الرحلة اللي جرّبتها وحدّد شو لازم تفحص بعدها. التشغيل عندك مش دليل إن الميزة جاهزة للنشر.',
    href: '/start#start-working-route',
    label: 'اختَر فحصًا للميزة الشغّالة',
  },
] as const;

const journey = [
  {
    title: '١. صف مشكلة المستخدم',
    example: 'طالب بده يستعير كاميرا من المعمل ويعرف وين وصل طلبه. اختَر أول رحلة تبنيها بدل محاولة رقمنة كل المعمل.',
    artifact: PROJECT_STARTER_DRAFTS[0].path,
    draft: { href: `/templates#${PROJECT_STARTER_DRAFTS[0].id}`, label: 'افتح مسودة سياق مشروعك' },
    href: '/learn/project-idea-mvp',
    label: 'ابدأ بتحديد أول ميزة',
  },
  {
    title: '٢. اكتب نتيجة متوقّعة',
    example: 'بعد اعتماد قاعدة الـ10 أيام في المثال، اكتب فرقًا واضحًا: طلب 10 أيام يصل للمراجعة، وطلب 11 يومًا لا يُرسل. المراجعة مش موافقة.',
    artifact: 'docs/SRS.md',
    href: '/learn/srs',
    label: 'تعلّم كتابة معيار القبول',
  },
  {
    title: '٣. سجّل اللي شفته فعلًا',
    example: 'المعيار يصف اللي لازم يصير، مش اللي صار. بعد التجربة سجّل النتيجة المرصودة ودليلها؛ وإذا ما نفّذت الحالة، اتركها «لم يُنفّذ».',
    artifact: 'qa-evidence.md',
    draft: { href: productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID), label: 'افتح قالب دليل اختبار واحد الفارغ' },
    href: `/borrowhub#${borrowHubCaseId('calendar-limit')}`,
    label: 'شوف الحالة ومسودة الاختبار',
  },
  {
    title: '٤. اعرض دليلًا واحدًا من النسخة اللي جرّبتها',
    example: 'بعرض الثلاث دقائق، ورّجي شو صار بطلب الـ١١ يومًا على النسخة اللي جرّبتها، واربط نتيجة الفحص. إذا اللي عندك تسجيل لنسخة قديمة، اكتب أي نسخة بيعرضها. وإذا ما شغّلت الحالة، اعرضها كخطة فحص مش نتيجة.',
    artifact: 'case-study.md',
    href: DEMO_CASE_STUDY_PATH,
    label: 'افتح قالب عرض الثلاث دقائق',
  },
] as const;

export default function AboutPage() {
  return (<div className="course-about-surface min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8" dir="rtl"><div className="mx-auto max-w-6xl">
    <Link href="/" className={`mb-6 ${action}`}>→ الرئيسية</Link>
    <header className="studio-heading rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10"><span dir="ltr" className="font-brand rounded-full bg-[var(--primary-light)] px-3 py-1 text-xs font-bold text-[var(--primary)]">Ai_agents</span><h1 className="mt-4 text-3xl font-black sm:text-5xl">عن Ai_agents</h1><p className="mt-2 text-sm font-semibold text-[var(--accent)]">فكّر بوضوح. ابنِ بثقة.</p><p className="mt-4 max-w-4xl leading-8 text-[var(--text-muted)]">مسار تطبيقي لنقل طلاب البرمجة من استخدام الذكاء الاصطناعي في الأسئلة إلى قيادة هندسة البرمجيات: اكتشاف المتطلبات، التوثيق، النمذجة، التصميم، وتنفيذ منتج Full-Stack بواجهة وخادم وقاعدة بيانات، واختبار الرحلة ونشرها وتشغيلها وتسليم المشروع وعرضه. تبلغ المدة الرسمية للبرنامج 40 ساعة، وتُرتب المواضيع حسب اعتماديات المشروع لا وفق جدول زمني للساعات.</p></header>
    <nav aria-labelledby="about-overview-index" className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 print:hidden">
      <h2 id="about-overview-index" tabIndex={-1} className={`font-black ${jumpHeading}`}>بهالصفحة</h2>
      <ul className="mt-1 grid grid-cols-2 gap-2 md:grid-cols-4">
        {overviewLinks.map(([id, label]) => <li key={id} className="min-w-0">
          <a href={`#${id}`} className={`w-full rounded-lg bg-[var(--bg-card-subtle)] px-2 py-1 ${action}`}>{label}</a>
        </li>)}
      </ul>
    </nav>
    <nav aria-labelledby="about-starting-point" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <h2 id="about-starting-point" tabIndex={-1} className={`text-xl font-black ${jumpHeading}`}>ابدأ من وضع مشروعك اليوم</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اختَر حسب اللي عندك فعلًا. هاي اختصارات للبداية، مش شروط لازم تخلصها حتى تتصفّح الدورة.</p>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {startingPoints.map(({ id, title, description, href, label }) => <li key={id} className="flex min-w-0 flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
          <h3 className="font-bold">{title}</h3>
          <p id={`about-start-${id}-help`} className="mt-2 flex-1 text-sm leading-7 text-[var(--text-muted)]">{description}</p>
          <a href={href} aria-describedby={`about-start-${id}-help`} className={`mt-1 ${action}`}>{label}</a>
        </li>)}
      </ul>
      <a href="/start#start-route-title" className={`mt-2 ${action}`}>شوف باقي نقاط البداية للمتطلبات والتصميم</a>
      <div className="print:hidden"><OverviewReturn section="البداية" /></div>
    </nav>
    <nav aria-labelledby="about-course-scope" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <h2 id="about-course-scope" tabIndex={-1} className={`text-xl font-black ${jumpHeading}`}>أي فهرس تفتح؟</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">رقم الموضوع يخص فهرس التعلّم. رقم المحاضرة يخص مسار الإنتاج المكمّل. إذا وصلك رقم بدون عنوان، تأكّد من المسار قبل ما تختار.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        <li className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
          <h3 className="font-bold">فهرس التعلّم · {count.format(getAllTopics().length)} موضوعًا</h3>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">إذا بدك تمشي من الفكرة أو تراجع موضوعًا بعينه، اختَر المرحلة من الفهرس.</p>
          <Link href="/learn" className={`mt-1 ${action}`}>افتح فهرس المواضيع</Link>
        </li>
        <li className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
          <h3 className="font-bold">مسار الإنتاج · {count.format(PRODUCTION_LESSONS.length)} محاضرات</h3>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">إذا عندك ميزة شغّالة محليًا، تابع من الفحص لبيئة التجربة والعرض. المحاضرات إلها ترقيم مستقل.</p>
          <Link href={PRODUCTION_NUMBERING_PATH} className={`mt-1 ${action}`}>افتح مسار الإنتاج وشوف مثال الترقيم</Link>
        </li>
      </ul>
      <div className="print:hidden"><OverviewReturn section="الفهارس" /></div>
    </nav>
    <section aria-labelledby="about-example-title" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <h2 id="about-example-title" tabIndex={-1} className={`text-xl font-black ${jumpHeading}`}>شو بتطلع بإيدك من المسار؟</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">أربع محطات من نفس مثال BorrowHub التعليمي، من مشكلة الطالب لعرض الدليل. طبّق التسلسل على فكرتك، مش قواعد الاستعارة على مشروعك. أسماء الملفات مخرجات بتجهّزها أنت؛ روابط القوالب الفارغة منفصلة عن الأمثلة وما بتنزّل شي لحالها.</p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2">
        {journey.map(step => <li key={step.artifact} className="flex min-w-0 flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
          <h3 className="font-bold">{step.title}</h3>
          <p className="mb-3 mt-2 flex-1 text-sm leading-7 text-[var(--text-muted)]">{step.example}</p>
          <div><code className="break-all text-xs font-bold" dir="ltr">{step.artifact}</code></div>
          {/* The case heading is in the initial HTML. Let the browser land there
              directly, without depending on scroll timing in a client transition. */}
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {step.href.startsWith('/borrowhub#')
              ? <a href={step.href} className={action}>{step.label}</a>
              : <Link href={step.href} className={action}>{step.label}</Link>}
            {'draft' in step && <a href={step.draft.href} className={action}>{step.draft.label}</a>}
          </div>
        </li>)}
      </ol>
      <div className="print:hidden"><OverviewReturn section="مثال المشروع" /></div>
    </section>
    <section className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6"><h2 className="font-black">منهجية التطوير</h2><p className="mt-3 text-sm leading-8 text-[var(--text-muted)]">فهم ← توثيق ← تحليل ← تصميم ← تنفيذ تدريجي ← تحقق. كل مرحلة لها مدخلات ومخرجات ومعايير قبول. راجع مخرج كل مرحلة قبل الاعتماد عليه في المرحلة التالية؛ يمكنك تصفح المواضيع بحرية. احفظ الوثائق محليًا في Git عند الوصول إلى مرحلة التوثيق. مشاركة فرع على GitHub خطوة منفصلة للمراجعة، وليست شرطًا للحفظ.</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        <Link href="/learn/git-project-docs" className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">حفظ الوثائق محليًا</Link>
        <Link href="/learn/github-docs-collaboration" className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مشاركة الفرع عند الحاجة</Link>
      </div>
    </section>
    <section aria-labelledby="about-no-model" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <h2 id="about-no-model" tabIndex={-1} className={`text-xl font-black ${jumpHeading}`}>هل لازم أضيف ذكاء اصطناعي للمنتج؟</h2>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-muted)]">لا. ممكن تستعين بوكيل أثناء كتابة الكود من غير ما تضيف نموذجًا للمنتج. مثلًا، إذا المستخدم بيعرف الموعد، خليه يختاره بحقل تاريخ بدل ما تستخرجه من نص حر. وضّح شو بيغطي الحل وشو ما بيعمله، واختبر الحفظ حتى لو فحوص النموذج ما بتنطبق.</p>
      <a href={NO_MODEL_DECISION_PATH} className={`mt-1 ${action}`}>شوف كيف توثّق قرار الحل بدون نموذج</a>
      <div className="print:hidden"><OverviewReturn section="الذكاء الاصطناعي" /></div>
    </section>
    <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"><strong className="block text-sm">لمن؟</strong><span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">طلاب الحاسوب ومطورو الويب المبتدئون ورواد المشاريع التقنية ممن يعرفون أساسيات البرمجة؛ لا تلزم خبرة سابقة في AI Agents.</span></div><div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"><strong className="block text-sm">المخرج</strong><span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">مشروع تختاره ضمن مسار Full-Stack مع وثائق ومتطلبات ومخططات وتصميم وواجهة وخادم وقاعدة بيانات واختبارات ونشر وحزمة تسليم وعرض. BorrowHub مثال اختياري وليس قالبًا إلزاميًا.</span></div><div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"><strong className="block text-sm">الأدوات</strong><span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">تأتي الأدوات عند الحاجة: <bdi dir="ltr">Git</bdi> للحفظ المحلي و<bdi dir="ltr">GitHub</bdi> للمشاركة عند الحاجة، وأدوات الرسم للتحليل، و <bdi dir="ltr">Stitch</bdi> للتصميم، ثم وكيل البرمجة و <bdi dir="ltr">Skills</bdi> و <bdi dir="ltr">MCP</bdi> عند بدء كود الفرونت. لا يلزم تثبيتها للبدء.</span></div></div>
    <div className="mt-6 flex flex-wrap gap-3"><Link href="/start" className="rounded-xl bg-[var(--action-bg)] px-5 py-3 text-sm font-black text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">ابدأ رحلة التعلم</Link><Link href="/start#project-path" className="rounded-xl border border-[var(--border-color)] px-5 py-3 text-sm font-black">خارطة المشروع</Link></div>
  </div></div>);
}
