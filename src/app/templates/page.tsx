import { coursePageMetadata } from '@/src/app/metadata';
import Link from 'next/link';
import { ArrowDownLeft, Download, FileText } from 'lucide-react';
import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { BidiText } from '@/src/components/BidiText';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { AUTHORED_PROJECT_DRAFTS, PROJECT_CONTEXT_EXAMPLE_ID, PROJECT_SKETCH_EVIDENCE_ID, PROJECT_DESIGN_EVIDENCE_DRAFT, PROJECT_HANDOFF_DRAFT, PROJECT_STARTER_DRAFTS, PROJECT_TEST_RESULTS_DRAFT } from '@/src/data/projectStarterDrafts';
import { PRODUCTION_VERSION_LAB_LOOKUP, PRODUCTION_ASSERTION_LAB_LOOKUP, PRODUCTION_DRAFT_LAB_LOOKUP, PRODUCTION_CLEAN_START_LAB_LOOKUP, PRODUCTION_ROLLBACK_LAB_LOOKUP, PRODUCTION_INCIDENT_LAB_LOOKUP, PRODUCTION_HANDOFF_LAB_LOOKUP } from '@/src/data/productionSupplement';
import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { REFERENCE_TEMPLATE_GROUPS, referenceCardId } from '@/src/lib/templateStages';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { COURSE_MATERIALS_DOWNLOAD_PATH, HANDOFF_ACCESS_EXAMPLE_ID, PORTFOLIO_SHEET_PATH, QA_BLOCKED_SETUP_EXAMPLE_ID, QA_RETEST_EXAMPLE_ID, PRODUCTION_WORKSHEETS, PRODUCTION_WORKSHEET_DIRECTORY_ID, RELEASE_WORKSHEET_ID, TEST_EVIDENCE_WORKSHEET_ID, productionWorksheetCardId, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { ReferenceTemplateFinder } from './ReferenceTemplateFinder';

export const metadata = coursePageMetadata(
  'القوالب المرجعية ومسودات المشروع',
  'اختَر مرجع المرحلة أو انسخ مسودة Markdown لسياق مشروعك وسجل القرارات وأدلة التصميم ونتائج الاختبارات والتسليم.',
);

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';
const draftIndexLinkId = (id: string) => `project-draft-index-${id}`;
const referenceIndexLinkId = (id: string) => `reference-name-index-${id}`;
const deliveryChoices = [
  { file: 'HANDOFF.md', label: 'سلّم نسخة محددة لمستلم', detail: 'وثّق شو سلّمت، وهل المستلم قدر يفتح الأدلة، ومين بيقرّر القبول.', href: `#${PROJECT_HANDOFF_DRAFT.id}` },
  { file: 'release-checklist.md', label: 'قرّر النشر أو التأجيل', detail: 'وثّق شو جرّبت على النسخة المرشّحة، وشروط الإيقاف وخطة الرجوع.', href: productionWorksheetPath(18, RELEASE_WORKSHEET_ID) },
  { file: 'portfolio-evidence.md', label: 'رتّب أدلة مشروعك للمراجعة', detail: 'اربط كل نتيجة بموضعها في دليل موجود. الفهرس ما بيحلّ محل التقرير أو قرار القبول.', href: PORTFOLIO_SHEET_PATH },
] as const;

const handoffApprovalId = 'handoff-receipt-vs-approval';
const handoffRepeatId = 'handoff-rerun-starting-data';
const handoffPackageEvidenceId = 'handoff-package-missing-attachment';
const handoffExamples = [
  [handoffApprovalId, 'الحزمة وصلت بس القبول لسه معلّق'],
  [HANDOFF_ACCESS_EXAMPLE_ID, 'دليل الاختبار ما فتح للمستلم'],
  [handoffPackageEvidenceId, 'مرفق ناقص بعد فك الضغط'],
  [handoffRepeatId, 'المستلم شاف نفس النتيجة بس بدأ من بيانات ثانية'],
] as const;
const handoffIndexRowId = (id: string) => `handoff-row-${id}`;
const handoffJump = `inline-flex min-h-[44px] scroll-mt-32 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`;

function HandoffExampleReturn({ id }: { id: (typeof handoffExamples)[number][0] }) {
  return <a href={`#${handoffIndexRowId(id)}`} className={`mt-2 ${handoffJump}`}>ارجع لنفس الحالة في الفهرس</a>;
}

const qaUnchangedCountId = 'qa-unchanged-row-count';

const relatedReferenceDrafts: Partial<Record<Parameters<typeof referenceCardId>[0], {
  draft: typeof AUTHORED_PROJECT_DRAFTS[number];
  use: string;
}>> = {
  'project-brief': { draft: PROJECT_STARTER_DRAFTS[0], use: 'ابدأ بتوثيق المشكلة وحدود النسخة الأولى.' },
  'decision-log': { draft: PROJECT_STARTER_DRAFTS[1], use: 'افصل القرار المعتمد عن السؤال اللي لسه مفتوح.' },
  'requirements-review': { draft: PROJECT_STARTER_DRAFTS[2], use: 'سجّل نواقص ومتطلبات بدها توضيح. المسودة ما بتكتب وثيقة المتطلبات بدلًا عنك.' },
  'design-md': { draft: PROJECT_DESIGN_EVIDENCE_DRAFT, use: 'دوّن مصدر القيم وحدودها في المسودة الفارغة. هي مش ملف تصميم معتمد؛ انقل إلى DESIGN.md القيم اللي تحقّقت منها فقط.' },
  'qa-checklist': { draft: PROJECT_TEST_RESULTS_DRAFT, use: 'سجّل اللي شفته بكل فحص، واترك اللي ما شغّلته واضح.' },
};

export default function TemplatesPage() {
  return <div className="min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
    <div className="mx-auto max-w-6xl">
      <Link href="/" className={`mb-6 inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--primary)] ${focusRing}`}>→ الرئيسية</Link>
      <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-card-subtle)] px-3 py-1 text-xs font-bold text-[var(--primary)]"><FileText className="h-4 w-4" aria-hidden="true" /> مراجع لبناء مخرجات مشروعك</span>
        <h1 className="mt-4 text-3xl font-black sm:text-5xl">القوالب المرجعية الأربعة عشر</h1>
        <p className="mt-4 max-w-3xl leading-8 text-[var(--text-muted)]">اختَر حسب اللي بدك تعمله هلا: تقرأ الحقول، تبدأ ملف لمشروعك، أو توثّق تمرين محاضرة.</p>
        <nav aria-labelledby="template-resource-chooser" className="mt-5">
          <h2 id="template-resource-chooser" className="text-base font-black">شو بدك تستخدم؟</h2>
          <ul className="mt-2 grid gap-3 md:grid-cols-3">
            {[
              { id: 'reference', title: 'بطاقات مرجعية', description: 'اقرأ الحقول أو انسخها. البطاقات نفسها ما إلها ملف للتنزيل.', href: '#template-stages-heading', label: 'اختَر القوالب حسب المرحلة' },
              { id: 'draft', title: 'ملفات تبدأ فيها مشروعك', description: 'مسودات Markdown فارغة للتعبئة، بتقدر تنسخها أو تنزّلها من قسم المسودات.', href: '#template-starters', label: 'ابدأ بمسودة قابلة للنسخ ↓' },
              { id: 'lecture', title: 'قوالب لتطبيق المحاضرات', description: 'ملفات Markdown فارغة لتوثيق تمرين. شوف مثال المحاضرة أو اختَر ملفها للتنزيل.', href: `#${PRODUCTION_WORKSHEET_DIRECTORY_ID}`, label: 'قوالب مسار الإنتاج ↓' },
            ].map(({ id, title, description, href, label }) => <li key={id} className="flex min-w-0 flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2">
              <h3 className="text-sm font-black">{title}</h3>
              <p id={`template-resource-${id}`} className="mb-1 flex-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={description} /></p>
              <a href={href} aria-describedby={`template-resource-${id}`} className={`inline-flex min-h-[44px] items-center self-start rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{label}</a>
            </li>)}
          </ul>
        </nav>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          <a href="#starter-test-results" className={`inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>افتح مسودة نتائج الاختبارات ↓</a>
          <a href="#starter-handoff" className={`inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>افتح مسودة تسليم المشروع ↓</a>
          <Link href="/tools" className={`inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>دليل الأدوات ووقت استخدامها ←</Link>
        </div>
      </header>

      <section aria-labelledby="reference-template-finder-title" className="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <h2 id="reference-template-finder-title" tabIndex={-1} className={`scroll-mt-28 text-lg font-black ${focusRing}`}>بدك بطاقة مرجع معيّنة؟</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ابحث عن واحدة من البطاقات المرجعية الأربعة عشر، أو اكتب اسم ملف مطابق لفتح مسودة مشروع أو قالب محاضرة أو فهرس ملف الإنجاز أو أحد مختبرات الإنتاج الإضافية. البحث بيفتح الوجهة للمراجعة وما بنزّل أي ملف لحاله.</p>
        <ReferenceTemplateFinder projectDrafts={AUTHORED_PROJECT_DRAFTS.map(({ id, path }) => ({ id, path }))} />
        <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
          <summary className={`min-h-[44px] cursor-pointer rounded-md py-2.5 text-sm font-bold leading-6 ${focusRing}`}>افتح فهرس أسماء القوالب بدون بحث</summary>
          <p className="border-t border-[var(--border-color)] pt-2 text-xs leading-6 text-[var(--text-muted)]">هاي روابط لبطاقات قراءة ونسخ حقول، مش لملفات تنزيل. مسودات المشروع والقوالب القابلة للتنزيل إلها أقسام منفصلة تحت الفهرس.</p>
          <nav aria-label="روابط بطاقات القوالب المرجعية" className="grid gap-4 py-3 sm:grid-cols-2">
            {REFERENCE_TEMPLATE_GROUPS.map(group => <div key={group.id} className="min-w-0">
              <h3 id={`${group.id}-index-title`} className="text-sm font-bold">{group.title}</h3>
              <ul aria-labelledby={`${group.id}-index-title`} className="mt-1 grid gap-1">
                {group.templates.map(template => <li key={template.id}>
                  <a id={referenceIndexLinkId(template.id)} href={`#${referenceCardId(template.id)}`} className={`flex min-h-[44px] min-w-0 scroll-mt-28 items-center rounded-md px-2 py-1.5 text-sm font-bold leading-6 text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>
                    <bdi dir="auto" className="[overflow-wrap:anywhere]">{template.name}</bdi>
                  </a>
                </li>)}
              </ul>
            </div>)}
          </nav>
        </details>
        <nav aria-label="تصفّح الملفات المتاحة بدون بحث" className="mt-4 border-t border-[var(--border-color)] pt-3">
          <p className="text-sm leading-7 text-[var(--text-muted)]">بدون بحث، بتقدر تفتح مسودة حسب اسم الملف، أو تروح لقوالب محاضرات الإنتاج أو لفهرس أدلة ملف الإنجاز. فتح الرابط ما بنزّل الملف تلقائيًا.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <a href="#template-starters" className={`inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>مسودات لبدء المشروع</a>
            <a href={`#${PRODUCTION_WORKSHEET_DIRECTORY_ID}`} className={`inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>قوالب محاضرات الإنتاج</a>
            <a href={PORTFOLIO_SHEET_PATH} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
              <span>افتح فهرس أدلة ملف الإنجاز:</span> <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]"><code>portfolio-evidence.md</code></bdi>
            </a>
          </div>
          <h3 id="project-drafts-file-index" tabIndex={-1} className={`mt-2 scroll-mt-28 rounded-md text-sm font-bold ${focusRing}`}>أسماء مسودات المشروع</h3>
          <ul aria-labelledby="project-drafts-file-index" className="mt-2 grid gap-2 sm:grid-cols-2">
            {AUTHORED_PROJECT_DRAFTS.map(draft => <li key={draft.id} className="min-w-0">
              <a id={draftIndexLinkId(draft.id)} href={`#${draft.id}`} className={`flex min-h-[44px] min-w-0 scroll-mt-28 flex-wrap items-center gap-x-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
                <span>{draft.title}:</span> <bdi dir="ltr" className="min-w-0 break-all">{draft.path}</bdi>
              </a>
            </li>)}
          </ul>
        </nav>
      </section>

      <nav aria-labelledby="project-drafts-example-index" className="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <h2 id="project-drafts-example-index" className="font-black">أمثلة محلولة قبل ما تعبّي المسودة</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">اقرأ المثال للتدريب، أو افتح مسودّته الفارغة عشان تكتب من مشروعك. فتح المسودة ما بينزّل الملف ولا بينقل إجابة المثال.</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-3">
          {([
            [PROJECT_CONTEXT_EXAMPLE_ID, 'كيف تكتب سياق المشروع؟', PROJECT_STARTER_DRAFTS[0]],
            ['decisions-replaced-example', 'كيف توثّق قرارًا تغيّر؟', PROJECT_STARTER_DRAFTS[1]],
            ['prd-stale-decision-example', 'كيف تراجع معيار قبول قديم؟', PROJECT_STARTER_DRAFTS[2]],
          ] as const).map(([id, label, draft]) => <li key={id} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1">
            <a href={`#${id}`} className={`flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{label}</a>
            <a href={`#${draft.id}`} className={`flex min-h-[44px] flex-wrap items-center gap-x-1.5 rounded-md px-1 text-xs font-bold text-[var(--text-main)] underline underline-offset-4 ${focusRing}`}>
              <span>افتح مسودة فارغة:</span> <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]"><code>{draft.path.split('/').at(-1)}</code></bdi>
            </a>
          </li>)}
        </ul>
      </nav>

      <nav aria-labelledby="template-stages-heading" className="my-6">
        <h2 id="template-stages-heading" tabIndex={-1} className={`scroll-mt-28 rounded-md text-lg font-black ${focusRing}`}>بأي مرحلة أنت؟</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">هاي أربع مجموعات للبطاقات المرجعية، مش مراحل مسار التعلّم الست. اختَر حسب الشغل اللي بإيدك، وما لازم تمرّ عليهم بالترتيب.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {REFERENCE_TEMPLATE_GROUPS.map((group, index) => <li key={group.id}>
            <a id={`${group.id}-shortcut`} href={`#${group.id}`} className={`flex h-full min-h-[44px] scroll-mt-28 flex-col gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 hover:border-[var(--primary)] ${focusRing}`}>
              <span className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--primary)]"><span>المرحلة {index + 1}</span><ArrowDownLeft className="h-4 w-4 shrink-0" aria-hidden="true" /></span>
              <span className="text-sm font-black">{group.title} <span className="text-xs font-medium text-[var(--text-muted)]">({group.templates.length})</span></span>
              <span className="text-xs leading-6 text-[var(--text-muted)]">{group.cue}</span>
            </a>
          </li>)}
        </ul>
      </nav>

      <section id="template-starters" aria-labelledby="template-starters-title" tabIndex={-1} className={`my-6 scroll-mt-28 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6 ${focusRing}`}>
        <OpenDetailsFragment prefix="starter-" openBeforeNavigation />
        <h2 id="template-starters-title" className="text-xl font-black">مسودات لبدء مشروعك</h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-muted)]">هاي مسودات Markdown مستقلة عن القوالب المرجعية. انسخ المسودة أو نزّلها، وحطّها بمشروعك في المسار الموضّح وعبّي الأقواس بالمعلومات اللي عندك. اللي لسه ما بتعرفه، اتركه سؤالًا مفتوحًا.</p>
        <div className="mt-4 space-y-3">
          {PROJECT_STARTER_DRAFTS.map((draft, index) => <ProjectDraftDetails key={draft.path} draft={draft} number={index + 1} />)}
        </div>
        <section aria-labelledby={PROJECT_CONTEXT_EXAMPLE_ID} className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 text-[var(--text-muted)]">
          <h3 id={PROJECT_CONTEXT_EXAMPLE_ID} tabIndex={-1} className={`scroll-mt-28 rounded-md font-black text-[var(--text-main)] ${focusRing}`}>مثال تعبئة مسودة سياق المشروع</h3>
          <p className="mt-1">مثال تدريبي من <bdi dir="ltr">BorrowHub</bdi>، مش نتيجة مقابلة أو فحص اتعمل.</p>
          <dl className="mt-2 space-y-2">
            <div><dt className="font-bold text-[var(--text-main)]">المشكلة والمستخدم</dt><dd>الطالب بده يعرف إذا الكاميرا متاحة قبل ما يروح للمختبر.</dd></div>
            <div><dt className="font-bold text-[var(--text-main)]">ما نفترضه ولسه بدّه تحقق</dt><dd>نفترض إن قائمة المعدات بتقلّل المشاوير غير الضرورية. قبل ما نعرض الحل، نسأل عن موقف صار فعلًا ونوثّق الردّ ومصدره.</dd></div>
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]">كيف تسأل من غير ما تلقّن الإجابة؟</dt>
              <dd><strong>بدل:</strong> «مش أحسن لو عملنا قائمة توفر عليك المشوار؟» <strong>اسأل:</strong> «آخر مرة احتجت كاميرا، شو عملت عشان تعرف إذا كانت متاحة؟»</dd>
              <dd className="mt-1">لو قال طالب في المثال «سألت مسؤول المختبر»، سجّلها كإجابة طالب واحد عن هالموقف، مش قاعدة لكل الطلاب. وإذا ما قابلت حدا، خلّيها فرضية بحاجة للتحقّق؛ لا تكتب جوابًا من عندك.</dd>
            </div>
            <div><dt className="font-bold text-[var(--text-main)]">حدود النسخة الأولى ودليل النجاح</dt><dd>القائمة تعرض توفّر المعدات فقط. طلب الاستعارة مؤجّل. في بيانات تجريبية فيها كاميرا متاحة وأخرى غير متاحة، افتح القائمة وتحقّق إنك بتقدر تميّز بينهم. حالة الفحص الآن: لم يُنفّذ.</dd></div>
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]">عندك مسودة قديمة؟ عدّل السطر الناقص بس</dt>
              <dd>إذا ملف <bdi dir="ltr"><code>PROJECT_CONTEXT.md</code></bdi> عندك فيه وصف المستخدم وحدود النسخة، خلّيهم زي ما هم. مثلًا، لو مكتوب «القائمة بتوفّر مشاوير» من غير مصدر، انقلها لخانة «افتراض يحتاج تحققًا»، مش لخانة «ملاحظة».</dd>
              <dd className="mt-1">ضيف بجانبها سؤال التحقّق، واترك الملاحظة فارغة لحد ما تسمع جوابًا حقيقيًا وتكتب مصدره وتاريخه. راجع الفرق بين النسختين قبل ما تعتمد التعديل؛ ما تستبدل الملف بالمسودة الفارغة.</dd>
            </div>
          </dl>
          <section aria-labelledby={PROJECT_SKETCH_EVIDENCE_ID} className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <h4 id={PROJECT_SKETCH_EVIDENCE_ID} tabIndex={-1} className={`scroll-mt-28 rounded-md font-bold text-[var(--text-main)] ${focusRing}`}>القارئ عرف المتاح بعد تلميح. شو بنكتب؟</h4>
            <p className="mt-1"><strong>مثال افتراضي مستقل:</strong> على رسم ورقي فيه ثلاث قطع تجريبية، سألنا قارئًا «أي قطعة بتقدر تستخدمها الآن؟». بالبداية اختار قطعة غير متاحة. بعد ما قلنا له «شوف خانة الحالة»، اختار القطعة المتاحة.</p>
            <dl className="mt-2 space-y-2">
              <div><dt className="font-bold">قبل التلميح</dt><dd>الاختيار خالف المتوقّع في المحاولة الأولى.</dd></div>
              <div><dt className="font-bold">بعد التلميح</dt><dd>وصل للإجابة بمساعدة. اكتب شو قلت له؛ لا تسجّلها كأنه فهم الرسم لحاله.</dd></div>
              <div><dt className="font-bold">حدود الدليل</dt><dd>هاي ملاحظة عن رسم ورقي وقارئ واحد في المثال. ما فحصنا التطبيق ولا مصدر بيانات التوفّر. بعد توضيح خانة الحالة، جرّب رسمًا مشابهًا مع قارئ ما سمع التلميح، وسجّلها كمحاولة جديدة بدل ما تستبدل الأولى.</dd></div>
            </dl>
            <p className="mt-2"><strong>ولو اختار الصح من أول مرة؟</strong> إذا قال «خمّنت لأنها أول قطعة»، سجّل «الاختيار طابق المتوقّع، لكن القارئ قال إنه خمّن». إذا ما قال سبب، سجّل «سبب الاختيار غير معروف» بدل ما تفترض إنه خمّن أو فهم. ولتفحص وضوح خانة الحالة، جرّب الرسم مع قارئ جديد والقطعة المتاحة بمكان مختلف من القائمة. سجّلها كمحاولة منفصلة.</p>
            <p className="mt-2"><strong>ولو القارئ قال «كنت متأكّد إن اختياري صح»؟</strong> سجّل كلامه عن ثقته منفصل عن اللي شفته: «قال إنه كان متأكد» و«اختار قطعة غير متاحة قبل التلميح». الثقة مش دليل إن الاختيار طابق المتوقع. وإذا ما سألته عن ثقته، سجّل «لم يُسأل» بدل ما تعطيه تقدير من عندك. اللي بتراجعه في الرسم هو موضع الالتباس، مثل خانة الحالة، مش درجة ثقة القارئ.</p>
            <p className="mt-2">في مسودة مشروعك، استخدم قسم «تجربة رسم مبكّرة» لتكتب نسخة الرسم، السؤال، والاختيار قبل المساعدة وبعدها. إذا ما جرّبت، اكتب «لم يُنفّذ».</p>
          </section>
          <a href="#starter-project-context" className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع للمسودة الفارغة واكتب سياق مشروعك</a>
        </section>
      </section>

      <section aria-labelledby="template-design-evidence-title" className="my-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <h2 id="template-design-evidence-title" className="text-xl font-black">مسودة لتوثيق أدلة التصميم</h2>
        <p className="mt-2 pb-3 text-sm leading-7 text-[var(--text-muted)]">قبل نقل القيم إلى DESIGN.md، دوّن شو بيّن المصدر وشو لسه مجهول. هاي مسودة للنسخ أو التنزيل، مش ملف التصميم النهائي ولا دليل إن الفحوصات اشتغلت.</p>
        <ProjectDraftDetails draft={PROJECT_DESIGN_EVIDENCE_DRAFT} />
      </section>

      <section aria-labelledby="template-test-results-title" className="my-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <h2 id="template-test-results-title" className="text-xl font-black">مسودة لتوثيق الاختبارات</h2>
        <p className="mt-2 pb-3 text-sm leading-7 text-[var(--text-muted)]">سجّل كل حالة لوحدها: شو توقعت، شو شفت، وشو لسه ما شغّلته. بعدين اربط التقرير بملف التسليم بدل تكرار النتائج.</p>
        <nav aria-label="اختَر ملف توثيق الاختبار" className="mb-4 grid gap-2 sm:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 pb-3">
            <a href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} aria-describedby="template-test-practice-help" className={`inline-flex min-h-[44px] items-center rounded-md text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>تمرّن على حالة واحدة من المحاضرة</a>
            <p id="template-test-practice-help" className="text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr"><code>qa-evidence.md</code></bdi> ورقة تدريب فارغة لتمييز المتوقّع عن المشاهَد. تعبئة المثال ما بتثبت نتيجة على مشروعك.</p>
          </div>
          <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 pb-3">
            <a href={`#${PROJECT_TEST_RESULTS_DRAFT.id}`} aria-describedby="template-test-report-help" className={`inline-flex min-h-[44px] items-center rounded-md text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>وثّق فحوصات مشروعك للتسليم</a>
            <p id="template-test-report-help" className="text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr"><code>{PROJECT_TEST_RESULTS_DRAFT.path}</code></bdi> مسودة تقرير تحتفظ فيها بمحاولاتك الفعلية والنسخ وحالات «لم يُشغّل».</p>
          </div>
        </nav>
        <nav aria-label="أمثلة توثيق الاختبار حسب الحالة" className="mb-3 flex flex-wrap gap-x-3 text-sm">
          {[
            ['qa-partial-check', 'فحصت جزءًا من المعيار'],
            [QA_RETEST_EXAMPLE_ID, 'أعدت الاختبار بعد تعديل'],
            ['qa-criterion-change', 'تغيّر معيار القبول'],
          ].map(([id, label]) => <a key={id} href={`#${id}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{label}</a>)}
        </nav>
        <ProjectDraftDetails draft={PROJECT_TEST_RESULTS_DRAFT} />
        <div className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-muted)]">
          <p><strong>الفحص وقف قبل الإجراء؟</strong> اكتب «لم يُشغّل» للحالة، وسجّل آخر خطوة تمت والعائق تحت «الدليل أو سبب عدم التشغيل». فشل التجهيز مش نتيجة فشل للميزة.</p>
          <a href={'/learn/production/15#' + QA_BLOCKED_SETUP_EXAMPLE_ID} className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف مثال توثيق عائق التجهيز</a>
        </div>
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id="qa-partial-check" className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>ظهرت رسالة الخطأ، بس ما فحصنا التخزين. شو بنكتب؟</summary>
          <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> المطلوب من طلب استعارة تجريبي ناقص حقل: تظهر رسالة الخطأ وما ينضاف سجل جديد. في المثال ظهرت الرسالة المتوقّعة، بس فحص سجلّ الطلبات في قاعدة الاختبار ما انشغّل.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل «رسالة الخطأ: طابقت المتوقع» و«عدم إنشاء سجل: لم يُفحص». لا تعطي الحالة كلها نجاح، ولا تمحُ الجزء اللي فحصته بكلمة «لم يُشغّل». اكتب شو اكتمل وشو لسه بده تحقق.</p>
          <section aria-labelledby={qaUnchangedCountId} className="mt-3 border-s-2 border-[var(--border-color)] ps-3 text-sm leading-7 text-[var(--text-muted)]">
            <h3 id={qaUnchangedCountId} tabIndex={-1} className={`scroll-mt-28 rounded-md font-bold text-[var(--text-main)] ${focusRing}`}>ولو العدد ما تغيّر؟</h3>
            <p>في حالة افتراضية ثانية، المعيار كمان يشترط إن محاولة تعديل ناقصة ما تغيّر الطلب الموجود. بقراءة مستقلة من قاعدة اختبار، العدد ظلّ واحد، لكن نفس الطلب الاصطناعي <bdi dir="ltr"><code>REQ-101</code></bdi> كان «معلّق» قبل المحاولة وصار «ملغى» بعدها.</p>
            <p className="mt-1">سجّل إن رسالة الرفض طابقت المتوقع، لكن شرط بقاء الطلب كما هو فشل. ثبات العدد ما بيثبت ثبات البيانات. اربط قراءة قبل وبعد لنفس المعرّف، ولا تستنتج سبب التغيير من المشاهدة وحدها.</p>
          </section>
          <a href={`#${PROJECT_TEST_RESULTS_DRAFT.id}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع للمسودة وسجّل حدود الفحص</a>
        </details>
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id={QA_RETEST_EXAMPLE_ID} className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>مثال: ليش ما نمسح نتيجة الاختبار القديمة بعد الإصلاح؟</summary>
          <div className="space-y-3 text-sm leading-7 text-[var(--text-muted)]">
            <p><strong>مثال افتراضي من BorrowHub:</strong> المعيار نفسه في كل محاولة: بعد حفظ طلب استعارة صالح ببيانات تجريبية، يظهر الطلب مرة واحدة بقائمة الطالب.</p>
            <dl className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <dt className="font-bold text-[var(--text-main)]">١. النسخة أ · Chromium</dt>
                <dd>ظهرت رسالة الحفظ لكن الطلب ما ظهر بالقائمة. <strong>فشل.</strong></dd>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <dt className="font-bold text-[var(--text-main)]">٢. النسخة ب · Chromium</dt>
                <dd>في إعادة الاختبار بنفس البيانات، ظهر الطلب مرة واحدة. <strong>نجح في هذه المحاولة.</strong></dd>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <dt className="font-bold text-[var(--text-main)]">٣. النسخة ب · Safari</dt>
                <dd>ما فتحنا Safari في هذا المثال. <strong>لم يُنفّذ.</strong></dd>
              </div>
            </dl>
            <p>معرّف الحالة <bdi dir="ltr"><code>TEST-001</code></bdi> بضل نفسه لأن معيار القبول ما تغيّر. أعطِ كل تشغيل معرّفًا مستقلًا: سجّل فشل النسخة أ باسم <bdi dir="ltr"><code>RUN-01</code></bdi>، ونجاح إعادة الاختبار على النسخة ب باسم <bdi dir="ltr"><code>RUN-02</code></bdi>. بخانة «المحاولة السابقة» في <bdi dir="ltr"><code>RUN-02</code></bdi> حطّ رابط سجل <bdi dir="ltr"><code>RUN-01</code></bdi>، مش نفس معرّف التشغيل.</p>
            <p><strong>إذا تغيّرت بيانات البداية كمان:</strong> لو المحاولة الأولى بدأت بطلب قديم بنفس العنوان والمحاولة الثانية بدأت بقائمة فاضية، سجّل الفرق. نجاح القائمة الفاضية ما بيثبت إن مشكلة القائمة اللي فيها طلب قديم انحلّت. أعد الحالة الأصلية ببيانات اصطناعية على النسخة الجديدة، من غير ما تمسح نتيجة المحاولة الأولى.</p>
            <p><strong>وإذا جرّبت بحساب طالب واحد:</strong> ظهور الطلب مرة واحدة عند صاحب الطلب ما بيثبت كيف بتتصرف قائمة طالب ثاني. إذا المعيار كمان يشترط إن كل طالب يشوف طلباته بس، جهّز حسابين تجريبيين مع طلب لكل واحد. تأكّد إن كل حساب بيعرض طلبه، وطلب الحساب الآخر مش ظاهر. لحد ما تعمل هالفحص، سجّل «عرض الطلب لصاحبه: تحقّق في المثال» و«فصل القوائم بين الحسابات: لم يُفحص».</p>
            <p><strong>الاختبار نجح عندك، بس زميلك وقف عند التجهيز؟</strong> مثلًا ملف البيانات الاصطناعية مش موجود بالحزمة اللي وصلته. خلي «نجح عند كاتب التقرير» نتيجة المحاولة الأولى، وسجّل «إعادة الزميل: لم تُنفّذ؛ ملف بيانات البداية ناقص». جهّز الملف أو خطوات توليده، وخليه يعيد الحالة بمحاولة مستقلة. ما تستبدل الملف ببيانات حقيقية.</p>
            <p>نجاح Chromium ما بيثبت نتيجة Safari. وقت تسليم النسخة ب، اذكر شو اتفحص عليها وشو بقي مفتوح. نتيجة النسخة أ بتضل بالسجل، ما بتنتقل للنسخة ب.</p>
            <div className="flex flex-wrap gap-x-3">
              <a href={`#${PROJECT_TEST_RESULTS_DRAFT.id}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لمسودة تسجيل المحاولات ↑</a>
              <a href="#qa-criterion-change" className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>طيب، شو لو المعيار نفسه تغيّر؟</a>
              <a href="/learn/production/17#clean-start-missing-fixture" className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف كيف تتأكد إن بيانات التجربة وصلت مع النسخة</a>
            </div>
          </div>
        </details>
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id="qa-criterion-change" className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>مثال: المعيار نفسه تغيّر بعد ما نجح الاختبار</summary>
          <div className="space-y-3 text-sm leading-7 text-[var(--text-muted)]">
            <p><strong>مثال افتراضي من تطبيق واجبات:</strong> كان المطلوب إن الواجب يظهر بالقائمة مباشرة بعد الحفظ. في تجربة المثال ظهر، فسجّلنا نجاح المعيار الأول. بعدين اتّفق الفريق إن نفس الواجب لازم يظل ظاهرًا بعد تحديث الصفحة، بنفس المعرّف والموعد.</p>
            <p>نجاح المعيار الأول بضل في سجله. الفحص السابق ما حدّث الصفحة، فلا تنقل نجاحه للمعيار الجديد ولا تسجّل فشلًا من غير تجربة. الحالة الجديدة <strong>لم تُنفّذ</strong> لحد ما تجرّب خطوة التحديث وتتحقّق من السجل نفسه.</p>
            <p>وثّق صيغة معيار القبول القديمة والجديدة، واربط كل تشغيل بالصيغة اللي فحصها. ممكن تحتفظ بمعرّف الحالة وتزيد رقم نسختها، أو تعمل حالة مرتبطة جديدة حسب طريقة فريقك. المهم ما تغيّر وصف النتيجة القديمة بأثر رجعي.</p>
            <section aria-labelledby="qa-criterion-effective-scope" className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
              <h3 id="qa-criterion-effective-scope" className="font-bold text-[var(--text-main)]">الشرط الجديد للحجوزات الجديدة فقط. شو بنفحص بالقديمة؟</h3>
              <p><strong>مثال افتراضي مستقل:</strong> في تطبيق حجز قاعة، قرار موثّق خلّى مهلة تعديل الحجوزات الجديدة ١٥ دقيقة بدل ٣٠، من لحظة سريان القرار. الحجوزات المنشأة قبل السريان بتحتفظ بمهلة ٣٠ دقيقة. لحظة السريان مش تاريخ فتح الحجز على الشاشة.</p>
              <dl className="mt-2 space-y-1">
                <div><dt className="font-bold">حجز أُنشئ قبل السريان</dt><dd>بعد ٢٠ دقيقة من إنشائه: متوقّع يظل التعديل متاحًا.</dd></div>
                <div><dt className="font-bold">حجز أُنشئ عند السريان</dt><dd>بعد ٢٠ دقيقة من إنشائه: متوقّع يرفض التعديل حسب شرط المثال الجديد.</dd></div>
              </dl>
              <p className="mt-2">ثبّت وقت الإنشاء ووقت الفحص لكل حجز اصطناعي. وثّق قاعدة السريان والنتيجتين على النسخة الحالية؛ نجاح فحص الحجز الجديد ما بيثبت إن التطبيق حافظ على حق تعديل القديم. إذا القرار ما حدّد مصير الحجوزات القديمة أو لحظة السريان، سجّلها سؤالًا مفتوحًا بدل افتراض إن القاعدة بتشمل الكل. هادي خطة فحص، والحالتان لم تُختبرا في المثال.</p>
            </section>
            <a href={`#${PROJECT_TEST_RESULTS_DRAFT.id}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع للمسودة وسجّل نسخة المعيار</a>
          </div>
        </details>
      </section>

      <section aria-labelledby="template-handoff-title" className="my-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <h2 id="template-handoff-title" className="text-xl font-black">مسودة للتسليم</h2>
        <p className="mt-2 pb-3 text-sm leading-7 text-[var(--text-muted)]">وقت يكون عندك نسخة بدك تسلّمها، انسخ المسودة واكتب أدلة الفحص وحدودها. هذه خطوة مختلفة عن مسودات البداية.</p>
        <nav aria-labelledby="delivery-choices-title" className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <h3 id="delivery-choices-title" className="text-base font-black">أي ورقة بتحتاج هلق؟</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">اختَر حسب القرار اللي قدّامك. فتح أي رابط بعرض القالب الفارغ وما بنزّله تلقائيًا.</p>
          <ul className="mt-2 grid gap-2 md:grid-cols-3">
            {deliveryChoices.map(({ file, label, detail, href }, index) => (
              <li key={file} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 pb-2">
                <a href={href} aria-describedby={`delivery-choice-help-${index}`} className={`flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md px-1 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
                  <span>{label}:</span> <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>{file}</code></bdi>
                </a>
                <p id={`delivery-choice-help-${index}`} className="px-1 text-xs leading-6 text-[var(--text-muted)]">{detail}</p>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="handoff-case-index" className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <h3 id="handoff-case-index" tabIndex={-1} className={`scroll-mt-32 rounded-md font-black ${focusRing}`}>أمثلة بحسب عائق التسليم</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">اختَر اللي صار مع المستلم. المثال يوضّح شو تسجّل، وما بيغيّر المسودة الفارغة.</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {handoffExamples.map(([id, label]) => <li key={id}>
              <a id={handoffIndexRowId(id)} href={`#${id}`} className={handoffJump}>{label}</a>
            </li>)}
          </ul>
        </nav>
        <ProjectDraftDetails draft={PROJECT_HANDOFF_DRAFT} />
        <OpenDetailsFragment prefix="handoff-" openBeforeNavigation />
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id={handoffApprovalId} className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>المستلم قال «وصلتني الحزمة». هل اعتمد النسخة؟</summary>
          <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> الفريق سلّم النسخة «ب» من تطبيق واجبات. المستلم أكّد إنه فتح الحزمة، لكنه ما جرّب رحلة حفظ واجب. الاتفاق يشترط إن صاحب قرار القبول يراجع الحفظ وظهور الواجب بعد تحديث الصفحة.</p>
          <dl className="mt-3 grid gap-2 text-sm leading-7 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-color)] p-3"><dt className="font-bold">الاستلام</dt><dd>تأكّد فتح حزمة النسخة «ب». احفظ إقرار الاستلام ومرجعه.</dd></div>
            <div className="rounded-xl border border-[var(--border-color)] p-3"><dt className="font-bold">فحص القبول</dt><dd>لم يُفحص في المثال. فتح الملفات ما بيثبت حفظ الواجب أو ظهوره بعد التحديث.</dd></div>
            <div className="rounded-xl border border-[var(--border-color)] p-3"><dt className="font-bold">قرار القبول</dt><dd>معلّق، مش قبول ولا رفض. سجّل مين بيراجع المعيار ومتى، وأضف القرار لما يصدر للنسخة نفسها.</dd></div>
          </dl>
          <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">لو وصل تعليق عن نسخة ثانية، لا تنقله تلقائيًا إلى «ب». ما صار فحص أو اعتماد فعلي في هذا المثال.</p>
          <a href={`#${PROJECT_HANDOFF_DRAFT.id}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع للمسودة وسجّل قرار القبول منفصلًا</a>
          <HandoffExampleReturn id={handoffApprovalId} />
        </details>
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id={HANDOFF_ACCESS_EXAMPLE_ID} className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>المستلم فتح الكود بس ما قدر يفتح دليل الاختبار. شو نسجّل؟</summary>
          <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> المستلم فتح نسخة الكود المقصودة، لكن رابط تقرير الاختبار طلب صلاحية مش عنده. سجّل «الوصول للكود: تأكّد» و«الوصول لدليل الاختبار: متعذّر». هاد مش فشل للاختبار، ومش تأكيد إن المستلم قدر يراجع النتيجة.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اطلب من صاحب الدليل يوافق على طريقة مشاركة مناسبة للمستلم، وبعدين أعد فحص الرابط بصلاحيته. لا تفتح الرابط للجميع لمجرّد إنه ما فتح معه.</p>
          <div className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7 text-[var(--text-muted)]">
            <h3 id="handoff-evidence-version" tabIndex={-1} className={`scroll-mt-28 rounded-md font-bold text-[var(--text-main)] ${focusRing}`}>فتح التقرير، بس طلع من نسخة قديمة</h3>
            <p>مثال ثاني: المستلم قدر يفتح التقرير، بس معرّف الإصدار جوّاه «أ» والتسليم للنسخة «ب». سجّل «الوصول: تأكّد» و«مطابقة نسخة الدليل: لم تطابق». تطابق اسم الملف ما بكفي، ونجاح اختبار «أ» مش دليل للنسخة «ب».</p>
            <p className="mt-1">بعد موافقة صاحب الدليل، شارك نسخة مصرح بها ومربوطة بالمعرّف المطلوب، وتأكد إن المستلم نفسه فتح هالنسخة. إذا بس إنت فتحتها بحسابك، سجّل «وصول المستلم: لم يُفحص».</p>
            <p className="mt-1"><strong>حتى لو النسخة مطابقة:</strong> إذا التقرير فيه محاولة لحفظ واجب ومحاولة لفتح القائمة، حدّد معرّف محاولة الحفظ عند ربط دليل معيار الحفظ. نجاح فتح القائمة لنفس النسخة مش دليل إن الحفظ نجح. إذا ما في محاولة حفظ، اكتب «لم يُفحص».</p>
          </div>
          <a href={`#${PROJECT_HANDOFF_DRAFT.id}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لمسودة التسليم وسجّل شو تأكّد</a>
          <HandoffExampleReturn id={HANDOFF_ACCESS_EXAMPLE_ID} />
        </details>
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id={handoffPackageEvidenceId} className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>فتح التقرير بعد فك الضغط، بس اللقطة المرتبطة ناقصة. هل الحزمة كاملة؟</summary>
          <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> اتّفق الفريق على حزمة تسليم بتشتغل لحالها بدون حساب صاحب المشروع. المستلم فكّ الضغط وفتح التقرير من الحزمة. رابط اللقطة التجريبية <bdi dir="ltr"><code>evidence/save-flow.png</code></bdi> ما فتح، وتبيّن إن الملف مش موجود في النسخة اللي استلمها، رغم إنه موجود عند المرسل.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل «التقرير يفتح؛ المرفق المطلوب غير موجود في الحزمة المستلَمة». هاد نقص في دليل التسليم، مش نتيجة فشل لرحلة الحفظ. إذا اللقطة ضمن شروط التسليم، خلّي اكتمال الحزمة معلّقًا لحد ما تعيد الفحص.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">أعد فحص الحزمة نفسها بعد فكّها بمجلّد اختبار منفصل. افتح مسار اللقطة من التقرير وتحقّق إن الملف نسخة مصرح بمشاركتها ومرتبطة بمحاولة الاختبار الصحيحة. إذا الاتفاق يسمح بدليل على الإنترنت بدل مرفق، اختبر الرابط بصلاحية المستلم؛ ما تعرضه للكل، ولا توصف الحزمة إنها تعمل بدون نت.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">هذا مثال تعليمي. ما أرسلنا حزمة فعلية، وإعادة الفحص لم تُنفّذ.</p>
          <a href={`#${PROJECT_HANDOFF_DRAFT.id}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع للمسودة وسجّل اكتمال المرفقات</a>
          <HandoffExampleReturn id={handoffPackageEvidenceId} />
        </details>
        <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <summary id={handoffRepeatId} className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold ${focusRing}`}>نفس النسخة ونفس النتيجة بالشاشة. هل تكرّر فحص الحفظ؟</summary>
          <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> تقرير الفريق أثبت إنشاء واجب جديد بعد الحفظ وإعادة التحميل. المستلِم شغّل نفس النسخة وشاف واجبًا بالعنوان نفسه، بس بيانات البداية عنده كانت فيها نسخة من الواجب أصلًا. ما قارن السجل قبل وبعد.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل «الواجب ظهر للمستلِم» و«إنشاء سجل جديد في إعادة الفحص: لم يُتحقّق منه». ما تلغي نتيجة الفريق، وما تعتبر تطابق العنوان تأكيدًا مستقلًا. إذا إعادة الفحص شرط القبول، خليه معلّق لحد ما ينفّذ المستلِم الحالة المطلوبة.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">للمحاولة الجاية، جهّز بيانات اصطناعية معزولة بخط بداية معروف. سجّل حالة الواجب قبل الحفظ، وشو قرأت من سجل التجربة نفسه بعد التحديث. لا تمسح قاعدة مشتركة عشان تعيد الفحص. هذا مثال تعليمي، ما صار فيه قبول فعلي.</p>
          <a href={`#${PROJECT_HANDOFF_DRAFT.id}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع للمسودة وسجّل حدود إعادة الفحص</a>
          <HandoffExampleReturn id={handoffRepeatId} />
        </details>
      </section>

      <section id={PRODUCTION_WORKSHEET_DIRECTORY_ID} aria-labelledby="production-worksheets-title" tabIndex={-1} className={`my-6 scroll-mt-28 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6 ${focusRing}`}>
        <h2 id="production-worksheets-title" className="text-xl font-black">قوالب مسار الإنتاج داخل المحاضرات</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اختَر الإجراء اللي بدك توثّقه. نزّل ملف Markdown فارغ مباشرة من البطاقة، أو افتح القالب داخل المحاضرة لتقرأه وتنسخه. إذا القالب طويل ومش عارف من وين تبدأ، اختَر «مثال تعبئة القالب» لحالة تدريبية قصيرة. «أمثلة المحاضرة» بتودّيك للشرح التطبيقي المفصّل.</p>
        <nav aria-labelledby="production-worksheet-jumps" className="no-print mt-3">
          <h3 id="production-worksheet-jumps" className="text-sm font-bold">انتقل لبطاقة القالب حسب رقم المحاضرة</h3>
          <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">الاختصار يوصّلك للبطاقة هون، وما بيفتح المحاضرة ولا بينزّل الملف.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRODUCTION_WORKSHEETS.map(item => (
              <a key={item.lesson} href={`#${productionWorksheetCardId(item.lesson)}`}
                aria-label={`انتقل لبطاقة المحاضرة ${item.lesson}`}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
                <bdi dir="ltr">{item.lesson}</bdi>
              </a>
            ))}
          </div>
        </nav>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTION_WORKSHEETS.map(item => <li key={item.id} className="flex min-w-0 flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]">
            <a id={productionWorksheetCardId(item.lesson)} href={productionWorksheetPath(item.lesson, item.id)} className={`flex min-h-[44px] flex-1 scroll-mt-28 flex-col gap-1 rounded-t-xl p-3 hover:bg-[var(--bg-surface)] ${focusRing}`}>
              <span className="font-bold text-[var(--primary)]">{item.title}</span>
              <span className="text-xs leading-6 text-[var(--text-muted)]">{item.detail}</span>
              <span className="text-xs"><bdi dir="ltr"><code>{item.artifact}</code></bdi></span>
            </a>
            <a href={productionWorksheetPath(item.lesson, item.examplesId)} className={`flex min-h-[44px] items-center gap-1 border-t border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 hover:bg-[var(--bg-surface)] ${focusRing}`}>
              {item.lesson === 14 ? 'مثال محاضرة' : 'أمثلة محاضرة'} <bdi dir="ltr">{item.lesson}</bdi>
            </a>
            <a href={productionWorksheetPath(item.lesson, item.firstCardId)}
              className={`flex min-h-[44px] items-center gap-1 border-t border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 hover:bg-[var(--bg-surface)] ${focusRing}`}>
              مثال تعبئة القالب · محاضرة <bdi dir="ltr">{item.lesson}</bdi>
            </a>
            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(PRODUCTION_WORKSHEET_TEXT[item.lesson])}`}
              download={item.artifact}
              className={`flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1.5 rounded-b-xl border-t border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 hover:bg-[var(--bg-surface)] ${focusRing}`}
            >
              <Download size={16} className="shrink-0" aria-hidden="true" />
              <span>نزّل القالب الفارغ:</span> <bdi dir="ltr" className="min-w-0 break-all">{item.artifact}</bdi>
            </a>
          </li>)}
        </ul>
        <aside id="production-supplement-lab" tabIndex={-1} aria-labelledby="production-supplement-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-supplement-title" className="font-bold">مختبر إضافي للمحاضرة 14: إصدار السجل</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python للتدريب على SQLite بالذاكرة. منفصل عن القوالب السبعة ومختبرات المواضيع الأساسية. افتح الشرح قبل تنزيله أو تشغيله.</p>
          <a href={PRODUCTION_VERSION_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_VERSION_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside id="production-assertion-lab-card" tabIndex={-1} aria-labelledby="production-assertion-lab-card-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-assertion-lab-card-title" className="font-bold">مختبر إضافي للمحاضرة 15: وصول التحقّق</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python يشغّل أربع حالات اختبار اصطناعية ويبيّن متى يصل لشرط التحقّق. منفصل عن القوالب السبعة ومختبرات المواضيع الأساسية.</p>
          <a href={PRODUCTION_ASSERTION_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_ASSERTION_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside id="production-draft-lab-card" tabIndex={-1} aria-labelledby="production-draft-lab-card-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-draft-lab-card-title" className="font-bold">مختبر إضافي للمحاضرة 16: عقد المسودة والمصدر</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python يفحص 12 مسودة اصطناعية: قراءة JSON وعقد الحقول ودعم الموعد بمصدر المهمة. لا يحتاج نموذجًا أو API. منفصل عن القوالب ومختبرات المواضيع.</p>
          <a href={PRODUCTION_DRAFT_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_DRAFT_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside id="production-clean-guide-lab-card" tabIndex={-1} aria-labelledby="production-clean-guide-lab-card-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-clean-guide-lab-card-title" className="font-bold">مختبر إضافي للمحاضرة 17: دليل التشغيل</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python يشغّل تطبيق طرفية اصطناعيًا من مجلدين مؤقتين، ويفصل التشغيل بمساعدة عن إعادة الدليل المصحّح. لا تثبيت حزم أو خادم. منفصل عن القوالب ومختبرات المواضيع.</p>
          <a href={PRODUCTION_CLEAN_START_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_CLEAN_START_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside id="production-rollback-lab-card" tabIndex={-1} aria-labelledby="production-rollback-lab-card-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-rollback-lab-card-title" className="font-bold">مختبر إضافي للمحاضرة 18: توافق الرجوع</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python يفحص ثلاث قواعد SQLite اصطناعية بالذاكرة: تغيير اسم العمود، إضافة دون مزامنة، ومسار تعديل متوافق. لا نشر أو استعادة. منفصل عن قوالب ومختبرات المواضيع.</p>
          <a href={PRODUCTION_ROLLBACK_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_ROLLBACK_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside id="production-incident-lab-card" tabIndex={-1} aria-labelledby="production-incident-lab-card-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-incident-lab-card-title" className="font-bold">مختبر إضافي للمحاضرة 19: تغطية القياس</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python يحسب سبع حالات اصطناعية ويُظهر المجهول والتكرار وخارج الفترة، ويفصل المحاولة عن العملية النهائية. لا مراقبة حيّة. منفصل عن القوالب ومختبرات المواضيع.</p>
          <a href={PRODUCTION_INCIDENT_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_INCIDENT_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside id="production-handoff-lab-card" tabIndex={-1} aria-labelledby="production-handoff-lab-card-title" className={`mt-4 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 ${focusRing}`}>
          <h3 id="production-handoff-lab-card-title" className="font-bold">مختبر إضافي للمحاضرة 20: دليل حزمة الإنجاز</h3>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ملف Python يفحص سبع حزم ZIP اصطناعية بالذاكرة، ويقارن الملف والبصمة والنسخة والحالة والنتيجة المدوّنة. لا يختبر مشروعًا أو قبول التسليم. منفصل عن القوالب ومختبرات المواضيع.</p>
          <a href={PRODUCTION_HANDOFF_LAB_LOOKUP.href} className={`inline-flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح شرح المختبر <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_HANDOFF_LAB_LOOKUP.title}</bdi></a>
        </aside>
        <aside aria-label="فهرس أدلة ملف الإنجاز" className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
          <p className="text-sm leading-7 text-[var(--text-muted)]">إذا جهّزت أدلة من أكثر من محاضرة، اجمع روابطها في ملف واحد: <bdi dir="ltr"><code>portfolio-evidence.md</code></bdi>. هو فهرس فارغ للتعبئة، مش بديل عن قوالب المحاضرات السبعة ولا حزمة تنزيل.</p>
          <a href={PORTFOLIO_SHEET_PATH} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح قالب فهرس أدلة ملف الإنجاز</a>
        </aside>
        <aside aria-label="القوالب في حزمة مواد المسار" className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
          <p className="text-sm leading-7 text-[var(--text-muted)]">بدك القوالب السبعة مع بعض؟ حزمة مواد المسار بتضمّها بدون سجلاتك أو تخصيصاتك. بعد فك الضغط، افتح <bdi dir="ltr"><code>index.html</code></bdi> واختَر «قوالب محاضرات الإنتاج».</p>
          <a href={COURSE_MATERIALS_DOWNLOAD_PATH} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح خيار تنزيل مواد المسار فقط</a>
        </aside>
      </section>

      <div className="space-y-8">
        {REFERENCE_TEMPLATE_GROUPS.map((group, index) => <section id={group.id} key={group.id} tabIndex={-1} aria-labelledby={`${group.id}-title`} className={`scroll-mt-28 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 target:border-[var(--primary)] sm:p-6 ${focusRing}`}>
          <div className="mb-4">
            <span className="text-xs font-bold text-[var(--primary)]">المرحلة {index + 1}</span>
            <h2 id={`${group.id}-title`} className="mt-1 text-xl font-black">{group.title}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">خطوتك الأولى: </strong>{group.firstStep}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {group.templates.map((template) => <article id={referenceCardId(template.id)} key={template.id} tabIndex={-1}
              className={`flex min-w-0 scroll-mt-28 flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 target:border-[var(--primary)] sm:p-5 ${focusRing}`}>
              <h3 className="break-words font-black" dir="auto">{template.name}</h3>
              <p className="mt-2 text-xs font-bold text-[var(--text-muted)]">غير متاح للتنزيل</p>
              <p className="mt-3 rounded-xl bg-[var(--bg-card-subtle)] p-3 text-sm leading-7" dir="auto">{template.fields}</p>
              <dl className="mt-3 flex-1 space-y-2 text-sm leading-7">
                <div><dt className="inline font-bold">المدخلات: </dt><dd className="inline">{template.input}</dd></div>
                <div><dt className="inline font-bold">المخرجات: </dt><dd className="inline">{template.output}</dd></div>
                <div><dt className="inline font-bold">متى تستخدمه؟ </dt><dd className="inline">{template.lifecycle}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <CopyTextWithFallback text={`${template.name}\n${template.fields}`} kind="fields" contextLabel={template.name} />
                <Link href={`/learn/${template.topic}`} aria-label={`موضوع الاستخدام: ${template.name}`} className={`inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm font-bold hover:border-[var(--primary)] ${focusRing}`}>موضوع الاستخدام</Link>
                <a href="#reference-template-finder-title" aria-label={`ارجع لفهرس القوالب من: ${template.name}`} className={`inline-flex min-h-[44px] items-center rounded-xl px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>ارجع لفهرس القوالب <span aria-hidden="true" className="ms-1">↑</span></a>
              </div>
              <RelatedReferenceDraft referenceId={template.id} />
              <a href={`#${referenceIndexLinkId(template.id)}`} aria-label={`ارجع لنفس المرجع بقائمة الأسماء: ${template.name}`} className={`no-print mt-2 inline-flex min-h-[44px] self-start items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لنفس المرجع بقائمة الأسماء</a>
            </article>)}
          </div>
          <a href={`#${group.id}-shortcut`} className={`no-print mt-4 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لاختصار «{group.title}»</a>
        </section>)}
      </div>
    </div>
  </div>;
}


function RelatedReferenceDraft({ referenceId }: { referenceId: Parameters<typeof referenceCardId>[0] }) {
  const match = relatedReferenceDrafts[referenceId];
  if (!match) return null;
  const { draft, use } = match;
  return <div className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 pt-3 text-sm leading-7 text-[var(--text-muted)]">
    <p><strong className="text-[var(--text-main)]">مسودة فارغة منفصلة عن المرجع:</strong> {use}</p>
    <p><bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{draft.path}</code></bdi></p>
    <a href={`#${draft.id}`} className={`inline-flex min-h-[44px] items-center rounded-md font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح مسودة {draft.title}</a>
  </div>;
}

type Draft = {
  id: string;
  title: string;
  path: string;
  topic: string;
  guidance: string;
  markdown: string;
  nextDraft?: { id: string; label: string } | null;
  relatedExample?: { href: string; label: string };
};

function ProjectDraftDetails({ draft, number }: { draft: Draft; number?: number }) {
  const filename = draft.path.slice(draft.path.lastIndexOf('/') + 1);
  const downloadScopeId = `${draft.id}-download-scope`;
  const projectPathId = `${draft.id}-project-path`;
  const previewId = `preview-${draft.id}`;
  const downloadId = `download-${draft.id}`;
  return (
    <details className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]">
      <summary id={draft.id} className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-2xl px-4 py-3 font-bold leading-7 ${focusRing}`}>
        {number ? `${number}. ` : ''}{draft.title} <code dir="ltr" className="break-words text-xs text-[var(--primary)]">{draft.path}</code>
      </summary>
      <div className="space-y-3 border-t border-[var(--border-color)] p-3 sm:p-4">
        <p className="text-sm leading-7 text-[var(--text-muted)]">{draft.guidance}</p>
        <dl aria-label="اسم التنزيل ومكانه المقترح" className="grid min-w-0 gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-6 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="font-bold">اسم الملف اللي رح تنزّله</dt>
            <dd><bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{filename}</code></bdi></dd>
          </div>
          <div id={projectPathId} className="min-w-0">
            <dt className="font-bold">المسار المقترح من جذر مشروعك</dt>
            <dd><bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{draft.path}</code></bdi></dd>
          </div>
        </dl>
        <p className="text-sm leading-7 text-[var(--text-muted)]">إذا عندك ملف بنفس المسار <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{draft.path}</code></bdi>، لا تستبدله بالمسودة.</p>
        <noscript><p className="text-sm leading-7 text-[var(--text-muted)]">زر النسخ التلقائي بحاجة لجافاسكربت. التنزيل بشتغل بدونه، أو انسخ من النص المعروض يدويًا.</p></noscript>
        <div className="flex flex-wrap items-center gap-3">
          <p id={downloadScopeId} className="basis-full text-xs leading-6 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">مسودة للتعبئة:</strong> الملف فيه الحقول والإرشادات، مش المثال المحلول. التنزيل ما بينشئ الملف أو بيعدّل شي بمشروعك.</p>
          <a id={downloadId} download={filename} href={`data:text/plain;charset=utf-8,${encodeURIComponent(draft.markdown)}`}
            aria-label={`تنزيل المسودة: ${filename}`}
            aria-describedby={`${downloadScopeId} ${projectPathId}`}
            className={`inline-flex min-h-[44px] min-w-0 max-w-full scroll-mt-28 items-center gap-2 rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 [overflow-wrap:anywhere]">تنزيل المسودة: <bdi dir="ltr"><code>{filename}</code></bdi></span>
          </a>
          <CopyTextWithFallback text={draft.markdown} kind="draft" contextLabel={filename} />
          <a href={`#${previewId}`} className={`no-print inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>اقرأ نص المسودة قبل التنزيل</a>
        </div>
        <div className="no-print flex flex-wrap gap-x-2" aria-label="الرجوع من المسودة">
          <a href={`#${draftIndexLinkId(draft.id)}`} className={`no-print inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لنفس الملف في فهرس المسودات</a>
          <a href={`/learn/${draft.topic}#${READER_ANCHORS.steps}`}
            className={`no-print inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
            افتح خطوات تطبيق المسودة في الدرس
          </a>
        </div>
        <details className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
          <summary className={`min-h-[44px] cursor-pointer rounded-xl px-3 py-2.5 text-sm font-bold leading-6 ${focusRing}`}>
            كيف أضيف المسودة لمشروعي بدون ما أضيّع شغلي؟
          </summary>
          <div className="border-t border-[var(--border-color)] px-3 py-2 text-sm leading-7 text-[var(--text-muted)]">
            <ol className="list-decimal space-y-1 ps-5">
              <li>من جذر مشروعك، شوف إذا <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{draft.path}</code></bdi> موجود. التنزيل بيحفظ اسم الملف فقط، وما بينشئ مجلّدات داخل مشروعك.</li>
              <li><strong className="text-[var(--text-main)]">إذا الملف مش موجود:</strong> أنشئ المجلّد إذا كان ناقص، وانقل المسودة للمسار الموضّح. ابدأ بحقل واحد عندك مصدر إله.</li>
              <li><strong className="text-[var(--text-main)]">إذا الملف موجود:</strong> افتح النسختين وانقل الحقل أو القسم الناقص فقط. راجع الفرق قبل الحفظ وتأكد إن النص القديم ما انحذف.</li>
            </ol>
            {draft.id === PROJECT_STARTER_DRAFTS[1].id && <p className="mt-2">مثلًا: إذا سجلّك فيه قرار معتمد عن عدد المختبرات، وخيار موعد الإرجاع لسه معلّق، ضيف السؤال تحت «سؤال مفتوح». خلي القرار المعتمد ورقمه زي ما هم.</p>}
          </div>
        </details>
        <p id={`${previewId}-read-help`} className="no-print text-xs leading-6 text-[var(--text-muted)]">معاينة للقراءة فقط. استخدم الأسهم داخل مربع النص للتمرير، أو اطبع الصفحة إذا بدك تقرأ نص المسودة كاملًا بدون مربع تمرير.</p>
        <pre id={previewId} tabIndex={0} role="region" aria-label={`نص مسودة ${draft.title}`} aria-describedby={`${previewId}-read-help`} dir="auto" className={`max-h-72 scroll-mt-28 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[var(--bg-surface)] p-3 text-sm leading-7 ${focusRing}`}>{draft.markdown}</pre>
        <a href={`#${downloadId}`} className={`no-print inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لخيار تنزيل نفس المسودة</a>
        {draft.id === PROJECT_STARTER_DRAFTS[1].id && <section aria-labelledby="decisions-replaced-example" className="rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7 text-[var(--text-muted)]">
          <h3 id="decisions-replaced-example" tabIndex={-1} className={`scroll-mt-28 rounded-md font-bold text-[var(--text-main)] ${focusRing}`}>مثال: قرار تغيّر بعد موافقة جديدة</h3>
          <p>في مثال <bdi dir="ltr">BorrowHub</bdi>، <bdi dir="ltr">DEC-001</bdi> حصر العرض بمختبر واحد لتجربة الفكرة. لاحقًا وافق مسؤول المختبر على عرض التوفّر لمختبرين في النسخة التالية. سجّل <bdi dir="ltr">DEC-002</bdi> مع سبب التغيير ومصدر الموافقة وتاريخ سريانه.</p>
          <p>خلّي القرار الأول وسببه في السجل، وعلّمه «استُبدل بـ <bdi dir="ltr">DEC-002</bdi>». اربط بند النطاق في المتطلبات بالقرار الساري عند تطبيقه؛ إذا التغيير مجرد اقتراح، خليه سؤالًا مفتوحًا وما تعدّل النطاق المعتمد.</p>
          <a href="#prd-stale-decision-example" className={`mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف أثر القرار على معيار القبول</a>
        </section>}
        {draft.id === PROJECT_STARTER_DRAFTS[2].id && <section aria-labelledby="prd-stale-decision-example" className="rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7 text-[var(--text-muted)]">
          <h3 id="prd-stale-decision-example" tabIndex={-1} className={`scroll-mt-28 rounded-md font-bold text-[var(--text-main)] ${focusRing}`}>مثال: نص المتطلب اتحدّث، بس معيار القبول ظل قديم</h3>
          <p>في مثال <bdi dir="ltr">BorrowHub</bdi>، بند النطاق صار يذكر مختبرين للنسخة التالية حسب <bdi dir="ltr">DEC-002</bdi>، لكن معيار القبول لسه يفحص مختبرًا واحدًا حسب <bdi dir="ltr">DEC-001</bdi>.</p>
          <p>سجّل مكان البند ومعيار القبول ونسخة الوثيقة. ارجع لمصدر القرار وتاريخ سريانه، واقترح تحديث المعيار لنفس النسخة. قبل إغلاق الملاحظة، راجع إن النص والمعيار والقرار الساري اتطابقوا. هذا فحص للوثيقة، مش دليل إن التطبيق عرض المختبرين.</p>
          <p>وقت يصير المعيار الجديد معتمد، افحص عرض التوفّر من مختبرين على نسخة محددة. خليك محتفظ بنتيجة اختبار المختبر الواحد، وسجّل الحالة الجديدة «لم تُنفّذ» لحد ما تجربها.</p>
          <dl className="space-y-1 rounded-lg border border-[var(--border-color)] p-3">
            <div><dt className="font-bold text-[var(--text-main)]">بيانات البداية المقترحة</dt><dd>مختبر أ: كاميرا متاحة. مختبر ب: كاميرا غير متاحة. الكاميرتان بنفس الاسم في بيانات التجربة.</dd></div>
            <div><dt className="font-bold text-[var(--text-main)]">شو لازم نشوف؟</dt><dd>عند فتح القائمة، طابق كل حالة توفّر مع اسم مختبرها. صفّان من مختبر أ ما بكفّوا؛ وحتى إذا ظهر المختبران، تبديل حالتي التوفّر يعني إن المعيار ما تحقق.</dd></div>
          </dl>
          <div className="flex flex-wrap gap-x-3">
            <a href="#decisions-replaced-example" className={`mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لمثال القرار في سجل القرارات</a>
            <a href="#qa-criterion-change" className={`mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف كيف توثّق اختبار المعيار الجديد</a>
          </div>
        </section>}
        <div className="flex flex-wrap items-center gap-3">
          {draft.id === PROJECT_HANDOFF_DRAFT.id && <a href={`#${handoffPackageEvidenceId}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف مثال المرفق الناقص بعد فك الحزمة</a>}
          {draft.id === PROJECT_HANDOFF_DRAFT.id && <a href={`#${handoffRepeatId}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف مثال بيانات البداية عند إعادة الفحص</a>}
          {draft.id === PROJECT_HANDOFF_DRAFT.id && <a href={`#${handoffApprovalId}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف مثال فرق الاستلام والقبول</a>}
          {draft.id === PROJECT_STARTER_DRAFTS[0].id && <a href={`#${PROJECT_CONTEXT_EXAMPLE_ID}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف مثال تعبئة مسودة السياق</a>}
          <Link href={`/learn/${draft.topic}`} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>افتح درس {draft.title} ←</Link>
          {draft.id === PROJECT_TEST_RESULTS_DRAFT.id && <a href="#handoff-evidence-version" className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>قبل التسليم: تأكّد من نسخة دليل الاختبار</a>}
          {draft.id === PROJECT_TEST_RESULTS_DRAFT.id && <a href={`#${qaUnchangedCountId}`} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>شوف مثال مقارنة نفس السجل قبل وبعد</a>}
          {draft.relatedExample && <Link href={draft.relatedExample.href} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>{draft.relatedExample.label} ←</Link>}
          {draft.nextDraft && <a href={`#${draft.nextDraft.id}`} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>{draft.nextDraft.label} ←</a>}
        </div>
      </div>
    </details>
  );
}
