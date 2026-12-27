import { resolveDiagramTopicLink } from '@/src/lib/diagramLabTopicLinks';
import { coursePageMetadata } from '@/src/app/metadata';
import Link from 'next/link';
import { ACTIVITY_SEQUENCE_COMPARISON_PATH, DOMAIN_CLASS_COMPARISON_PATH, getAllDiagramLabItems, STATE_ERD_COMPARISON_PATH, USERFLOW_SEQUENCE_COMPARISON_PATH } from '@/src/data/diagram-lab';
import { SAVE_PREVIEW_ID } from '@/src/lib/productionAnchors';
import { BidiText } from '@/src/components/BidiText';

export const metadata = coursePageMetadata(
  'دليل اختيار المخططات الثمانية',
  'المخططات الهندسية الثمانية: السؤال المحوري، أسئلة القرار، المدخلات المطلوبة، والمحررات المعتمدة لكل مرحلة.',
);

const exampleIndexId = 'diagram-guide-example-index';
const questionId = (diagram: string) => `diagram-guide-question-${diagram}`;
const diagramExampleLinks = [
  ['diagram-guide-branch-example', 'مساران بعد فحص الطلب'],
  ['diagram-guide-parallel-review', 'فحصان بالتوازي: متى نكمّل؟'],
  ['diagram-guide-state-or-erd', 'حالة الطلب ولا علاقات الجداول؟'],
  ['diagram-guide-active-versus-total', 'سجل الطلبات ولا حدّ النشط منها؟'],
  ['diagram-guide-undocumented-clock', 'مهلة بدايتها مش موثّقة'],
  ['diagram-guide-role-or-flow', 'مين بيعمل الإجراء؟ ولا كيف بيمشي؟'],
  ['diagram-guide-two-roles', 'نفس الشخص يقدّم طلب ويراجع طلبات'],
  ['diagram-guide-domain-or-class', 'مفاهيم الاستعارة ولا مسؤوليات الكود؟'],
  ['diagram-guide-type-or-unit', 'طلب نوع الكاميرا ولا تعيين قطعة محدّدة؟'],
  ['diagram-guide-unconfirmed-save', 'الصف ظهر قبل تأكيد الحفظ'],
  ['diagram-guide-screen-or-record', 'خطأ تحميل الشاشة ولا تغيير حالة الطلب؟'],
] as const;
const exampleLinkClass = 'inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

const exampleIndexEntry = (id: typeof diagramExampleLinks[number][0]) => `diagram-index-entry-${id}`;

function BackToDiagramExamples({ target }: { target: typeof diagramExampleLinks[number][0] }) {
  const entry = exampleIndexEntry(target);
  return <a href={`#${entry}`} aria-describedby={entry} className={`mt-2 ${exampleLinkClass}`}>ارجع لنفس المثال في فهرس المخططات</a>;
}

