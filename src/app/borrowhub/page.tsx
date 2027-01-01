import { CopyTextDirectoryScope } from "@/src/components/CopyTextScope";
import { coursePageMetadata } from '@/src/app/metadata';
import Link from 'next/link';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { PROJECT_STARTER_DRAFTS, PROJECT_TEST_RESULTS_DRAFT } from '@/src/data/projectStarterDrafts';
import BorrowHubScenarioLab from './BorrowHubScenarioLab';
import CaseStudyTools from './CaseStudyTools';
import { caseFiles, rules } from './caseStudy';
import { borrowHubCaseId, borrowHubRuleId, scenariosForBorrowHubRule } from './scenarioLab';
export const metadata = coursePageMetadata(
  'ورشة BorrowHub',
  'دراسة حالة استعارة المعدات: القصة والأدوار والقواعد التسع ومسار الطالب.',
);
const panel = 'mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6';
const jumpTarget = 'scroll-mt-28 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';
const quickLink = 'inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const jumps = [
  ['case-rules', 'شو القاعدة اللي لازم أثبّتها؟'],
  ['case-data', 'وين براجع الجداول والمخزون؟'],
  ['case-stages', 'كيف أطبّق المثال على مشروعي؟'],
  ['case-files', 'هل ملفات المثال متاحة؟'],
] as const;

function ReturnToGuide() {
  return <a href="#case-guide" className={`mt-3 ${quickLink}`}>ارجع لاختصارات دراسة الحالة</a>;
}

