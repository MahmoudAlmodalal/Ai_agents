import styles from './prompt-detail.module.css';
import { promptFileRowAnchor } from '@/src/lib/topicPromptRelations';
import { promptInputDestination } from '@/src/data/promptInputRoutes';
import { promptOutputDestination } from '@/src/data/promptOutputRoutes';
import { referencesForPrompt } from '@/src/data/referencePromptRoutes';
import { referenceCardId } from '@/src/lib/templateStages';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { getAllTopics, getTopicBySlug } from '@/src/lib/topicRegistry';
import { PROMPT_CATALOG_ID, promptCatalogCardId } from '@/src/lib/promptLibrarySections';
import { PromptIdentityBadges } from '@/src/components/PromptIdentityBadges';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Download } from 'lucide-react';
import { PromptCopyPanel } from '@/src/components/PromptCopyPanel';
import { PromptRelatedJump, PromptRelatedTopics } from '@/src/components/PromptRelatedTopics';
import { CopyPageLink } from '@/src/components/CopyPageLink';
import { getPromptLibraryRecord, PROMPT_BUILD_STEP_COUNT, PROMPT_BUILD_STEPS, PROMPT_LIBRARY } from '@/src/lib/promptLibrary';

// All supported prompts are pre-rendered. A stale slug should get the
// ordinary 404 HTML, not a streamed fallback that needs JavaScript.
export const dynamicParams = false;

export function generateStaticParams() {
  return PROMPT_LIBRARY.map((prompt) => ({ slug: prompt.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prompt = getPromptLibraryRecord(slug);
  return prompt ? { title: `${prompt.title} — ${prompt.number}` } : {};
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
      <h2 className="font-black text-[var(--text-main)]">{title}</h2>
      {items.length ? (
        <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
          {items.map((item) => <li key={item} className="flex items-start gap-2"><span className="mt-1 text-emerald-600" aria-hidden="true">•</span><span dir="auto">{item}</span></li>)}
        </ul>
      ) : <p className="mt-2 text-sm text-[var(--text-muted)]">لا يحدد المصدر عنصرًا هنا.</p>}
    </section>
  );
}

function PromptInputList({ items }: { items: string[] }) {
  const topics = getAllTopics();
  const rows = items.map(item => ({ item, destination: promptInputDestination(item, topics) }));
  return <section className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
    <h2 className="font-black text-[var(--text-main)]">المدخلات</h2>
    {rows.some(row => row.destination) && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">تأكد من توفر المدخلات اللازمة ونسختها وصلاحية مشاركتها قبل إرسال البرومبت. هاي روابط إعداد ومراجعة، مش ملفات جاهزة من مشروعك. المدخل المشروط يظل اختياريًا حسب الشرط الأصلي؛ لا تطلب من الوكيل اختراع الناقص.</p>}
    {rows.length ? <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--text-muted)]">{rows.map(({ item, destination }) => <li key={item} id={destination?.status === 'linked' ? promptFileRowAnchor('input', item) : undefined} tabIndex={destination?.status === 'linked' ? -1 : undefined} className="min-w-0 scroll-mt-28 rounded-lg border border-[var(--border-color)] px-2 py-1 target:outline-2 target:outline-offset-2 target:outline-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" data-prompt-input={destination ? item : undefined}>
      <span dir="auto" className="block [overflow-wrap:anywhere]">{item}</span>
      {destination?.status === 'linked' ? <>
        {destination.match === 'named-reference' && <p className="text-xs leading-6">اسم مرجع في النص، مش مسارًا محددًا في مشروعك.</p>}
        {destination.match === 'optional-path' && <p className="text-xs leading-6">عند توفره فقط؛ سجّل عدم توفره بدل افتراضه.</p>}
        <a href={`/learn/${destination.slug}#${destination.anchor}`} aria-label={`شرح إعداد مدخل ${item} في الموضوع ${destination.number}`} className={`mt-1 ${jumpLinkClass}`}>شرح إعداد المدخل في الموضوع <bdi dir="ltr" className="ms-1">{destination.number}</bdi></a>
      </> : destination?.status === 'ambiguous' ? <p className="text-xs leading-6">أكثر من درس يذكر هذا الاسم؛ راجع المصدر الأنسب حسب مرجع التصميم الفعلي، ما حددنا رابطًا واحدًا.</p>
        : destination ? <p className="text-xs leading-6">ما في مرجع مطابق مؤكّد لهذا المسار؛ راجع ملفك ومصدره.</p> : null}
    </li>)}</ul> : <p className="mt-2 text-sm text-[var(--text-muted)]">لا يحدد المصدر عنصرًا هنا.</p>}
  </section>;
}