export default function DiagramsPage() {
  const diagrams = getAllDiagramLabItems();

  return (
    <div className="diagram-guide-surface min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          → الرئيسية
        </Link>
        <header className="studio-heading rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <h1 className="text-3xl font-black text-[var(--text-main)] sm:text-5xl">دليل اختيار المخططات الثمانية</h1>
          <p className="mt-4 max-w-4xl text-base leading-8 text-[var(--text-muted)]">
            لا تولد كل المخططات معاً. ابدأ من وثيقة المتطلبات PRD، واختر المخطط المناسب للسؤال الهندسي، وتحقق من مدخلاته، ثم ارسمه في محرره المعتمد قبل الانتقال للمرحلة التالية.
          </p>
          <p className="mt-2 max-w-4xl text-sm leading-7 text-[var(--text-muted)]">هون تختار المخطط حسب السؤال والمدخلات. بعد ما تحدد اختيارك، افتح المختبر التفاعلي لتجربة المصدر ومقارنة زوايا العرض.</p>
          <p id="diagram-guide-editor-scope" className="mt-3 max-w-4xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-muted)]">
            محرّرات الرسم بتفتح خارج الموقع وبتحتاج اتصال. الرابط ما بيبعث نص مشروعك للمحرّر. للتجربة استخدم أسماء وبيانات اصطناعية بدل تفاصيل عميل أو بيانات أشخاص، أو افتح المثال الجاهز داخل المختبر.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/learn/diagram-lab"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-black text-white hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              افتح المختبر التفاعلي الشامل ←
            </Link>
            <a href="/learn/diagram-lab#diagram-choice-title" className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-4 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب اختيار مخطط لطلب استعارة</a>
          </div>
        </header>

        <section aria-labelledby="diagram-guide-index" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <h2 id="diagram-guide-index" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اختَر حسب السؤال اللي بدك تجاوب عنه</h2>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">الاختصارات توصلك لمدخلات المخطط ورابط تجربته، بدون ما تمرّ على كل البطاقات.</p>
          <nav aria-label="اختصارات دليل اختيار المخططات" className="mt-3">
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {diagrams.map((item) => <li key={item.id} className="min-w-0">
                <a id={questionId(item.id)} href={`#diagram-guide-${item.id}`} className="block h-full scroll-mt-28 min-h-[44px] rounded-xl border border-[var(--border-color)] p-3 text-sm text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  <BidiText text={item.title} as="span" className="block font-bold [overflow-wrap:anywhere]" />
                  <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={item.coreQuestion} /></p>
                </a>
              </li>)}
            </ul>
          </nav>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7">
            <summary className={`min-h-[44px] cursor-pointer rounded-md py-2 font-bold`}>عندي أسماء الحالات بس. بكفّوا عشان أرسم؟</summary>
            <p><strong>مثال تدريبي:</strong> عندك «قيد المراجعة» و«بانتظار الاستلام». الأسماء لحالها ما بتقول مين بيغيّر الحالة أو بأي حدث. للانتقال بينهما اكتب: الحالة الحالية، الحدث، مين بينفّذه، والشرط إن وُجد.</p>
            <p className="mt-1">إذا عرفت إن الحدث هو الموافقة ولسه ما حُسم مين بوافق، سجّل «صاحب الموافقة: سؤال مفتوح» بدل ما تفترض إن أي مستخدم عنده الصلاحية. بعد حسم القاعدة، ارسم الانتقال وراجعها مع صاحب القرار.</p>
            <a href="#diagram-guide-state-inputs" className={`mt-2 ${exampleLinkClass}`}>اقرأ مدخلات مخطط الحالة قبل الرسم</a>
          </details>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm leading-7">
            <summary id="diagram-guide-render-or-test" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الرسم اشتغل. هل القاعدة صحيحة وهل التطبيق نفّذها؟</summary>
            <div className="space-y-2 pb-3 text-[var(--text-muted)]">
              <p><strong>مثال تدريبي:</strong> المحرّر عرض مخطط نشاط لرَحلة استعارة بدون خطأ. بس السهم المسمّى «البيانات ناقصة» بيروح للمراجعة، بينما القاعدة في التمرين بتقول يرجع للطالب ليكمّلها.</p>
              <p><strong>راجع الرسم أولًا:</strong> نجاح العرض بيقول إن المحرّر قدر يرسمه، مش إن الفرع طابق القاعدة. صحّح مسار «البيانات ناقصة» واستعمل نفس القاعدة مرجعًا، بدل ما تضيف مخطط ثاني لتغطّي التعارض.</p>
              <p><strong>وبعدها افحص التطبيق:</strong> جرّب في بيئة اختبار طلبًا اصطناعيًا ناقصًا. تحقّق إذا التطبيق وضّح النقص وما أرسل الطلب للمراجعة. سجّل شو شفت فعلًا. إذا صحّحت الرسم بس، اكتب «فحص التطبيق لم يُنفّذ»، مش «نجح».</p>
              <a href="/learn/production/15#qa-proof-expected-rejection" className={exampleLinkClass}>شوف كيف تفحص الرفض المتوقع</a>
            </div>
          </details>
        </section>

        <nav aria-labelledby={exampleIndexId} className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <h2 id={exampleIndexId} tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أمثلة اختيار المخطط</h2>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {diagramExampleLinks.map(([id, label]) => <li key={id}><a id={exampleIndexEntry(id)} href={`#${id}`} className={`scroll-mt-28 ${exampleLinkClass}`}>{label}</a></li>)}
          </ul>
        </nav>

        <section aria-labelledby="diagram-guide-branch-example" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-branch-example" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مثال: كيف نرسم مسارين بعد فحص الطلب؟</h2>
          <p className="mt-2">في مثال BorrowHub تدريبي، إذا بيانات طلب الاستعارة ناقصة يرجع للطالب ليكملها، وإذا كانت كاملة ينتقل للمراجعة. المطلوب نبيّن شرط القرار والمسارين، مش ترتيب الرسائل بين الواجهة والخادم.</p>
          <details className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تختار Activity ولا Sequence؟</summary>
            <p><strong>Activity أنسب هون:</strong> ارسم نقطة قرار بعد فحص البيانات، وسمِّ كل مسار بشرطه. في سؤال عن مين أرسل الطلب ومتى رجع الرد، <bdi dir="ltr">Sequence</bdi> بيجاوب سؤالًا مختلفًا.</p>
            <p className="mt-2"><strong>ولو السؤال مين عليه الخطوة الجاية؟</strong> في نفس التمرين، اقسم مخطط النشاط لمسارين حسب المسؤول: الطالب يكمل البيانات الناقصة، والمراجع يستلم الطلب المكتمل. السهم بين المسارين يبيّن انتقال المسؤولية، مش إن الخطوتين بصيروا بنفس الوقت. وإذا ما اتّفقتوا مين يفحص اكتمال البيانات، خلّي مسؤول الخطوة «لم يُحسم» بدل ما تنسبها لدور من عندك.</p>
            <div className="mt-3 rounded-lg bg-[var(--bg-card-subtle)] p-3">
              <h3 id="diagram-guide-handoff-criteria" tabIndex={-1} className="scroll-mt-28 rounded-md font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">من السهم إلى شرط قبول قابل للاختبار</h3>
              <p className="mt-1"><strong>قبل الاستكمال:</strong> إذا أرسل الطالب طلبًا ناقصًا، تظهر له البيانات المطلوبة، ولا يظهر رقم الطلب في قائمة المراجع.</p>
              <p className="mt-1"><strong>بعد الاستكمال:</strong> لما يكمّل الطالب نفس الطلب ويرسله، يظهر رقم الطلب نفسه مرة واحدة في قائمة المراجع، بحالة «قيد المراجعة».</p>
              <p className="mt-1">في بيئة اختبار، افتح قائمتَي الطالب والمراجع بحسابين تجريبيين وتتبّع نفس رقم الطلب. رسالة «تم الإرسال» عند الطالب لحالها ما بتثبت إن المراجع استلمه. هاي نتائج متوقعة، مش اختبار منفّذ.</p>
              <a href="/learn/production/15#qa-evidence-worksheet" className={`mt-1 ${exampleLinkClass}`}>افتح قالب توثيق شو شفت بكل مسار</a>
            </div>
            <p className="mt-2 text-[var(--text-muted)]">جرّبها بمشروعك: اكتب شرط القرار ونتيجة كل مسار. إذا الشرط مش معتمد، سجّله كسؤال مفتوح بدل رسمه كقاعدة نهائية.</p>
            <a href="#diagram-guide-activity" className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مدخلات مخطط النشاط</a>
            <Link href={ACTIVITY_SEQUENCE_COMPARISON_PATH} className={`mt-1 ${exampleLinkClass}`}>افتح مقارنة Activity وSequence في المختبر</Link>
          </details>
          <BackToDiagramExamples target="diagram-guide-branch-example" />
        </section>

        <section aria-labelledby="diagram-guide-parallel-review" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-parallel-review" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">فحصان بالتوازي: متى نكمّل؟</h2>
          <p className="mt-2"><strong>مثال افتراضي:</strong> بمشروع حجز قاعة، نفحص توفّر القاعة واكتمال الطلب بخطوتين مستقلّتين. في هالتمرين اتّفقنا إن التأكيد يتطلّب نجاح الاثنين، بغض النظر عن مين خلص أول.</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt className="font-bold">التوفّر نجح، والاكتمال لسه ما خلص</dt><dd>الطلب ينتظر. «لسه ما خلص» مش رفض، ومش إذن بالتأكيد.</dd></div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt className="font-bold">الفحصان نجحا</dt><dd>الطلب مؤهّل للانتقال إلى التأكيد حسب قاعدة التمرين. لو فشل واحد، ما منكمّل للتأكيد حتى لو الثاني نجح.</dd></div>
          </dl>
          <p className="mt-2">بمخطط النشاط، بيّن إن الفحصين ممكن يبدأوا بدون ترتيب ثابت، واكتب شرط المتابعة «نجاح الفحصين». ما ترسم أول سهم راجع كأنه يفتح التأكيد. وإذا ما في قاعدة معتمدة بتقول لازم الاثنين، سجّل شرط المتابعة سؤالًا مفتوحًا بالمتطلبات قبل ما تثبّته بالرسم.</p>
          <p className="mt-2">للتطبيق، بدّل أي فحص بيخلص أولًا وسجّل النتيجة قبل اكتمال الثاني وبعده. هاي حالات متوقّعة للتدريب؛ فحص التطبيق لم يُنفّذ.</p>
          <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <p><strong>ولو تغيّر وقت الحجز بين الفحصين؟</strong> نفترض إن قاعدة هالمشروع بتشترط نتيجة الفحصين لنفس نسخة الطلب. فحص التوفّر نجح لطلب الساعة ١٠، وبعدها تغيّر موعد الطلب للساعة ١١. فحص اكتمال الطلب نجح للساعة ١١. النتيجتان ناجحتان، بس مش لنفس البيانات.</p>
            <p className="mt-2">في المخطط، اربط كل نتيجة بمعرّف الطلب ونسخة مدخلاته، وحط شرط المتابعة «الفحصان نجحا للنسخة الحالية». فحص توفّر الساعة ١١ لم يتأكّد بعد؛ ما تعمّم إن القاعة غير متوفّرة أو إن الطلب جاهز للتأكيد. إذا ما في قاعدة واضحة لتجديد الفحوص عند تعديل الطلب، سجّلها سؤالًا مفتوحًا بدل تخمينها.</p>
            <p className="mt-2">في مشروعك، وثّق نسخة مدخلات كل فحص والنسخة اللي حاولت تؤكّدها. هاي حالة مقترحة، مش نتيجة اختبار لنظام حقيقي.</p>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-2">
            <a href="#diagram-guide-activity" className={exampleLinkClass}>راجع مدخلات مخطط النشاط</a>
            <a href="/learn/production/15#qa-evidence-worksheet" className={exampleLinkClass}>افتح قالب تسجيل نتيجة الفحصين</a>
          </div>
          <BackToDiagramExamples target="diagram-guide-parallel-review" />
        </section>

        <section aria-labelledby="diagram-guide-state-or-erd" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-state-or-erd" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نفس طلب الاستعارة، بس سؤالين مختلفين</h2>
          <p className="mt-2">في مثال BorrowHub تدريبي، الطلب يبدأ «قيد المراجعة». بدك تشرح أولًا متى يصير «مقبول» أو «مرفوض»، وبعدها كيف تحتفظ بسجل الطلبات وتعرف مين صاحب كل طلب.</p>
          <details className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أي سؤال إله State وأي سؤال إله ERD؟</summary>
            <dl className="mt-2 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-[var(--bg-card-subtle)] p-3">
                <dt className="font-bold">متى بتتغيّر حالة الطلب؟ <bdi dir="ltr">State</bdi></dt>
                <dd>قرار المراجع ينقل الطلب من «قيد المراجعة» إلى «مقبول» أو «مرفوض». حدّد الحدث اللي يسبب الانتقال؛ اسم الحالة لحاله ما بيشرح كيف وصل إلها.</dd>
                <a href="#diagram-guide-state" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مدخلات مخطط الحالة</a>
              </div>
              <div className="rounded-lg bg-[var(--bg-card-subtle)] p-3">
                <dt className="font-bold">وين بنحفظ الطلبات وعلاقتها بالطلاب؟ <bdi dir="ltr">ERD</bdi></dt>
                <dd>مثّل جدول الطلبات وجدول الطلاب واربط الطلب بصاحبه بمفتاح أجنبي. وجود حقل للحالة ما بيحدد الانتقالات المسموحة، وما بيعني إنك خزّنت تاريخ كل تغيير.</dd>
                <a href="#diagram-guide-erd" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مدخلات مخطط قاعدة البيانات</a>
              </div>
            </dl>
            <p className="mt-2"><strong>متى بكفي رسم واحد؟</strong> إذا المراجع بس بده يعرف متى الطلب بصير مقبول أو مرفوض، ابدأ بمخطط الحالة. أضف مخطط البيانات لما يصير السؤال كيف تربط الطلب بالطالب، أو استخدم المخطط الموجود إذا بيجاوب السؤال. إذا استخدمت الرسمين، وحّد أسماء الطلب والحالات، بس خلّي شروط الانتقال بمخطط الحالة بدل ما تكررها بالمخططين.</p>
            <p className="mt-2"><strong>لو التسميات مختلفة:</strong> في الرسم التدريبي، مخطط الحالة يقول «قيد المراجعة»، ومصدر مخطط البيانات فيه الحقل <bdi dir="ltr"><code>loan_requests.status</code></bdi> وقيمة <bdi dir="ltr"><code>PENDING</code></bdi>. وثّق الربط بين اسم الحالة وقيمتها بعد مراجعته مع المصدر المعتمد. إذا «معلّق» ممكن يعني انتظار الاستلام كمان، لا توحّد الاسمين بالتخمين. خلّي المعنى سؤالًا مفتوحًا قبل كتابة الاختبار.</p>
            <Link href={STATE_ERD_COMPARISON_PATH} className="mt-2 inline-flex min-h-[44px] items-center rounded-md border border-[var(--border-color)] px-3 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مقارنة State وERD في المختبر</Link>
          </details>
          <details className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary id="diagram-guide-undocumented-clock" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">كيف نرسم انتهاء المهلة إذا بدايتها لسه مش موثّقة؟</summary>
            <p>في مثال BorrowHub، القاعدة بتذكر ٤٨ ساعة من بداية الطلب الموثّقة. على مخطط الحالة، دوّن انتقالًا مقترحًا من «بانتظار الاستلام» عند انتهاء المهلة، وعلّم شرطه «بحاجة لتوضيح». لا تحوّل وقت الإرسال أو وقت الموافقة لشرط نهائي من عندك.</p>
            <p className="mt-2 text-[var(--text-muted)]">قبل اعتماد الرسم أو كتابة اختبار: اسأل أي حدث تبدأ منه الساعة، وشو المتوقّع عند تمام ٤٨ ساعة. وجود حقلي وقت الإرسال ووقت الموافقة في قاعدة البيانات ما بحسم أيّهما تستخدم.</p>
            <div className="my-2 rounded-lg border border-[var(--border-color)] p-3">
              <p><strong>ليش الاختيار بغيّر النتيجة؟</strong> في نفس التمرين، أُرسل الطلب الاثنين <bdi dir="ltr">10:00</bdi>، واتوافق عليه الثلاثاء <bdi dir="ltr">10:00</bdi>. الفحص الأربعاء <bdi dir="ltr">12:00</bdi>، وكل الأوقات بنفس التوقيت.</p>
              <ul className="mt-1 list-disc pe-5">
                <li>لو البداية من الإرسال: مرّت ٥٠ ساعة، يعني تجاوزنا ٤٨ ساعة.</li>
                <li>لو البداية من الموافقة: مرّت ٢٦ ساعة، يعني لسه ما وصلنا لـ٤٨ ساعة.</li>
              </ul>
              <p className="mt-1">هاي نتيجتان مشروطتان، مش قرار إن الطلب انتهى أو لسه بانتظار الاستلام. سمِّ الحدث المعتمد أولًا، وبعدين افحص قبل الحدّ وعنده وبعده.</p>
            </div>
            <a href="/borrowhub#borrowhub-case-pickup-start-unknown" className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح تمرين التحقق من بداية مهلة الاستلام</a>
            <BackToDiagramExamples target="diagram-guide-undocumented-clock" />
          </details>
          <BackToDiagramExamples target="diagram-guide-state-or-erd" />
        </section>

        <section aria-labelledby="diagram-guide-active-versus-total" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-active-versus-total" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">هل حدّ الطلبات النشطة يغيّر علاقة الطالب بطلباته؟</h2>
          <p className="mt-2"><strong>مثال تدريبي من BorrowHub:</strong> الطالب له سجل طلبات، لكن قاعدة المثال بتسمح بطلبين نشطين بحد أقصى. علاقة طالب واحد بعدة طلبات في <bdi dir="ltr">ERD</bdi> بتوصف السجل، مش الحدّ النشط. ما تحوّلها لعلاقة «طالب مع طلبين فقط» ولا تحذف الطلبات المغلقة من السجل.</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt className="font-bold">٣ طلبات في السجل، منها ١ نشط</dt><dd>الطلب الجديد يوصل للمراجعة إذا باقي الشروط مستوفاة. وصوله مش موافقة على الاستعارة.</dd></div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt className="font-bold">٣ طلبات في السجل، منها ٢ نشطان</dt><dd>الطلب الجديد ما يوصل للمراجعة؛ صار عند الطالب الحدّ المسموح من الطلبات النشطة.</dd></div>
          </dl>
          <p className="mt-2"><strong>وين توثّق الفرق؟</strong> خَلّي العلاقة في مخطط البيانات، واكتب تعريف الحالات المحسوبة نشطة وشرط العدّ في المتطلبات. إذا تعريف «نشط» لسه مش موثّق، اكتب السؤال قبل تجهيز البيانات التجريبية؛ ما تفترضه من اسم حالة.</p>
          <p className="mt-2">في اختبار مشروعك، ثبّت مجموع الطلبات ونفس بيانات الطلب الجديد، وغيّر عدد الطلبات المحسوبة نشطة فقط في حالتي بداية منفصلتين. النتيجتان فوق متوقّعتان للتدريب، مش دليل إن التطبيق يطبّق القاعدة.</p>
          <div className="mt-1 flex flex-wrap gap-x-2">
            <a href="#diagram-guide-erd" className={exampleLinkClass}>راجع مدخلات علاقة الجداول</a>
            <a href="/borrowhub#borrowhub-case-active-limit" className={exampleLinkClass}>جرّب حالة الطلب النشط الثالث</a>
          </div>
          <BackToDiagramExamples target="diagram-guide-active-versus-total" />
        </section>

        <section aria-labelledby="diagram-guide-role-or-flow" className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)] sm:p-6">
          <h2 id="diagram-guide-role-or-flow" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">طلب واحد: مين يقدر ينفّذه، وكيف بيمشي؟</h2>
          <p className="mt-2"><strong>مثال تدريبي من BorrowHub:</strong> نفترض إن الطالب بيقدّم طلب استعارة، ومسؤول المختبر بيراجعه. بدنا نوضّح صلاحية كل دور، وبعدين نرسم تجربة الطالب قبل ما نصمّم الشاشات.</p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]"><bdi dir="ltr">Use Case</bdi>: مين بقدر يعمل شو؟</dt>
              <dd>اربط الطالب بهدف «قدّم طلبًا» والمسؤول بهدف «راجع الطلب». حدّد حدود النظام، بدون رسم ترتيب الشاشات أو اعتبار كل زر حالة استخدام.</dd>
              <dd><a href="#diagram-guide-use-case" className={exampleLinkClass}>افتح مدخلات مخطط حالات الاستخدام</a></dd>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]"><bdi dir="ltr">User Flow</bdi>: شو بيعمل الطالب خطوة بخطوة؟</dt>
              <dd>اختيار المعدّة، تعبئة الطلب، ثم الإرسال. إذا في بيانات ناقصة يرجع يكملها؛ إذا اكتملت، يشوف إن الطلب وصل للمراجعة، مش إنه اتقبل.</dd>
              <dd><a href="#diagram-guide-user-flow" className={exampleLinkClass}>افتح مدخلات مخطط تدفق المستخدم</a></dd>
            </div>
          </dl>
          <p className="mt-3">إذا ما في قرار معتمد مين بيلغي الطلب، سجّله سؤالًا مفتوحًا. لا تضيف صلاحية من الرسم، ولا تعتبر إخفاء زر دليل إن النظام يمنع الإجراء.</p>
          <p id="diagram-role-decision-help" className="mt-1 text-[var(--text-muted)]">اكتب السؤال وصاحب القرار والجزء المتأثّر من التدفق. خَلّي فرع الإلغاء معلّقًا لحد ما يتوثّق الجواب.</p>
          <a href="/templates#starter-decisions-log" aria-describedby="diagram-role-decision-help" className={exampleLinkClass}>سجّل الصلاحية المفتوحة قبل الرسم</a>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الطالب نفسه عنده طلبان. هل دوره وحده بكفّي؟</summary>
            <div className="space-y-2 pb-3">
              <p><strong>افتراض للتمرين فقط:</strong> الطالب يقدر يلغي طلبه هو ما دام بانتظار المراجعة. عنده طلب بانتظار المراجعة وطلب ثاني تمت الموافقة عليه.</p>
              <p><strong>في <bdi dir="ltr">Use Case</bdi>:</strong> اكتب «الطالب يلغي طلبه» وسجّل الملكية وحالة «بانتظار المراجعة» كشرطين. خط بين الطالب والإلغاء ما بيحكي أي طلب مسموح.</p>
              <p><strong>في <bdi dir="ltr">User Flow</bdi>:</strong> ارسم المسارين: يظهر تأكيد الإلغاء للطلب الأول، ويظهر سبب عدم السماح للطلب الموافق عليه. الرسم يوضح شو المفروض يصير؛ ما بيثبت إن التطبيق نفّذه.</p>
            </div>
          </details>
          <BackToDiagramExamples target="diagram-guide-role-or-flow" />
        </section>

        <section aria-labelledby="diagram-guide-two-roles" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)] sm:p-5">
          <h2 id="diagram-guide-two-roles" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نفس الشخص طالب ومساعد مختبر. هل نرسمه بدور واحد؟</h2>
          <p className="mt-2"><strong>مثال تدريبي من BorrowHub:</strong> الطالب «أ» بيقدّم طلب استعارة لنفسه، وبوقت آخر بيساعد المختبر بمراجعة طلبات. المهم في مخطط <bdi dir="ltr">Use Case</bdi> هو الدور اللي بيؤدّيه في كل تفاعل، مش اسم الشخص أو عدد حساباته.</p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]">ارسم الدورين</dt>
              <dd>اربط «طالب» بتقديم طلب، و«مراجع» بمراجعة الطلبات وفق القاعدة المعتمدة. كون الشخص نفسه ممكن يقوم بالدورين ما يعني إن كل طالب مراجع، ولا إن المصمّم لازم ينشئ حسابين لنفس الشخص.</dd>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]">افصل قرار مراجعة الطلب الشخصي</dt>
              <dd>هل المراجع يقدر يراجع طلبًا قدّمه بنفسه؟ خلّيها نقطة قرار لحد ما صاحب القاعدة يحسمها. وبعد اعتمادها، خلّي اختبار الطالب يفرّق بين طلبه وطلب شخص آخر، بدل الاكتفاء بتجربة طلب واحد. الرسم مش دليل إن التطبيق نفّذ القاعدة.</dd>
            </div>
          </dl>
          <div className="mt-2 flex flex-wrap gap-2">
            <a href="#diagram-guide-use-case" className={exampleLinkClass}>راجع مدخلات مخطط حالات الاستخدام</a>
            <a href="/templates#starter-decisions-log" className={exampleLinkClass}>افتح سجل قرار مراجعة الطلب الشخصي</a>
          </div>
          <BackToDiagramExamples target="diagram-guide-two-roles" />
        </section>

        <section aria-labelledby="diagram-guide-domain-or-class" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-domain-or-class" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">طلب استعارة واحد: نموذج مجال ولا مخطط كلاسات؟</h2>
          <p className="mt-2">في مثال BorrowHub تدريبي، الفريق بده أولًا يتفق شو الفرق بين «المعدّة» و«طلب الاستعارة»، وبعدين يحدد بأي جزء من الكود يتحقّق من توفر المعدّة قبل إرسال الطلب.</p>
          <details className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أي مخطط يجاوب كل سؤال؟</summary>
            <dl className="mt-2 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-[var(--bg-card-subtle)] p-3">
                <dt className="font-bold"><bdi dir="ltr">Domain Model</bdi>: شو المفاهيم وكيف ترتبط؟</dt>
                <dd>ابدأ بالطالب والمعدّة وطلب الاستعارة. اشرح إن الطالب يقدّم الطلب وإن الطلب يخصّ معدّة. ما تحتاج تختار أسماء دوال أو مقرّ تخزين حتى تتفق على المعنى.</dd>
                <dd><a href="#diagram-guide-domain-model" className={exampleLinkClass}>افتح مدخلات نموذج المجال</a></dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-card-subtle)] p-3">
                <dt className="font-bold"><bdi dir="ltr">Class Diagram</bdi>: مين مسؤول عنه بالكود؟</dt>
                <dd>بعد وضوح القواعد، مثّل تصميمًا ممكنًا: خدمة طلب الاستعارة تستدعي فحص توفر المعدّة. اسم الخدمة والدالة قرار تصميم، مش مفاهيم جديدة لازم يوافق عليها المستخدم. مش كل مفهوم لازم يصير كلاس لحاله.</dd>
                <dd><a href="#diagram-guide-class" className={exampleLinkClass}>افتح مدخلات مخطط الكلاسات</a></dd>
              </div>
            </dl>
            <p className="mt-2 text-[var(--text-muted)]">جرّب بمشروعك: اكتب سؤالًا عن معنى مفهوم، وسؤالًا عن مسؤولية في الكود. ارسم للمفهوم أولًا إذا المعنى لسه مبهم، وسجّل القاعدة كغير محسومة إذا ما عندك قرار؛ المخطط مش دليل إنها نُفّذت.</p>
            <Link href={DOMAIN_CLASS_COMPARISON_PATH} className={`mt-1 ${exampleLinkClass}`}>قارن نموذج المجال والكلاسات في المختبر</Link>
          </details>
          <details className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ثلاثة أشكال بالكود. هل صاروا ثلاثة مفاهيم؟</summary>
            <p><strong>تصميم افتراضي:</strong> الطالب يرسل اختيار المعدّة، النظام يتابع حالة طلب الاستعارة، والقائمة تعرض ملخّصه. في الكود ممكن كل جزء يحتاج حقول مختلفة.</p>
            <dl className="mt-2 space-y-1">
              <div><dt className="font-bold">مدخل الإرسال</dt><dd>يحمل معرّف المعدّة اللي اختارها الطالب، من دون حالة يقررها الطالب.</dd></div>
              <div><dt className="font-bold">الطلب داخل النظام</dt><dd>يحمل معرّف الطلب وحالته، ويطبّق قواعد تغيّر الحالة في هذا التصميم.</dd></div>
              <div><dt className="font-bold">ملخّص العرض</dt><dd>يعرض اسم المعدّة وحالة الطلب للقراءة، مش كل تفاصيل الطلب.</dd></div>
            </dl>
            <p className="mt-2">في نموذج المجال، «طلب الاستعارة» لسه مفهوم واحد. اختلاف الحقول بين الإدخال والسجل والعرض ما بيعني إن عندك ثلاثة طلبات أو ثلاثة جداول. ارسم الأشكال اللازمة لمشروعك حسب مسؤولياتها، مش لأن المثال استخدم ثلاثة.</p>
          </details>
          <BackToDiagramExamples target="diagram-guide-domain-or-class" />
        </section>

        <section aria-labelledby="diagram-guide-type-or-unit" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-type-or-unit" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">كاميرتان بنفس الاسم: هل الطلب على النوع أم على قطعة؟</h2>
          <p className="mt-2"><strong>تمرين افتراضي، مش قاعدة BorrowHub:</strong> نفترض إن مختبرًا بده يتتبّع كل قطعة برقمها. عنده كاميرتان من نفس النوع وبنفس الاسم الظاهر، لكن وحدة رقمها <bdi dir="ltr"><code>CAM-01</code></bdi> والثانية <bdi dir="ltr"><code>CAM-02</code></bdi>. الطالب يطلب النوع أولًا، والمختبر يعيّن القطعة عند التسليم في هذا التمرين.</p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]"><bdi dir="ltr">Domain Model</bdi>: شو عم يطلب الطالب؟</dt>
              <dd>فرّق بين نوع المعدّة المطلوب والقطعة اللي بتتسلّم فعليًا. قبل التسليم ما في قطعة معيّنة في هذا التمرين. إذا مشروعك لسه ما حسم وقت التعيين، سجّله سؤالًا مفتوحًا بدل اختراع قاعدة من الرسم.</dd>
              <dd><a href="#diagram-guide-domain-model" className={exampleLinkClass}>راجع مدخلات نموذج المجال</a></dd>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]"><bdi dir="ltr">ERD</bdi>: وين بنحفظ الرقم اللي يميّز القطعة؟</dt>
              <dd>اربط القطعة بنوعها، والطلب بالنوع المطلوب. وقت التعيين، اربط سجل التسليم بمعرّف القطعة الفعلية. حفظ اسم «كاميرا» وحده ما بيميّز أي وحدة طلعت من المختبر.</dd>
              <dd><a href="#diagram-guide-erd" className={exampleLinkClass}>راجع مدخلات مخطط قاعدة البيانات</a></dd>
            </div>
          </dl>
          <p className="mt-3"><strong>شو تفحص؟</strong> في بيانات معزولة، عيّن <bdi dir="ltr"><code>CAM-02</code></bdi> ثم اقرأ سجل التسليم نفسه؛ لازم يذكر رقمها، مش بس نوع الكاميرا أو اسمها. إذا غيّرت الاسم الظاهر بعد التسليم، لازم يضل المعرّف يشير لنفس القطعة. الرسم يجهّز هالفحص، وما بثبت إن التطبيق نفّذه.</p>
          <BackToDiagramExamples target="diagram-guide-type-or-unit" />
        </section>

        <section aria-labelledby="diagram-guide-unconfirmed-save" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)] sm:p-5">
          <h2 id="diagram-guide-unconfirmed-save" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الصف ظهر قبل ردّ الحفظ. أي مخطط يوضّح اللي صار؟</h2>
          <p className="mt-2"><strong>مثال افتراضي من <bdi dir="ltr">BorrowHub</bdi>:</strong> الطالب أرسل طلبًا، والواجهة عرضت صفًا مؤقتًا فورًا. ردّ الحفظ ما وصل، وما في قراءة مستقلة لنفس الطلب لحد الآن.</p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]"><bdi dir="ltr">Sequence</bdi>: بأي ترتيب صارت الرسائل؟</dt>
              <dd>ارسم إرسال الطلب، ظهور الصف محليًا، وغياب ردّ التأكيد. خلي تأكيد الخادم خطوة مشروطة، وما ترسمه كسهم وصل فعلًا. المخطط يوضّح وين نقص الدليل، مش إنه القاعدة حفظت أو ما حفظت.</dd>
              <dd><a href="#diagram-guide-sequence" className={exampleLinkClass}>راجع مدخلات مخطط التسلسل</a></dd>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] p-3">
              <dt className="font-bold text-[var(--text-main)]"><bdi dir="ltr">User Flow</bdi>: شو بيشوف الطالب وبقدر يعمل؟</dt>
              <dd>وضّح إن الصف لسه بانتظار التأكيد، وفرّق بين إجراء يستعلم عن نفس الطلب وإجراء يرسل واحدًا جديدًا. لا تعرض «انحفظ» بناءً على ظهور الصف وحده.</dd>
              <dd><a href="#diagram-guide-user-flow" className={exampleLinkClass}>راجع مدخلات تدفق المستخدم</a></dd>
            </div>
          </dl>
          <p className="mt-3">في فحص مشروعك، اربط قراءة مستقلة بمعرّف المحاولة قبل ما تسجّل إن الحفظ تأكّد. إذا ما قدرت تربطها، اكتب «غير مؤكّد». ما نفّذنا عملية حفظ في المثال.</p>
          <Link href={USERFLOW_SEQUENCE_COMPARISON_PATH} className={`mt-2 ${exampleLinkClass}`}>قارن تدفق المستخدم والتسلسل في المختبر</Link>
          <a href={`/learn/production/14#${SAVE_PREVIEW_ID}`} className={`mt-2 ${exampleLinkClass}`}>طبّق الفرق في مثال تأكيد الحفظ</a>
          <BackToDiagramExamples target="diagram-guide-unconfirmed-save" />
        </section>

        <section aria-labelledby="diagram-guide-screen-or-record" className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 sm:p-5">
          <h2 id="diagram-guide-screen-or-record" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ما انفتحت صفحة الطلب. هل تغيّرت حالة الطلب؟</h2>
          <p className="mt-2"><strong>مثال افتراضي:</strong> آخر قراءة مؤكّدة لطلب الاستعارة <bdi dir="ltr"><code>BH-27</code></bdi> كانت «قيد المراجعة». الطالب رجع فتح نفس الطلب، لكن تحميل الصفحة تعذّر. ما أرسل تعديلًا، وما وصلته قراءة أحدث لحالة الطلب.</p>
          <details className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أي مخطط يحكي عن حالة الطلب وأي واحد عن الشاشة؟</summary>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="font-bold"><bdi dir="ltr">State</bdi> · شو بيغيّر حالة الطلب؟</dt>
                <dd>ارسم الانتقالات المعتمدة للطلب. «تعذّر تحميل الصفحة» مش انتقال للطلب إلى «مرفوض». «قيد المراجعة» آخر حالة معروفة، مش تأكيد للحالة الحالية.</dd>
                <dd><a href="#diagram-guide-state" className={exampleLinkClass}>راجع مدخلات مخطط حالة الطلب</a></dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold"><bdi dir="ltr">User Flow</bdi> · شو بيعمل الطالب لما التحميل يتعذّر؟</dt>
                <dd>ارسم رسالة تعذّر القراءة وخيار «أعد التحميل» لنفس الطلب. نجاح التحميل قد يكشف حالة أحدث؛ زر الإعادة هون يعيد القراءة، ما بيرسل طلب استعارة جديد.</dd>
                <dd><a href="#diagram-guide-user-flow" className={exampleLinkClass}>راجع مدخلات تدفق شاشة الطلب</a></dd>
              </div>
            </dl>
            <p className="mt-3"><strong>إذا بدك تفحص مشروعك:</strong> استخدم طلبًا اصطناعيًا، خلّي قراءة الصفحة تفشل ثم أعدها. تأكّد إن واجهة الخطأ ما عرضت رفضًا أو حالة حالية غير مؤكّدة، وإن الإعادة فتحت نفس المعرّف. إذا ما جرّبت الإعادة، سجّل «لم تُنفّذ». هاد مخطط للفحص، مش نتيجة تشغيل.</p>
            <a href="/learn/diagram-lab#diagram-choice-worksheet" className={exampleLinkClass}>اكتب سؤالك في ورقة اختيار المخطط</a>
          </details>
          <BackToDiagramExamples target="diagram-guide-screen-or-record" />
        </section>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {diagrams.map((item) => {
            const topicInfo = resolveDiagramTopicLink(item);
            const relatedExampleId = item.id === 'activity' || item.id === 'sequence' ? 'diagram-guide-branch-example'
              : item.id === 'state' || item.id === 'erd' ? 'diagram-guide-state-or-erd'
              : item.id === 'use-case' || item.id === 'user-flow' ? 'diagram-guide-role-or-flow'
              : item.id === 'domain-model' || item.id === 'class' ? 'diagram-guide-domain-or-class'
              : null;
            const relatedExample = diagramExampleLinks.find(([id]) => id === relatedExampleId);
            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {item.categoryLabel}
                    </span>
                    <span className="rounded-md bg-[var(--bg-card-subtle)] px-2.5 py-1 text-xs font-mono font-bold text-[var(--text-muted)]">
                      {item.syntaxLabel}
                    </span>
                  </div>

                  <h2 id={`diagram-guide-${item.id}`} tabIndex={-1} className="mt-3 scroll-mt-28 rounded-md break-words text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs font-bold text-[var(--primary)]">{item.stageName}</p>
                  <p className="mt-2 break-words text-sm leading-6 text-[var(--text-muted)]">
                    {item.subtitle}
                  </p>

                  <div className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3.5">
                    <span className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                      السؤال المحوري:
                    </span>
                    <p className="text-base font-black text-[var(--primary)]">
                      {item.coreQuestion}
                    </p>
                  </div>

                  <div className="mt-4">
                    <h3 className="mb-2 text-sm font-bold text-[var(--text-main)]">
                      متى تختار هذا المخطط؟ (أسئلة القرار)
                    </h3>
                    <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm leading-6 text-[var(--text-muted)]">
                      {item.whenToChoose.map((question, idx) => (
                        <li key={idx} className="break-words">
                          {question}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <h3 id={item.id === 'state' ? 'diagram-guide-state-inputs' : undefined} tabIndex={item.id === 'state' ? -1 : undefined} className="mb-2 scroll-mt-28 rounded-md text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      المدخلات المطلوبة قبل الرسم:
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {item.inputDependencies.map((dep, idx) => (
                        <span
                          key={idx}
                          className="break-words rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2.5 py-1 text-xs font-mono font-bold text-[var(--text-main)]"
                        >
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[var(--text-main)]">
                        المحرر المناسب:
                      </span>
                      <span className="rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--primary)]">
                        {item.editor.badge}
                      </span>
                    </div>
                    <a
                      href={item.editor.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.editor.name} — محرر ${item.title}`}
                      aria-describedby="diagram-guide-editor-scope"
                      className="mt-1 inline-flex min-h-[44px] max-w-full items-center gap-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] [overflow-wrap:anywhere] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      <span>{item.editor.name}</span> <span aria-hidden="true">↗</span>
                    </a>
                    <p className="mt-1 break-words text-xs leading-5 text-[var(--text-muted)]">
                      {item.editor.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-color)] pt-4">
                  {topicInfo.isAvailable ? (
                    <Link
                      href={topicInfo.url}
                      aria-label={`موضوع الاستخدام: ${item.title}`}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      موضوع الاستخدام
                    </Link>
                  ) : (
                    <span className="rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-muted)]">
                      {topicInfo.statusText}
                    </span>
                  )}

                  <Link
                    href={`/learn/diagram-lab#diagram-${item.id}`}
                    aria-label={`المختبر التفاعلي: ${item.title}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    المختبر التفاعلي
                  </Link>
                  {relatedExample && <a href={`#${relatedExample[0]}`} aria-label={`مثال اختيار المخطط: ${item.title}`} className={exampleLinkClass}>مثال: {relatedExample[1]}</a>}
                  <a href={`#${questionId(item.id)}`} className={exampleLinkClass}>
                    <span>ارجع لنفس السؤال في الاختصارات<BidiText text={`: ${item.title}`} as="span" className="sr-only" /></span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
