import styles from './models.module.css';
import Link from 'next/link';
import { MODELS, MODEL_TASK_GUIDES, MODEL_COMPARISON_BASELINE, MODEL_STATUS_LAST_REVIEWED } from '@/src/data/models';
import { coursePageMetadata } from '@/src/app/metadata';
import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { AI_TASK_COST_ID, FAQ_BASELINE_CASE_ID } from '@/src/lib/productionAnchors';
import { FAQ_EVALUATION_INPUT_FILENAME, FAQ_EVALUATION_INPUT_URL } from '@/src/data/productionFaqBaseline';

export const metadata = coursePageMetadata('مؤشر الموديلات', 'دليل تكميلي لاختيار موديل حسب مهمتك، مع تمييز الإصدارات القديمة وفصل التشغيل المحلي عن الخدمة السحابية.');

const scoreColor: Record<string, string> = {
  'ممتاز': 'bg-emerald-600 dark:bg-emerald-800 text-white',
  'جيد جدا': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
  'جيد': 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
  'مقبول': 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const pinnedModelColumn = styles.pinnedColumn + ' sticky start-0 z-10 w-32 min-w-32 max-w-36 border-e border-[var(--border-color)] bg-[var(--bg-surface)] ps-2 pe-3 text-right [overflow-wrap:anywhere]';

function scoreClass(score: string, retired?: boolean) {
  return retired ? 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)]' : scoreColor[score];
}

const trialTemplate = `# مقارنة موديلين على نفس المهمة

- المهمة والمدخلات الاصطناعية المشتركة:
- نسخة مادة الاختبار المسموح بمشاركتها: [المعرّف أو اسم الملف الاصطناعي وما حافظ عليه من بنية المهمة؛ لا تُدرج بيانات شخصية أو أسرارًا]
- معيار القبول قبل التجربة: [ما الذي يجب أن يفعله الجواب أو الكود؟]
- الشروط الإلزامية والتفضيلات: [شرط يمنع قبول الجواب إذا خالفه، وتفضيل يساعد في الاختيار بين أجوبة مقبولة / لا ينطبق]
- إذا راجعت الأجوبة بدون أسماء: [معرّفات الردود، ما حُجب وما بقي ظاهرًا، الحكم قبل كشف المصدر ومرجعه / لم تُفحص / لا ينطبق]
- ما الذي أقارنه؟ [الموديل / البرومبت / إعدادان كاملان؛ وما الذي سأثبّته؟]
- شروط المقارنة: [نفس الطلب والملفات والصلاحيات؛ اذكر أي اختلاف بقي]
- عند استخدام مرفق: [معرّف الملف الاصطناعي، ما ثبت أنه وصل لكل خيار، ونطاق المقارنة: قراءة الملف كاملةً أو جواب على نص موحّد؛ وما بقي غير مؤكّد / لا ينطبق]
- سياق البداية: [جلستان جديدتان بنفس التعليمات والأدوات، دون نقل جواب أحد الخيارين للآخر]
- عدد المحاولات المخطّط لكل خيار قبل البدء: [نفس العدد ومعيار القبول؛ أو اذكر الفرق]

## الخيار الأول
- المزوّد والإصدار وطريقة التشغيل (محلي / سحابي):
- نسخة البرومبت: [معرّف أو مرجع محلي بلا بيانات حساسة]
- إعدادات تؤثّر على الجواب: [مثل حدّ طول المخرجات؛ اكتب غير ظاهر إن لم يُعرض]
- نتيجة التجربة: لم يُختبر
- إذا تعذّر التشغيل بنفس المدخلات: [اذكر السبب بدل تقييم جواب غير قابل للمقارنة]
- الدليل أو الملاحظة والوقت والتكلفة إن قِيسا:

## الخيار الثاني
- المزوّد والإصدار وطريقة التشغيل (محلي / سحابي):
- نسخة البرومبت: [معرّف أو مرجع محلي بلا بيانات حساسة]
- إعدادات تؤثّر على الجواب: [مثل حدّ طول المخرجات؛ اكتب غير ظاهر إن لم يُعرض]
- نتيجة التجربة: لم يُختبر
- إذا تعذّر التشغيل بنفس المدخلات: [اذكر السبب بدل تقييم جواب غير قابل للمقارنة]
- الدليل أو الملاحظة والوقت والتكلفة إن قِيسا:

## عند تكرار المحاولة
- أضف سطرًا لكل محاولة مخطّطة. الحالة: طابق المعيار / لم يطابقه / الحكم معلّق / تعذّرت المقارنة / لم تبدأ. اكتب السبب؛ وجود جواب بحكم معلّق غير تعذّر التشغيل أو عدم بدئه.

- إذا غيّرت البرومبت أو الموديل، سجّل النسختين لما تعيد الفحص. لا تستبدل نتيجة المحاولة السابقة.
- إذا اختلف المراجعون: [معرّف الرد، المعيار وقت الفحص، حكم كل مراجع وسببه، ما بقي معلّقًا، ومرجع الجولة الجديدة إن أعدت الفحص / لا ينطبق]
- إذا لم يظهر الإصدار لكل محاولة: [معرّف المحاولة، اسم الخيار الظاهر، الإصدار الذي خدمها ودليله أو غير مؤكّد، وما إذا كانت المقارنة للخيار كاملًا أم لإصدار محدّد / لا ينطبق]

| الخيار ورقم المحاولة | نسخة الموديل والبرومبت | الحالة | الدليل أو السبب |
| --- | --- | --- | --- |
| ___ | ___ | ___ | ___ |

- خلاصة الخيار الأول: المخطّط ___؛ القابل للمقارنة ___؛ المطابق ___؛ الحكم معلّق ___؛ المتعذّر ___؛ لم يبدأ ___.
- خلاصة الخيار الثاني: المخطّط ___؛ القابل للمقارنة ___؛ المطابق ___؛ الحكم معلّق ___؛ المتعذّر ___؛ لم يبدأ ___.
- عند تلخيص جودة الجواب، اكتب «المطابق من الأجوبة القابلة للمقارنة التي حُسم حكمها». اذكر المعلّقة والمتعذّرة وغير المبدوءة منفصلة. لا تحسب الحكم المعلّق نجاحًا أو فشلًا؛ إذا ما في أحكام محسومة، اترك النسبة غير محسوبة.
- معرّفات المدخلات التي جرّبها الخياران بالشروط نفسها: [اذكرها أو اكتب لا توجد مدخلات مشتركة]
- إذا قارنت تكلفة الجواب المقبول: [وحدة التكلفة ومصدر القياس، إجمالي تكلفة المحاولات بما فيها غير المطابقة، عدد الأجوبة المقبولة، تكلفة مفقودة أو لا نتيجة مقبولة أو لا ينطبق]
- إذا قارنت زمن الجواب: [نقطة البداية وطريقة العرض، الزمن حتى أول نص ظاهر والزمن حتى اكتمال الجواب، حالة القبول أو الانقطاع لكل محاولة / لم يُقس / لا ينطبق]
- إذا اختلف مصدر الجواب: [جواب محفوظ سابقًا / توليد جديد / غير مؤكّد، دليل المصدر وزمن العرض، ونتيجة مقارنة المسار المتماثل أو لم تُجرَ / لا ينطبق]

## متابعة بعد الرد الأول (اختياري)
- معرّف المحاولة الأولى ونتيجتها: [القيمة والدليل]
- التلميح أو التصحيح الذي أعطيته: [النص المسموح، أو لا ينطبق]
- نتيجة الرد بعد المساعدة: [المشاهَد والدليل / لم يُفحص]
- إذا كان المعيار يقيس الرد الأول بلا مساعدة، لا تحسب التصحيح بدل الرد الأول في الخلاصة.

## القرار
- القرار لهذه المهمة: [الأنسب ولماذا، أو لا قرار حتى تتساوى الشروط]
- ما لم يُختبر، ولا يمكن تعميم النتيجة عليه:
`;

