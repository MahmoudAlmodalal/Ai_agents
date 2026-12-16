import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { DEMO_CASE_STUDY_ID, DEMO_EXAMPLES_ID, QA_STUB_EXAMPLE_ID } from '@/src/lib/productionAnchors';
import { DEMO_TIME_RANGES } from '@/src/lib/demoTiming';
import { DemoRehearsalTimer } from './DemoRehearsalTimer';
import Link from 'next/link';
import { productionLessonPath } from '@/src/data/productionTrack';
import styles from './production.module.css';

const demoSteps = [
  {
    time: DEMO_TIME_RANGES[0],
    title: 'احكِ المشكلة',
    script: 'طالب الجامعة بيتابع مواعيد واجباته من أكثر من مكان. التطبيق بيجمعها في قائمة واحدة.',
  },
  {
    time: DEMO_TIME_RANGES[1],
    title: 'اعرض رحلة واحدة',
    script: 'أضف واجب برمجة بموعد تجريبي. خلّي الجمهور يشوفه يظهر بالقائمة من غير تحديث الصفحة، وبعدين جرّب اسمًا فارغًا وبيّن رسالة التحقق.',
  },
  {
    time: DEMO_TIME_RANGES[2],
    title: 'اربط القرار بدليل',
    script: 'اشرح ليش خليت اقتراح الـ AI اختياريًا. افتح نتيجة اختبار نفّذته فعليًا، أو قل بوضوح شو لسه ما تحقّقت منه.',
  },
  {
    time: DEMO_TIME_RANGES[3],
    title: 'اذكر الحدود والخطوة الجاية',
    script: 'سمِّ ميزة ما نفّذتها، مثل الإشعارات. اذكر دورك ودور المساعد، واختم بتجربة واحدة ممكن تعملها بعد العرض.',
  },
] as const;

const demoCases = [
  ['demo-older-recording', 'تسجيل من نسخة أقدم'],
  ['demo-edited-evidence', 'فيديو مقصوص'],
  ['demo-mocked-service', 'عرض ببيانات اصطناعية أو ردّ تمثيلي'],
  ['demo-match-run', 'مطابقة الدليل مع محاولة العرض'],
  ['demo-timing-comparison', 'مقارنة زمن العمل اليدوي وبمساعدة الوكيل'],
  ['demo-sharing-check', 'أمان مشاركة التسجيل'],
  ['demo-follow-up-experiment', 'ملاحظة من الجمهور'],
  ['demo-assisted-first-use', 'عرض بمساعدة واستخدام أول مرة'],
  ['demo-without-audio', 'عرض مفهوم بدون صوت'],
] as const;