const tables = [
  ['users', 'الطلاب والمسؤولون وحالة اعتماد الحساب.'],
  ['equipment_categories', 'الفئات التي تصنّف المعدات.'],
  ['equipment', 'المعدات وكميات المخزون التجميعي.'],
  ['loan_requests', 'الطلبات والقرارات والتسليم والإرجاع.'],
  ['loan_action_logs', 'من نفّذ الإجراء ومتى.'],
];
const stages = [
  ['الفكرة والمتطلبات', 'اكتب الهدف وحدود MVP ثم راجع أهلية الطالب وصلاحيات المسؤول في PRD.', '/learn/prd-specification', 'صياغة PRD', 'docs/PRD.md'],
  ['المسار والمفاهيم', 'قارن رحلة تقديم الطلب ومراجعة المسؤول، ثم افصل مفاهيم العمل عن تفاصيل الجداول.', '/learn/user-flow-modeling', 'نمذجة User Flow', 'docs/user-flow.md'],
  ['البيانات', 'راجع العلاقات والقيود وتزامن تحديث المخزون بدل الاكتفاء برسم جداول.', '/learn/relational-erd-design', 'تصميم الجداول و ERD', 'docs/ERD.md'],
  ['الشاشات', 'استخرج شاشات الطالب والمسؤول وحالات الانتظار والرفض والتلف من الصلاحيات.', '/learn/screen-inventory', 'جرد الشاشات', 'docs/SCREEN_INVENTORY.md'],
  ['التنفيذ والتحقق', 'طبّق على رحلة واحدة في مشروعك. حدّد شو تحققت منه ببيانات تمثيلية وشو تحققت منه بعد الربط الفعلي.', '/learn/full-stack-journey-testing', 'اختبار الرحلة المتكاملة', 'docs/TEST_RESULTS.md'],
] as const;
export default function BorrowHubPage() {
  return <CopyTextDirectoryScope><div className="borrowhub-surface min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8" dir="rtl"><div className="mx-auto max-w-6xl">
    <Link href="/" className={`mb-6 ${quickLink}`}>→ الرئيسية</Link>
    <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">مثال تعليمي — ليس مشروعًا إلزاميًا</span>
      <h1 className="mt-4 text-3xl font-black sm:text-5xl">BorrowHub — من الفكرة إلى تصميم قابل للتنفيذ</h1>
      <p className="mt-4 leading-8 text-[var(--text-muted)]">نظام استعارة معدات جامعية. يبحث الطالب عن المعدات ويقدم طلبًا عند تحقق شروط الأهلية؛ يراجع مسؤول المعمل أو المستودع الطلبات ويسجل التسليم والإرجاع المادي ويتابع المخزون والتلف. استخدمه لمقارنة المنهج مع مشروعك الخاص.</p>
      <a href="#borrowhub-scenario-lab" className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--action-bg)] px-4 py-2 text-sm font-bold text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">جرّب مختبر الحالات</a>
    </header>
    <nav aria-labelledby="case-guide" className={panel}>
      <h2 id="case-guide" tabIndex={-1} className={`text-lg font-black ${jumpTarget}`}>اختصارات دراسة الحالة</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">ابدأ بالسؤال اللي عندك. إذا لسه ما اخترت حالة للاختبار، اقرأ القاعدة والأدوار أولًا، وبعدين جرّب المختبر.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {jumps.map(([id, label]) => <li key={id}><a href={`#${id}`} className={`${quickLink} w-full border border-[var(--border-color)] bg-[var(--bg-card-subtle)]`}>{label}</a></li>)}
      </ul>
    </nav>
    <aside role="note" className="mt-6 rounded-2xl border border-amber-400 bg-amber-50 p-5 leading-8 text-amber-950">
      <strong>تنبيه مراجعة PRD:</strong> قواعد المصدر الأحدث أدناه خاصة بالمثال. إذا ظهر تعارض مع PRD المعتمد، وثّق النصين وسؤال القرار واطلب مراجعة المالك؛ لا تحسمه بصمت ولا تغيّر PRD تلقائيًا. نسخة PRD للحالة غير مرفوعة هنا، لذلك لا ندّعي مطابقة مكتملة. الغرامات والحظر التلقائي والتوقيع الإلزامي ليست قرارات في هذه القواعد التسع.
    </aside>
    <section aria-label="الأدوار والصلاحيات" className={panel}><h2 className="text-xl font-black">الأدوار والصلاحيات</h2><dl className="mt-4 grid gap-4 md:grid-cols-2"><div><dt className="font-bold" dir="ltr">Student</dt><dd className="mt-2 leading-8 text-[var(--text-muted)]">التسجيل ومتابعة حالة الحساب والتصفح وتقديم الطلب ومتابعة طلباته وإلغاء الطلب المعلّق ضمن الشروط.</dd></div><div><dt className="font-bold" dir="ltr">Administrator / Staff</dt><dd className="mt-2 leading-8 text-[var(--text-muted)]">مراجعة الحسابات وإدارة الكتالوج والموافقة أو الرفض وتأكيد التسليم والإرجاع ورصد التلف ومتابعة التأخر.</dd></div></dl></section>
    <section aria-label="قواعد العمل الموثقة" className={panel}>
      <h2 id="case-rules" tabIndex={-1} className={`text-xl font-black ${jumpTarget}`}>قواعد العمل الموثقة (9)</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">بعد كل قاعدة روابط للحالات اللي بتختبرها. بعض الحالات بتجمع أكثر من قاعدة؛ اقرأ الشرط والنتيجة بكل حالة.</p>
      <ol className="mt-4 list-decimal space-y-3 pe-6 text-sm leading-7 text-[var(--text-muted)]">
        {rules.map((rule, index) => <li key={rule} id={borrowHubRuleId(index + 1)} tabIndex={-1} className={`rounded-md ${jumpTarget}`}>
          <p>{rule}</p>
          <div className="mt-1 flex flex-wrap gap-x-2">
            {scenariosForBorrowHubRule(index + 1).map(scenario => <a key={scenario.id} href={`#${borrowHubCaseId(scenario.id)}`} className={quickLink}>تمرين: {scenario.title}</a>)}
          </div>
        </li>)}
      </ol>
      <details className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm leading-7 text-[var(--text-muted)]">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الطلب اتلغى. هل تزيد الكمية المتاحة؟</summary>
        <p><strong>تمرين افتراضي:</strong> حالة طلب صارت «ملغى». هذا تغيير بحالة الطلب، مش دليل إن وحدة كانت محجوزة له أصلًا. لو الطلب ما خصّص أي وحدة، ما في وحدة تتحرّر بسببه.</p>
        <p className="mt-2">قبل ما تتوقع تغيير الكمية، ارجع لقرار يحدّد متى تنحجز الوحدة ومتى يتحرّر الحجز. القواعد التسع المعروضة ما بتحدّد أثر إلغاء الطلب المعلّق على المخزون. إذا القرار مش موثّق، سجّل السؤال وخلّي نتيجة المخزون المتوقعة «لم تُحسم». هذا مش تعديل لقواعد BorrowHub.</p>
        <a href="/templates#starter-decisions-log" className={`mt-1 ${quickLink}`}>سجّل سؤال أثر الإلغاء على المخزون</a>
      </details>
      <p className="mt-4 leading-7 text-[var(--text-muted)]">هذه قواعد BorrowHub وليست قالبًا عامًا؛ حدد حدود مشروعك أنت بناءً على متطلباته.</p>
      <ReturnToGuide />
    </section>
    <BorrowHubScenarioLab />
    <CaseStudyTools />
    <section aria-label="جداول المثال الخمسة" className={panel}><h2 id="case-data" tabIndex={-1} className={`text-xl font-black ${jumpTarget}`}>جداول المثال الخمسة</h2><ul className="mt-4 space-y-3">{tables.map(([name, purpose]) => <li key={name}><code dir="ltr" className="font-bold text-[var(--primary)]">{name}</code><p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">{purpose}</p></li>)}</ul><p className="mt-4 leading-8 text-[var(--text-muted)]">العلاقات: الطالب يقدم طلبات، والمعدة ترتبط بطلبات وتنتمي لفئة، وكل طلب له سجل إجراءات ينفذها مسؤول. تحدي المراجعة: كيف تضمن اتساق available/reserved/borrowed/damaged مع الإجمالي عند طلبين متزامنين؟ دوّن القيود والتحديثات الذرية وأسئلتك في docs/database-review.md؛ لا تفترض أن الرسم وحده يضمن سلامة المخزون.</p><ReturnToGuide /></section>
    <section aria-labelledby="case-stages" className={panel}><h2 id="case-stages" tabIndex={-1} className={`text-xl font-black ${jumpTarget}`}>اربط المثال بمرحلة مشروعك</h2><details className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 sm:px-4">
        <summary className={`min-h-[44px] cursor-pointer rounded-lg py-2 font-bold leading-7 ${jumpTarget}`}>جرّب نقل طريقة الاختبار، مش رقم القاعدة</summary>
        <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">في BorrowHub، الحدّ طلبان نشطان. أما مثالنا الثاني فهو تطبيق افتراضي لحجز غرف الأندية: نفترض إن صاحب المشروع حدّد حجزًا مؤكّدًا واحدًا لكل نادٍ، واتفق إن وجود حجز مؤكّد يمنع تقديم طلب جديد. ولسه ما قرّر إذا الطلب المعلّق يُحسب ضمن الحدّ.</p>
        <dl className="mt-3 grid gap-2 text-sm leading-7">
          <div><dt className="font-bold">تحت الحدّ</dt><dd>نادٍ بلا حجوزات أو طلبات، والغرفة متاحة وباقي الشروط متحقّقة: المتوقّع إن الحدّ ما يمنع طلبه الأول.</dd></div>
          <div>
            <dt className="font-bold">عند الحدّ</dt>
            <dd>
              <p>نادٍ عنده حجز مؤكّد: المتوقّع رفض الطلب الإضافي برسالة واضحة، بدون إنشاء حجز إضافي أو تغيير الحجز الموجود.</p>
              <p className="mt-1"><strong>الدليل المطلوب مش الرسالة لحالها:</strong> في بيئة اختبار معزولة، دوّن معرّف الحجز الاصطناعي القائم وحالته قبل الطلب. بعد الرفض، اقرأ نفس الحجز وتحقّق إن حالته ما تغيّرت، وافحص إن المحاولة الجديدة ما أنشأت حجزًا. إذا فحصت الرسالة بس، سجّل «أثر المحاولة على الحجوزات لم يُفحص».</p>
            </dd>
          </div>
          <div>
            <dt className="font-bold">نفس الحدّ، نادٍ مختلف</dt>
            <dd>
              <p>نادٍ «أ» عنده حجز مؤكّد. أعد الحالة من نفس البداية، لنفس الغرفة المتاحة، لكن هذه المرة اللي يقدّم الطلب هو نادٍ «ب» ما عنده حجوزات أو طلبات، وباقي الشروط متحقّقة. المتوقّع: حدّ النادي «أ» ما يمنع طلب النادي «ب»، وحجز «أ» يظلّ كما هو.</p>
              <p className="mt-1">في مشروعك، اسأل أولًا: الحدّ على مين؟ على الحساب، أو الفريق، أو النظام كله؟ إذا كان على مجموعة، افحص مجموعة ثانية قبل ما تعتبر إن الرفض دليل على تطبيق القاعدة صح.</p>
            </dd>
          </div>
          <div>
            <dt className="font-bold">الطلب انرفض، بس لأي سبب؟</dt>
            <dd>
              <p>تخيّل إن النادي عنده حجز مؤكّد والغرفة المطلوبة مش متاحة. إذا ظهر «الطلب مرفوض» وما انضاف حجز، هاي النتيجة لحالها ما بتبيّن إذا حدّ النادي هو اللي منع الطلب. ممكن سبب الرفض بس إن الغرفة مش متاحة.</p>
              <p className="mt-1"><strong>افصل الحالتين:</strong> في بيئة اختبار معزولة، ابدأ بطلب صالح لغرفة متاحة، من نادٍ تحت الحدّ. تحقّق أولًا إن الطلب ممكن يمرّ بهاي البداية. أعد تهيئة البيانات، وجرّب نفس الطلب بنفس الدور والغرفة والفترة، لكن هالمرة للنادي حجز مؤكّد بغرفة ثانية. المتوقّع إن الطلب الأول يمرّ والثاني ينرفض بسبب الحدّ، من دون حجز جديد أو تغيير الحجز القائم في الحالة الثانية.</p>
              <p className="mt-1">في مشروعك اكتب شو ثبّتت وشو غيّرت. إذا التجربة الأولى انرفضت كمان، لا تسجّل إن اختبار الحدّ نجح. وثّق الرفض اللي شفته، وحدّد شو لازم تتأكّد منه قبل إعادة الفحص.</p>
            </dd>
          </div>
          <div>
            <dt className="font-bold">السؤال المفتوح</dt>
            <dd>
              <p>نادٍ عنده طلب معلّق فقط: اكتب «المتوقّع لم يُحسم». لا تنقل تعريف «نشط» أو رقم ٢ من BorrowHub.</p>
              <p className="mt-1">في سجل القرارات اكتب: «هل الطلب المعلّق يُحسب ضمن حدّ النادي؟» المسؤول عن الجواب: صاحب المشروع. المتوقّف عليه: معيار قبول أو رفض الطلب الجديد لما يكون عند النادي طلب معلّق فقط.</p>
              <a href="/templates#starter-decisions-log" className={`mt-1 ${quickLink}`}>سجّل السؤال المفتوح في مسودة القرارات</a>
            </dd>
          </div>
        </dl>
        <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">لم تُشغّل أي حالة في هذا المثال. للحالات اللي قاعدتها محسومة، دوّن البداية والإجراء والمتوقّع في مسودة الاختبار. أضف المشاهَد بعد التنفيذ فقط.</p>
        <div className="my-2 flex flex-wrap gap-x-2">
          <a href={`#${borrowHubRuleId(3)}`} className={quickLink}>راجع قاعدة الحدّ في BorrowHub</a>
          <a href={`/templates#${PROJECT_TEST_RESULTS_DRAFT.id}`} className={quickLink}>افتح المسودة الفارغة واكتب حالة مشروعك</a>
        </div>
      </details>
      <p className="mt-4 text-sm leading-7 text-[var(--text-muted)]">اختَر مرحلة مشروعك. إذا فهمت الفكرة افتح الخطوات مباشرة، وإذا بدك الخلفية افتح الدرس من بدايته. أسماء الملفات أدناه مخرجات تكتبها أنت، مش تنزيلات جاهزة.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {stages.map(([title, description, href, label, output]) => (
          <article key={href} className="min-w-0 rounded-xl border border-[var(--border-color)] p-4">
            <h3 className="font-bold">{title}</h3>
            <p className="my-2 text-sm leading-7 text-[var(--text-muted)]">{description}</p>
            <p className="text-sm leading-7"><strong>مخرج تبدأ فيه:</strong>{' '}<code className="[overflow-wrap:anywhere]"><bdi dir="ltr">{output}</bdi></code></p>
            <div className="mt-2 flex flex-wrap gap-x-2">
              <a href={`${href}#${READER_ANCHORS.steps}`} className={quickLink}>خطوات التطبيق: {label}</a>
              <Link href={href} className={quickLink}>الدرس من البداية: {label}</Link>
            </div>
          </article>
        ))}
      </div>
      <ReturnToGuide />
    </section>
    <section aria-label="ملفات دراسة الحالة" className={panel}><h2 id="case-files" tabIndex={-1} className={`text-xl font-black ${jumpTarget}`}>ملفات دراسة الحالة</h2><p className="mt-3 leading-8 text-[var(--text-muted)]">هذه أسماء المخرجات المرجعية في المصدر، وليست ملفات تنزيل مرفوعة. تظهر حالة التوفر صراحة؛ استعن بالدروس المنشورة أعلاه وبالقوالب العامة، مع إبقاء قواعد المثال منفصلة عن مشروعك.</p><ul className="mt-4 space-y-3">{caseFiles.map(([name, purpose]) => <li key={name} className="rounded-xl border border-[var(--border-color)] p-3"><code dir="ltr" className="block break-all text-sm font-bold">{name}</code><p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">{purpose} — <strong>غير متاح: ملف الحالة غير مرفوع</strong></p></li>)}</ul><aside aria-label="بديل عملي للملفات غير المرفوعة" className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
      <p className="text-sm leading-7 text-[var(--text-muted)]">بدل انتظار ملفات BorrowHub، ابدأ بمسودة فارغة لمشروعك. اكتب قواعد مشروعك ومصادرها أنت؛ المسودة ما بتعيد إنشاء ملف الحالة وما فيها قرارات BorrowHub جاهزة.</p>
      <ul className="mt-1 flex flex-wrap gap-x-2">
        <li><a href={`/templates#${PROJECT_STARTER_DRAFTS[0].id}`} className={quickLink}>ابدأ بملف سياق مشروعك</a></li>
        <li><a href={`/templates#${PROJECT_STARTER_DRAFTS[1].id}`} className={quickLink}>وثّق قواعد مشروعك في سجل القرارات</a></li>
      </ul>
    </aside><div className="flex flex-wrap items-baseline gap-x-3"><Link href="/templates" className={`mt-3 ${quickLink}`}>القوالب العامة وحالة توفرها ←</Link><ReturnToGuide /></div></section>
  </div></div></CopyTextDirectoryScope>;
}
