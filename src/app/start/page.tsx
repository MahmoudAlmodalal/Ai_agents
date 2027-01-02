import styles from './start.module.css';
import { COURSE_NEXT_ACTION_FILENAME, COURSE_NEXT_ACTION_TEXT } from '@/src/data/courseNextAction';
import { standaloneLabAvailability } from '@/src/data/standaloneLabAvailability';
import { LabFileAvailability } from '@/src/components/LabFileAvailability';
import Link from 'next/link';
import { includedLocalLabs, localLabStarterOptions, localLabDirectoryLinkId, LOCAL_LAB_LOG_FILENAME } from '@/src/data/localLabs';
import { COURSE_GLOSSARY } from '@/src/data/courseGlossary';
import { PROJECT_CONTEXT_EXAMPLE_ID, PROJECT_DESIGN_EVIDENCE_DRAFT, PROJECT_SKETCH_EVIDENCE_ID, PROJECT_TEST_RESULTS_DRAFT } from '@/src/data/projectStarterDrafts';
import { EntryQuestion } from '@/src/components/EntryQuestion';
import { InteractiveWorkflowExample } from '@/src/components/InteractiveWorkflowExample.tsx';
import { BidiText } from '@/src/components/BidiText';
import { ProjectGroupIndex } from '@/src/components/ProjectGroupIndex';
import { projectLessonAnchor } from '@/src/lib/projectGroupFinder';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { getAllTopics, getTopicBySlug } from '@/src/lib/topicRegistry';
import { getAllProposedGroups, getGroupStatusPresentation, getTopicImprovementStatus } from '@/src/lib/educationalRoadmap';
import { getLearningSession } from '@/src/lib/learningSessions';
import { getLearningStageSummaries, projectGroupAnchor } from '@/src/lib/learningStageMap';
import { CLEAN_START_WORKSHEET_ID, productionWorksheetPath, QA_BLOCKED_SETUP_EXAMPLE_ID, TEST_EVIDENCE_WORKSHEET_ID, FAQ_BASELINE_CASE_ID, AI_EVALUATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { coursePageMetadata } from '@/src/app/metadata';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';

export const metadata = coursePageMetadata(
  'ابدأ هنا',
  'اختر نقطة البداية المناسبة لمشروعك واتبع خريطة التعلّم من المتطلبات إلى الواجهات والخادم والاختبار والنشر.',
  'ابدأ هنا: خريطة التعلّم خطوة بخطوة',
);

const steps = [
  { description: 'ابدأ بالمشكلة والمستخدم والقيمة ونطاق MVP واكتب سياق مشروعك.', label: 'حدّد فكرة مشروعك', slug: 'project-idea-mvp' },
  { description: 'استخدم Grill Me لحسم الأسئلة ثم اكتب PRD وراجع المتطلبات.', label: 'افتح درس حسم الأسئلة', slug: 'discovery-grill-me' },
  { description: 'احفظ الوثائق محليًا في Git، وشارك فرعًا على GitHub فقط عند الحاجة وبعد الإذن. ثم ارسم مسارات المستخدم والمخططات اللازمة.', label: 'احفظ أول وثيقة بـ Git', slug: 'git-project-docs' },
  { description: 'حلّل UX وصمّم شاشة مرجعية ونظام تصميم و Prototype.', label: 'خطّط تجربة أول شاشة', slug: 'ux-blueprint' },
  { description: 'عند بدء كود الفرونت جهّز وكيل البرمجة و Skills و MCP ثم خطط ونفذ تدريجيًا.', label: 'افهم دور وكيل البرمجة', slug: 'ai-coding-agent' },
  { description: 'ابنِ الخادم وقاعدة البيانات وفق عقد API والصلاحيات واربط الواجهة بهما.', label: 'حدّد عقد الواجهة والخادم', slug: 'backend-architecture-api-contracts' },
  { description: 'اختبر رحلة Full-Stack والبيانات والأخطاء ثم جهّز النشر والتشغيل.', label: 'افحص أول رحلة متكاملة', slug: 'full-stack-journey-testing' },
  { description: 'سلّم المشروع ووثائقه واعرض النتيجة وما تحقق فعليًا.', label: 'حضّر عرض مشروعك', slug: 'project-demo-day' },
];

const nextActionId = 'start-next-action';

const prereqs = [
  'معرفة أساسيات البرمجة؛ لا تحتاج خبرة سابقة في AI Agents.',
  'فكرة أو مشكلة تريد فهمها، ومحرر نصوص أو ورقة لكتابة سياقها.',
  'يمكن استخدام محادثة في الاستكشاف؛ لا يلزم تثبيت وكيل أو Skills أو MCP للبدء.',
  'جهّز Git وقت حفظ الوثائق محليًا. GitHub للمراجعة أو المشاركة عند الحاجة؛ وأدوات الرسم و Stitch تأتي في مرحلتها.',
  'يأتي Node.js و npm وأدوات كود الفرونت عند بدء التنفيذ بعد اعتماد التصميم.',
];

const concepts = [
  ['Agent', 'AI Agent', 'مساعد ينفّذ مهام بالأدوات والصلاحيات المتاحة إله.'],
  ['Skill', 'Skill', 'تعليمات متخصصة مثل Grill Me.'],
  ['MCP', 'MCP', 'ربط قياسي بين Agent وأداة خارجية مثل Stitch.'],
  ['PRD', 'PRD', 'وثيقة ما نبنيه ولماذا ولمن.'],
  ['Spec Kit', 'Spec Kit', 'مواصفات ثم تخطيط ومهام وتنفيذ وتحقق.'],
].map(([label, term, description]) => ({
  label, description, anchor: COURSE_GLOSSARY.find(entry => entry.term === term)?.anchor,
}));

function StartRouteReturn({ routeId }: { routeId: string }) {
  return <a href={`#shortcut-${routeId}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس المسار بقائمة البداية</a>;
}

function StartOutputCallout({ filename, intro, detail, id }: { filename: string; intro: string; detail: string; id?: string }) {
  return <p id={id} className="w-full min-w-0 rounded-lg border-s-2 border-[var(--primary)] bg-[var(--bg-surface)] px-2 py-2 text-sm leading-7 text-[var(--text-muted)]">
    <span className="block"><strong className="text-[var(--text-main)]">أول مخرج:</strong> {intro}</span>
    <bdi dir="ltr" className="my-1 block max-w-full text-left font-mono font-bold text-[var(--text-main)] [overflow-wrap:anywhere]"><code>{filename}</code></bdi>
    <span className="block">{detail}</span>
  </p>;
}

export default function StartPage() {
  const groups = getAllProposedGroups();
  const session = getLearningSession('stitch-to-frontend');
  const stages = getLearningStageSummaries();
  const stageByGroupId = new Map(stages.flatMap(stage => stage.groups.map(group => [group.id, stage] as const)));
  const topics = getAllTopics();
  const topicCount = topics.length;
  const starterLabs = localLabStarterOptions(includedLocalLabs(topics));
  const labFiles = standaloneLabAvailability(topics);

  return (
    <div className={`${styles.page} min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8`} dir="rtl">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          → العودة إلى الرئيسية
        </Link>
        <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <h1 className="text-3xl font-black text-[var(--text-main)] sm:text-5xl">
            ابدأ من المرحلة اللي وصلها مشروعك
          </h1>
          <p className="mt-4 max-w-4xl leading-8 text-[var(--text-muted)]">
            <bdi dir="ltr">Ai_agents</bdi> مسار عملي مدته الرسمية 40 ساعة. ابنِ مشروعًا تختاره ضمن رحلة متدرجة من الفكرة إلى الواجهات والخادم وقاعدة البيانات والاختبار والنشر والتسليم. ابدأ بمشروع واحد وسر معه على مراحل. احتفظ بمخرجاتك في وثائق مشروعك ولا تعتمد قرار <bdi dir="ltr">AI</bdi> قبل فهمه.
          </p>
          <section aria-labelledby="start-route-title" className="mt-6">
            <h2 id="start-route-title" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اختَر نقطة البداية حسب مشروعك</h2>
            <nav aria-label="اختصارات حسب مرحلة مشروعك" className="mt-2">
              <p className="text-xs leading-6 text-[var(--text-muted)]">وين وصل مشروعك؟ الاختصار بيفتح شرح المرحلة هون، مش كل دروسها.</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {([
                  ['start-idea-route', 'عندي فكرة أو لسه بختارها'],
                  ['start-requirements-route', 'معي متطلبات متّفق عليها'],
                  ['start-design-route', 'الشاشات معتمدة'],
                  ['start-existing-code-route', 'معي كود ولسه ما شغّلته'],
                  ['start-working-route', 'عندي ميزة شغّالة'],
                ] as const).map(([id, label]) => <li key={id}>
                  <a id={`shortcut-${id}`} href={`#${id}`} className="inline-flex min-h-[44px] scroll-mt-28 items-center rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{label}</a>
                </li>)}
              </ul>
            </nav>
            <nav aria-label="اختصارات لما الموافقة لسه ناقصة" className="mt-2">
              <p className="text-xs leading-6 text-[var(--text-muted)]">عندك شي مكتوب أو مرسوم بس الموافقة لسه ناقصة؟</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {([
                  ['start-draft-prd', 'معي مسودّة متطلبات'],
                  ['start-partial-design', 'الموافقة على جزء من التصميم'],
                ] as const).map(([id, label]) => <li key={id}>
                  <a id={`shortcut-${id}`} href={`#${id}`} className="inline-flex min-h-[44px] scroll-mt-28 items-center rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{label}</a>
                </li>)}
              </ul>
            </nav>
            {starterLabs.length > 0 && <a id="shortcut-start-local-lab" href="#start-local-lab" className="mt-2 inline-flex min-h-[44px] scroll-mt-28 items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              بدك تجربة كود صغيرة قبل مشروعك؟ اختَر مختبرًا
            </a>}
            <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
              <summary className="min-h-[44px] cursor-pointer rounded-md py-2.5 text-sm font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع للمشروع بعد فترة؟</summary>
              <div className="space-y-2 border-t border-[var(--border-color)] py-3 text-sm leading-7 text-[var(--text-muted)]">
                <p>ابدأ من آخر نتيجة إلها دليل، مش من آخر ملف تغيّر أو آخر درس فتحته. اكتب النسخة، شو تأكّدت منه، وشو تغيّر بعدها. احتفظ بالدليل القديم، بس ما تنقل نتيجته تلقائيًا للنسخة الجديدة.</p>
                <p><strong className="text-[var(--text-main)]">مثال افتراضي:</strong> في النسخة «أ» تأكّدت إن قائمة المعدات فرّقت بين قطعة متاحة وأخرى محجوزة. في النسخة «ب» عندك لقطة للشكل الجديد وفيها زر «احجز»، بس ما جرّبت القائمة من جديد ولا اختبرت الحجز.</p>
                <p><strong className="text-[var(--text-main)]">الخطوة الجاية:</strong> أعد فحص تمييز القطعتين على «ب» بنفس بيانات الاختبار قبل ما توسّع الشغل للحجز. سجّلها «لم تُنفّذ» لحد ما تشغّلها. مش لازم تعيد المشروع من الصفر، ولا تعتبر لقطة «ب» دليل إن الحجز اشتغل.</p>
                <a href={`#${nextActionId}`} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح بطاقة الاستئناف وحدّد فحصًا واحدًا</a>
              </div>
            </details>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <article className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
                <h3 id="start-idea-route" tabIndex={-1} className="scroll-mt-28 rounded-md font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">لسه بتختار فكرة أو بتحدّد نطاقها؟</h3>
                <p className="text-sm leading-7 text-[var(--text-muted)]">ابدأ بالمسار الكامل: حدّد المشكلة والمستخدم وأول نسخة قبل اختيار الأدوات.</p>
                <StartOutputCallout filename="docs/PROJECT_CONTEXT.md" intro="فقرة سياق في ملف" detail="مين عنده المشكلة، وشو رح تجرّب بأول نسخة." />
                <Link href="/learn/project-idea-mvp" className="mt-auto inline-flex min-h-[44px] items-center rounded-xl bg-[var(--action-bg)] px-4 py-2 text-sm font-black text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
                  ابدأ بالموضوع الأول
                </Link>
                <div className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <p id="start-workshop-scope" className="text-sm leading-7 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">بدك تجربة أصغر قبل المسار الكامل؟</strong> ورشة البداية فيها سبعة برومبتات توصلّك من فكرة لأول ميزة تشغّلها وتفحصها على جهازك. هي بداية تطبيقية، مش بديل عن دروس التصميم والربط والنشر والتسليم.</p>
                  <a href="/learn/production/start" aria-describedby="start-workshop-scope" className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح ورشة أول ميزة</a>
                </div>
                <Link href="/templates#starter-project-context" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  افتح مسودة سياق المشروع
                </Link>
                <section aria-labelledby="start-no-idea" className="mt-1 w-full border-t border-[var(--border-color)] pt-3">
                  <h4 id="start-no-idea" tabIndex={-1} className="scroll-mt-28 rounded text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">لسه ما عندك فكرة؟</h4>
                  <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">ابدأ بمشكلة بتشوفها، مش باسم التطبيق. مثلًا: «الطالب بسأل عن المعدات المتاحة لأنه ما في قائمة واضحة». جرّب تكتب أول نسخة بجملة: «الطالب يشوف قائمة المعدات ويعرف شو المتاح». أجّل طلب الاستعارة والإشعارات بهاي النسخة التدريبية. بعد المثال، جرّب نفس الطريقة على مشكلة من عندك.</p>
                  <a href={`/templates#${PROJECT_CONTEXT_EXAMPLE_ID}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف كيف بتنكتب الفكرة في المسودة</a>
                  <a href="/borrowhub" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف دراسة الحالة الكاملة: <bdi dir="ltr" className="ms-1">BorrowHub</bdi></a>
                  <details className="mt-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm leading-7 text-[var(--text-muted)]">
                    <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">عندك فكرتين؟ اختَر وحدة لأول تجربة</summary>
                    <p className="mt-1"><strong>مثال افتراضي:</strong> الأولى قائمة معدات للطلاب. في المثال شفت طالبًا واحدًا يضطر يسأل عن التوفّر لأنه ما لقى قائمة. الثانية نظام استعارة كامل. لسه ما بتعرف مين بيوافق على الطلب وكيف.</p>
                    <p className="mt-2">ابدأ بتجربة القائمة: اعمل رسم بسيط فيه ثلاث معدات بأسماء وحالات اصطناعية. افحص إذا القارئ بقدر يعرف أي قطعة متاحة بدون شرح منك. إذا ما عملت الفحص، سجّله «لم يُنفّذ». ملاحظة طالب واحد ما بتثبت إنها مشكلة عند الكل، ولا إن القائمة رح تحلّها.</p>
                    <p className="mt-2"><strong className="text-[var(--text-main)]">شو تسأل القارئ؟</strong> حطّ في الرسم قطعة متاحة، وقطعة محجوزة، وقطعة مستعارة. اكتب اسم القطعة المتاحة عندك قبل التجربة، وبعدين اسأل: «أي قطعة بتقدر تستعيرها الآن؟ شو في الرسم خلّاك تختارها؟» لا تشير للصف ولا تشرح معنى الحالة قبل الجواب الأول. هيك بتقدر تفرّق بين اختيار صحيح مبني على الرسم واختيار صح بالتخمين.</p>
                    <p className="mt-2">أجّل نظام الاستعارة لحد ما تعرف مين بيوافق وكيف. على فكرتك، اكتب شو شفت فعلًا، وشو لسه افتراض، وأصغر تجربة بتقدر تعملها على فكرة وحدة. هذا اختيار للتجربة الأولى، مش التزام بالمشروع كامل.</p>
                    <a href="/templates#starter-project-context" className="my-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكتب اختيار تجربتك في المسودة الفارغة</a>
                    <a href={`/templates#${PROJECT_SKETCH_EVIDENCE_ID}`} className="my-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف كيف توثّق نتيجة تجربة الرسم</a>
                  </details>
                  <details className="mt-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm leading-7 text-[var(--text-muted)]">
                    <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ما في مستخدم تقدر تجرّب معه اليوم؟</summary>
                    <p className="mt-1">راجع الرسم بنفسك قبل المقابلة، بس افصل مراجعتك عن تجربة المستخدم. <strong>مثال افتراضي:</strong> بالحالة «جاهز» ما في كلمة توضّح إذا القطعة متاحة للاستعارة أو جاهزة للتسليم لشخص حجزها. غيّر الحالة إلى عبارة صريحة، وخلي اختيار القطعة اختبارًا لاحقًا مع طالب.</p>
                    <ul className="mt-2 list-disc space-y-1 ps-5">
                      <li><strong>مراجعة الرسم:</strong> لاحظت لبسًا في كلمة «جاهز» وعدّلتها في الرسم.</li>
                      <li><strong>تجربة مع طالب:</strong> لم تُنفّذ. لسه ما بعرف إذا بقدر يحدد القطعة المتاحة من الرسم بدون مساعدتي.</li>
                    </ul>
                    <a href="/templates#starter-project-context" className="my-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكتب الافتراض اللي بدك تتحقّق منه في المسودة</a>
                  </details>
                </section>
                <StartRouteReturn routeId="start-idea-route" />
              </article>
              <article className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
                <h3 id="start-requirements-route" tabIndex={-1} className="scroll-mt-28 rounded-md font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">عندك متطلبات متفق عليها ولسه ما صمّمت الشاشات؟</h3>
                <p className="text-sm leading-7 text-[var(--text-muted)]">اختَر رحلة وحدة من وثيقة المتطلبات. مثال: طالب يرسل طلب استعارة؛ ارسم طريقه للمراجعة وشو بصير إذا بياناته ناقصة. وثّق أي قرار لسه مفتوح قبل ما ترسمه كقاعدة.</p>
                <StartOutputCallout filename="docs/user-flow.md" intro="مخطط رحلة واحدة في ملف" detail="من نقطة البداية للنهاية مع حالة خطأ واحدة." />
                <Link href="/learn/user-flow-modeling" className="mt-auto inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">ارسم أول رحلة مستخدم</Link>
                <Link href="/templates#reference-user-flow" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف حقول مرجع رحلة المستخدم</Link>
                <section aria-labelledby="start-draft-prd" className="mt-1 w-full border-t border-[var(--border-color)] pt-3">
                  <h4 id="start-draft-prd" tabIndex={-1} className="scroll-mt-28 rounded-md text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">معك مسودّة متطلبات ولسه ما اعتمدتوها؟</h4>
                  <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">وجود ملف <bdi dir="ltr">PRD</bdi> مش دليل إن قواعده اتّفقتم عليها، حتى لو الوكيل كتبه كامل. اختَر قرارًا واحدًا يغيّر الرحلة. مثلًا: «هل الطالب بقدر يلغي الطلب قبل المراجعة؟» سجّل السؤال ومين بحسمه، واترك مسار الإلغاء مفتوحًا بدل ما ترسمه كقرار معتمد. بعد ما ينحسم، ارسم أول رحلة مبنية عليه.</p>
                  <div className="flex flex-wrap gap-x-2">
                    <a href="/learn/discovery-grill-me#grill-me-one-question-example" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال حسم سؤال واحد</a>
                    <a href="/templates#starter-prd-review" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">سجّل القرار المفتوح في مسودة مراجعة المتطلبات</a>
                  </div>
                  <a href="#shortcut-start-draft-prd" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس اختيار البداية</a>
                </section>
                <StartRouteReturn routeId="start-requirements-route" />
              </article>
              <article className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
                <h3 id="start-design-route" tabIndex={-1} className="scroll-mt-28 rounded-md font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الشاشات معتمدة ولسه ما بلّشت التنفيذ؟</h3>
                <p className="text-sm leading-7 text-[var(--text-muted)]">حوّل رحلة واحدة من التصميم لخطة واجهة: المسارات، المكوّنات، وحالات التحميل والخطأ. لقطة الشاشة وحدها مش دليل إن كل الحالات اتحددت.</p>
                <StartOutputCallout filename="docs/FRONTEND_TASKS.md" intro="مهمة واجهة واحدة في ملف" detail="مع الحالة اللي رح تبنيها وكيف رح تعرف إنها ظهرت صح." />
                <Link href="/learn/screen-inventory#screen-reference-scope" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال من جرد الشاشات</Link>
                <Link href="/learn/frontend-architecture-planning" className="mt-auto inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
                  خطّط أول مهمة للواجهة
                </Link>
                {session && <Link href={`${session.route}#plan`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  افتح قسم التخطيط في الجلسة التطبيقية
                </Link>}
                <section aria-labelledby="start-partial-design" className="mt-1 w-full border-t border-[var(--border-color)] pt-3">
                  <h4 id="start-partial-design" tabIndex={-1} className="scroll-mt-28 rounded-md text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الموافقة على لقطة وحدة، مش كل حالات الشاشة؟</h4>
                  <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">مثلًا: الفريق وافق على لقطة قائمة المعدات وهي مليانة، بس لسه ما حسم شو بيظهر إذا القائمة فاضية أو فشل التحميل. سجّل أي حالة اتعمدت ومع أي نسخة من التصميم، واكتب الحالات الباقية كأسئلة مفتوحة. لا تسجّلها كمعتمدة لمجرد إنها من نفس الشاشة.</p>
                  <p id="start-first-design-task" className="mt-1 text-sm leading-7 text-[var(--text-muted)]">إذا عرض اسم المعدّة وحالتها مستقلّ عن القرارات المفتوحة، خُده كمهمة واحدة ببيانات اصطناعية، وحدّد شو لازم يظهر على شاشة ضيّقة. إذا بيعتمد على قرار مفتوح، أجّل المهمة نفسها. هاي خطة شغل، مش دليل إن الواجهة اشتغلت.</p>
                  {session && <a href={`${session.route}#plan-partial-design`} aria-describedby="start-first-design-task" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال أول مهمة من تصميم معتمد جزئيًا</a>}
                  <a href="/templates#starter-design-evidence" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مسودة أدلة التصميم وسجّل نطاق الموافقة</a>
                  <a href="#shortcut-start-partial-design" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس اختيار البداية</a>
                </section>
                <StartRouteReturn routeId="start-design-route" />
              </article>
              <article className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
                <h3 id="start-working-route" tabIndex={-1} className="scroll-mt-28 rounded-md font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">عندك ميزة بتشتغل على جهازك؟</h3>
                <p className="text-sm leading-7 text-[var(--text-muted)]">خُد نفس مشروعك لمسار الإنتاج: افحص رحلة مهمة، جهّز نسخة تجريبية، واعرض نتيجة عندك دليل عليها.</p>
                <StartOutputCallout filename="qa-evidence.md" intro="بطاقة فحص واحدة في ملف" detail="شو توقّعت، وشو شفت، وعلى أي نسخة. إذا لسه ما جرّبتها، اكتب «لم يُنفّذ»." />
                <Link href="/learn/production" className="mt-auto inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
                  افتح مسار الإنتاج
                </Link>
                <a href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  افتح قالب أول بطاقة فحص
                </a>
                <p className="border-t border-[var(--border-color)] pt-2 text-sm leading-7 text-[var(--text-muted)]">
                  <strong className="text-[var(--text-main)]">إذا الشاشة بتشتغل بردّ تمثيلي فقط:</strong> هاي بداية منيحة، بس مش دليل إن البيانات انحفظت. افحص رحلة واحدة مع الخادم وقاعدة اختبار قبل ما تعتبر الربط جاهز.
                </p>
                <Link href="/learn/production/15#qa-proof-stubbed-response" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  شوف شو بيثبت الردّ التمثيلي
                </Link>
                <div className="border-t border-[var(--border-color)] pt-2 text-sm leading-7 text-[var(--text-muted)]" role="region" aria-labelledby="start-local-handoff">
                  <h4 id="start-local-handoff" tabIndex={-1} className="scroll-mt-28 rounded-md font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الميزة اشتغلت عندك، بس لسه ما جرّبها زميل؟</h4>
                  <p>ثبّت رقم النسخة، واكتب خطوات تشغيلها، وخلي زميل يجرّبها من مجلد جديد ببيانات تجريبية. إذا احتاج منك تلميحًا، سجّل «اشتغل بمساعدة» بدل «الدليل كافي». إذا ما جرّبها زميل، سجّل إن تجربة التسليم لسه ما صارت.</p>
                  <a href="/learn/production/17#clean-start-assisted" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال تشغيل المشروع بمساعدة</a>
                </div>
                <OpenDetailsFragment prefix="start-ai-decision" />
                <details className="w-full min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
                  <summary id="start-ai-decision" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold leading-7 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">المسار اليدوي شغّال وبدك تضيف ميزة ذكاء؟</summary>
                  <div className="space-y-2 border-t border-[var(--border-color)] py-3 text-sm leading-7 text-[var(--text-muted)]">
                    <p><strong className="text-[var(--text-main)]">قبل اختيار الموديل:</strong> حدّد شو الصعوبة اللي بدك تخفّفها، وشو النتيجة اللي لازم تظل صحيحة. ممكن تكون قاعدة برمجية كافية.</p>
                    <p><strong className="text-[var(--text-main)]">مثال افتراضي:</strong> بوت يرد على أسئلة مواعيد الطلاب. إذا السؤال مطابق لمفتاح معروف، قاعدة ثابتة بترجع الموعد من المصدر. إذا الصياغة مختلفة، افحص القاعدة بدل افتراض إنها بتفهم اللغة. إذا الموعد غير موجود، لا تخمّنه.</p>
                    <p id="start-ai-decision-scope">جرّب الحالات الستة المحلية من المحاضرة 16. اكتب توقعك، شغّل القاعدتين، وسجّل شو طابق وشو ما طابق. لو بعدها بدك تختبر موديلًا، ثبّت المدخلات والمعيار لنفس المهمة. المقارنة اختيارية، والقالب الفارغ مش دليل إن النموذج اشتغل أو إن رحلة الحفظ نجحت.</p>
                    <div className="flex flex-wrap gap-2">
                      <a href={productionWorksheetPath(16, FAQ_BASELINE_CASE_ID)} aria-describedby="start-ai-decision-scope" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب القاعدة قبل اختيار موديل</a>
                      <a href={productionWorksheetPath(16, AI_EVALUATION_WORKSHEET_ID)} aria-describedby="start-ai-decision-scope" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قالب تقييم الميزة الفارغ</a>
                    </div>
                  </div>
                </details>
                <StartRouteReturn routeId="start-working-route" />
              </article>
            </div>
            <section aria-labelledby="start-existing-code-route" className="mt-3 space-y-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
              <h3 id="start-existing-code-route" tabIndex={-1} className="scroll-mt-28 rounded-md font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">استلمت مشروعًا ولسه ما تأكّدت إنه بيشتغل؟</h3>
              <p className="text-sm leading-7 text-[var(--text-muted)]">ما تعيد المشروع من الفكرة، ولا تبدأ بإضافة ميزة. ثبّت النسخة اللي استلمتها، واقرأ تعليمات التشغيل، وجرّبها في مجلد جديد بإعدادات وبيانات اختبار مأذون فيها. إذا ناقصك إعداد أو صلاحية، اكتب العائق ولا تستعمل بيانات الإنتاج بدلها.</p>
              <StartOutputCallout id="start-existing-code-output" filename="local-deployment.md" intro="سجّل محاولة تشغيل واحدة في ملف" detail="النسخة، خطوات التشغيل اللي عملتها، وأول نتيجة شفتها أو مكان التوقّف. إذا ما شغّلته، سجّل «لم يُنفّذ». ظهور الصفحة لحاله ما بيثبت إن النسخة اللي استلمتها هي اللي اشتغلت." />
              <ul aria-label="إذا الصفحة فتحت، شو الخطوة الجاية؟" className="grid gap-2 sm:grid-cols-2">
                <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <p className="text-sm font-bold">لسه مش متأكّد أي نسخة ردّت</p>
                  <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">قارن النسخة اللي فتحت فعليًا باللي استلمتها، ولا تعتمد على شكل الصفحة.</p>
                <a href={productionWorksheetPath(17, 'clean-start-port-conflict')} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال صفحة فتحت من نسخة ثانية</a>
                </li>
                <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <p className="text-sm font-bold">النسخة صح، بس المتصفح مهيّأ من قبل</p>
                  <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">لو أول زيارة فيها شاشة إعداد، جرّبها بملف متصفح اختبار منفصل. فتح القائمة مباشرة ما بيفحص هالخطوة.</p>
                  <a href={productionWorksheetPath(17, 'clean-start-first-browser-visit')} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال أول زيارة بالمتصفح</a>
                </li>
                <li className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:col-span-2">
                  <p className="text-sm font-bold">القائمة ظاهرة، بس مصدر بياناتها مش معروف</p>
                  <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">حدّد إذا العرض ببيانات تمثيلية أو من خدمة اختبار معزولة، أو اكتب «غير متحقق». فتح القائمة مش دليل إن الربط أو الحفظ اشتغل؛ لا تستعمل بيانات الإنتاج للتحقّق.</p>
                  <a href={productionWorksheetPath(17, 'clean-start-demo-data-source')} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال التحقّق من مصدر البيانات</a>
                </li>
              </ul>
              <div className="flex flex-wrap gap-x-2">
                <a href={productionWorksheetPath(17, CLEAN_START_WORKSHEET_ID)} aria-describedby="start-existing-code-output" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قالب أول محاولة تشغيل</a>
                <a href="#shortcut-start-existing-code-route" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس اختيار البداية</a>
              </div>
            </section>
            <Link href="/start#project-path" className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
              خارطة المشروع <span aria-hidden="true">↓</span>
            </Link>
            <a href="#start-first-steps" className="mt-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              خطوات الطالب الأولى
            </a>
            <a href={`#${nextActionId}`} className="mt-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              اختَر خطوتك الجاية
            </a>
          </section>
          <EntryQuestion />
        </header>

        {starterLabs.length > 0 && <section aria-labelledby="start-local-lab" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
          <h2 id="start-local-lab" tabIndex={-1} className="scroll-mt-28 rounded-md text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب مختبرًا صغيرًا قبل مشروعك</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">إذا لسه بتتعلّم أو بدك تتأكد من مفهوم قبل تطبيقه بمشروعك، اختَر تجربة وحدة حسب الأداة المتوفّرة. مش شرط يكون عندك مشروع كامل أو حساب AI Agent أو Docker. افتح بطاقة المختبر للشرح أو فحص التجهيز للبيئة قبل التشغيل؛ الروابط ما بتشغّل الكود أو بتنزل ملفًا تلقائيًا.</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {starterLabs.map(({ question, runNote, lab }) => {
              const descriptionId = `start-lab-scope-${lab.number}`;
              const file = labFiles.get(lab.slug);
              return <li key={lab.slug} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
                <p className="text-sm font-bold leading-7 text-[var(--text-main)]"><BidiText text={question} /></p>
                <div id={descriptionId} className="mt-1 space-y-1 text-xs leading-6 text-[var(--text-muted)]">
                  <p>البيئة: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{lab.runtime}</bdi></p>
                  <p>شو تقيس: {lab.evidence}</p>
                  <p>حدود التجربة: {lab.limit}</p>
                  {runNote && <p><strong className="text-[var(--text-main)]">قراءة أم تشغيل؟</strong> <BidiText text={runNote} /></p>}
                  <LabFileAvailability filename={file?.anchor === lab.anchor ? file.filename : undefined} />
                </div>
                <a href={`/learn#${localLabDirectoryLinkId(lab.slug)}`} aria-describedby={descriptionId} className="mt-2 flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1.5 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  <span className="shrink-0"><span className="sr-only">الموضوع </span><bdi dir="ltr" className="font-mono">{lab.number}</bdi></span>
                  <span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={lab.name} /></span>
                </a>
                <a href={`/learn#learn-lab-runtime-${lab.family}`} aria-describedby={descriptionId}
                  className="mt-1 inline-flex min-h-[44px] min-w-0 items-center rounded-md px-1 text-xs font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  افتح فحص التجهيز <span className="sr-only">للموضوع {lab.number}</span>
                </a>
              </li>;
            })}
          </ul>
          <div className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7 text-[var(--text-muted)]">
            <h3 className="font-bold text-[var(--text-main)]">كيف تستفيد من أول محاولة؟</h3>
            <ol className="mt-1 list-decimal space-y-1 ps-6">
              <li>اقرأ المتطلبات والكود، واكتب النتيجة المتوقعة قبل أي تشغيل. استخدم مجلدًا وبيانات تدريب منفصلين.</li>
              <li>إذا توفّرت الأداة، شغّل الكود المخصص بنفسك؛ سجّل ما رأيته فعلًا أو العائق. إذا ما عندك الأداة، اقرأ المثال وسجّل «لم يُنفّذ» بدل تخمين النتيجة.</li>
              <li>بعدها اختَر مفهومًا مشابهًا في مشروعك واختبره منفصلًا عند توفره. نجاح المختبر مش دليل إن مشروعك نجح.</li>
            </ol>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href="/learn#learn-local-lab-log-title" className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><span className="min-w-0 [overflow-wrap:anywhere]">افتح سجل أول تجربة <bdi dir="ltr">{LOCAL_LAB_LOG_FILENAME}</bdi></span></a>
              <a href="/learn#learn-local-labs" className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح كل المختبرات حسب البيئة</a>
              <a href="#shortcut-start-local-lab" className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار أول مختبر</a>
            </div>
          </div>
        </section>}

        <InteractiveWorkflowExample className="mt-6" />

        <section aria-labelledby="start-first-steps" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <h2 id="start-first-steps" tabIndex={-1} className="scroll-mt-28 rounded text-xl font-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">خطوات الطالب الأولى</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">الروابط بتفتح درس البداية لكل خطوة، مش كل دروس المرحلة.</p>
          <ol className="mt-4 grid gap-3 md:grid-cols-2">
            {steps.map(({ description, label, slug }, i) => (
              <li key={slug} className="flex gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--action-bg)] font-mono text-sm font-black text-[var(--action-text)]">
                  {i + 1}
                </span>
                <div className="min-w-0 text-sm leading-7">
                  <p id={`start-step-scope-${slug}`}><BidiText text={description} /></p>
                  <Link href={`/learn/${slug}`} aria-describedby={`start-step-scope-${slug}`} className="mt-1 inline-flex min-h-[44px] items-center rounded text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <BidiText text={label} />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
          <a href="#start-route-title" className="mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختيار نقطة البداية</a>
          <OpenDetailsFragment prefix={nextActionId} />
          <details className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
            <summary id={nextActionId} className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اختَر خطوة وحدة بتقدر تتحقّق منها</summary>
            <div className="space-y-2 pb-3 text-sm leading-7 text-[var(--text-muted)]">
              <p>اكتب فكرة وحدة فهمتها، وإجراء واحد رح تعمله على مشروعك، ودليل تقدر تراجعه بعده. استخدم ورقة أو نزّل البطاقة الفارغة. ما في إرسال أو تسجيل بالموقع.</p>
              <p><strong className="text-[var(--text-main)]">مثال:</strong> فهمت إن الرسم ما بيثبت تنفيذ الرحلة. رح أرسم شو بصير إذا أرسل الطالب طلب استعارة ببيانات ناقصة. دليلي: المخطط بيبيّن مكان رسالة الخطأ وطريق الرجوع للنموذج. هذا دليل على التصميم، مش إن التطبيق فعلاً رفض الطلب.</p>
              <p><strong className="text-[var(--text-main)]">إذا عندك تطبيق شغّال:</strong> بدل «أتأكد إن كل طلبات الاستعارة شغّالة»، جرّب طلبًا اصطناعيًا واحدًا ناقص حقل مطلوب. اكتب شو توقعت، وبعد التجربة سجّل رسالة الخطأ اللي ظهرت وشو صار للقائمة. إذا ما فحصت قاعدة الاختبار، ما بتقدر تقول إن الطلب ما انحفظ. قبل التجربة اكتب «لم تُنفّذ الخطوة بعد».</p>
              <div className="min-w-0 py-2">
                <p id="start-next-action-file" className="text-xs leading-6"><strong className="text-[var(--text-main)]">اسم الملف الفارغ:</strong><bdi dir="ltr" className="block font-mono text-sm [overflow-wrap:anywhere]">{COURSE_NEXT_ACTION_FILENAME}</bdi></p>
                <a download={COURSE_NEXT_ACTION_FILENAME} href={`data:text/plain;charset=utf-8,${encodeURIComponent(COURSE_NEXT_ACTION_TEXT)}`}
                  aria-describedby="start-next-action-file"
                  className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  نزّل بطاقة خطوتك الجاية
                </a>
                <details className="mt-1 min-w-0 border-y border-[var(--border-color)] px-1 sm:px-3">
                  <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقرأ البطاقة الفارغة قبل التنزيل</summary>
                  <p className="mb-2 text-xs leading-6">هاي معاينة للنص نفسه، مش نموذج تعبئة. اكتب إجاباتك على ورقة أو في نسختك المحلية.</p>
                  <pre dir="rtl" tabIndex={0} aria-label="نص بطاقة الخطوة الجاية الفارغة" className="mb-3 whitespace-pre-wrap font-sans text-sm leading-7 [overflow-wrap:anywhere]">{COURSE_NEXT_ACTION_TEXT}</pre>
                </details>
              </div>
              <p className="font-bold text-[var(--text-main)]">وين تسجّل اللي شفته؟</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                <li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
                  <p id="start-action-test-scope"><strong className="text-[var(--text-main)]">إذا جرّبت التطبيق:</strong> انقل المتوقّع والمشاهَد ورقم النسخة لسجلّ الاختبارات في مشروعك. إذا ما شغّلت الفحص، سجّل «لم يُنفّذ» والسبب بدل كتابة نتيجة.</p>
                  <a href={`/templates#${PROJECT_TEST_RESULTS_DRAFT.id}`} aria-describedby="start-action-test-scope" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مسودة توثيق نتيجة الفحص</a>
                </li>
                <li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
                  <p id="start-action-design-scope"><strong className="text-[var(--text-main)]">إذا راجعت الرسم فقط:</strong> سجّل نسخة الرسم والحالة اللي ظهرت فيه. لا تنقل الملاحظة كنتيجة اختبار للتطبيق.</p>
                  <a href={`/templates#${PROJECT_DESIGN_EVIDENCE_DRAFT.id}`} aria-describedby="start-action-design-scope" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مسودة أدلة الرسم والتصميم</a>
                </li>
                <li className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:col-span-2">
                  <p id="start-action-decision-scope"><strong className="text-[var(--text-main)]">إذا خطوتك حسم قاعدة:</strong> اكتب السؤال ومين لازم يحسمه وشو بيتوقّف عليه. إذا ما وصل قرار من صاحبه، خلّيه سؤالًا مفتوحًا. اقتراح الوكيل مش موافقة.</p>
                  <p className="mt-1">مثلًا: لو فريقان طلبوا نفس موعد الغرفة، هل الأولوية لأول طلب أو لموافقة المشرف؟ وثّق السؤال قبل ما تكتب سلوكًا متوقّعًا للحجز.</p>
                  <a href="/templates#starter-decisions-log" aria-describedby="start-action-decision-scope" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مسودة سجل القرارات للخطوة الجاية</a>
                </li>
              </ul>
              <section aria-labelledby="start-next-action-blocker" className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                <h3 id="start-next-action-blocker" className="font-bold text-[var(--text-main)]">المحاولة وقفت قبل ما تجرّب الإجراء؟</h3>
                <p className="mt-1"><strong>مثال تدريبي:</strong> فتحت صفحة الدخول في بيئة الاختبار، بس حساب الطالب التجريبي ما كان جاهز. ما وصلت لنموذج الطلب ولا ضغطت «إرسال».</p>
                <p className="mt-1">سجّل «تعذّر تجهيز الحساب؛ إرسال الطلب لم يُنفّذ». صفحة الدخول هي آخر خطوة شفتها؛ نتيجة الإرسال لسه غير معروفة. الخطوة الجاية تأمين حساب اختبار بالدور المطلوب، مش تبديله بحساب مشرف أو استخدام حساب حقيقي. إذا جرّبت بعدها، سجّل الفحص الجديد منفصلًا.</p>
                <a href={productionWorksheetPath(15, QA_BLOCKED_SETUP_EXAMPLE_ID)} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال توثيق عائق قبل الفحص</a>
              </section>
            </div>
          </details>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-black">ما الذي تحتاجه الآن، وما الذي يأتي لاحقًا؟</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
              {prereqs.map((p) => (
                <li key={p}>
                  ✓ <BidiText text={p} />
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="start-key-terms" className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
            <h2 id="start-key-terms" className="font-black">مصطلحات بتشوفها في المسار</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اضغط اسم المصطلح إذا بدك تعريفه بالضبط ورابط الدرس المرتبط.</p>
            <div className="mt-3 space-y-2">
              {concepts.map(({ label, description, anchor }) => (
                <div key={label} className="rounded-xl bg-[var(--bg-card-subtle)] px-3 pb-3">
                  {anchor ? <Link href={`/glossary#${anchor}`} aria-label={`تعريف ${label} في القاموس`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-lg font-mono text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <bdi dir="ltr">{label}</bdi>
                  </Link> : <strong className="font-mono text-sm" dir="ltr">{label}</strong>}
                  <p className="text-xs text-[var(--text-muted)]"><BidiText text={description} /></p>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs dark:bg-emerald-950/20">
              <strong>القاعدة الذهبية:</strong>{' '}
              <BidiText text="Agent ينفذ، Skill يرشده، MCP يوصله، و PRD يحدد المطلوب." />
            </p>
          </section>
        </div>

        {/* Project Path Section */}
        <section
          className="mt-6 scroll-mt-28 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:p-6"
          id="project-path"
          tabIndex={-1}
          aria-label="مسار مشروعك"
        >
          <div className="border-b border-[var(--border-color)] pb-4 mb-6">
            <h2 className="text-xl font-black text-[var(--text-main)]">
              مسار مشروعك — حسب ترتيب الاعتماديات
            </h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">
              هذه الخارطة تعرض {groups.length} مجموعة تفصيلية تشمل الموضوعات الـ{topicCount}، من الفكرة إلى التشغيل والتسليم. إذا أردت الصورة الكبيرة، استخدم <Link href="/learn" className="font-bold text-[var(--primary)] underline underline-offset-4">نظرة المراحل الست</Link> ثم ارجع للدرس الذي تحتاجه.
            </p>
            <a href="#project-group-index" className="no-print mt-2 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              انتقل لاختيار مجموعة من الفهرس
            </a>
            <div className="mt-3 p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-xs sm:text-sm text-blue-950 dark:text-blue-200 space-y-1">
              <p className="font-bold">💡 إرشادات استرشادية لرحلة التعلم:</p>
              <p>
                المتطلبات السابقة ومخرجات خطوات التطبيق العملية المذكورة أدناه هي إرشادات توجيهية لمساعدتك؛ كل بطاقة تعرض مخرجاتها المطلوبة، وليست ملفات جاهزة للتنزيل. جميع المواضيع متاحة للدخول المباشر في أي وقت دون قيود.
              </p>
            </div>
          </div>

          {session && (
            <Link
              href={session.route}
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 transition-colors hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/20 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  جلسة تطبيقية · {session.durationLabel} · تجمع المواضيع 18–37
                </p>
                <p className="mt-1 text-sm font-black text-[var(--text-main)]">{session.title}</p>
                <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{session.subtitle}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[var(--action-bg)] px-4 py-2 text-xs font-black text-[var(--action-text)] sm:self-auto">
                افتح الجلسة ←
              </span>
            </Link>
          )}

          <details className="no-print mb-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
            <summary
              id="project-group-index"
              className="min-h-[44px] cursor-pointer scroll-mt-28 rounded-xl px-4 py-3 text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              انتقل إلى مجموعة <span className="font-medium text-[var(--text-muted)]">({groups.length} مجموعة)</span>
            </summary>
            <ProjectGroupIndex groups={groups.map(group => ({
              anchor: projectGroupAnchor(group.id),
              title: group.titleAr,
              number: group.number,
              lessons: group.topicSlugs.flatMap(slug => {
                const topic = getTopicBySlug(slug);
                return topic ? [{ number: topic.number, title: topic.title, slug: topic.slug, outputs: topic.outputs }] : [];
              }),
            }))} />
          </details>

          <div className="space-y-6">
            {groups.map((group) => {
              const groupStatus = getGroupStatusPresentation(group);
              const stage = stageByGroupId.get(group.id);
              const startsStage = stage?.groups[0].id === group.id;
              return (
                <article
                  key={group.id}
                  className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]/50 p-4 sm:p-5"
                >
                  <header className="mb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-[var(--action-bg)] text-[var(--action-text)]">
                          المجموعة {group.number}
                        </span>
                        <h3 id={projectGroupAnchor(group.id)} tabIndex={-1} className="scroll-mt-28 text-base font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:text-lg">
                          <BidiText text={group.titleAr} />
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold border ${
                            groupStatus.isFirstGroupProposal
                              ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                              : group.groupBoundariesApproved
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {groupStatus.boundaryStatusLabel}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-medium border ${
                            groupStatus.improvementStatus === 'improved'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          }`}
                        >
                          {groupStatus.improvementStatusLabel}
                        </span>
                      </div>
                    </div>
                    {stage && <p className={`${startsStage ? '' : 'no-print '}text-xs leading-6 text-[var(--text-muted)]`}>
                      {startsStage ? 'بداية مرحلة' : 'ضمن مرحلة'}{' '}
                      <a href={`/learn#${stage.overviewId}`} className="inline-flex min-h-[44px] items-center rounded-lg px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{stage.shortTitle}</a>
                    </p>}
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      <BidiText text={group.descriptionAr} />
                    </p>
                  </header>

                  <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {group.topicSlugs.map((slug) => {
                      const topic = getTopicBySlug(slug);
                      if (!topic) return null;
                      const status = getTopicImprovementStatus(slug);
                      return (
                        <li
                          key={topic.slug}
                          className="project-map-lesson-card min-w-0 rounded-xl border border-[var(--border-color)] p-3.5 bg-[var(--bg-surface)] hover:border-[var(--primary)] transition-colors flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <Link
                                id={projectLessonAnchor(projectGroupAnchor(group.id), topic.slug)}
                                data-project-card-link
                                href={`/learn/${topic.slug}`}
                                className="flex min-h-[44px] min-w-0 scroll-mt-28 flex-wrap items-center gap-x-1 rounded-md break-words font-bold text-sm sm:text-base text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                              >
                                <bdi dir="ltr">{topic.number}.</bdi> <BidiText text={topic.title} className="min-w-0 break-words" />
                              </Link>
                            </div>
                            <p className="project-map-lesson-marker no-print mb-2 text-xs font-bold text-[var(--text-main)]">هذه بطاقة الدرس المرتبطة</p>
                            <div className="flex flex-wrap items-center gap-1.5 mb-2">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                حالة التوفر: {status.availabilityLabel}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                حالة التحسين: {status.improvementLabel}
                              </span>
                            </div>
                            {topic.prerequisites.length > 0 && (
                              <p className="text-xs text-[var(--text-muted)] mb-1 leading-relaxed">
                                <strong>إرشاد تمهيدي: </strong>
                                <span><BidiText text={topic.prerequisites[0]} /></span>
                              </p>
                            )}
                            {topic.outputs.length > 0 && (
                              <div className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
                                <dl aria-label={`مخرجات الموضوع ${topic.number}`}>
                                  <dt className="font-bold text-[var(--text-main)]">المخرجات العملية ({topic.outputs.length})</dt>
                                  {topic.outputs.map((output, ordinal) => <dd key={ordinal} className="mt-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1 [overflow-wrap:anywhere]">
                                    <BidiText text={output} />
                                  </dd>)}
                                </dl>
                                <a href={`/learn/${topic.slug}#${READER_ANCHORS.outputs}`} aria-label={`افتح شرح مخرجات الموضوع ${topic.number}: ${topic.title}`} className="no-print inline-flex min-h-[44px] items-center rounded-md font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح شرح المخرجات</a>
                              </div>
                            )}
                          </div>
                          <div className="mt-2.5 pt-2 border-t border-[var(--border-color)]/60 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
                            <Link
                              href={`/learn/${topic.slug}`}
                              aria-label={`فتح الموضوع مباشرة: ${topic.number} · ${topic.title}`}
                              className="inline-flex min-h-[44px] min-w-[44px] max-w-full items-center gap-1 rounded-md px-1 font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                            >
                              <span>فتح الموضوع مباشرة</span>
                              <span aria-hidden="true">←</span>
                            </Link>
                            <span className="min-w-0 max-w-full text-[10px] text-[var(--text-muted)] font-mono [overflow-wrap:anywhere]">
                              <BidiText text={topic.stageTag} />
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                  <a href="#project-group-index-results" aria-label={`ارجع لفهرس اختيار المجموعات من المجموعة ${group.number}`} className="no-print mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لفهرس اختيار المجموعات</a>
                </article>
              );
            })}
          </div>

          <p className="no-print mt-5">
            <a href="#project-group-index" className="inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              الرجوع إلى فهرس المجموعات
            </a>
          </p>

          <nav aria-label="مراجع مسار المشروع" className="mt-5 flex flex-wrap gap-2 text-sm text-[var(--primary)]">
            {[
              ['/borrowhub', 'مثال BorrowHub الاختياري'],
              ['/templates', 'القوالب المتاحة'],
              ['/tools', 'دليل الأدوات'],
              ['/faq', 'الأسئلة الشائعة'],
            ].map(([href, label]) => <Link key={href} href={href}
              className="inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-md px-2 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{label}</Link>)}
          </nav>
        </section>
      </div>
    </div>
  );
}