function PromptOutputList({ items }: { items: string[] }) {
  const topics = getAllTopics();
  const rows = items.map(item => ({ item, destination: promptOutputDestination(item, topics) }));
  return <section className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
    <h2 className="font-black text-[var(--text-main)]">المخرجات</h2>
    {rows.some(row => row.destination) && <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">روابط الشرح للمسارات الصريحة المطابقة لمخرجات الدروس. فتح الرابط لا ينزّل ملف مشروعك ولا يثبت أنه موجود أو معتمد.</p>}
    {rows.length ? <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--text-muted)]">{rows.map(({ item, destination }) => <li key={item} id={destination?.status === 'linked' ? promptFileRowAnchor('output', item) : undefined} tabIndex={destination?.status === 'linked' ? -1 : undefined} className="min-w-0 scroll-mt-28 rounded-lg border border-[var(--border-color)] px-2 py-1 target:outline-2 target:outline-offset-2 target:outline-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" data-prompt-output={destination ? item : undefined}>
      <span dir={destination ? 'ltr' : 'auto'} className={`block [overflow-wrap:anywhere] ${destination ? 'font-mono text-left' : ''}`}>{item}</span>
      {destination?.status === 'linked' ? <a href={`/learn/${destination.slug}#${destination.anchor}`} aria-label={`شرح مخرج ${item} في الموضوع ${destination.number}`} className={`mt-1 ${jumpLinkClass}`}>شرح المخرج في الموضوع <bdi dir="ltr" className="ms-1">{destination.number}</bdi></a>
        : destination?.status === 'ambiguous' ? <p className="text-xs leading-6">الاسم مذكور في أكثر من درس؛ ما حددنا له مرجعًا واحدًا. راجع الدروس المرتبطة حسب سياقك.</p>
        : destination ? <p className="text-xs leading-6">ما في مطابقة مؤكدة لهذا المسار في فهرس مخرجات الدروس. هذا لا يعني إن الملف غير موجود في مشروعك.</p> : null}
    </li>)}</ul> : <p className="mt-2 text-sm text-[var(--text-muted)]">لا يحدد المصدر عنصرًا هنا.</p>}
  </section>;
}