export function ThreeMinuteDemo() {
  return (
    <section className={styles.workedTrace} aria-labelledby="three-minute-demo">
      <p className={styles.eyebrow}>نموذج عرض · مشروع الواجبات الافتراضي</p>
      <h2 id="three-minute-demo" tabIndex={-1} className={styles.jumpTarget}>اعرض مشروعك في ثلاث دقائق</h2>
      <p>استخدم هذا التقسيم لتجهيز عرضك. بدّل أمثلة الواجبات بنتائج من مشروعك، ولا تعرض نتيجة المثال كأنها نتيجة اختبار حقيقي.</p>
      <ol className={styles.demoTimeline}>
        {demoSteps.map(step => <li key={step.time}>
          <bdi dir="ltr">{step.time}</bdi>
          <div><h3>{step.title}</h3><p>{step.script}</p></div>
        </li>)}
      </ol>
      <DemoRehearsalTimer phases={demoSteps} />
      <div className={styles.traceTakeaways}>
        <p><strong>إذا العرض الحي تعطّل:</strong> اعرض تسجيلًا محفوظًا أو لقطات من تجربة نفّذتها مسبقًا وقل إنها مسجّلة. إذا ما عندك دليل، وضّح شو تعطّل وإيش تحتاج تفحص لاحقًا.</p>
        <p><strong>رتّب ملف الإنجاز:</strong> في <code dir="ltr">case-study.md</code> اكتب المشكلة، الرحلة، قرارك، الدليل، وحدود المشروع. ارجع إلى <Link href={productionLessonPath(15)}>تمرين اختيار نوع الاختبار</Link> لو بدك تختار دليل أقوى، أو <Link href="/learn/production#portfolio-evidence">افتح قالب أدلة ملف الإنجاز</Link> لترتّب أدلة المحاضرات.</p>
      </div>
      {demoCases.map(([id]) => <OpenDetailsFragment key={id} prefix={id} />)}
      <nav className={styles.lessonContents} aria-labelledby={DEMO_EXAMPLES_ID}>
        <h3 id={DEMO_EXAMPLES_ID} tabIndex={-1} className={styles.jumpTarget}>أمثلة قرارات العرض</h3>
        <ul>{demoCases.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
      </nav>
      <details className={styles.releaseAnswer}>
        <summary id="demo-older-recording" className={styles.jumpTarget}>لو التسجيل من نسخة أقدم، شو أحكي للجمهور؟</summary>
        <p><strong>حالة افتراضية:</strong> بالعرض الحي للنسخة <code dir="ltr">B</code> ضغطت «حفظ»، بس الاتصال انقطع قبل ما يظهر تأكيد. معك تسجيل سابق من النسخة <code dir="ltr">A</code> بيبيّن واجبًا ظهر بالقائمة.</p>
        <dl className={styles.concepts}>
          <div><dt>شو تورجي؟</dt><dd>إذا التسجيل مسموح للمشاركة، اعرضه وقل: «هذا تسجيل من النسخة A. بيبيّن إن الواجب ظهر بالقائمة على A».</dd></div>
          <div><dt>شو ما تدّعي؟</dt><dd>التسجيل ما بيثبت إن الحفظ تم على B. وانقطاع الاتصال لحاله ما بيثبت إنه فشل. نتيجة الحفظ على النسخة الحالية غير مؤكدة.</dd></div>
          <div><dt>شو توثّق بعد العرض؟</dt><dd>سجّل شو ظهر مباشرة على B، وشو عرضت من تسجيل A، وافصل دليل النسخة السابقة عن فحص B اللي لازم تعيده.</dd></div>
        </dl>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-edited-evidence" className={styles.jumpTarget}>قصّيت جزء من التسجيل. شو بيضل دليل؟</summary>
        <p><strong>مثال افتراضي:</strong> بالمقطع الأول ضغطت «حفظ». بعد قصّة بالمونتاج، بتظهر قائمة فيها واجب بنفس العنوان، من دون رسالة التأكيد أو معرّف يربطه بمحاولة الحفظ.</p>
        <dl className={styles.concepts}>
          <div><dt>شو بيبين المقطع؟</dt><dd>بيبين الضغطة وبيبين واجبًا بنفس العنوان. ما بيأكد إن هالضغطة أنشأت الواجب، ولا قديش أخذ ظهوره. ممكن السجل كان موجود قبل.</dd></div>
          <div><dt>كيف تعرضه بأمانة؟</dt><dd>سمّه «تسجيل مختصر» واذكر شو انقصّ. إذا الدليل المطلوب هو نجاح الحفظ، اعرض تسجيلًا واضحًا من نفس النسخة ببيانات اصطناعية، أو دليلًا مسموحًا يربط معرّف السجل الجديد بالمحاولة ويبيّن قراءته بعد الحفظ.</dd></div>
          <div><dt>إذا الدليل مش متاح</dt><dd>قل «عرضت الواجهة؛ الحفظ غير مؤكّد من هالمقطع». وسجّل الجزء المحذوف والدليل اللي رح تحتاجه. لا تحسب زمن الاستجابة من فيديو فيه قصّ.</dd></div>
        </dl>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التسجيل المختصر</a>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-mocked-service" className={styles.jumpTarget}>الواجب ظهر بالديمو. شو كان متّصلًا فعلًا؟</summary>
        <p><strong>مثال افتراضي:</strong> في العرضين الطالب بيدخل «واجب برمجة تجريبي» وبيشوفه بالقائمة. المدخلات اصطناعية بالعرضين؛ اللي اختلف هو مصدر الرد.</p>
        <dl className={styles.concepts}>
          <div><dt>ردّ تمثيلي بدل الخدمة</dt><dd>قل للجمهور: «هاي معاينة للواجهة. الردّ الجاهز خلّاها تعرض الواجب، وما جرّبنا الحفظ بالخادم هون». لا تسجّل إن البيانات انكتبت أو إن حدا يقدر يسترجعها بجلسة جديدة.</dd></div>
          <div><dt>خدمة وقاعدة اختبار متّصلتان</dt><dd>إذا عرضت الواجب الجديد، وبعدها قرأت السجل نفسه بمعرّفه من قاعدة الاختبار المعزولة، تقدر تقول إنك تحقّقت من حفظه في هاي البيئة. البيانات الاصطناعية ما بتجعل الخدمة تمثيلية، والنتيجة ما بتثبت نشرًا أو حفظًا على الإنتاج.</dd></div>
          <div><dt>كيف تكتبه؟</dt><dd>اذكر تحت الرحلة شو كان متّصلًا وشو استبدلته، واربط وصف النتيجة بالقراءة اللي عملتها فعليًا. إذا ما قرأت السجل أو ما قدرت تتحقّق من المسار، اكتب شو بقي غير متحقّق منه.</dd></div>
        </dl>
        <p>هاي طريقتان لوصف عرض افتراضي، مش نتائج تشغيل حقيقية.</p>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق الأجزاء المتّصلة</a>
        <a href={`${productionLessonPath(15)}#${QA_STUB_EXAMPLE_ID}`} className={`${styles.secondary} mt-2`}>راجع مثال فحص الردّ التمثيلي</a>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-match-run" className={styles.jumpTarget}>اسم الواجب نفسه في الفيديو والتقرير. هل التقرير دليل على نفس الحفظ؟</summary>
        <p><strong>مثال افتراضي:</strong> عرضت واجبًا بعنوان «تمرين الشبكات» وظهر في القائمة. معرّف السجل التجريبي في العرض <bdi dir="ltr"><code>DEMO-17</code></bdi>، لكن تقرير القراءة المفتوح بجانبه يخصّ واجبًا بالعنوان نفسه ومعرّفه <bdi dir="ltr"><code>DEMO-11</code></bdi>. التقرير والعرض من نفس الإصدار، بس مش من نفس المحاولة.</p>
        <dl className={styles.concepts}>
          <div><dt>احكِ شو شفت</dt><dd>«ظهر الواجب في القائمة في العرض. الدليل المرفق يخصّ سجلًا ثانيًا، فحفظ هذا الواجب في قاعدة الاختبار لسه غير مؤكّد».</dd></div>
          <div><dt>اربط الدليل بمحاولة واحدة</dt><dd>من نفس إصدار وبيئة العرض، اقرأ السجل اللي رجع معرّفه من هذه المحاولة وتحقّق من الحقول المطلوبة. استخدم معرّفًا اصطناعيًا أو رابط تحقق مسموح بمشاركته. العنوان المتطابق أو قرب الوقت لحالهم مش دليل كافٍ.</dd></div>
          <div><dt>إذا الدليل المناسب مش متاح</dt><dd>اعرض نتيجة الواجهة ضمن حدودها. خَلّي فحص التخزين لهذه المحاولة «لم يُتحقّق منه»؛ اختلاف المعرّف مش دليل إن الحفظ فشل.</dd></div>
        </dl>
        <p>هاي حالة تدريب، مش فحص تشغيل أو تخزين منفّذ.</p>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب ربط الدليل بمحاولة العرض</a>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-timing-comparison" className={styles.jumpTarget}>اليدوي ٤٥ ثانية وبمساعدة الوكيل ١٥. هل وفّرنا ٣٠؟</summary>
        <p><strong>مثال افتراضي:</strong> سجلت ٤٥ ثانية من فتح نص الواجب إلى التحقّق من حفظه يدويًا. وسجلت ١٥ ثانية بالمسار الثاني، بس بدأت الساعة بعد ما الوكيل جهّز المسودة. المساران ما انقاسا من نفس نقطة البداية.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ممكن تحكي؟</dt><dd>«قسنا رحلتين بنقطتي بداية مختلفتين». ما بنقدر نحكي إن الوكيل وفّر ٣٠ ثانية؛ وقت إعداد المسودة مش محسوب في الرقم الثاني.</dd></div>
          <div><dt>كيف تعيد المقارنة؟</dt><dd>ابدأ المسارين من نفس نص الواجب التجريبي، وانهِ القياس لما تتحقّق من حفظ سجل صحيح بنفس شروط القبول. احسب انتظار المسودة ومراجعتها وتصحيحها وأي إعادة محاولة. سجّل المحاولات اللي ما وصلت للنتيجة بدل حذفها من التقرير.</dd></div>
          <div><dt>شو تكتب في العرض؟</dt><dd>اذكر نطاق القياس وعدد المحاولات وشروطها. نتيجة محاولة واحدة تخص المثال، وما بتثبت توفير الوقت لكل المستخدمين. إذا لسه ما قست المسارين بنفس الشروط، اكتب «فرق الزمن غير متحقّق».</dd></div>
        </dl>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق مقارنة الزمن</a>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <p><strong>قبل المشاركة:</strong> بالمثال الافتراضي، اسم الواجب تجريبي، بس تسجيل الشاشة بيبيّن بريد طالب حقيقي في قائمة الحساب. كمان رابط نتيجة الاختبار بيفتح بحسابك فقط. أي دليل فيك تشاركه؟</p>
      <details className={styles.releaseAnswer}>
        <summary id="demo-sharing-check" className={styles.jumpTarget}>جاهز تشارك التسجيل؟ جرّب قرارًا قبل النشر</summary>
        <dl className={styles.concepts}>
          <div><dt>التسجيل</dt><dd>لا تشارك هذا التسجيل. أعد التصوير في بيئة تجريبية بحساب وبيانات اصطناعية. راجع الشاشة من البداية للنهاية، بما فيها الإشعارات والروابط المفتوحة.</dd></div>
          <div><dt>نتيجة الاختبار</dt><dd>لا تفتح المستودع أو سجل التشغيل الأصلي للجميع. شارك ملخصًا مسموحًا يذكر ما اختبرته والنسخة والنتيجة دون نسخ بيانات خاصة، أو اذكر أن الدليل غير متاح للمراجعة الخارجية.</dd></div>
          <div><dt>الفحص قبل المشاركة</dt><dd>جرّب النسخة المخصّصة للعرض من حساب بصلاحيات المشاهد. إذا الرابط مطلوب للجمهور وما قدر يفتحه، لا تعتبره دليلًا متاحًا.</dd></div>
        </dl>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-follow-up-experiment" className={styles.jumpTarget}>كيف تحوّل ملاحظة من العرض لتجربة صغيرة؟</summary>
        <p><strong>مثال افتراضي:</strong> بعد الديمو، طالب سأل: «لما أضغط حفظ، الواجب بيروح للدكتور؟». التطبيق بيضيفه لقائمة الطالب الخاصة فقط.</p>
        <dl className={styles.concepts}>
          <div><dt>الملاحظة، مش السبب</dt><dd>الطالب ما عرف وين بيروح الواجب. ممكن اسم الزر مبهم، بس ملاحظة واحدة ما بتثبت السبب ولا بتطلب ميزة إرسال.</dd></div>
          <div><dt>تغيير واحد للتجربة</dt><dd>جرّب نص «احفظ بقائمتي» بدل «حفظ»، بدون تغيير طريقة الحفظ أو إضافة إرسال. استخدم واجبًا وحسابًا تجريبيين.</dd></div>
          <div><dt>شو تقيس؟</dt><dd>قبل الضغط اسأل المتعلّم «وين بتتوقّع تلاقي الواجب؟» من غير تلميح. بعد الضغط، شوف إذا قدر يلاقيه في قائمته بدون مساعدة. سجّل المتوقع والملاحظ، ولا تقل إن النص الجديد أفضل إذا لسه ما جرّبته.</dd></div>
        </dl>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-assisted-first-use" className={styles.jumpTarget}>طالب حفظ الواجب بعد تلميح، وبعدين أعادها لحاله. شو ثبت؟</summary>
        <p><strong>مثال افتراضي:</strong> أول مرة طالب جرّب التطبيق، كتب واجبًا اصطناعيًا وتوقّف عند اختيار مكان الحفظ. قلت له «اختَر قائمتي»، فكمّل ولقى الواجب. لما أعاد المهمة بحساب تجربة ثاني في نفس الجلسة، لقى المسار من غير تلميح جديد.</p>
        <dl className={styles.concepts}>
          <div><dt>شو بتقدر تقول في العرض؟</dt><dd>«طالب واحد كمّل أول محاولة بعد تلميح، وكمل الإعادة دون تلميح جديد». سجّل وين توقّف وشو قلت له؛ هاي ملاحظة عن التجربة، مش تشخيص لسبب التوقّف.</dd></div>
          <div><dt>شو ما بتقول؟</dt><dd>الإعادة كانت مع نفس الطالب بعد ما تعلّم المسار. حساب جديد مش طالب جديد. ما بتحسبها تجربة استخدام أولى بلا مساعدة، وما بتقول إن كل الطلاب رح يلاقوا مكان الحفظ من حالهم.</dd></div>
          <div><dt>شو تفحص بعدين؟</dt><dd>على نفس إصدار الاختبار، أعطِ متطوّعًا جديدًا الهدف بدون شرح الخطوات: «احفظ واجبًا تجريبيًا واعثر عليه». حدّد مسبقًا متى تعتبره اكتمل، وسجّل المحاولة والتلميح إذا احتاجه، بدون بيانات شخصية. الفحص التالي لم يُنفّذ في هذا المثال.</dd></div>
        </dl>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق المساعدة أثناء العرض</a>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-without-audio" className={styles.jumpTarget}>لو المشاهد سكّر الصوت، رح يفهم شو صار بالديمو؟</summary>
        <p><strong>مثال افتراضي:</strong> بالفيديو، بتضغط «حفظ» وبيظهر واجب جديد. بالصوت وحده شرحت إنك استخدمت بيانات اصطناعية وإنك تحقّقت من ظهور الواجب بالقائمة فقط، مش من حفظه في قاعدة البيانات.</p>
        <dl className={styles.concepts}>
          <div><dt>أضف نصًا متزامنًا</dt><dd>اكتب الكلام والحدود المهمة كنص متزامن مع التسجيل. راجع التسميات الآلية بنفسك؛ خطأ صغير مثل سقوط كلمة «ما» من «ما فحصنا قاعدة البيانات» بيقلب المعنى.</dd></div>
          <div><dt>اعطِ بديلًا نصيًا بجانب الفيديو</dt><dd>صف الإجراء والنتيجة المرئية، مش الكلام بس. مثال: «ضغطت حفظ لواجب تجريبي؛ ظهر الواجب في القائمة دون تحديث. الحفظ في قاعدة البيانات لم يُفحص». إذا ما ظهر شيء في التسجيل، اذكره كغير معروض بدل وصفه كملاحظة.</dd></div>
          <div><dt>جرّب النسخة النهائية عند كتم الصوت</dt><dd>افتح التسجيل بحساب مسموح له بالمشاهدة ومن شاشة صغيرة. تأكّد إن النص ما بغطّي زر الحفظ أو رسالة التأكيد، وإن القارئ يقدر يوصل للبديل المكتوب بدون تشغيل الفيديو. هذا فحص لوضوح العرض، مش إعادة لاختبار الحفظ.</dd></div>
        </dl>
        <p>المثال للتدريب؛ فحص التسجيل الفعلي لسه «لم يُنفّذ» لحد ما تجرّب نسختك.</p>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب العرض وسجّل رابط البديل النصي</a>
        <a href={`#${DEMO_EXAMPLES_ID}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة العرض</a>
      </details>
    </section>
  );
}