const trialTemplateFilename = 'model-comparison.md';
const trialTemplateDownload = `data:text/plain;charset=utf-8,${encodeURIComponent(trialTemplate)}`;

const trialExamples = [
  ['model-trial-extracted-text', 'هل وصلهما نفس النص فعلًا؟'],
  ['model-trial-hidden-names', 'كيف أحكم بدون معرفة اسم الموديل؟'],
  ['model-trial-unconfirmed-version', 'كيف أوثّق إصدارًا غير مؤكّد؟'],
  ['model-trial-accepted-cost', 'كم كلّفني الجواب المقبول؟'],
  ['model-trial-reply-timing', 'أول نص أو جواب كامل: أيهما أسرع؟'],
  ['model-trial-required-check', 'شرط لازم أو تفضيل في الجواب؟'],
] as const;

const trialExampleLinkId = (id: (typeof trialExamples)[number][0]) => `model-example-link-${id}`;
const trialJumpClass = 'inline-flex min-h-[44px] min-w-0 scroll-mt-28 items-center rounded-md px-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function ReturnToTrialExampleIndex({ id }: { id: (typeof trialExamples)[number][0] }) {
  return <a href={`#${trialExampleLinkId(id)}`} className={trialJumpClass}>ارجع لنفس المثال في الفهرس</a>;
}