const trackLinkClass = 'block min-h-[44px] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 hover:border-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const jumpLinkClass = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export default async function PromptDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prompt = getPromptLibraryRecord(slug);
  if (!prompt) notFound();
  const references = referencesForPrompt(prompt.slug);
  const originalFilename = `${prompt.slug}.txt`;
  const cardHref = `/prompts#${promptCatalogCardId(prompt.slug)}`;
  const isFirstInterview = prompt.slug === 'prompt-01-grill-me-product-discovery';
  const index = PROMPT_LIBRARY.findIndex((item) => item.slug === prompt.slug);
  const buildIndex = PROMPT_BUILD_STEPS.findIndex((item) => item.slug === prompt.slug);
  const previous = buildIndex > 0 ? PROMPT_BUILD_STEPS[buildIndex - 1] : undefined;
  const next = buildIndex >= 0 ? PROMPT_BUILD_STEPS[buildIndex + 1] : PROMPT_LIBRARY[index + 1];

  return (
    <div className={`${styles.page} mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8`} dir="rtl">
      <Link href="/prompts" data-prompt-catalog-return={slug} className="mb-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
        <ArrowRight className="h-4 w-4" aria-hidden="true" /> العودة إلى مكتبة البرومبتات
      </Link>
      <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-3">
          <PromptIdentityBadges prompt={prompt} totalSteps={PROMPT_BUILD_STEP_COUNT} />
          <span className="text-sm text-[var(--text-muted)]">{prompt.category}</span>
          <span className="text-sm text-[var(--text-muted)]">{prompt.difficulty}</span>
          <span className="text-sm text-[var(--text-muted)]">{prompt.operation}</span>
        </div>
        <h1 className="mt-5 text-3xl font-black text-[var(--text-main)] sm:text-5xl">{prompt.titleAr}</h1>
        <p className="mt-2 font-mono text-sm text-[var(--text-muted)]" dir="ltr">{prompt.title}</p>
        <p className="mt-4 max-w-4xl text-lg font-bold leading-8 text-[var(--text-main)]">{prompt.benefit}</p>
        <p className="mt-2 max-w-4xl text-sm leading-8 text-[var(--text-muted)]">{prompt.purpose}</p>
        <div className="mt-6 rounded-2xl bg-[var(--bg-card-subtle)] p-4">
          <span className="block text-xs text-[var(--text-muted)]">الأداة المقترحة أو المذكورة</span>
          <strong className="mt-1 block text-sm leading-7 text-[var(--text-main)]">{prompt.recommendedTool}</strong>
        </div>
        <p className="mt-4 text-xs leading-6 text-[var(--text-muted)]">المصدر: {prompt.sourceLabel}</p>
        <nav aria-label="داخل صفحة البرومبت" className="mt-3 flex flex-wrap gap-2">
          {isFirstInterview && <a href="#prompt-first-interview" className={jumpLinkClass}>جرّب أول سؤال قبل النسخ</a>}
          <a href="#prompt-text-tools" className={jumpLinkClass}>انتقل إلى نص البرومبت</a>
          <a href="#prompt-use-details" className={jumpLinkClass}>راجع المدخلات والمخرجات</a>
          {prompt.topicRefs.length > 0 && <PromptRelatedJump href={`/prompts/${prompt.slug}#prompt-related-topics`} className={jumpLinkClass} />}
          <a href={cardHref} className={jumpLinkClass}
            aria-describedby="prompt-catalog-position-help">شوف مكان هذا البرومبت في المكتبة</a>
        </nav>
        <p id="prompt-catalog-position-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">رابط مكان البرومبت بيفتح المكتبة كاملة بدون فلاتر.</p>
        <a download={originalFilename} href={`data:text/plain;charset=utf-8,${encodeURIComponent(prompt.body)}`}
          aria-describedby="original-prompt-file-scope"
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" /> نزّل البرومبت الأصلي
        </a>
        <p id="original-prompt-file-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">ملف نصي من المصدر فقط، بدون تخصيصك أو مدخلات مشروعك. اسم الملف: <bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{originalFilename}</bdi></p>
        <div id="prompt-public-sharing" tabIndex={-1} className="mt-3 flex min-w-0 scroll-mt-28 flex-wrap items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <CopyPageLink path={`/prompts/${encodeURIComponent(prompt.slug)}`} label="رابط البرومبت العام" buttonClass={jumpLinkClass} describedBy="prompt-public-link-scope" afterHydration shareTextClipboard />
          <p id="prompt-public-link-scope" className="basis-full text-xs leading-6 text-[var(--text-muted)]">رابط المشاركة بيفتح صفحة البرومبت، بدون تخصيصك أو مدخلات مشروعك.</p>
        </div>
      </header>

      {isFirstInterview && <section aria-labelledby="prompt-first-interview" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
        <h2 id="prompt-first-interview" tabIndex={-1} className="scroll-mt-28 rounded font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">كيف تجرّب أول سؤال على مشروعك؟</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">ابدأ بوصف صغير غير حسّاس: «نادي طلابي بده ينظّم حجز غرفة». ما بتحتاج تربط مستودع أو تعطي الوكيل صلاحية كتابة عشان تعمل المقابلة.</p>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7 text-[var(--text-muted)]">
          <li><strong className="text-[var(--text-main)]">أول سؤال:</strong> مين بقدر يلغي الحجز؟</li>
          <li><strong className="text-[var(--text-main)]">جواب افتراضي:</strong> «ممكن العضو اللي حجز، بس المنسّق لسه ما قرّر».</li>
          <li><strong className="text-[var(--text-main)]">اسأل متابعة واحدة:</strong> «أي حالة لازم المنسّق يراجعها قبل ما يحسم الإلغاء؟». إذا القرار لسه ما انحسم، سجّل «مين بقدر يلغي الحجز؟» تحت الأسئلة المفتوحة ودوّن إن المتابعة مع المنسّق. لا تحوّل احتمالًا إلى قرار أو تطلب تنفيذه.</li>
        </ol>
        <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">بدّل وصف النادي بجملة من مشروعك، ودوّن سؤالًا واحدًا وجواب صاحبه. هاد مثال مكتوب للتدريب؛ ما شغّلنا نموذجًا ولا كتبنا في مشروعك.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="#prompt-text-tools" className={jumpLinkClass}>ارجع لنص برومبت المقابلة</a>
          <a href="/templates#starter-decisions-log" className={jumpLinkClass}>افتح سجل القرارات الفارغ للتجربة</a>
        </div>
      </section>}

      <PromptCopyPanel promptSlug={prompt.slug} body={prompt.body} titleAr={prompt.titleAr} />
      <p className="no-print mt-2 text-xs leading-6 text-[var(--text-muted)]">طباعة صفحة البرومبت بتعرض الأصل فقط، بدون قيم المتغيرات أو نص تخصيصك. إذا بدك تطبع النص المعدّل، نزّله (خاص) وراجع الملف قبل مشاركته.</p>
      <section aria-labelledby="prompt-print-original-title" className={styles.printOriginal}>
        <h2 id="prompt-print-original-title">النص الأصلي للطباعة</h2>
        <p>النص المنشور، دون متغيرات مشروعك أو تخصيصاتك.</p>
        <pre dir="auto">{prompt.body}</pre>
      </section>

      <section id="prompt-use-details" tabIndex={-1} aria-label="مدخلات البرومبت ومخرجاته" className="mt-6 grid scroll-mt-28 gap-4 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:grid-cols-2">
        <div className="sm:col-span-2"><a href="#prompt-text-tools" className={jumpLinkClass}>ارجع لنص البرومبت</a></div>
        <PromptInputList items={prompt.inputFiles} />
        <PromptOutputList items={prompt.outputFiles} />
        {references.length > 0 && <section aria-labelledby="prompt-reference-guides" className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:col-span-2">
          <h2 id="prompt-reference-guides" className="font-black text-[var(--text-main)]">راجع حقول المرجع قبل اعتماد المخرج</h2>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">هذه بطاقات قراءة للحقول، مش ملفات قالب كاملة ولا نتائج مولّدة. البرومبت نفسه يحتاج مدخلات ومراجعة من مشروعك.</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {references.map(route => <li key={route.referenceId} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7" data-prompt-reference={route.referenceId}>
              <a href={`/templates#${referenceCardId(route.referenceId)}`} aria-describedby={`prompt-reference-scope-${route.referenceId}`} className={`${jumpLinkClass} max-w-full`}><span className="min-w-0"><span className="block">افتح بطاقة المرجع:</span> <bdi dir="ltr" className="block text-left [overflow-wrap:anywhere]">{route.template.name}</bdi></span></a>
              <p id={`prompt-reference-scope-${route.referenceId}`} className="mt-1 text-[var(--text-muted)]">{route.guidance}</p>
            </li>)}
          </ul>
        </section>}
        {prompt.slug === 'prompt-02-generate-prd-after-grill-me' && <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:col-span-2" aria-labelledby="prd-input-decisions">
          <h2 id="prd-input-decisions" className="font-black text-[var(--text-main)]">قبل كتابة الـPRD: فرّق بين القرار والسؤال</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">بعد المقابلة، اكتب القرارات المتّفق عليها مع مرجعها، والأسئلة اللي لسه مفتوحة لحالها. لا تخلّي الوكيل يحوّل سؤالًا مفتوحًا لمتطلب أو معيار قبول مؤكد.</p>
          <ul className="mt-2 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
            <li><strong>قرار من قواعد BorrowHub:</strong> حساب الطالب يحتاج اعتمادًا يدويًا قبل تقديم طلب استعارة. وثّق مصدره، واستخدمه في صياغة الشرط.</li>
            <li><strong>سؤال افتراضي للمراجعة:</strong> هل الطالب يتلقى إشعارًا عند اعتماد الحساب؟ إذا ما اتّفقتوا عليه، سجّل السؤال ودور صاحب القرار والمتطلب المتأثر، ولا تفترض إن الإشعار جزء من أول نسخة.</li>
          </ul>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]"><strong>شو تحط من المقابلة؟</strong> بدل ما تلصق المحادثة كاملة، اكتب القاعدة بصيغة «المشرف بيعتمد حساب الطالب قبل أول طلب» وحط مرجعًا مسموحًا أو معرّف القرار. اسم الطالب ورقمه مش جزء من القاعدة. إذا القرار موثّق بمصدر خاص، احتفظ بالمصدر عندك وأعطِ الوكيل ملخّصًا مسموحًا، مش رابطًا خاصًا أو بيانات دخول.</p>
          <a href="/templates#starter-decisions-log" className={`mt-2 ${jumpLinkClass}`}>افتح مسودة سجل القرارات قبل كتابة الـPRD</a>
        </section>}
        {prompt.slug === 'prompt-03-prd-review' && <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:col-span-2" aria-labelledby="prd-review-next-step">
          <h2 id="prd-review-next-step" className="font-black text-[var(--text-main)]">وين تكتب ملاحظة المراجعة؟</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اختَر ملاحظة وحدة من الرد، وارجع لمكانها في وثيقة المتطلبات. سجّل النص اللي شفته، أثره، والتصحيح المقترح. لو لسه ما اتّفقتوا على التصحيح، اترك الحالة «مفتوح»؛ اقتراح الوكيل مش قرار معتمد.</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]"><strong>مثال تدريبي:</strong> وثيقة <bdi dir="ltr">BorrowHub</bdi> بتقول «الحساب يُعتمد تلقائيًا»، بينما القرار المسجّل إن الاعتماد يدوي. اكتب موضع التعارض ومرجع القرار واقترح تصحيح الجملة. إذا اقترح الوكيل كمان «الاعتماد خلال يوم»، سجّل المدة كسؤال منفصل لصاحب القرار، مش جزءًا من التصحيح. موافقة الفريق على الاعتماد اليدوي ما بتعني إنه وافق على مهلة.</p>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 pb-2">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الوثيقة فتحت، بس مرجع القرار ما فتح. شو تكتب؟</summary>
            <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي مستقل:</strong> نسخة الـPRD اللي قدر المراجع يقرأها تقول إن الحساب يُعتمد تلقائيًا، لكن رابط القرار ما فتح بحساب المراجعة. سجّل الجملة اللي قرأتها ونسخة الوثيقة. لحكم التوافق اكتب «المقارنة لم تُنفّذ: تعذّر الوصول لمرجع القرار»؛ ما بتقدر تحكم «متوافق» أو «متعارض» من طرف واحد.</p>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">«المرجع ما فتح» مش «لا يوجد قرار». اطلب من صاحب القرار مقتطفًا مسموحًا يبيّن القاعدة ومعرّفها، أو خليه يراجع النص بنفسه. ما تحتاج بيانات دخوله أو نقل الملف الخاص. لما يصير عندك دليل، قارن النصين وسجّل النتيجة؛ لا تعدّل الـPRD بناءً على تخمين.</p>
          </details>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]"><strong>إذا وجدت مشكلة واحدة فقط:</strong> لا تطلب خمس ملاحظات بالعدد. اكتب ملاحظة واحدة مدعومة، والأقسام التي روجعت ولم يظهر فيها خلل، والمراجع التي لم تُفحص وسبب ذلك. «لم نجد مشكلة ضمن ما قرأناه» لا تعني أن كامل الوثيقة سليمة.</p>
          <a href="/templates#starter-prd-review" className={`mt-2 ${jumpLinkClass}`}>افتح مسودة توثيق ملاحظات المراجعة</a>
        </section>}
        {prompt.slug === 'prompt-30-github-handoff' && <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:col-span-2" aria-labelledby="github-handoff-reviewed-version">
          <h2 id="github-handoff-reviewed-version" className="font-black text-[var(--text-main)]">المراجع وافق، وبعدها رفعت تعديلًا. شو تكتب بالتسليم؟</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]"><strong>مثال تدريبي:</strong> المراجع فحص حفظ واجب على النسخة «أ». بعد المراجعة رفعت النسخة «ب» على نفس الفرع وغيّرت التحقق قبل الحفظ. لا تنقل موافقة «أ» ولا نتيجة فحصها إلى «ب».</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل معرّف النسخة اللي راجعها، ومعرّف النسخة المعروضة للتسليم، والتغيير اللي بدّه مراجعة. إذا التحقق الجديد ما انفحص على «ب»، اكتب «فحص الحفظ على ب لم يُنفّذ» وخلي قرار قبولها معلّقًا لحد ما تراجع الدليل. وجود موافقة قديمة أو رابط للموقع ما بيثبت إن النسخة الجديدة انقبلت أو اننشرت.</p>
          <a href="/templates#starter-handoff" className={`mt-2 ${jumpLinkClass}`}>افتح مسودة توثيق النسخة المسلّمة وقرار قبولها</a>
        </section>}
        <DetailList title="تنبيهات الاستخدام" items={prompt.warnings} />
        <PromptRelatedTopics
          className="scroll-mt-28 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">
          <h2 id="prompt-related-topics-heading" className="font-black text-[var(--text-main)]">الموضوعات المرتبطة</h2>
          {prompt.topicRefs.length ? (
            <>
              <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">افتح الدرس الأقرب لخطوتك إذا بدك تفهم الفكرة قبل استخدام النص. مش لازم تقرأ كل الدروس لتستخدم البرومبت. إذا بدك تنفّذ على مشروعك مباشرة، افتح «خطوات التطبيق» لما تكون متاحة. وإذا عندك مخرج بالفعل، «راجع ناتج التطبيق» بيوصّلك للتقييم الذاتي، مش لنتيجة جاهزة.</p>
              <ul className="mt-3 space-y-3">
                {prompt.topicRefs.map((topic) => {
                  const statusId = `prompt-topic-status-${topic.slug}`;
                  const hasSteps = Boolean(topic.href && getTopicBySlug(topic.slug)?.steps?.length);
                  const hasReview = Boolean(topic.href && getTopicLearningContent(topic.slug));
                  return <li key={topic.slug} className="text-sm leading-6">
                    {topic.href ? (
                      <Link href={topic.href} aria-describedby={statusId} className={jumpLinkClass}>{topic.title}</Link>
                    ) : <span className="font-bold text-[var(--text-main)]">{topic.title}</span>}
                    {hasSteps && <Link href={`${topic.href}#reader-steps`} prefetch={false}
                      aria-label={`خطوات التطبيق: ${topic.title}`} aria-describedby={statusId} className={`ms-2 mt-1 ${jumpLinkClass}`}>
                      خطوات التطبيق
                    </Link>}
                    {hasReview && <Link href={`${topic.href}#${READER_ANCHORS.rubric}`} prefetch={false}
                      aria-label={`راجع ناتج التطبيق: ${topic.title}`} aria-describedby={statusId} className={`ms-2 mt-1 ${jumpLinkClass}`}>
                      راجع ناتج التطبيق
                    </Link>}
                    <span id={statusId} className="mt-1 block text-xs text-[var(--text-muted)]">
                      {topic.availability === 'available' ? 'منشور' : topic.availability === 'partial' ? 'المحتوى متاح؛ التفاصيل قيد الاستكمال' : 'لم يُنشر بعد'}
                    </span>
                  </li>;
                })}
              </ul>
              <a href="#prompt-text-tools" className={`mt-3 ${jumpLinkClass}`}>كمّل من نص البرومبت</a>
            </>
          ) : <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">لم يُسند هذا النص إلى موضوع محدد بعد.</p>}
        </PromptRelatedTopics>
      </section>

      {buildIndex >= 0 ? <nav aria-label="التنقل بين خطوات البرومبتات" className="mt-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {([[previous, 'الخطوة السابقة في المسار'], [next, 'الخطوة التالية في المسار']] as const).map(([neighbor, direction]) => neighbor && (
            <Link key={neighbor.slug} href={`/prompts/${neighbor.slug}`} className={trackLinkClass}>
              <span className="text-xs text-[var(--text-muted)]">{direction} · <bdi dir="ltr">{neighbor.buildOrder}</bdi>{neighbor.optional && ' · اختيارية'}</span>
              <strong className="mt-1 block text-sm text-[var(--text-main)]">{neighbor.titleAr}</strong>
            </Link>
          ))}
        </div>
        {!next && <p className="mt-4 text-sm leading-7 text-[var(--text-muted)]">هذا آخر برومبت مرقّم في المسار. فتحه لا يعني إن خطوات مشروعك اكتملت.</p>}
        <Link href="/prompts#prompt-build-path" className="mt-2 inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح فهرس الخطوات المرقّمة
        </Link>
      </nav> : next && <Link href={`/prompts/${next.slug}`} className={`mt-6 ${trackLinkClass}`}>
        <span className="text-xs text-[var(--text-muted)]">النص التالي في المكتبة</span>
        <strong className="mt-1 block text-sm text-[var(--text-main)]">{next.titleAr}</strong>
      </Link>}
      <footer className="no-print mt-6 border-t border-[var(--border-color)] pt-4">
        <nav aria-label="الرجوع لمكتبة البرومبتات" className="flex flex-wrap gap-2">
          <a href={cardHref} className={jumpLinkClass} aria-describedby="prompt-catalog-position-help">ارجع لنفس بطاقة البرومبت</a>
          <Link href={'/prompts#' + PROMPT_CATALOG_ID} data-prompt-catalog-return={slug} prefetch={false} className={jumpLinkClass}>ارجع لقائمة البرومبتات</Link>
        </nav>
      </footer>
    </div>
  );
}
