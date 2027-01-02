import { AUTHORED_PROJECT_DRAFTS } from '@/src/data/projectStarterDrafts';
import { coursePageMetadata } from '@/src/app/metadata';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clipboard, GitBranch, ShieldCheck, Sparkles } from 'lucide-react';
import { CopyTextDirectoryScope, CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { BidiText } from '@/src/components/BidiText';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { CheatsheetTopicFilter } from '@/src/components/CheatsheetTopicFilter';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { getPromptLibraryRecord } from '@/src/lib/promptLibrary';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { TEST_EVIDENCE_WORKSHEET_ID, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { architectureReviewPrompt, checkStagedCommands, exampleProjectChecks, handoffPrompt, localCommitCommand, preparePrompt, reviewPrompt, stageOutputCommand, verificationGitCommands } from '@/src/lib/cheatsheetWorkflow';

export const metadata = coursePageMetadata(
  'Practical Prompts Cheatsheet',
  'مرجع سريع للبرومبتات العملية وخارطة مخرجات مشروع الطالب.',
);

const headingJump = 'scroll-mt-28 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';
const jumpLinks = [
  ['cheatsheet-prompts', 'برومبتات التنفيذ والمراجعة'],
  ['cheatsheet-topics', 'مخرج كل موضوع'],
  ['cheatsheet-verify', 'فحص التغييرات'],
  ['cheatsheet-handoff', 'الحفظ والتسليم'],
] as const;

const practiceJumps = [
  ['cheatsheet-open-rule', 'قاعدة الشغل لسه مش معتمدة'],
  ['cheatsheet-review-verdict', 'بدي أحكم على نتيجة الفحص'],
  ['cheatsheet-review-scope', 'ظهر تعديل خارج المطلوب'],
] as const;
const practiceLink = 'inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function BackToPracticeIndex() {
  return <a href="#cheatsheet-practice-index" className={`mt-2 ${practiceLink}`}>ارجع لفهرس أمثلة المراجعة</a>;
}

function PromptCard({ id, title, text, followUp }: { id: string; title: string; text: string; followUp?: { href: string; label: string } }) {
  return (
    <article aria-labelledby={id} className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} tabIndex={-1} className={`rounded-md font-black text-emerald-900 dark:text-emerald-200 ${headingJump}`}>{title}</h3>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <CopyTextWithFallback text={text} contextLabel={title} copyOriginalPrompt />
          <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`} download={`${id}.txt`} aria-label={`تنزيل النص: ${title}`}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نزّل النص</a>
        </div>
      </div>
      <pre tabIndex={0} aria-label={`نص ${title}`} className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-md text-start text-xs leading-7 text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] dark:text-emerald-100" dir="auto">{text}</pre>
      {followUp && <a href={followUp.href} className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">{followUp.label}</a>}
      <noscript><p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">زر النسخ يحتاج JavaScript. تقدر تنزّل النص أو تحدّده وتنسخه يدويًا.</p></noscript>
    </article>
  );
}

export default function CheatsheetPage() {
  const topics = getAllTopics();

  return (
    <CopyTextDirectoryScope>
    <div className="min-h-screen bg-[var(--bg-body)] px-[clamp(8px,3vw,1rem)] py-10 sm:px-6 lg:px-8" dir="rtl">
      <div className="mx-auto max-w-6xl">
        <Link href="/start#project-path" className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--primary)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <ArrowRight className="h-4 w-4" /> العودة إلى مسار المشروع
        </Link>
        <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">جاهز للنسخ</span>
            <span className="rounded-full bg-[var(--primary)]/10 px-3 py-1 text-[var(--primary)]">{topics.length} موضوعًا</span>
            <span className="rounded-full bg-[var(--primary)]/10 px-3 py-1 text-[var(--primary)]">مشروع مختلف لكل طالب</span>
          </div>
          <h1 className="mt-5 text-3xl font-black text-[var(--text-main)] sm:text-5xl">Practical Prompts Cheatsheet</h1>
          <p className="mt-4 max-w-4xl text-base leading-8 text-[var(--text-muted)]">مرجع سريع يستخدمه الطالب أثناء التطبيق. بدّل الحقول بين الأقواس، أرسل Prompt واحدًا، راجع النتيجة، ثم انتقل إلى Prompt المراجعة والتسليم.</p>
        </header>

        <nav aria-label="داخل دليل البرومبتات" className="mt-5 flex flex-wrap gap-2">
          {jumpLinks.map(([id, label]) => <a key={id} href={`#${id}`} className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--primary)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{label}</a>)}
        </nav>

        <nav aria-labelledby="cheatsheet-practice-index" className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <h2 id="cheatsheet-practice-index" tabIndex={-1} className={`rounded-md text-sm font-black text-[var(--text-main)] ${headingJump}`}>أمثلة المراجعة حسب سؤالك</h2>
          <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختَر سؤالًا للانتقال للمثال. إذا ظلّ مطويّ، افتحه من عنوانه. الاختصارات ما بتنسخ برومبت ولا بتشغّل فحص.</p>
          <ul className="mt-1 flex flex-wrap gap-x-2">
            {practiceJumps.map(([id, label]) => <li key={id}><a href={`#${id}`} className={practiceLink}>{label}</a></li>)}
          </ul>
        </nav>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
            <Clipboard className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="mt-3 font-black text-[var(--text-main)]">1. انسخ</h2>
            <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">استبدل اسم المشروع والمجال والمستخدمين.</p>
          </div>
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            <h2 className="mt-3 font-black text-[var(--text-main)]">2. نفّذ</h2>
            <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">نفّذ مخرجًا واحدًا فقط من الموضوع.</p>
          </div>
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
            <GitBranch className="h-5 w-5 text-violet-600" />
            <h2 className="mt-3 font-black text-[var(--text-main)]">3. سلّم</h2>
            <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">وثّق نتيجة الفحص واحفظ التغيير محليًا. شاركه فقط إذا كان التسليم يتطلب ذلك.</p>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <h2 id="cheatsheet-prompts" tabIndex={-1} className={`text-2xl font-black text-[var(--text-main)] ${headingJump}`}>السلسلة الأساسية لكل موضوع</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اختر التنفيذ ثم المراجعة ثم ملاحظة التسليم. هذه الثلاثة لأي مشروع؛ أما مثال Django أدناه فاختياري ومشروط. التنزيل يأخذ النص الأصلي المعروض مع الأقواس، مش تفاصيل مشروعك أو تخصيصاتك المحفوظة.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">مثال: بدّل <code dir="ltr">[NEXT_DELIVERABLE]</code> في برومبت التنفيذ بـ«جدول لحالات قبول طلب استعارة واحد»، مش بـ«ابنِ نظام الاستعارة كاملًا».</p>
          <div className="mt-5 space-y-4">
            <details className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
              <summary id="cheatsheet-open-rule" className={`min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold ${headingJump}`}>شو أطلب لو قاعدة العمل لسه مفتوحة؟</summary>
              <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">في مثال تدريبي، تمديد الإعارة لسه بلا قرار. لا تطلب من الوكيل يبرمج التمديد أو يختار مدته. بدل هيك، خلّي المخرج التالي سؤالًا واحدًا مكتوبًا: «مين بعتمد طلب تمديد الإعارة؟»</p>
              <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل السؤال كـ«مفتوح» واكتب مين لازم يجاوب. لما تتوثّق الإجابة، حوّلها لحالة قبول واحدة. السؤال مش قرار معتمد، وما بننفّذ الميزة قبل ما تتوضّح القاعدة.</p>
              <a href="/templates#starter-decisions-log" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">افتح مسودة سجلّ القرارات</a>
              <BackToPracticeIndex />
            </details>
            <PromptCard id="cheatsheet-prompt-a" title="Prompt A — التحضير والتنفيذ" text={preparePrompt} />
            <PromptCard id="cheatsheet-prompt-b" title="Prompt B — المراجعة" text={reviewPrompt}
              followUp={{ href: '#cheatsheet-review-verdict', label: 'راجع مثال كيف تحكم على نتيجة الفحص' }} />
            <OpenDetailsFragment prefix="cheatsheet-review-verdict" />
            <details className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
              <summary id="cheatsheet-review-verdict" className={`min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold ${headingJump}`}>مثال مراجعة: ناجح، فشل، لم يُنفّذ، أو سؤال مفتوح؟</summary>
              <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">حالة افتراضية من BorrowHub للتدريب. هاي مش نتائج فحوصات شغّلناها على مشروعك.</p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <dt className="font-bold"><bdi dir="ltr">PASS</bdi>: المعيار تحقق</dt>
                  <dd className="mt-1 text-sm leading-7 text-[var(--text-muted)]">المطلوب: الطلب الجديد يظهر «قيد المراجعة». المشاهَد في المثال: ظهر بنفس الحالة بعد الإرسال.</dd>
                </div>
                <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <dt className="font-bold"><bdi dir="ltr">FAIL</bdi>: النتيجة خالفت المعيار</dt>
                  <dd className="mt-1 text-sm leading-7 text-[var(--text-muted)]">المطلوب: الموافقة لحالها ما تعني التسليم. المشاهَد في المثال: ظهر «تم التسليم» قبل الاستلام.</dd>
                </div>
                <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <dt className="font-bold"><bdi dir="ltr">OPEN QUESTION</bdi>: القاعدة مش معتمدة</dt>
                  <dd className="mt-1 text-sm leading-7 text-[var(--text-muted)]">هل الطالب بقدر يمدّد الإعارة؟ ما في قاعدة معتمدة لهالحالة في المثال. اسأل صاحب القرار قبل ما تحكم على السلوك.</dd>
                </div>
                <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                  <dt className="font-bold"><bdi dir="ltr">NOT RUN</bdi>: المعيار معروف، بس ما شغّلنا الفحص</dt>
                  <dd className="mt-1 text-sm leading-7 text-[var(--text-muted)]">المطلوب واضح: الموافقة ما تغيّر الطلب إلى «تم التسليم». في المثال فحصناها على <bdi dir="ltr">Chromium</bdi> فقط. ما فتحنا <bdi dir="ltr">Firefox</bdi> على نفس النسخة. اكتب «لم يُنفّذ على Firefox» بدون ما تفترض نتيجته.</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">ولو المعيار واضح بس ما شغّلت الفحص على النسخة الحالية، سجّله «لم يُنفّذ». لا تحسبه نجاح أو فشل ولا تغيّر الكود من تقرير المراجعة بدون اعتماد.</p>
              <a href="#cheatsheet-prompt-b" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">ارجع لبرومبت المراجعة</a>
              <a href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">افتح قالب توثيق ما فُحص وما لم يُنفّذ ←</a>
              <BackToPracticeIndex />
            </details>
            <a href="#cheatsheet-review-scope" className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الفحص نجح بس الوكيل غيّر ملف خارج المهمة؟</a>
            <PromptCard id="cheatsheet-prompt-c" title="Prompt C — التسليم والتوثيق" text={handoffPrompt} />
          </div>
        </section>

        <section aria-labelledby="cheatsheet-architecture" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <h2 id="cheatsheet-architecture" className="text-xl font-black">حالة خاصة: مراجعة معمارية Django</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">لا تستخدمها إلا إذا وثّق مشروعك فصل الطبقات. إذا لم تجد قاعدة معتمدة، استخدم برومبت المراجعة العام بدل افتراض طريقة واحدة لكتابة Django.</p>
          <div className="mt-4"><PromptCard id="cheatsheet-prompt-d" title="Prompt D — مراجعة انحراف معماري قبل التعديل" text={architectureReviewPrompt} /></div>
        </section>

        <section aria-labelledby="cheatsheet-topics" className="mt-6 min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-[clamp(12px,3.5vw,1.5rem)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2 id="cheatsheet-topics" tabIndex={-1} className={`text-2xl font-black text-[var(--text-main)] ${headingJump}`}>برومبت الموضوع ومخرجه</h2>
            <span className="text-xs text-[var(--text-muted)]">افتح بطاقة لتشوف كل مخرجاتها</span>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-muted)]">النسخ السريع من البطاقة ينسخ النص الأصلي. إذا بدك تخصّصه لمشروعك، افتحه بالمكتبة. وفي بعض البطاقات برومبتات إضافية حسب المخرج.</p>
          <CheatsheetTopicFilter entries={topics.map((topic) => {
            const prompts = (topic.promptRefs ?? []).flatMap((slug) => {
              const entry = getPromptLibraryRecord(slug);
              return entry ? [entry] : [];
            });
            const [prompt, ...additionalPrompts] = prompts;
            const outputs = topic.outputs?.length ? topic.outputs : [topic.goal];
            const draft = AUTHORED_PROJECT_DRAFTS.find(item => item.topic === topic.slug);
            return {
              slug: topic.slug,
              number: topic.number,
              title: topic.title,
              outputs,
              draftTerms: draft ? [draft.title, draft.path] : [],
              promptTitles: prompts.flatMap(({ titleAr, title }) => [titleAr, title]),
              content: (
                <details data-cheatsheet-topic={topic.slug} className="group min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-[clamp(12px,3.5vw,1rem)] sm:p-4">
                  <summary className="grid min-h-[44px] cursor-pointer list-none grid-cols-1 items-center gap-x-3 gap-y-1 rounded-md text-sm font-bold leading-snug text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,35%)] sm:text-base">
                    <span className="self-start pt-1 font-mono text-xs text-[var(--accent)]">{topic.number}</span>
                    <span className="min-w-0 break-words">{topic.title}</span>
                    <span className="min-w-0 text-xs text-[var(--primary)] sm:col-start-3">
                      {outputs.length > 1 && <span className="mb-1 block text-[var(--text-muted)]">عدد المخرجات: <bdi dir="ltr">{outputs.length}</bdi></span>}
                      <span className="block [overflow-wrap:anywhere]" dir="auto"><BidiText text={outputs[0]} /></span>
                    </span>
                  </summary>
                  <div className="mt-4 border-t border-[var(--border-color)] pt-4">
                    {topic.outputs?.length ? <>
                      <p id={`cheatsheet-output-label-${topic.slug}`} className="text-sm font-bold text-[var(--text-main)]">المخرجات المطلوبة</p>
                      <ul aria-labelledby={`cheatsheet-output-label-${topic.slug}`} className="mt-1 list-disc space-y-1 ps-5 text-sm leading-7 text-[var(--text-muted)]">
                        {outputs.map((output, i) => <li key={i} className="[overflow-wrap:anywhere]"><BidiText text={output} /></li>)}
                      </ul>
                    </> : <p className="text-sm leading-7 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">هدف الدرس:</strong> {topic.goal}</p>}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-1">
                        <Link href={`/learn/${topic.slug}`} data-cheatsheet-reference="lesson" aria-label={`فتح الموضوع الكامل: ${topic.title}`} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                          فتح الموضوع الكامل ←
                        </Link>
                        {!!topic.outputs?.length && <Link href={`/learn/${topic.slug}#${READER_ANCHORS.outputs}`} data-cheatsheet-reference="outputs" prefetch={false}
                          aria-label={`شوف المخرجات داخل الدرس: ${topic.title}`}
                          className={practiceLink}>شوف المخرجات داخل الدرس</Link>}
                      </div>
                      {prompt ? (
                        <CopyTextWithFallback text={prompt.body} contextLabel={prompt.titleAr} copyOriginalPrompt />
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">لا يوجد برومبت مخصص</span>
                      )}
                    </div>
                    {prompt ? (
                      <>
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <p className="text-sm font-bold">الأصل للنسخ السريع: {prompt.titleAr}</p>
                          <Link href={`/prompts/${prompt.slug}`} data-cheatsheet-reference={prompt.slug} prefetch={false}
                            aria-label={`افتح البرومبت في المكتبة: ${prompt.titleAr}`}
                            className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                            افتح البرومبت في المكتبة
                          </Link>
                        </div>
                        <pre tabIndex={0} aria-label={`نص برومبت ${prompt.titleAr}`} className="mt-3 max-h-52 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-xl bg-slate-950 p-4 text-start text-xs leading-7 text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="auto">
                          {prompt.body}
                        </pre>
                      </>
                    ) : (
                      <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">
                        هذا الموضوع يعتمد على التطبيق العملي المباشر أو المخططات التفاعلية؛ استخدم السلسلة الأساسية أعلاه (Prompt A / B / C) أو اتبع خطوات التطبيق في صفحة الموضوع.
                      </p>
                    )}
                    {additionalPrompts.length > 0 && <div className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                      <h3 className="text-sm font-black">برومبتات مرتبطة في المكتبة</h3>
                      <ul className="mt-1 space-y-2" aria-label="برومبتات مرتبطة في المكتبة">
                        {additionalPrompts.map((item) => <li key={item.slug} className="min-w-0">
                          <Link href={`/prompts/${item.slug}`} data-cheatsheet-reference={item.slug} prefetch={false} aria-describedby={`cheatsheet-benefit-${topic.slug}-${item.slug}`} className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                            {item.titleAr}<span aria-hidden="true">←</span>
                          </Link>
                          <p id={`cheatsheet-benefit-${topic.slug}-${item.slug}`} className="px-1 text-xs leading-6 text-[var(--text-muted)]">{item.benefit}</p>
                        </li>)}
                      </ul>
                    </div>}
                    {draft && <div className="mt-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1">
                      <Link href={`/templates#${draft.id}`} data-cheatsheet-reference={draft.id} prefetch={false}
                        className="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                        <span>افتح مسودة {draft.title} الفارغة:</span>
                        <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{draft.path}</bdi>
                      </Link>
                      <p className="px-1 pb-1 text-xs leading-6 text-[var(--text-muted)]">ملف تبدأ منه، مش مخرج جاهز. فتح المسودة ما بنزّلها لحاله.</p>
                    </div>}
                    <a href="#cheatsheet-topics" data-cheatsheet-return-to-finder aria-label={`ارجع لفهرس مخرجات الدروس من: ${topic.title}`}
                      className="mt-3 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      ارجع لفهرس مخرجات الدروس <span aria-hidden="true" className="ms-1">↑</span>
                    </a>
                  </div>
                </details>
              ),
            };
          })} />
        </section>

        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section aria-labelledby="cheatsheet-verify" className="min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
            <h2 id="cheatsheet-verify" tabIndex={-1} className={`flex items-center gap-2 text-lg font-black text-[var(--text-main)] ${headingJump}`}>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" /> فحص التغييرات قبل التسليم
            </h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">هذه أوامر مراجعة محلية؛ لا تحفظ شيئًا ولا ترفع أي ملف. اقرأ الفرق العادي والمجهّز قبل اختيار ما تحفظه.</p>
            <pre tabIndex={0} aria-label="أوامر مراجعة Git" className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-left text-xs leading-7 text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="ltr">{verificationGitCommands}</pre>
            <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
              <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مثال: ليش ممكن ينحفظ ملف ما جهّزته أنا؟</summary>
              <p className="text-sm leading-7 text-[var(--text-muted)]">بدك تحفظ <code dir="ltr">docs/SRS.md</code> فقط، لكن فحص القائمة بيعرض معه <code dir="ltr">docs/notes.md</code>، لأنه كان مجهّزًا من مهمة ثانية. أمر الحفظ العادي يأخذ كل المجهّز، مش آخر ملف نفّذت عليه <code dir="ltr">git add</code>. لا تحفظ الدفعة بهالحالة.</p>
              <Link href="/learn/git-project-docs#git-staged-snapshot-example" className="mt-1 inline-flex min-h-[44px] items-center rounded-md text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف الفرق لو الملف نفسه فيه تعديلين</Link>
            </details>
            <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
              <summary id="cheatsheet-review-scope" className={`min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold ${headingJump}`}>النتيجة طابقت المطلوب. هل التعديلات كلها مقبولة؟</summary>
              <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> طلبت من الوكيل تعديل نص رسالة قائمة المعدات فقط. ظهر النص المطلوب في فحص الواجهة، بس الفرق أظهر تعديلًا كمان في وثيقة قواعد الموافقة على الاستعارة، وهي خارج المهمة.</p>
              <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل نتيجتين: «عرض النص: نجح في المثال»، و«نطاق التعديل: غير مقبول». لا تحفظ الدفعة كلها لمجرد إن الفحص نجح. قارن الفرق بحالة الملفات قبل المهمة إذا عندك مرجع. إذا مش واضح مين عدّل الملف الثاني، لا تنسبه للوكيل ولا تمسح شغلًا موجودًا.</p>
              <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اطلب فصل التغيير المطلوب عن باقي الشغل. بعد مراجعة الفرق النهائي، أعد فحص النص على الدفعة المقصودة نفسها؛ نجاح النسخة المختلطة ما بينتقل إلها تلقائيًا. الفحص المقترح لم يُنفّذ هون.</p>
              <a href="#cheatsheet-verify" className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لأوامر فحص الفرق</a>
              <BackToPracticeIndex />
            </details>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">في مشروع JavaScript يعرّف هذه الأوامر، شغّلها إلى جانب الاختبارات المناسبة. في Django أو أي مشروع آخر استخدم أوامر المشروع الموثقة. نجاح البناء لا يعني نجاح اختبار الميزة.</p>
            <pre tabIndex={0} aria-label="مثال أوامر الفحص" className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-left text-xs leading-7 text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="ltr">{exampleProjectChecks}</pre>
          </section>
          <section aria-labelledby="cheatsheet-handoff" className="min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
            <h2 id="cheatsheet-handoff" tabIndex={-1} className={`text-lg font-black text-[var(--text-main)] ${headingJump}`}>الحفظ المحلي والتسليم</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">ابدأ بفحص التغييرات المجهّزة أصلًا. <strong className="text-[var(--text-main)]">لو فيها شغل خارج مهمتك، توقّف قبل التجهيز أو الحفظ ولا تمسح شغل غيرك.</strong></p>
            <p id="handoff-command-scroll-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">إذا السطر أطول من الشاشة، مرّر داخل صندوق الأمر، أو ركّز عليه بالكيبورد واستخدم سهم اليمين أو اليسار. التمرير ما بشغّل الأمر.</p>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">استبدل المسار بملف المخرج الذي راجعته، ثم جهّزه وحده:</p>
            <pre tabIndex={0} aria-label="أمر تجهيز الملف" aria-describedby="handoff-command-scroll-help" className="mt-2 overflow-x-auto rounded-xl bg-slate-950 p-4 text-left text-xs leading-7 text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="ltr">{stageOutputCommand}</pre>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">راجع الآن القائمة والفرق المجهّزين كاملين، مش فرق ملفك بس. توقّف إذا ظهر ملف غير مقصود، سرّ، أو خطأ من فحص الفرق.</p>
            <pre tabIndex={0} aria-label="أوامر فحص الملفات المجهّزة" aria-describedby="handoff-command-scroll-help" className="mt-2 overflow-x-auto rounded-xl bg-slate-950 p-4 text-left text-xs leading-7 text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="ltr">{checkStagedCommands}</pre>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">إذا القائمة والفرق فيهما التغييرات المقصودة فقط ونجح الفحص، احفظ التغييرات محليًا:</p>
            <pre tabIndex={0} aria-label="أمر الحفظ المحلي" aria-describedby="handoff-command-scroll-help" className="mt-2 overflow-x-auto rounded-xl bg-slate-950 p-4 text-left text-xs leading-7 text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="ltr">{localCommitCommand}</pre>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">رفع الفرع خطوة منفصلة:</strong> فقط إذا كان مطلوبًا، راجع المستودع والفرع المقصودين واطلب الإذن قبل الرفع باسم صاحب المشروع. لا يحتاج الفحص أو الحفظ المحلي إلى رفع.</p>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">إذا كان المطلوب تسليم رابط، لا تعتبره جاهزًا لمجرد أن الـcommit محفوظ عندك. إذا تعذّر التحقق من الوصول للمستودع، سجّل «الفرع البعيد لم يُتحقق منه» بدل «تم الرفع» أو «الفرع مش موجود».</p>
            <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
              <summary id="cheatsheet-remote-history" className={`min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold ${headingJump}`}>رأس الفرع أحدث من تعديلي. هل تعديلي موجود؟</summary>
              <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال تدريبي:</strong> معرّف تعديلك <bdi dir="ltr"><code>A</code></bdi>، وآخر تعديل على فرع التسليم <bdi dir="ltr"><code>B</code></bdi>. اختلافهم لحاله ما بيثبت إن تعديلك ما انرفع.</p>
              <dl className="mt-2 grid gap-2 text-sm leading-7 text-[var(--text-muted)]">
                <div><dt className="font-bold text-[var(--text-main)]">لقيت A في سجل نفس الفرع</dt><dd>اكتب «التعديل A موجود في سجل الفرع وقت الفحص؛ آخر تعديل على الفرع B». إذا المطلوب تسليم الحالة الحالية، افتح المحتوى على B وراجع الملف؛ التعديل اللاحق ممكن يكون غيّره.</dd></div>
                <div><dt className="font-bold text-[var(--text-main)]">فتح رابط A بس سجل الفرع ما اتفحص</dt><dd>اكتب «رابط التعديل يفتح؛ وجوده ضمن الفرع المقصود لم يُتحقّق منه». لا تبدّل الفرع ولا تعيد الرفع لمجرد اختلاف آخر تعديل.</dd></div>
              </dl>
              <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا تحقق قراءة فقط. لا يثبت دمج التعديل أو نشر الموقع، وما فحصنا مستودعًا فعليًا في المثال.</p>
            </details>
            <Link href="/learn/github-docs-collaboration#github-remote-branch-evidence" className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف كيف تتحقّق إن نفس النسخة وصلت للفرع البعيد</Link>
          </section>
        </section>

        <section className="mt-6">
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900 dark:bg-amber-950/20">
            <h2 className="flex items-center gap-2 text-lg font-black text-amber-950 dark:text-amber-100">
              <ShieldCheck className="h-5 w-5" /> قواعد الأمان
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-amber-950 dark:text-amber-100">
              <li>لا ترسل ملفات `.env` أو API keys.</li>
              <li>لا تضع الأسرار في Client Components أو GitHub.</li>
              <li>لا تدّعِ أن Feature مكتملة إذا فشل الفحص.</li>
              <li>احتفظ بالمخرج وملاحظات المراجعة ونتائج الفحص أو الفجوات المفتوحة قبل الانتقال.</li>
            </ul>
          </div>
        </section>

        <div className="mt-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 text-sm leading-7 text-[var(--text-muted)]">
          <strong className="text-[var(--text-main)]">نسخة Markdown:</strong> يمكن فتح الملف المرجعي <code>docs/PRACTICAL_PROMPTS_CHEATSHEET.md</code> من المستودع أو استخدام هذه الصفحة للنسخ المباشر.
        </div>
      </div>
    </div>
    </CopyTextDirectoryScope>
  );
}