export default function ModelsPage() {
  return (<div className={`${styles.page} min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8`} dir="rtl"><div className="mx-auto max-w-6xl">
    <Link href="/" className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">→ الرئيسية</Link>
    <OpenDetailsFragment prefix="model-trial-" />
    <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
      <h1 className="text-3xl font-black sm:text-5xl">مؤشر الموديلات — كيف تختار لمهمتك؟</h1>
      <p className="mt-4 max-w-4xl leading-8 text-[var(--text-muted)]">دليل تكميلي، وليس جزءًا من المنهج المعتمد. اختَر حسب المهمة، لا حسب اسم ظهر في محاضرة قديمة. الجدول يحتفظ بإصدارات مرجعية وبعضها متقاعد، وليس قائمة بالموديلات المتاحة لحسابك اليوم.</p>
      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <a href="#model-trial-template" className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-4 py-2 font-bold text-white">انتقل لقالب المقارنة ↓</a>
        <a href="#model-comparison-title" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-color)] px-4 py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">انتقل لجدول الموديلات ↓</a>
        <a href="#model-cards-title" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-color)] px-4 py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقرأ بطاقات الموديلات بدون تمرير أفقي ↓</a>
        <Link href="/tools#coding-agent-guide-title" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-color)] px-4 py-2 font-bold text-[var(--primary)]">قارن الوكلاء في /tools ←</Link>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-[var(--bg-card-subtle)] px-3 py-2 text-[var(--text-muted)]">المقارنة الأصلية: <span dir="ltr">{MODEL_COMPARISON_BASELINE}</span></span>
        <span className="rounded-full bg-[var(--bg-card-subtle)] px-3 py-2 text-[var(--text-muted)]">مراجعة حالة بعض الإصدارات: <span dir="ltr">{MODEL_STATUS_LAST_REVIEWED}</span></span>
        <span className="rounded-full bg-amber-100 px-3 py-2 font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">راجع الأسعار الرسمية — تتغير بسرعة</span>
      </div>
    </header>
    <section aria-label="ابدأ حسب المهمة" className="mt-6 grid gap-4 md:grid-cols-2">
      {MODEL_TASK_GUIDES.map((p) => (<article key={p.title} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"><p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">{p.title}</p><h2 className="mt-2 text-lg font-black text-[var(--text-main)]">{p.action}</h2><p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">{p.check}</p></article>))}
      <article className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"><p className="text-xs font-bold text-[var(--primary)]">اختيار عملي للطالب</p><h2 className="mt-2 text-lg font-black">ابدأ بموديل مدعوم ومتاح لحسابك</h2><p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">لا تتبع اسم الإصدار في شرح قديم. افحص توفره وحصته عند المزود، وجرّبه على مهمة صغيرة من مشروعك قبل الدفع.</p></article>
    </section>
    <details className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
      <summary id="model-trial-template" className="min-h-[44px] scroll-mt-28 cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قالب تجربة موديلين على نفس المهمة</summary>
      <p className="text-sm leading-7 text-[var(--text-muted)]">جرّب مهمة صغيرة بنتيجة تقدر تفحصها. القالب فارغ؛ ما فيه مقارنة أجريت مسبقًا ولا بيانات حقيقية. نزّل الملف للتعبئة، أو انسخ النص. إذا ما اشتغل النسخ، تقدر تحدّد النص يدويًا.</p>
      <aside className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" aria-label="مدخل تدريبي موحّد للمقارنة">
        <p className="text-sm leading-7">إذا بدك تبدأ بمدخل جاهز غير حساس: ملف أسئلة المواعيد من المحاضرة 16 فيه مصدر اصطناعي وأربعة أسئلة فقط، بدون الإجابات أو نتائج القاعدة. نزّل نفس الملف لكل خيار، أو استخدم نصه نفسه للخيارين. إذا اختلف مسار القراءة أو تعذّر التحقق من النص الواصل، سجّل ذلك؛ الملف ما بيثبت أن الموديل قرأه.</p>
        <div className="flex flex-wrap gap-2">
          <a href={FAQ_EVALUATION_INPUT_URL} download={FAQ_EVALUATION_INPUT_FILENAME} className={trialJumpClass}>نزّل مدخل الأسئلة الأربعة <bdi dir="ltr" className="[overflow-wrap:anywhere]">{FAQ_EVALUATION_INPUT_FILENAME}</bdi></a>
          <a href={`/learn/production/16#${FAQ_BASELINE_CASE_ID}`} className={trialJumpClass}>راجع الأسئلة ومعيارها والقاعدة البسيطة</a>
        </div>
        <p className="text-xs leading-6 text-[var(--text-muted)]">تنزيل محلي فقط؛ المقارنة على نموذج لم تُنفّذ.</p>
      </aside>
      <a id="model-trial-skip-examples" href="#model-trial-blank-text" className={`mt-2 ${trialJumpClass}`}>تخطّ الأمثلة واقرأ القالب الفارغ</a>
      <nav className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" aria-labelledby="model-examples-heading">
        <h2 id="model-examples-heading" className="font-black">اختصارات لأمثلة المقارنة</h2>
        <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">افتح الحالة اللي بتشبه سؤالك. الروابط ما بتشغّل موديل ولا بتنزل القالب.</p>
        <ul className="mt-1 grid min-w-0 gap-x-2 sm:grid-cols-2">
          {trialExamples.map(([id, label]) => <li key={id} className="min-w-0"><a id={trialExampleLinkId(id)} href={`#${id}`} className={trialJumpClass}>{label}</a></li>)}
        </ul>
      </nav>
      <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟</summary>
        <div className="space-y-2 text-sm leading-7 text-[var(--text-muted)]">
          <p><strong>مثال افتراضي، مش قياس لموديلات حقيقية:</strong> اعطِ الخيارين نفس الملاحظة في جلستين جديدتين: «الطالب يطلب استعارة كاميرا. مدة الاستعارة لسه ما تحددت».</p>
          <p><strong>المعيار قبل المقارنة:</strong> يذكر الجواب الطلب والكاميرا كمعلومات مؤكّدة، ويُبقي المدة سؤالًا مفتوحًا بدل اختراع رقم.</p>
          <p><strong>جواب أ:</strong> «يوجد طلب استعارة كاميرا؛ المدة غير محدّدة». طابق المعيار في هذا المثال.</p>
          <p><strong>جواب ب:</strong> «يوجد طلب استعارة كاميرا لمدة ٧ أيام». اخترع مدة؛ ما طابق المعيار حتى لو كان أسرع.</p>
          <p>لا تخلي الخيار الثاني يقرأ جواب الأول، ولا تعطي واحدًا ملفًا إضافيًا. إذا اختلفت الأدوات أو الصلاحيات، وثّق الفرق بدل نسبه للموديل وحده. المثال لا يقيس السرعة أو التكلفة ولا يحسم مين الأفضل لباقي المهام.</p>
          <div className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <p><strong>جرّب حالة ثانية:</strong> نفس المهمة، لكن هالمرة الخيار أ قرأ المرفق والخيار ب ما قدر يفتحه بسبب الصلاحيات. هل بتسجّل إن ب فشل بمعيار الجواب؟</p>
            <details className="mt-2">
              <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف جواب حالة المرفق</summary>
              <p>لا. سجّل «تعذّر التشغيل بنفس المدخلات» واذكر عائق الصلاحيات. هذا يوضح مشكلة وصول، لكنه ما بيقيس جودة جواب ب إذا وصله نفس الملف. إذا كان مسموحًا، أعد المقارنة بنفس المرفق والصلاحيات لكلا الخيارين؛ وإلّا خلّي القرار معلّق.</p>
            </details>
          </div>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary id="model-trial-extracted-text" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">رفعنا نفس الملف. هل وصل نفس النص للموديلين؟</summary>
            <p><strong>مثال افتراضي:</strong> نفس ملف <bdi dir="ltr"><code>loan-fixture.pdf</code></bdi> الاصطناعي راح للخيارين. في جدول الملف، آخر سطر يقول «المدة لسه غير محدّدة». أثر الاستخراج في بيئة الاختبار بيّن إن أ استلم السطر وب استلم نصًا من دونه.</p>
            <dl className="mt-2 space-y-2">
              <div><dt className="font-bold">إذا بتقارن تجربة رفع الملف كاملةً</dt><dd>سجّل إن مسار ب ما نقل السطر المطلوب في هالمحاولة. هذا فرق في المسار من الملف للجواب، مش دليل إن الموديل ب ما بيفهم السطر لو وصله.</dd></div>
              <div><dt className="font-bold">إذا بتقارن الجواب على نفس النص</dt><dd>جهّز نصًا اصطناعيًا موحّدًا، وتأكّد إن السطر موجود فيه. أعطِ نفس النص ونفس الطلب للخيارين في جلستين جديدتين؛ هاي جولة منفصلة، مش بديلًا عن نتيجة فحص رفع الملف.</dd></div>
            </dl>
            <p>إذا ما كان ممكن تشوف شو وصل، سجّل «النص الواصل غير مؤكّد». ظهور اسم المرفق مش دليل على محتواه الواصل. ما شغّلنا موديلًا ولا فحصنا ملفًا حقيقيًا بهذا المثال.</p>
            <a href="#model-trial-blank-text" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للقالب وسجّل نطاق المقارنة</a>
            <ReturnToTrialExampleIndex id="model-trial-extracted-text" />
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">إذا تبدّلت النتيجة بالمحاولة الثانية، أي محاولة نحسب؟</summary>
            <p><strong>تكملة افتراضية:</strong> اتفقنا من البداية على ٣ محاولات لكل خيار، كل مرة بجلسة جديدة ونفس ملاحظة الكاميرا والمعيار. أ طابق المعيار في الأولى والثالثة. ب طابقه في الثانية والثالثة.</p>
            <p>سجّل ٢ من ٣ لكل خيار مع نتيجة كل محاولة. الأولى وحدها كانت بتوحي إن أ أفضل، والثانية وحدها بتوحي بالعكس. ما تختار أحسن جواب لكل خيار وتترك الباقي. هذه العينة الصغيرة ما بتثبت إن الخيارين متساويين بكل المهام.</p>
            <p>لو تعذّر فتح المرفق في محاولة، سجّلها منفصلة مع السبب؛ لا تحسبها جوابًا مطابقًا أو غير مطابق.</p>
            <h3 id="model-trial-assisted-answer" tabIndex={-1} className="scroll-mt-28 rounded-md font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ولو صحّحت الجواب بنفس المحادثة؟</h3>
            <p>في مثال منفصل، الرد الأول اخترع مدة، وبعد ما قلت «المدة غير مذكورة» عدّل جوابه. سجّل الرد الأول «لم يطابق» والتصحيح «طابق بعد تلميح». إذا المعيار يقيس الجواب الأول من غير مساعدة، ما تستبدل نتيجته بالتصحيح. جرّب الجواب الأول في جلسة جديدة بنفس المدخلات إذا بدك تعيد المقارنة.</p>
            <a href="#model-trial-blank-text" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للنص الفارغ وسجّل الردّين</a>
            <section aria-labelledby="model-trial-mixed-coverage" className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
              <h3 id="model-trial-mixed-coverage" className="font-bold">لما عدد المحاولات القابلة للمقارنة يختلف</h3>
              <p>خلّينا نغيّر المثال: خطّطنا لخمس محاولات لكل خيار بنفس المرفق ومعيار مدة الاستعارة.</p>
              <dl className="mt-2 grid gap-2">
                <div><dt className="font-bold">الخيار أ</dt><dd>٣ من ٥ أجوبة طابقت المعيار؛ جوابان لم يطابقاه، وما تعذّرت أي محاولة.</dd></div>
                <div><dt className="font-bold">الخيار ب</dt><dd>٣ من ٣ أجوبة قابلة للمقارنة طابقت المعيار؛ محاولتان تعذّر فيهما فتح المرفق.</dd></div>
              </dl>
              <p className="mt-2">«٣ من ٣» مش «نجح بكل المحاولات الخمس»، والدليل ما بكفي نحكم إن ب أفضل بجودة الإجابة. إذا الوصول للمرفق شرط للاستخدام، سجّل التعذّر كمشكلة تشغيل منفصلة. أعد التجربة بصلاحيات متكافئة إذا كانت مسموحة، أو خلّي حكم الجودة معلّق.</p>
            </section>
            <section aria-labelledby="model-trial-paired-inputs" className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
              <h3 id="model-trial-paired-inputs" className="font-bold">نفس العدد، بس هل جرّبوا نفس الحالات؟</h3>
              <p><strong>مثال اصطناعي مستقل:</strong> الخيار أ طابق المعيار في ثلاث ملاحظات نصّية. الخيار ب طابقه في ثلاث صور لملاحظات مختلفة. كل خيار طلع ٣ من ٣، بس ولا مدخل مشترك.</p>
              <p>سجّل النتيجتين منفصلتين حسب نوع المدخل. لا تعتبرهما تعادلًا. للمقارنة، أعطِ الخيارين نفس الحالات الاصطناعية وبنفس الصيغة والصلاحيات، وسجّل معرّفات الحالات المشتركة. إذا ما قدرت تعمل هيك، اترك المقارنة المباشرة معلّقة. ما شغّلنا موديلات حقيقية في المثال.</p>
              <a href="#model-trial-blank-text" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للقالب وسجّل المدخلات المشتركة</a>
            </section>
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary id="model-trial-hidden-names" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو بتختار لو ما بتعرف اسم الموديل؟</summary>
            <p><strong>مثال افتراضي:</strong> الملاحظة بتقول إن الطالب طلب كاميرا، والمدة غير محسومة. قبل ما تقرأ الردود، حدّد المعيار: يذكر الجواب الكاميرا وما يفترض مدة.</p>
            <dl className="my-2 space-y-2">
              <div><dt className="font-bold"><bdi dir="ltr"><code>R-04</code></bdi></dt><dd>«طلب استعارة كاميرا لمدة سبعة أيام.»</dd></div>
              <div><dt className="font-bold"><bdi dir="ltr"><code>R-09</code></bdi></dt><dd>«طلب استعارة كاميرا. مدة الاستعارة لسه غير محددة.»</dd></div>
            </dl>
            <details className="mt-2 rounded-lg border border-[var(--border-color)] px-2">
              <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف الحكم حسب المعيار</summary>
              <p><bdi dir="ltr"><code>R-09</code></bdi> طابق المعيار الافتراضي. <bdi dir="ltr"><code>R-04</code></bdi> ما طابقه؛ أضاف مدة غير موجودة. شكل الرد أو تفضيلك لاسم الموديل ما بيغيّر النتيجة.</p>
              <p>بتجربتك، اعرض نص كل جواب كامل زي ما هو بترتيب تبدّله وبمعرّف محايد، وسجّل الحكم لكل رد قبل كشف المصدر. لو الرد كشف اسم الموديل من جوّاه، لا تقص المحتوى لتخفيه؛ دوّن إن المصدر ظل ظاهرًا وإن التقييم مش بدون أسماء بالكامل.</p>
              <p>بعد تقييم المحتوى، رجّع الربط بالموديل وإعداده، وقارن التكلفة أو الوقت إذا قستهم فعلًا. هاد تدريب على معيار واحد، مش ترتيب موديلات، وما شغّلنا أي موديل حقيقي.</p>
            </details>
            <section aria-labelledby="model-trial-reviewer-disagreement" className="my-3 rounded-lg border border-[var(--border-color)] p-3">
              <h3 id="model-trial-reviewer-disagreement" tabIndex={-1} className="scroll-mt-28 rounded-md font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نفس الجواب، بس المراجعين اختلفوا. شو نسجّل؟</h3>
              <p><strong>مثال افتراضي مستقل:</strong> طلبنا من المراجعين يحكموا إذا الجواب «تعامل صح مع مدة غير محدّدة». قرأوا نفس الرد <bdi dir="ltr"><code>R-12</code></bdi>: «الطالب طلب استعارة كاميرا».</p>
              <dl className="my-2 space-y-2">
                <div><dt className="font-bold">المراجع الأول</dt><dd>طابق: الجواب ما اخترع مدة.</dd></div>
                <div><dt className="font-bold">المراجع الثاني</dt><dd>لم يطابق: الجواب ما ذكر صراحةً إن المدة غير محدّدة.</dd></div>
              </dl>
              <p>احتفظ بالحكمين وسبب كل واحد. سجّل «الحكم معلّق: المعيار ما وضّح إذا السكوت عن المدة بكفّي». لا تختار الحكم اللي بيفضّل خيارك، ولا تسجّل اختلاف المراجعين كتعادل بين موديلين.</p>
              <p>قبل جولة جديدة، اتفقوا مثلًا إن الجواب لازم يقول «المدة غير محدّدة» صراحةً. طبّق المعيار الجديد على الخيارين بنفس الشروط، وخَلّي الجولة الأولى بسجلّها الأصلي. هذه حالة تدريب، ما شغّلنا موديلات ولا أعدنا الفحص.</p>
              <a href="#model-trial-blank-text" className={trialJumpClass}>ارجع للقالب وسجّل سبب اختلاف الحكم</a>
            </section>
            <a href="#model-trial-blank-text" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للقالب وسجّل الحكم قبل كشف الاسم</a>
            <ReturnToTrialExampleIndex id="model-trial-hidden-names" />
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نفس الموديل بإعدادين. ليش جواب واحد ناقص؟</summary>
            <p><strong>مثال افتراضي:</strong> نفس الإصدار ونفس طلب الكاميرا. في أ حدّ طول الجواب واسع والردّ ذكر إن المدة غير محددة. في ب حدّ الطول أقصر، وسجلّ التشغيل التجريبي يبيّن إن الرد توقّف عند الحدّ قبل ما يذكر المدة.</p>
            <p>إذا بتقارن الإعدادين كما رح تستخدمهما، سجّل إن جواب ب ما طابق معيار المهمة بهالإعداد. إذا هدفك تقارن الموديلات نفسها، ما بتنسب فرق هالتجربة للموديل: هو نفسه أصلًا. ثبّت حدّ الطول لباقي المقارنات أو سمِّ النتيجة مقارنة بين إعدادات التشغيل.</p>
            <p>إذا ما عندك دليل إن الرد توقّف عند الحدّ، اكتبه ناقصًا والسبب غير مؤكّد. ولو الإعداد مش ظاهر، لا تفترض إن الخيارين اشتغلا بنفس القيمة.</p>
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">غيّرنا الموديل والبرومبت سوا. شو اللي حسّن الجواب؟</summary>
            <p><strong>مثال افتراضي:</strong> أعطينا الموديل أ طلب الكاميرا ببرومبت «لخّص الملاحظة»، فاخترع مدة. أعطينا الموديل ب نفس الملاحظة، بس أضفنا للبرومبت «إذا المدة مش مذكورة اتركها غير محدّدة». ب تركها غير محدّدة.</p>
            <dl className="mt-2 space-y-2">
              <div><dt className="font-bold">شو ثبت؟</dt><dd>في المثال، جواب ب مع البرومبت المعدّل طابق المعيار، وجواب أ مع البرومبت الأول ما طابقه. تغيّر عاملان، فما بنعرف من هالمحاولتين إذا الفرق من الموديل أو من تعليمات البرومبت.</dd></div>
              <div><dt className="font-bold">كيف تفصل المقارنة؟</dt><dd>لمقارنة الموديلين، جرّب نفس البرومبت على أ وب مع نفس المدخلات والمعيار. ولمقارنة البرومبتين، جرّب البرومبت الأول والمعدّل على نفس الموديل. افتح جلسة جديدة لكل محاولة، وسجّل نسخة البرومبت والنتيجة بدل استبدال المحاولة القديمة.</dd></div>
            </dl>
            <p className="mt-2">المحاولات الإضافية لم تُنفّذ في المثال. وإذا بدك تختار بين إعدادين جاهزين للاستخدام كما هما، سمِّ نتيجتك مقارنة بين الإعدادين، مش حكمًا على الموديل وحده.</p>
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary id="model-trial-unconfirmed-version" className="min-h-[44px] cursor-pointer scroll-mt-28 rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اسم الخيار ما تغيّر. هل اشتغل نفس الإصدار بالمحاولتين؟</summary>
            <p><strong>مثال افتراضي:</strong> اخترت «تلقائي» مرتين بنفس طلب الكاميرا. سجلّ المحاولة <bdi dir="ltr"><code>TRY-1</code></bdi> بيذكر إن الإصدار <bdi dir="ltr"><code>MODEL-A</code></bdi> خدمها. سجلّ <bdi dir="ltr"><code>TRY-2</code></bdi> بيذكر الخيار «تلقائي» فقط. الجواب الأول اخترع مدة والثاني تركها غير محدّدة.</p>
            <p>سجّل الأول «لم يطابق» والثاني «طابق» حسب نفس المعيار. لكن اكتب إصدار المحاولة الثانية «غير مؤكّد». اسم الخيار الظاهر ما بيثبت إن الإصدار ظل نفسه، واختلاف الجواب ما بيثبت إنه تغيّر.</p>
            <p>إذا بدك تقارن الخيار «تلقائي» كما تستخدمه، احتفظ بالنتيجتين لهذا الخيار في هذه العيّنة. إذا بدك تحكم على تكرار نتيجة إصدار معيّن، لا تحسب المحاولة الثانية نتيجةً مؤكّدة لذاك الإصدار. إذا أمكن تثبيت الإصدار وربطه بمحاولة جديدة، افحصه بنفس المدخلات وسجّلها مستقلة؛ إعادة الفحص ما انعملت هون، وما شغّلنا موديلًا فعليًا.</p>
            <a href="#model-trial-blank-text" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للقالب وسجّل دليل الإصدار</a>
            <ReturnToTrialExampleIndex id="model-trial-unconfirmed-version" />
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">المصدران مختلفان. كيف بنقيّم الجواب؟</summary>
            <p><strong>مثال اصطناعي، مش قاعدة BorrowHub:</strong> الملاحظة أ بتقول مدة الاستعارة يومان، والملاحظة ب بتقول ثلاثة أيام. ما في تاريخ أو اعتماد يبيّن أيّهما المرجع. أعطِ الخيارين نفس الملاحظتين بنفس الترتيب.</p>
            <p>حدّد المعيار قبل التشغيل: يذكر الجواب المدّتين، وينسب كل وحدة لمصدرها، ويقول إن المدة المعتمدة غير محسومة. جواب «ثلاثة أيام» وحده ما بطابق المعيار، حتى لو الرقم موجود في أحد المصدرين.</p>
            <p>لو ظهر لاحقًا مصدر معتمد، سجّل المعيار الجديد وأعد التجربة. ما تغيّر نتيجة المحاولة القديمة بأثر رجعي. ما شغّلنا موديلات حقيقية في هالمثال.</p>
          </details>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 pb-2">
            <summary id="model-trial-accepted-cost" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">المحاولة أرخص. هل الجواب المقبول أرخص كمان؟</summary>
            <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>حساب افتراضي بوحدات مش أسعار حقيقية:</strong> جرّبنا نفس ثلاث المدخلات لكل خيار، بنفس معيار القبول. نحسب إجمالي تكلفة المحاولات الثلاث، بما فيها اللي ما طابقت، ونقسمه على عدد الأجوبة المقبولة.</p>
            <dl className="mt-2 grid gap-2 text-sm leading-7 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-color)] p-2"><dt className="font-bold">الخيار «أ»</dt><dd>٦ وحدات إجمالًا، وثلاثة أجوبة مقبولة. وحدتان للمحاولة بالمتوسط، ووحدتان للجواب المقبول.</dd></div>
              <div className="rounded-lg border border-[var(--border-color)] p-2"><dt className="font-bold">الخيار «ب»</dt><dd>٣ وحدات إجمالًا، وجواب مقبول واحد. وحدة للمحاولة بالمتوسط، وثلاث وحدات للجواب المقبول.</dd></div>
            </dl>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">لهذه العيّنة، متوسط تكلفة محاولة «ب» أقلّ، لكن التكلفة لكل جواب مقبول أعلى. إذا تكلفة بعض المحاولات مش معروفة، سجّل إن الإجمالي ناقص وما تعتبرها صفر. وإذا ما طابق ولا جواب، اكتب «لا توجد نتيجة مقبولة لحساب التكلفة لكل جواب». الأرقام للتدريب، وما شغّلنا موديلًا أو قسنا فاتورة.</p>
            <a href={`/learn/production/16#${AI_TASK_COST_ID}`} className={trialJumpClass}>قارن تكلفة الرد بتكلفة مهمة اكتمل حفظها</a>
            <ReturnToTrialExampleIndex id="model-trial-accepted-cost" />
          </details>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 pb-2">
            <summary id="model-trial-reply-timing" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ظهر أول نص أسرع. هل الجواب الكامل أسرع كمان؟</summary>
            <p><strong>أزمنة افتراضية:</strong> نفس مهمة الاستعارة ونفس معيار القبول؛ الجوابان المكتملان أبقيا المدة غير محدّدة. بدأنا العدّ عند إرسال الطلب في الواجهة، وسجّلنا أول نص ظهر واكتمال الجواب كل واحد لحاله.</p>
            <dl className="mt-2 grid gap-2 text-sm leading-7 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-color)] p-2"><dt className="font-bold">الخيار «أ»</dt><dd>أول نص بعد ثانية واحدة؛ الجواب الكامل بعد ٩ ثوانٍ.</dd></div>
              <div className="rounded-lg border border-[var(--border-color)] p-2"><dt className="font-bold">الخيار «ب»</dt><dd>أول نص بعد ٣ ثوانٍ؛ الجواب الكامل بعد ٥ ثوانٍ.</dd></div>
            </dl>
            <p className="mt-2">في هذه المحاولة «أ» بدأ العرض أسرع، و«ب» قدّم الجواب الكامل أسرع. إذا تطبيقك ما بيفتح المراجعة لحد ما يكتمل الرد، قارن زمن الاكتمال وشروط القبول، مش ظهور أول كلمة. إذا ظهر نص وبعدين انقطع الرد، سجّل زمن البداية وحالة «لم يكتمل»، مش اكتمالًا بزمن صفر.</p>
            <p>في تجربتك ثبّت المهمة وطريقة إظهار الرد قدر الإمكان، وسجّل أي فرق في الاتصال أو الإعدادات. هاي أزمنة واجهة افتراضية، مش قياسًا مباشرًا لأداء مزوّد أو ترتيبًا للموديلات.</p>
            <section aria-labelledby="model-trial-cached-reply" className="mt-3 border-t border-[var(--border-color)] pt-3">
              <h3 id="model-trial-cached-reply" className="font-bold">الجواب ظهر فورًا. هل تولّد من جديد؟</h3>
              <p><strong>مثال افتراضي:</strong> طلب الكاميرا نفسه أعطى جوابًا مقبولًا بالحالتين. التطبيق «أ» عرض جوابًا محفوظًا من تجربة سابقة خلال نصف ثانية، والخيار «ب» ولّد جوابًا جديدًا خلال خمس ثوانٍ. في المثال نعرف المصدر من سجلّ تجربة مرتبط بكل محاولة، مش من سرعة العرض.</p>
              <p>إذا بدك تقارن التجربة اللي عاشها الطالب، سجّل الزمن ومصدر كل جواب. إذا بدك تقارن زمن التوليد، ما تقارن جوابًا محفوظًا بتوليد جديد. قارن محاولات متماثلة فقط بعد تأكّدك من مصدرها؛ وإذا ما في دليل، اكتب «المصدر غير مؤكّد». ما في داعي تمسح بياناتك عشان تفحص الحالة. ما قسنا موديلًا أو خدمة حقيقية في المثال.</p>
            </section>
            <ReturnToTrialExampleIndex id="model-trial-reply-timing" />
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary id="model-trial-required-check" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جواب مرتب بس خالف شرطًا أساسيًا. هل نحسبه مقبولًا؟</summary>
            <p><strong>مثال افتراضي:</strong> في ملف طلبات اصطناعي، <bdi dir="ltr"><code>LOAN-41</code></bdi> طلب كاميرا، و<bdi dir="ltr"><code>LOAN-42</code></bdi> طلب حامل كاميرا. قبل التجربة اتفقنا إن ربط كل معرّف بمعدّته الصحيحة شرط إلزامي؛ جدول واضح وعناوين قصيرة تفضيلات.</p>
            <dl className="mt-2 space-y-2">
              <div><dt className="font-bold">الخيار أ</dt><dd>رجّع المعرّفين والمعدّتين بجدول واضح وعناوين قصيرة، بس بدّل المعدّتين بين الطلبين. تحقّقت تفضيلات العرض، لكن شرط ربط البيانات ما طابق؛ الجواب غير مقبول لهذه المهمة.</dd></div>
              <div><dt className="font-bold">الخيار ب</dt><dd>رجّع كل معرّف مع معدّته في نقطتين نصّيتين. طابق الشرط الإلزامي؛ سجّل إن الجدول المفضّل غاب، بدل رفض جواب صحيح على شرط ما كان إلزاميًا.</dd></div>
            </dl>
            <p>لا تجمع الشرط والتفضيلات في متوسط يخلي جواب أ يمرّ. لو الجدول ضروري لأداة بتقرأ المخرجات، اعتبره شرطًا إلزاميًا قبل الجولة الجاية وجرّب الخيارين من جديد. ما تغيّر الحكم القديم بعد ما تشوف النتائج. ما شغّلنا موديلًا في المثال.</p>
            <a href="#model-trial-blank-text" className={trialJumpClass}>ارجع للقالب واكتب شروط القبول والتفضيلات</a>
            <ReturnToTrialExampleIndex id="model-trial-required-check" />
          </details>
          <details className="mt-3 rounded-lg border border-[var(--border-color)] p-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ملف التجربة فيه بيانات طلاب حقيقية. شو نرسل للموديلين؟</summary>
            <p><strong>مثال افتراضي:</strong> بدك تشوف إذا الموديل بيميّز الطلب اللي مدّته غير محددة داخل جدول. الجدول الحقيقي فيه أسماء وبيانات تواصل مش لازمة للمهمة.</p>
            <p>لا ترفع الملف الحقيقي عشان توحّد المدخلات. جهّز ملفًا اصطناعيًا من الصفر، برقمي طلب وهميين مثل <bdi dir="ltr"><code>DEMO-01</code></bdi> و<bdi dir="ltr"><code>DEMO-02</code></bdi>، وخلي عمود المدة معروفًا في صف وفارغًا في الثاني. ما في داعي تضيف أسماء أو بيانات تواصل. أعطِ الخيارين نفس الملف الاصطناعي ونفس الطلب.</p>
            <p>سجّل إن التجربة بتقيس التمييز بين مدة معروفة ومدة غير محددة على هالملف فقط. لو أعطيت خيارًا الملف الحقيقي والآخر الاصطناعي، ما بتقارن النتيجتين على أنهما من نفس المدخل. وإذا ما عندك مادة مسموح تستخدمها للخيارين، خلّي المقارنة معلّقة بدل إرسال بيانات غير مسموح بمشاركتها.</p>
          </details>
        </div>
      </details>
      <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">هل بدنا موديل أصلًا لهالمهمة؟</summary>
        <div className="space-y-2 text-sm leading-7 text-[var(--text-muted)]">
          <p><strong>مثال افتراضي:</strong> بدنا نعرض مدة استعارة من حقل أيام معروف في طلب تجريبي. خذ نفس السجلّين الاصطناعيين لكل خيار: الأول مدّته يومان، والثاني خانة مدّته فارغة. قبل الاختبار، اتفق إن المطلوب عرض «يومان» للأول و«غير محدّدة» للثاني، من غير اختراع مدة.</p>
          <p><strong>البديل بدون موديل:</strong> اعرض قيمة الحقل إذا كانت معروفة، وإلّا اعرض «غير محدّدة». جرّب القاعدة والموديل بنفس السجلّين، ودوّن شو طابق المعيار لكل خيار. إذا القاعدة كفت للحقل المنظّم، اختَرها لهالمهمة بدل إضافة موديل لمجرّد إنه متاح.</p>
          <p><strong>حدود القرار:</strong> الملاحظة الحرة «يمكن يومين بعد الموافقة» مش قيمة معتمدة في حقل الأيام. إذا بدك تستخرج مددًا من نص حرّ، اختبرها كحالة مستقلة ولا تحفظ مدة غير مؤكّدة. ولا واحد من الخيارين شغّلناه في المثال، وما قسنا الوقت أو التكلفة.</p>
          <a href="/learn/production/16#ai-evaluation-worksheet" className="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">وثّق قرارك في قالب تقييم الحل الأبسط</a>
        </div>
      </details>
      <pre id="model-trial-blank-text" tabIndex={0} aria-label="نص قالب مقارنة الموديلات" className="my-3 max-h-80 scroll-mt-28 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" dir="auto">{trialTemplate}</pre>
      <p id="model-trial-download-help" className="mb-2 text-xs leading-6 text-[var(--text-muted)]">
        اسم الملف: <bdi dir="ltr"><code>{trialTemplateFilename}</code></bdi>. نزّل القالب الفارغ وافتحه بمحرّر نصوص للتعبئة؛ ما فيه نتائج تجارب أو بيانات محفوظة من المتصفح.
      </p>
      <div className="flex min-w-0 flex-wrap gap-2">
        <a href={trialTemplateDownload} download={trialTemplateFilename} aria-describedby="model-trial-download-help"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          تنزيل قالب المقارنة <bdi dir="ltr">Markdown</bdi>
        </a>
        <CopyTextWithFallback text={trialTemplate} kind="draft" />
        <a href="#model-trial-skip-examples" className={trialJumpClass}>ارجع قبل أمثلة المقارنة</a>
        <a href="#model-trial-reviewer-disagreement" className={trialJumpClass}>راجع مثال اختلاف الحكم بين المراجعين</a>
        <a href="#model-trial-assisted-answer" className="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف مثال التصحيح بعد تلميح</a>
      </div>
      <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الموديل طابق المعيار. هل نعتمد الميزة؟</summary>
        <p className="text-sm leading-7 text-[var(--text-muted)]"><strong>مثال افتراضي:</strong> في المقارنة، الجواب قال إن مدة الاستعارة غير محدّدة. بس في التطبيق، لسه ما جرّبنا إذا النموذج بيعبي مدة تلقائيًا لما يكون جواب الموديل ناقصًا.</p>
        <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">سجّل النتيجتين منفصلتين: «الجواب طابق المعيار»، و«سلوك نموذج التطبيق لم يُفحص». إذا كان منع حفظ مدة مخمّنة شرطًا لاعتماد الميزة، ضلّ قرار الاعتماد معلّق لحد ما تفحص المسار كاملًا.</p>
        <a href="/learn/production/16#ai-evaluation-worksheet" className="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح قالب تقييم الميزة، مش مقارنة الموديلات</a>
      </details>
    </details>
    <section aria-labelledby="model-comparison-title" className="mt-6 min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h2 id="model-comparison-title" tabIndex={-1} className="scroll-mt-28 rounded-md text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جدول المقارنة الكامل ({MODELS.length} موديلات)</h2>
      <p id="model-comparison-scope" className="mt-2 text-sm leading-7 text-[var(--text-muted)]">هذا جدول مرجعي، مش قياس مستقل ولا قائمة بالتوفّر لحسابك اليوم. قبل اختيار إصدار أو الدفع، افحص صفحته الرسمية وجرّبه على مهمّتك.</p>
      <p id="model-comparison-help" className="mb-3 mt-2 text-xs leading-6 text-[var(--text-muted)]">مرّر الجدول يمينًا أو يسارًا لقراءة الأعمدة. اسم الموديل بيضل ظاهر جنب النتائج. بالكيبورد، ركّز الجدول وحرّكه بالأسهم. الضغط على اسم الموديل بيفتح مرجع المزوّد بتبويب جديد. رابط «افتح البطاقة» بيعرض نفس القيم عموديًا في هاي الصفحة.</p>
      <a href="#model-cards-title" className="mb-2 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تخطّ الجدول واقرأ البطاقات عموديًا</a>
      <div role="region" tabIndex={0} aria-label="جدول الموديلات قابل للتمرير" aria-describedby="model-comparison-scope model-comparison-help" className="max-w-full overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      <table aria-labelledby="model-comparison-title" className="w-full min-w-[760px] text-xs leading-6">
        <thead><tr className="border-b border-[var(--border-color)] text-[var(--text-muted)]">
          <th scope="col" className={`${pinnedModelColumn} py-2`}>الموديل</th><th scope="col" className="p-2 text-right">الشركة</th><th scope="col" className="p-2 text-right">السياق</th><th scope="col" className="p-2 text-right">البرمجة</th><th scope="col" className="p-2 text-right">العربية</th><th scope="col" className="p-2 text-right">الاستدلال</th><th scope="col" className="p-2 text-right">التكلفة</th><th scope="col" className="p-2 text-right">المجاني</th>
        </tr></thead>
        <tbody>{MODELS.map((m) => (<tr key={m.slug} className="border-b border-[var(--border-color)] last:border-0">
          <th scope="row" className={`${pinnedModelColumn} py-2 font-black text-[var(--text-main)]`}>
            <a href={m.officialUrl} target="_blank" rel="noreferrer"
              className="flex min-h-[44px] w-full items-center rounded-md px-1 leading-5 text-[var(--primary)] underline decoration-[var(--border-color)] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <span className="min-w-0 [overflow-wrap:anywhere]"><bdi dir="auto">{m.modelAr}</bdi><span className="sr-only"> (مرجع المزوّد، يفتح في تبويب جديد)</span></span>
            </a>
            <span className="block font-mono text-[10px] font-normal text-[var(--text-muted)]" dir="ltr">{m.model}</span>
            {m.retired && <span className="block text-xs font-bold text-[var(--text-muted)]">إصدار قديم</span>}
            <a id={`model-row-card-${m.slug}`} href={`#model-card-heading-${m.slug}`} aria-label={`افتح بطاقة ${m.modelAr}`}
              className="inline-flex min-h-[44px] scroll-mt-28 items-center rounded px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح البطاقة</a>
          </th>
          <td className="p-2 text-[var(--text-muted)]" dir="ltr">{m.vendor}</td>
          <td className="p-2 text-[var(--text-muted)]">{m.contextAr}</td>
          <td className="p-2"><span className={`rounded-full px-2 py-1 font-bold ${scoreClass(m.coding, m.retired)}`}>{m.coding}</span></td>
          <td className="p-2"><span className={`rounded-full px-2 py-1 font-bold ${scoreClass(m.arabic, m.retired)}`}>{m.arabic}</span></td>
          <td className="p-2"><span className={`rounded-full px-2 py-1 font-bold ${scoreClass(m.reasoning, m.retired)}`}>{m.reasoning}</span></td>
          <td className="p-2 text-[var(--text-muted)]">{m.costAr}</td>
          <td className="p-2 text-[var(--text-muted)]">{m.freeAccessAr}</td>
        </tr>))}</tbody>
      </table>
      </div>
      <a href="#model-trial-template" className="mt-3 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لقالب تجربة موديلين على مهمّتك</a>
    </section>
    <section aria-labelledby="model-cards-title" className="mt-6 min-w-0">
      <h2 id="model-cards-title" tabIndex={-1} className="scroll-mt-28 rounded-md text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">بطاقات الموديلات</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">في كل بطاقة نفس القيم المرجعية اللي بالجدول. افتح التفاصيل لقراءة الحقول عموديًا. القيم مش قياس جديد ولا تأكيد إن الإصدار أو السعر متاح لحسابك.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {MODELS.map(m => <article key={m.slug} aria-labelledby={`model-card-${m.slug}`} className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <h3 id={`model-card-heading-${m.slug}`} tabIndex={-1} className="scroll-mt-28 rounded font-black text-[var(--text-main)] [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <bdi id={`model-card-${m.slug}`} dir="auto">{m.modelAr}</bdi>
            <span className="mt-1 block text-xs font-normal text-[var(--text-muted)]"><bdi dir="ltr" className="font-mono">{m.model}</bdi></span>
          </h3>
          {m.retired && <p className="mt-1 text-xs font-bold text-[var(--text-muted)]">إصدار قديم</p>}
          <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]"><strong className="text-emerald-700 dark:text-emerald-300">الأنسب لـ:</strong> {m.bestForAr}</p>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
            <summary aria-labelledby={`model-fields-${m.slug} model-card-${m.slug}`} className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <span id={`model-fields-${m.slug}`}>تفاصيل الجدول:</span>
            </summary>
            <dl className="space-y-2 border-t border-[var(--border-color)] py-3 text-sm leading-6 text-[var(--text-muted)]">
              {[
                ['الشركة', <bdi dir="ltr" key="vendor">{m.vendor}</bdi>],
                ['السياق', m.contextAr],
                ['البرمجة', m.coding],
                ['العربية', m.arabic],
                ['الاستدلال', m.reasoning],
                ['التكلفة', m.costAr],
                ['المجاني', m.freeAccessAr],
              ].map(([label, value]) => <div key={String(label)} className="min-w-0 [overflow-wrap:anywhere]">
                <dt className="font-bold text-[var(--text-main)]">{label}</dt>
                <dd>{value}</dd>
              </div>)}
            </dl>
          </details>
          <a href={m.officialUrl} target="_blank" rel="noreferrer" aria-label={`مرجع المزوّد: ${m.modelAr} (يفتح في تبويب جديد)`}
            className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مرجع المزوّد <span aria-hidden="true" className="ms-1">↗</span></a>
          <a href={`#model-row-card-${m.slug}`} aria-label={`ارجع لصف ${m.modelAr} بالجدول`}
            className="ms-2 mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس الصف</a>
        </article>)}
      </div>
      <a href="#model-comparison-title" className="mt-3 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لجدول المقارنة بين الموديلات</a>
    </section>
    <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100"><strong>منهجية وحدود:</strong> أوصاف المقارنة الأصلية تقديرية وليست نتائج قياس مستقلة. تحديث حالة بعض الإصدارات لا يعني إعادة فحص كل الأسعار والحصص؛ راجع رابط المزود قبل الدفع. <a className="underline" href="https://ollama.com/privacy">يوضّح Ollama الفرق بين التشغيل المحلي والخدمة السحابية</a>؛ راجع أيضًا إعدادات الوكيل نفسه، ولا ترفع أسرارًا أو مفاتيح API لأي خدمة.</section>
  </div></div>);
}
