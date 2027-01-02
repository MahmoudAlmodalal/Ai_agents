import { PRODUCTION_HANDOFF_LAB_ID } from '@/src/data/productionSupplement';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { DEMO_CASE_STUDY_ID, DEMO_FIRST_CARD_ID, DEMO_BLANK_ID, DEMO_EXAMPLES_ID, DEMO_REPLACED_EVIDENCE_ID, DEMO_FINAL_PAGE_NUMBER_ID, DEMO_STATUS_WITHOUT_COLOR_ID, QA_STUB_EXAMPLE_ID, RELEASE_FLAG_EXAMPLE_ID } from '@/src/lib/productionAnchors';
import { DEMO_TIME_RANGES } from '@/src/lib/demoTiming';
import { DemoRehearsalTimer } from './DemoRehearsalTimer';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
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

const demoCaseGroups: ReadonlyArray<{ id: string; title: string; cases: ReadonlyArray<readonly [string, string]> }> = [
  { id: 'live', title: 'إذا تعثّر العرض أو احتاج مساعدة', cases: [
    ['demo-older-recording', 'تسجيل من نسخة أقدم'],
    ['demo-planned-not-shown', 'مسار مخطّط وما انعرض'],
    ['demo-manual-fallback', 'عرض المسار اليدوي بدل اقتراح الذكاء'],
    ['demo-assisted-first-use', 'عرض بمساعدة واستخدام أول مرة'],
  ] },
  { id: 'proof', title: 'إذا بدك تحدّد شو بيثبت الدليل', cases: [
    ['demo-edited-evidence', 'فيديو مقصوص'],
    ['demo-mocked-service', 'عرض ببيانات اصطناعية أو ردّ تمثيلي'],
    ['demo-same-browser-reload', 'بقاء السجل بعد تحديث نفس المتصفح'],
    ['demo-match-run', 'مطابقة دليل الحفظ: إنشاء جديد أم إعادة نتيجة سابقة؟'],
    ['demo-pin-evidence', 'وين بالملف دليل الجملة؟'],
    ['demo-timing-comparison', 'مقارنة زمن العمل اليدوي وبمساعدة الوكيل'],
    ['demo-attempts-not-users', 'عدد المحاولات مش عدد المستخدمين'],
  ] },
  { id: 'audience', title: 'إذا بدك تتأكد شو وصل للجمهور', cases: [
    ['demo-viewer-scope', 'الفرق بين شاشة المقدّم وشاشة المشاهد'],
    ['demo-sharing-check', 'أمان مشاركة التسجيل'],
    ['demo-without-audio', 'عرض مفهوم بدون صوت'],
    ['demo-follow-up-experiment', 'ملاحظة من الجمهور'],
  ] },
] as const;

const demoIndexLinkId = (caseId: string) => `demo-index-link-${caseId}`;

function DemoExampleReturn({ caseId }: { caseId: string }) {
  const indexEntryId = demoIndexLinkId(caseId);
  return <a href={`#${indexEntryId}`} aria-describedby={indexEntryId} className={`${styles.secondary} mt-2`}>ارجع لنفس المثال في فهرس العرض</a>;
}

export function ThreeMinuteDemo() {
  return (
    <ProductionReadingScope kind="demo">
      <p className={styles.eyebrow}>نموذج عرض · مشروع الواجبات الافتراضي</p>
      <h2 id="three-minute-demo" tabIndex={-1} className={styles.jumpTarget}>اعرض مشروعك في ثلاث دقائق</h2>
      <p>استخدم هذا التقسيم لتجهيز عرضك. بدّل أمثلة الواجبات بنتائج من مشروعك، ولا تعرض نتيجة المثال كأنها نتيجة اختبار حقيقي.</p>
      <ProductionReferenceStatus />
      <ol className={styles.demoTimeline}>
        {demoSteps.map(step => <li key={step.time}>
          <bdi dir="ltr">{step.time}</bdi>
          <div><h3>{step.title}</h3><p>{step.script}</p></div>
        </li>)}
      </ol>
      <DemoRehearsalTimer phases={demoSteps} />
      <div className={styles.traceTakeaways}>
        <p><strong>إذا العرض الحي تعطّل:</strong> اعرض تسجيلًا محفوظًا أو لقطات من تجربة نفّذتها مسبقًا وقل إنها مسجّلة. إذا ما عندك دليل، وضّح شو تعطّل وإيش تحتاج تفحص لاحقًا.</p>
        <p><strong>رتّب ملف الإنجاز:</strong> في <code dir="ltr">case-study.md</code> اكتب المشكلة، الرحلة، قرارك، الدليل، وحدود المشروع. تمرين الاختبار بيساعدك تختار الدليل المناسب، وقالب ملف الإنجاز بيساعدك ترتّب روابطه.</p>
        <div className={styles.actions}>
          <ProductionReference referenceKey="test-level" href={`${productionLessonPath(15)}#test-level-title`} className={styles.secondary}>تمرين اختيار نوع الاختبار</ProductionReference>
          <ProductionReference referenceKey="portfolio" href="/learn/production#portfolio-evidence" className={styles.secondary}>افتح قالب أدلة ملف الإنجاز</ProductionReference>
          <a href={`#${DEMO_FIRST_CARD_ID}`} className={`${styles.secondary} no-print`}>شوف كيف تكتب أول ملخّص عرض</a>
          <a href={`#${DEMO_BLANK_ID}`} className={`${styles.secondary} no-print`}>تخطّ الأمثلة وافتح قالب العرض الفارغ</a>
        </div>
      </div>
      {demoCaseGroups.map(group => group.cases.map(([id]) => <OpenDetailsFragment key={id} prefix={id} openBeforeNavigation />))}
      <nav className={styles.lessonContents} aria-labelledby={DEMO_EXAMPLES_ID}>
        <h3 id={DEMO_EXAMPLES_ID} tabIndex={-1} className={styles.jumpTarget}>أمثلة قرارات العرض</h3>
        <div className="grid w-full min-w-0 gap-3">
          {demoCaseGroups.map(({ id, title, cases }) => (
            <section key={id} aria-labelledby={`demo-example-group-${id}`} className="min-w-0 border-t border-[var(--border-color)] pt-2">
              <h4 id={`demo-example-group-${id}`} className="mb-1 text-sm font-bold">{title}</h4>
              <ul>{cases.map(([target, label]) => <li key={target}><a id={demoIndexLinkId(target)} className={styles.jumpTarget} href={`#${target}`}>{label}</a></li>)}</ul>
            </section>
          ))}
        </div>
      </nav>
      <details className={styles.releaseAnswer}>
        <summary id="demo-older-recording" className={styles.jumpTarget}>لو التسجيل من نسخة أقدم، شو أحكي للجمهور؟</summary>
        <p><strong>حالة افتراضية:</strong> بالعرض الحي للنسخة <code dir="ltr">B</code> ضغطت «حفظ»، بس الاتصال انقطع قبل ما يظهر تأكيد. معك تسجيل سابق من النسخة <code dir="ltr">A</code> بيبيّن واجبًا ظهر بالقائمة.</p>
        <dl className={styles.concepts}>
          <div><dt>شو تورجي؟</dt><dd>إذا التسجيل مسموح للمشاركة، اعرضه وقل: «هذا تسجيل من النسخة A. بيبيّن إن الواجب ظهر بالقائمة على A».</dd></div>
          <div><dt>شو ما تدّعي؟</dt><dd>التسجيل ما بيثبت إن الحفظ تم على B. وانقطاع الاتصال لحاله ما بيثبت إنه فشل. نتيجة الحفظ على النسخة الحالية غير مؤكدة.</dd></div>
          <div><dt>شو توثّق بعد العرض؟</dt><dd>سجّل شو ظهر مباشرة على B، وشو عرضت من تسجيل A، وافصل دليل النسخة السابقة عن نتيجة المحاولة الحية. بعد رجوع الاتصال، ابحث عن نتيجة نفس المحاولة بقراءة مصرّح بها قبل أي إعادة إرسال.</dd></div>
        </dl>
        <p><strong>ولو التسجيل من نفس الإصدار؟</strong> قل: «العرض المباشر وقف قبل تأكيد الحفظ. رح أوريكم تسجيلًا سابقًا من نفس الإصدار». نفس رقم الإصدار ما بيخلّي التسجيل دليلًا على المحاولة اللي وقفَت قدّام الجمهور.</p>
        <DemoExampleReturn caseId="demo-older-recording" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-planned-not-shown" className={styles.jumpTarget}>خلص وقت العرض قبل حالة الخطأ. شو بنكتب في ملف الإنجاز؟</summary>
        <p><strong>مثال افتراضي:</strong> الخطة كانت تعرض حفظ واجب صالح، وبعدها رفض واجب بلا عنوان. الجمهور شاف الواجب الصالح يظهر بالقائمة. خلص الوقت قبل تجربة العنوان الفارغ. الفريق عنده تقرير اختبار سابق لنفس النسخة، لكن ما فتح التقرير أثناء العرض.</p>
        <dl className={styles.concepts}>
          <div><dt>شو انعرض فعلًا؟</dt><dd>اعرض في الملخّص ما شافه الجمهور: حفظ الواجب الصالح وظهوره بالقائمة. اكتب عن رفض العنوان الفارغ «مخطّط، لم يُعرض». غيابه عن العرض مش دليل إنه فشل أو إنه ما اتفحص من قبل.</dd></div>
          <div><dt>كيف توثّق الاختبار السابق؟</dt><dd>إذا التقرير بيوثّق نفس النسخة وحالة الرفض، اربطه كدليل منفصل عن العرض مع رقم الحالة والنتيجة الفعلية. لا تقول إن الجمهور شاف الرفض أو راجع التقرير. إذا ما قدرت تتأكد من مطابقة النسخة أو الحالة، اذكر هالحدّ.</dd></div>
          <div><dt>شو تكمل بعد العرض؟</dt><dd>سجّل السبب «انتهى وقت العرض». إذا بدك تعرض حالة الرفض لاحقًا، اعمل تجربة مستقلة ببيانات اصطناعية وسمّها متابعة، مش جزءًا من العرض الأصلي. المثال تعليمي، مش تقرير عرض منفّذ.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="demo-unchecked-audience-question">
          <h3 id="demo-unchecked-audience-question">الجمهور سأل عن حالة ما جرّبناها أصلًا. شو نحكي؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الجمهور شاف رسالة «انحفظ الواجب». أحد المشاهدين سأل: «قارئ الشاشة بيعلن التأكيد؟». الفريق ما جرّب قارئ شاشة على النسخة المعروضة.</p>
          <p><strong>رد مناسب:</strong> «شفنا رسالة التأكيد على الشاشة. إعلانها بقارئ الشاشة لسه ما فحصناه». وضوح الرسالة بصريًا ما يثبت إن الإعلان وصل، وغياب الفحص مش دليل إن الإعلان فشل. لا تعِد نفس العرض البصري وتسمّيه فحصًا لقارئ الشاشة.</p>
          <p>سجّل السؤال بدون اسم المشاهد. كمتابعة، جرّب حفظ واجب اصطناعي بقارئ شاشة في بيئة الاختبار، ودوّن النسخة والقارئ والمتصفح ونص الإعلان الفعلي أو غيابه. اربط النتيجة كمحاولة منفصلة بعد العرض؛ ما انعمل هذا الفحص في المثال.</p>
        </section>
        <a href="#demo-viewer-scope" className={`${styles.secondary} mt-2`}>افتح مثال شاشة المشاهد</a>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق ما لم يُعرض</a>
        <a href={`#${DEMO_FIRST_CARD_ID}`} className={`${styles.secondary} no-print mt-2`}>راجع الملخّص بعد انتهاء وقت العرض</a>
        <DemoExampleReturn caseId="demo-planned-not-shown" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-manual-fallback" className={styles.jumpTarget}>اقتراح الذكاء ما ظهر، فكمّلنا يدوي. شو بنحكي للجمهور؟</summary>
        <p><strong>مثال افتراضي:</strong> في عرض تطبيق الواجبات، المقدّم كتب ملاحظة اصطناعية وطلب اقتراح عنوان. انتهت مهلة العرض من غير ما يطلع اقتراح. قال للجمهور إنه رح يكمل يدوي، وكتب العنوان بنفسه وضغط «حفظ». ظهر الواجب بالقائمة في نفس الجلسة.</p>
        <dl className={styles.concepts}>
          <div><dt>احكِ شو انعرض فعلًا</dt><dd>«الاقتراح ما ظهر خلال مهلة العرض، فكتبنا العنوان يدويًا. شفنا الواجب يظهر بالقائمة». لا تحكي إن الذكاء استخرج العنوان أو وفّر وقتًا؛ ما ظهر اقتراح نقيمه.</dd></div>
          <div><dt>افصل المسارين في الملف</dt><dd>سجّل إن المسار اليدوي انعرض وإن ظهور الصف تأكّد في المثال. ما عرفنا سبب غياب الاقتراح، وجودته لم تُفحص. بقاء الواجب بعد إعادة التحميل لم يُفحص أيضًا؛ ظهور الصف مش إثبات للحفظ بالخادم.</dd></div>
          <div><dt>كيف تكمّل بعد العرض؟</dt><dd>إذا ميزة الاقتراح شرط للمشروع، جرّبها بحالة اصطناعية منفصلة على نسخة محدّدة، وسجّل المهلة والرد إن وصل. لا تنقل نتيجة المتابعة كأنها ظهرت قدّام الجمهور في العرض الأصلي.</dd></div>
        </dl>
        <p>هاي حالة تعليمية؛ ما شغّلنا نموذجًا أو نفّذنا عرضًا حيًا.</p>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق المسار اليدوي في العرض</a>
        <ProductionReference referenceKey="missing-output" href="/learn/production/16#draft-case-missing-output" className={`${styles.secondary} mt-2`}>راجع كيف تسجّل محاولة بلا اقتراح</ProductionReference>
        <DemoExampleReturn caseId="demo-manual-fallback" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-viewer-scope" className={styles.jumpTarget}>المقدّم شاف التأكيد، بس شاشة المشاهد وقفت قبلها</summary>
          <p><strong>مثال افتراضي مستقل:</strong> الواجب ظهر بقائمة المقدّم. مشاهد واحد قال إن مشاركة الشاشة عنده وقفت على زر «حفظ» وما شاف النتيجة. الفريق ما فحص شاشات باقي الجمهور.</p>
          <p>سجّل «ظهر الواجب عند المقدّم، لكن مشاهدًا واحدًا ما شافه». إذا ما عندك دليل عن باقي المشاهدين، اكتب «ما انتحقّقنا شو ظهر عند الباقي». لا تستنتج إن الحفظ فشل، ولا إن الجمهور كله شاف التأكيد لمجرد إنه ظهر لك.</p>
          <p>في متابعة منفصلة، جرّب مشاركة الشاشة بحساب مشاهد مأذون وبيانات تدريب. تحقّق من ظهور النتيجة على شاشة المشاهد، وسجّلها كفحص للعرض، مش كإثبات للتخزين أو نتيجة للعرض الأصلي. المتابعة المقترحة ما انعملت في المثال.</p>
          <p><strong>ولو المشاهد شاف التأكيد في التسجيل بعدين؟</strong> سجّل الملاحظتين بوقتهما: «ما ظهر عنده مباشرة» و«ظهر له لما شغّل التسجيل لاحقًا». التسجيل دليل على اللي ظهر في المقطع، مش إن المشاركة المباشرة وصلت له وقتها. إذا ما فحصت سبب الفرق، اتركه غير مؤكّد.</p>
        <a href="#demo-viewer-scope" className={`${styles.secondary} mt-2`}>رابط مثال شاشة المشاهد</a>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق ما شافه المشاهد</a>
        <DemoExampleReturn caseId="demo-viewer-scope" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-edited-evidence" className={styles.jumpTarget}>قصّيت جزء من التسجيل. شو بيضل دليل؟</summary>
        <p><strong>مثال افتراضي:</strong> بالمقطع الأول ضغطت «حفظ». بعد قصّة بالمونتاج، بتظهر قائمة فيها واجب بنفس العنوان، من دون رسالة التأكيد أو معرّف يربطه بمحاولة الحفظ.</p>
        <dl className={styles.concepts}>
          <div><dt>شو بيبين المقطع؟</dt><dd>بيبين الضغطة وبيبين واجبًا بنفس العنوان. ما بيأكد إن هالضغطة أنشأت الواجب، ولا قديش أخذ ظهوره. ممكن السجل كان موجود قبل.</dd></div>
          <div><dt>كيف تعرضه بأمانة؟</dt><dd>سمّه «تسجيل مختصر» واذكر شو انقصّ. إذا الدليل المطلوب هو نجاح الحفظ، اعرض تسجيلًا واضحًا من نفس النسخة ببيانات اصطناعية، أو دليلًا مسموحًا يربط معرّف السجل الجديد بالمحاولة ويبيّن قراءته بعد الحفظ.</dd></div>
          <div><dt>إذا الدليل مش متاح</dt><dd>قل «عرضت الواجهة؛ الحفظ غير مؤكّد من هالمقطع». وسجّل الجزء المحذوف والدليل اللي رح تحتاجه. لا تحسب زمن الاستجابة من فيديو فيه قصّ.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="demo-cropped-desktop">
          <h3 id="demo-cropped-desktop" tabIndex={-1} className={styles.jumpTarget}>الفيديو صار عمودي بعد القصّ. هل جرّبنا واجهة الموبايل؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> المقدّم سجّل رحلة حفظ واجب تجريبي في نافذة عرضها <bdi dir="ltr">1280px</bdi> واستخدم الماوس. قصّ منتصف التسجيل ليطلع المقطع عمودي. زر الحفظ ظاهر بالمقطع، لكن ما تغيّر عرض المتصفح أثناء التجربة.</p>
          <p><strong>الجملة الدقيقة:</strong> «هذا مقطع مقصوص من عرض سطح المكتب. رحلة الحفظ على شاشة ضيّقة لم تُفحص». شكل الفيديو النهائي مش عرض المتصفح وقت التشغيل؛ ما بيثبت إن الحقول أو زر الحفظ بتضل ظاهرة وتشتغل على شاشة أضيق.</p>
          <p>إذا بدك تدعم هالادّعاء، افتح نفس النسخة بمتصفح بعرض معروف، مثل <bdi dir="ltr">320px</bdi>، وجرّب تعبئة الواجب وزر الحفظ وقراءة النتيجة. سجّل عرض المتصفح وطريقة الإدخال، وصوّر السياق اللي بيبيّن الخيار والنتيجة. تجربة عرض ضيّق بالماوس ما تثبت تجربة لمس حقيقية، والفحص المقترح هون ما انعمل.</p>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق عرض المتصفح الفعلي</a>
          <ProductionReference referenceKey="touch-input" href="/learn/production/15#qa-proof-touch-input" className={`${styles.secondary} mt-2`}>راجع الفرق بين عرض الموبايل وفحص اللمس</ProductionReference>
        </section>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التسجيل المختصر</a>
        <DemoExampleReturn caseId="demo-edited-evidence" />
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
        <section className={styles.traceTakeaways} aria-labelledby="demo-preview-release-config">
          <h3 id="demo-preview-release-config">اشتغل بالعرض على نفس نسخة الكود. هل صار جاهز للإصدار؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة العرض المعزولة، الفريق فعّل الحفظ الجماعي لحساب طالب تجريبي. الطالب حفظ واجبين، وقراءة مستقلة أكّدت السجلين بمعرّفيهما. في بيئة فحص الإصدار، نفس نسخة الكود لكن الحفظ الجماعي مطفّى حسب الإعداد المقروء هناك. ما انجرّب الحفظ الجماعي في بيئة فحص الإصدار.</p>
          <p><strong>الجملة الدقيقة:</strong> «الحفظ الجماعي نجح في بيئة العرض بالإعداد المفعّل؛ فحصه بإعداد التفعيل المقصود للإصدار لم يُنفّذ». ما تسجّل فشل للميزة لأنها كانت مطفّية، ولا تعتبر نجاح العرض موافقة على التفعيل.</p>
          <p>إذا التفعيل جزء من قرار الإصدار، جهّز فحصًا منفصلًا في بيئة اختبار معزولة ومخوّلة بالإعداد والدور المقصودين. سجّل معرّفات السجلات ونتيجة القراءة بعد الحفظ. ما غيّرنا إعدادًا فعليًا في المثال.</p>
          <ProductionReference referenceKey="release-flag" href={`${productionLessonPath(18)}#${RELEASE_FLAG_EXAMPLE_ID}`} className={`${styles.secondary} mt-2`}>راجع قرار التفعيل في محاضرة الإصدار</ProductionReference>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-presenter-account-role">
          <h3 id="demo-presenter-account-role">المقدّم حفظ بحساب مشرف. هل انعرضت رحلة الطالب؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة عرض معزولة، المقدّم حفظ واجبًا باسم طالب من حساب مشرف تجريبي، وقرأ نفس السجل بمعرّفه. الجمهور شاف الحفظ من واجهة المشرف، من غير ما يدخل حساب طالب أو يشوف قائمته.</p>
          <p>قل «عرضنا الحفظ من حساب المشرف. إنشاء الواجب من حساب الطالب وظهوره في قائمته لم يُعرضا». قراءة المشرف ما بتثبت إن الطالب بيقدر ينفّذ نفس الخطوة. وإذا المسار المقصود أصلًا أن المشرف ينشئ والطالب يقرأ، افصل العمليتين بدل تسميتهما حفظًا من الطالب.</p>
          <p>لو بدك تتحقّق من دور الطالب، اعمل متابعة مستقلة ببيانات تدريب وحساب طالب مأذون، وسجّل شو عمل وشو ظهر في حسابه. لا تغيّر دوره لمشرف حتى يمرّ العرض. المتابعة لم تُنفّذ بالمثال.</p>
          <ProductionReference referenceKey="student-role" href="/learn/production/18#release-student-role" className={`${styles.secondary} mt-2`}>راجع مثال فحص دور الطالب قبل الإصدار</ProductionReference>
        </section>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق الأجزاء المتّصلة</a>
        <ProductionReference referenceKey="stub-test" href={`${productionLessonPath(15)}#${QA_STUB_EXAMPLE_ID}`} className={`${styles.secondary} mt-2`}>راجع مثال فحص الردّ التمثيلي</ProductionReference>
        <DemoExampleReturn caseId="demo-mocked-service" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-same-browser-reload" className={styles.jumpTarget}>الفيديو بيبيّن الواجب بعد التحديث. هل هيك ثبت الحفظ بالخادم؟</summary>
        <p><strong>مثال افتراضي:</strong> سجّلت ظهور واجب تجريبي بعد الحفظ وبعد تحديث الصفحة في نفس ملف المتصفح. الفيديو ما بيبيّن مصدر القراءة بعد التحديث، والواجهة يمكن ترجع بيانات من تخزين هذا المتصفح.</p>
        <dl className={styles.concepts}>
          <div><dt>الجملة المناسبة للعرض</dt><dd>«الواجب ظلّ ظاهر بعد تحديث الصفحة في نفس المتصفح؛ الحفظ بالخادم لم يُتحقّق منه». لا تقل إن التخزين كان محليًا فعلًا إذا ما عزلت المصدر، ولا تقل إنه فشل.</dd></div>
          <div><dt>شو الدليل الإضافي؟</dt><dd>اقرأ السجل الاصطناعي نفسه بمعرّفه من مصدر معروف في بيئة الاختبار المصرّح بها. إذا شرط العرض إن البيانات تظهر بجلسة مستقلة، جرّب بملف متصفح اختبار منفصل وبنفس الدور المصرّح له، وتحقّق من مصدر الرد. تغيير المتصفح وحده ما بيثبت كتابة السجل في قاعدة محددة.</dd></div>
          <div><dt>كيف توثّقها؟</dt><dd>افصل ما ظهر بعد التحديث، وما صار بجلسة مستقلة، وما عرفته عن مصدر القراءة. لا تمسح بيانات متصفحك الأساسي عشان تعمل التجربة. هذا تمرين توثيق، والفحص المقترح لم يُنفّذ.</dd></div>
        </dl>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التحديث ومصدر القراءة</a>
        <DemoExampleReturn caseId="demo-same-browser-reload" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-match-run" className={styles.jumpTarget}>هل الدليل يخصّ نفس الحفظ؟ وهل أنشأنا سجلًا جديدًا أم أعدنا نتيجة سابقة؟</summary>
        <a href="#demo-existing-operation-replay" className={styles.secondary}>انتقل لمثال إنشاء جديد مقابل إعادة نتيجة سابقة</a>
        <p><strong>مثال افتراضي:</strong> عرضت واجبًا بعنوان «تمرين الشبكات» وظهر في القائمة. معرّف السجل التجريبي في العرض <bdi dir="ltr"><code>DEMO-17</code></bdi>، لكن تقرير القراءة المفتوح بجانبه يخصّ واجبًا بالعنوان نفسه ومعرّفه <bdi dir="ltr"><code>DEMO-11</code></bdi>. التقرير والعرض من نفس الإصدار، بس مش من نفس المحاولة.</p>
        <dl className={styles.concepts}>
          <div><dt>احكِ شو شفت</dt><dd>«ظهر الواجب في القائمة في العرض. الدليل المرفق يخصّ سجلًا ثانيًا، فحفظ هذا الواجب في قاعدة الاختبار لسه غير مؤكّد».</dd></div>
          <div><dt>اربط الدليل بمحاولة واحدة</dt><dd>من نفس إصدار وبيئة العرض، اقرأ السجل اللي رجع معرّفه من هذه المحاولة وتحقّق من الحقول المطلوبة. استخدم معرّفًا اصطناعيًا أو رابط تحقق مسموح بمشاركته. العنوان المتطابق أو قرب الوقت لحالهم مش دليل كافٍ.</dd></div>
          <div><dt>إذا الدليل المناسب مش متاح</dt><dd>اعرض نتيجة الواجهة ضمن حدودها. خَلّي فحص التخزين لهذه المحاولة «لم يُتحقّق منه»؛ اختلاف المعرّف مش دليل إن الحفظ فشل.</dd></div>
        </dl>
        <p>هاي حالة تدريب، مش فحص تشغيل أو تخزين منفّذ.</p>
        <section className={styles.traceTakeaways} aria-labelledby="demo-export-contents">
          <h3 id="demo-export-contents">ظهر إن التنزيل اكتمل. هل هيك شفنا محتوى التقرير؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> كنت بدك تبيّن إن التطبيق بصدّر واجبات أبريل. في عرضك ضغطت «تنزيل» والمتصفح قال إن <bdi dir="ltr"><code>assignments-april.pdf</code></bdi> اكتمل، بس ما فتحت الملف.</p>
          <dl className={styles.concepts}>
            <div><dt>الجملة المناسبة للعرض</dt><dd>«اكتمل التنزيل حسب المتصفح؛ محتوى التقرير لم يُفحص». اسم الملف ما بيثبت إنه فيه واجبات أبريل أو إنه قابل للقراءة.</dd></div>
            <div><dt>شو الدليل المناسب؟</dt><dd>افتح الملف الناتج من نفس المحاولة. طابق الفترة وعنوان واجب اصطناعي متوقّع مع بيانات الاختبار، مش مع اسم الملف فقط. إذا لقيت فترة مختلفة، سجّل إن المحتوى خالف المطلوب حتى لو نجح التنزيل. وإذا فحصته بعد العرض، سجّلها متابعة منفصلة؛ الجمهور ما شافها بالعرض.</dd></div>
          </dl>
          <p>فتح الملف ومطابقة المحتوى لم يُنفّذا في المثال. ما تحتاج تعرض بيانات طلاب حقيقية حتى تبيّن الفرق.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-record-changed">
          <h3 id="demo-record-changed">المعرّف نفسه، بس الموعد تغيّر بعد العرض. شو بيأكد التقرير؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> أثناء العرض، قائمة الواجبات أظهرت موعد الاثنين للسجل <bdi dir="ltr"><code>DEMO-22</code></bdi>. بعد العرض، سجلّ التعديل المصرّح بقراءته وثّق تغيير الموعد للأربعاء، والقراءة اللاحقة لنفس المعرّف أكّدت الأربعاء. ما عنا قراءة مستقلة لقيمة الموعد المحفوظة وقت العرض.</p>
          <p><strong>شو بنحكي؟</strong> «ظهر الاثنين في واجهة العرض، وتحقّقنا لاحقًا من الأربعاء لنفس السجل. الموعد المحفوظ لحظة العرض غير مؤكّد». المعرّف بيربط القراءتين بنفس السجل، لكنه ما بيثبّت قيمته مع مرور الوقت. ظهور الأربعاء بعد التعديل مش دليل إن حفظ الاثنين فشل.</p>
          <p>إذا بدك تدعم الجملة عن لحظة العرض، دور على قراءة مؤرّخة لنفس المعرّف أو سجل تغييرات موثوق يبيّن القيمة المطلوبة، ضمن الصلاحيات. إذا ما في دليل، خلّي الحدّ ظاهر بدل ما تعيد تعديل السجل ليطابق الفيديو. ما صار أي تعديل على سجل حقيقي في المثال.</p>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>افتح قالب توثيق قراءة السجل بعد العرض</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-existing-operation-replay">
          <h3 id="demo-existing-operation-replay" tabIndex={-1} className={styles.jumpTarget}>ردّ الحفظ نجح والمعرّف صحيح. هل أنشأنا واجبًا جديدًا في العرض؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة تدريب معزولة، عندنا عقد بيعيد نفس نتيجة العملية إذا أُعيد إرسال المدخل نفسه بنفس مفتاح العملية. خلال التدريب قبل العرض، العملية <bdi dir="ltr"><code>OP-DEMO-4</code></bdi> أنشأت سجلًا اصطناعيًا <bdi dir="ltr"><code>HW-DEMO-4</code></bdi>. قبل العرض أثبتت قراءة مستقلة وجوده مرة واحدة، مع دليل يربطه بالعملية السابقة.</p>
          <dl className={styles.concepts}>
            <div><dt>شو صار أمام الجمهور؟</dt><dd>أعاد المقدّم إرسال نفس المدخل بنفس معرّف العملية. الرد رجّع نفس معرّف السجل، وقراءة ما بعد المحاولة أكّدت بقاء السجل الواحد بنفس القيم. دليل العملية يربط الرد بالنتيجة المحفوظة سابقًا، حسب العقد الافتراضي.</dd></div>
            <div><dt>الجملة الدقيقة</dt><dd>«عرضنا إعادة نتيجة العملية السابقة بدون إنشاء سجل إضافي في هذه العينة. إنشاء واجب جديد في العرض الحي لم يُفحص». النجاح هنا مختلف عن إنشاء سجل لأول مرة. ما بنعتبر إعادة استعمال العملية خطأ إذا هذا هو السلوك المتفق عليه.</dd></div>
            <div><dt>إذا غاب دليل ما قبل العرض</dt><dd>نفس المعرّف وحده ما بيحسم هل السجل جديد أو موجود سابقًا، ولا يثبت أن نظام منع التكرار اشتغل. سجّل نوع العملية غير مؤكّد إذا ما قدرت تربط الطلب بسجل العملية والقراءة السابقة.</dd></div>
          </dl>
          <p>لو الهدف عرض الإنشاء الجديد، جهّز محاولة اصطناعية مستقلة بمعرّف عملية جديد مصرح به، واقرأ حالتها قبل وبعد. لو الهدف عرض إعادة نفس العملية، احتفظ بدليل النتيجة السابقة وعدد السجلات المرتبطة بها. لا تحذف بيانات حقيقية لتجهيز الديمو ولا تعِد إرسال طلب فعلي عشان تجرّب. ما نفّذنا أي كتابة أو إعادة محاولة حقيقية في المثال.</p>
          <div className={styles.evidenceSheetActions}>
            <ProductionReference referenceKey="replay-atomicity" href="/learn/services-selectors#services-replay-atomicity-proof" className={styles.secondary}>راجع مختبر التزام الطلب ومفتاحه</ProductionReference>
            <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>افتح قالب توثيق حالة السجل قبل العرض</a>
          </div>
        </section>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب ربط الدليل بمحاولة العرض</a>
        <DemoExampleReturn caseId="demo-match-run" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-pin-evidence" className={styles.jumpTarget}>عندي لقطة وتسجيل وتقرير. أي واحد يدعم جملة العرض؟</summary>
        <p><strong>مثال افتراضي:</strong> بدك تحكي «في اختبار النسخة المعروضة، طلب حفظ واجب بلا عنوان انرفض وما أنشأ سجلًا». لقطة الشاشة بتبيّن رسالة «العنوان مطلوب»، والتسجيل بيعرض رحلة ثانية بعنوان صحيح. في تقرير الاختبار، الصفحة ٣، صف <bdi dir="ltr"><code>SAVE-04</code></bdi> بيوثّق طلبًا اصطناعيًا بلا عنوان، والرفض، وفحصًا مستقلًا لقاعدة الاختبار بمعرّف اصطناعي: ما كان فيه سجل مطابق قبل الطلب، وظل العدد صفرًا بعده ضمن مدة الفحص.</p>
        <dl className={styles.concepts}>
          <div><dt>اختَر الدليل اللي بيجاوب الجملة</dt><dd>اللقطة بتثبت شو ظهر على الشاشة، مش عدم إنشاء سجل. وجّه المراجع للصف <bdi dir="ltr"><code>SAVE-04</code></bdi> من تقرير الفحص المسموح بمشاركته، بدل إرسال مجلد كامل أو عرض تسجيل ما فيه نفس الحالة.</dd></div>
          <div><dt>سهّل الوصول للموضع</dt><dd>اكتب اسم الملف والصفحة ومعرّف الحالة ونسخة التطبيق بجانب الرابط. إذا فتح عارض الملف على الصفحة الأولى بدل الصفحة ٣، بيقدر المراجع يلاقي الصف بالمعرّف والصفحة حتى بدون رابط مباشر.</dd></div>
          <div><dt>اكتب حدّ الدليل</dt><dd>هذا الصف يدعم فحص عنوان فارغ في هالنسخة والبيئة فقط، مش كل قواعد الحفظ. وما تقول إنك عرضت الفحص مباشرة إذا فتحت التقرير بعد العرض. الأسماء والنتائج هون توضيحية، وما في تقرير فعلي مرفق.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="demo-final-link">
          <h3 id="demo-final-link">الرابط اشتغل في المسودة، بس صار نصّ بس بملف التسليم</h3>
          <p><strong>مثال افتراضي:</strong> «تقرير الفحص» بيفتح الصفحة المطلوبة في الشرائح الأصلية. بعد تصدير نسخة <bdi dir="ltr">PDF</bdi>، ظهر نفس العنوان بالأزرق بس ما عاد رابطًا. المراجع استلم الـPDF فقط، فما قدر يوصل للدليل منه.</p>
          <p>سجّل «الرابط اشتغل في المصدر؛ ما اشتغل من الملف المسلّم». هذا عائق وصول، مش فشل للاختبار الموثّق. افحص الرابط داخل الملف النهائي بصلاحيات المراجع، وتحقّق من فتح الموضع الصحيح. إذا ما أمكن تفعيل الرابط، أضف مرجعًا مسموحًا وقابلًا للنسخ مع الصفحة ومعرّف الحالة، أو اكتب إن الدليل غير متاح. لا تنسخ رابطًا خاصًا أو رموز وصول.</p>
          <p>فحص النسخة المصدّرة لم يُنفّذ هون؛ الحالة للتدريب.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-missing-packaged-evidence">
          <h3 id="demo-missing-packaged-evidence">الرابط موجود، بس هل ملف الدليل ضمن حزمة التسليم؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> في مجلد العمل، رابط <bdi dir="ltr"><code>evidence/save-check.pdf</code></bdi> في <bdi dir="ltr"><code>case-study.md</code></bdi> بيفتح الدليل لحالة <bdi dir="ltr"><code>QA-24</code></bdi>. المراجع فكّ الحزمة في مجلد جديد: ملف دراسة الحالة موجود والرابط قابل للضغط، بس ملف الدليل نفسه مش ضمن الحزمة.</p>
          <p>سجّل «الدليل متاح عند المؤلف؛ مسار الوصول من الحزمة المسلّمة فشل». هذا مش دليل إن نتيجة الاختبار غلط، لكنه يعني إن المراجع ما قدر يتحقق منها من اللي استلمه. فحص المجلد الأصلي ما بفحص الملفات اللي وصلت للمراجع.</p>
          <p>إذا مسموح تسلّم الدليل، ضمّن النسخة المصرّح بها فقط، وافتح الرابط من الحزمة النهائية بعد استخراجها في مجلد منفصل. تحقّق من الحالة الصحيحة داخل الملف، مش وجود ملف بنفس الاسم بس. إذا ما في نسخة مسموح بمشاركتها، اذكر القيد بدل نسخ مجلد الأدلة كاملًا. ما استخرجنا حزمة فعلية في المثال.</p>
          <a className={styles.secondary} href={`#${PRODUCTION_HANDOFF_LAB_ID}`}>جرّب مختبر Python لفحص بايتات ومرجع الدليل</a>
          <ProductionReference referenceKey="delivered-archive" href="/learn/production/17#clean-start-delivered-archive" className={styles.secondary}>راجع مثال الفحص من الحزمة بدل مجلد العمل</ProductionReference>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق دليل الحزمة</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby={DEMO_REPLACED_EVIDENCE_ID}>
          <h3 id={DEMO_REPLACED_EVIDENCE_ID} tabIndex={-1} className={styles.jumpTarget}>الرابط نفسه لسه بيفتح، بس هل الملف هو اللي راجعناه؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> الطالب راجع النسخة المسموح بمشاركتها من <bdi dir="ltr"><code>save-check.pdf</code></bdi>، وفتحها من دور المراجع. سجّل معرّف نسخة الملف <bdi dir="ltr"><code>R1</code></bdi> وبصمتها، وتأكّد من صف الحالة <bdi dir="ltr"><code>SAVE-04</code></bdi> وحدودها. قبل التسليم استُبدل الملف بنسخة <bdi dir="ltr"><code>R2</code></bdi> على نفس الرابط، وبقي اسم الملف ومعرّف الحالة موجودين.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ثبت من فحص الرابط؟</dt><dd>المراجع قدر يفتح الملف وقت الفحص الأول. عند القراءة الثانية اختلفت بصمة الملف عن <bdi dir="ltr">R1</bdi>. وصول الرابط ما بيأكد إن النسخة الحالية هي النسخة اللي راجعنا محتواها.</dd></div>
            <div><dt>هل اختلاف البصمة يعني إن الاختبار فشل؟</dt><dd>لا. ممكن التغيير بس تنسيق أو تنقيح، وممكن تكون بيانات النتيجة تغيّرت. سجّل «ملف <bdi dir="ltr">R2</bdi> مختلف؛ محتوى الدليل وحدوده وإذن مشاركته لم تُراجع بعد». لا تحوّل فحص <bdi dir="ltr">R1</bdi> لنجاح أو فشل للنسخة الثانية.</dd></div>
            <div><dt>كيف تسلّم الدليل؟</dt><dd>إذا كان ممكنًا ومصرّحًا، ثبّت مرجعًا للنسخة المراجَعة أو ضمّنها بالحزمة النهائية. إذا لازم تستخدم <bdi dir="ltr">R2</bdi>، افتح الملف النهائي بدور المراجع نفسه، طابق معرّف الحالة وإصدار التطبيق ونتيجة الفحص وحدوده، ودوّن مرجع النسخة الجديدة ووقت الفحص. إذا تعذّر الوصول أو ربط النسخة، خلّي التحقق غير مؤكّد؛ لا توسّع الصلاحيات لتجاوز العائق.</dd></div>
          </dl>
          <p>مقارنة البصمة بمرجع موثوق تميّز بايتات الملف، مش صحة الادعاء أو إذن مشاركته. حتى الفحص الجديد يخص النسخة واللحظة التي فُحصت، مش ضمان إن رابطًا قابلًا للتغيير يظل نفسه. ما فتحنا أو شاركنا ملفًا فعليًا في المثال، ومراجعة <bdi dir="ltr">R2</bdi> لم تُنفّذ.</p>
          <a className={styles.secondary} href={`#${PRODUCTION_HANDOFF_LAB_ID}`}>جرّب مقارنة البايتات في المختبر الإضافي</a>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لقالب توثيق تغيّر نسخة الدليل</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby={DEMO_FINAL_PAGE_NUMBER_ID}>
          <h3 id={DEMO_FINAL_PAGE_NUMBER_ID} tabIndex={-1} className={styles.jumpTarget}>أضفنا غلافًا للتقرير. على أي صفحة صار الدليل؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> صف الحالة <bdi dir="ltr"><code>QA-31</code></bdi> كان بالصفحة الثالثة من مسودة التقرير. بعد إضافة غلاف غير مرقّم للنسخة المسلّمة، صار العارض يفتح الدليل في الصفحة الرابعة من الملف، بينما الرقم المطبوع أسفلها ظلّ ٣.</p>
          <p>اكتب المرجع من النسخة اللي رح يستلمها المراجع: «رابع صفحة في الملف (٣ مطبوعة)، قسم دليل الحفظ، الحالة QA-31». افتح الموضع في الملف النهائي وتأكد إن الصف نفسه ما انحذف. عنوان القسم ومعرّف الحالة بيساعدوا حتى لو العارض عدّ الصفحات بطريقة مختلفة. إذا البحث أو النسخ جزء من طريقة الوصول، افحصه بدل افتراضه من وضوح الصفحة. ما فتحنا ملفًا حقيقيًا في المثال.</p>
          <ProductionReference referenceKey="pdf-evidence" href="/learn/production/18#release-pdf-text-layer" className={styles.secondary}>راجع فحص البحث والنسخ من ملف PDF</ProductionReference>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} no-print`}>ارجع لقالب توثيق ترقيم الدليل</a>
        </section>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق موضع الدليل</a>
        <DemoExampleReturn caseId="demo-pin-evidence" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-timing-comparison" className={styles.jumpTarget}>اليدوي ٤٥ ثانية وبمساعدة الوكيل ١٥. هل وفّرنا ٣٠؟</summary>
        <p><strong>مثال افتراضي:</strong> سجلت ٤٥ ثانية من فتح نص الواجب إلى التحقّق من حفظه يدويًا. وسجلت ١٥ ثانية بالمسار الثاني، بس بدأت الساعة بعد ما الوكيل جهّز المسودة. المساران ما انقاسا من نفس نقطة البداية.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ممكن تحكي؟</dt><dd>«قسنا رحلتين بنقطتي بداية مختلفتين». ما بنقدر نحكي إن الوكيل وفّر ٣٠ ثانية؛ وقت إعداد المسودة مش محسوب في الرقم الثاني.</dd></div>
          <div><dt>كيف تعيد المقارنة؟</dt><dd>ابدأ المسارين من نفس نص الواجب التجريبي، وانهِ القياس لما تتحقّق من حفظ سجل صحيح بنفس شروط القبول. احسب انتظار المسودة ومراجعتها وتصحيحها وأي إعادة محاولة. سجّل المحاولات اللي ما وصلت للنتيجة بدل حذفها من التقرير.</dd></div>
          <div><dt>شو تكتب في العرض؟</dt><dd>اذكر نطاق القياس وعدد المحاولات وشروطها. نتيجة محاولة واحدة تخص المثال، وما بتثبت توفير الوقت لكل المستخدمين. إذا لسه ما قست المسارين بنفس الشروط، اكتب «فرق الزمن غير متحقّق».</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="demo-timing-incomplete-attempts">
          <h3 id="demo-timing-incomplete-attempts" tabIndex={-1} className={styles.jumpTarget}>حتى مع نفس البداية، هل نحذف الحالة اللي ما اكتملت؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> جرّبنا ثلاث حالات اصطناعية متطابقة بالمسارين، من نفس نقطة البداية وبشرط حفظ سجل صحيح خلال ٦٠ ثانية. اليدوي أكمل الثلاث: ٤٠، ٤٥، ٥٠ ثانية. المسار بمساعدة الوكيل أكمل أول حالتين في ٢٠ و٢٥ ثانية؛ الثالثة وصلت للمهلة بدون حفظ مؤكّد.</p>
          <dl className={styles.concepts}>
            <div><dt>زمن الحالات المشتركة المكتملة</dt><dd>في الحالتين الأولى والثانية، الزمن كان أقل بمساعدة الوكيل. ما في زمن اكتمال للحالة الثالثة بهذا المسار؛ الـ٦٠ ثانية هي حدّ الرصد، مش زمن حفظ.</dd></div>
            <div><dt>اكتمال المهمة ضمن المهلة</dt><dd>اليدوي ٣ من ٣، وبمساعدة الوكيل ٢ من ٣. لا تحذف الثالثة لتقول إن المسار المساعد أسرع دائمًا، ولا تستبدل غياب وقت اكتمالها بصفر أو بالمهلة.</dd></div>
          </dl>
          <p>إذا خطتك تتضمن الإكمال يدويًا عند التعثّر، قِس رحلة منفصلة من نفس البداية لحد التحقّق النهائي. احسب وقت الانتظار والتحويل بين المسارين، ولا تسجّل النتيجة نجاحًا للاقتراح نفسه. مسار الإكمال اليدوي بعد التعثّر لم يُفحص في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-timing-trial-order">
          <h3 id="demo-timing-trial-order" className={styles.jumpTarget}>لو المسار الثاني أسرع مهما كان، شو بنستنتج؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> متدرّبان جرّبا المسارين على واجبات اصطناعية متقاربة بالصعوبة. نسخة التطبيق ونقطة البداية والمهلة وشرط حفظ سجل صحيح نفسها. كل المحاولات اكتملت، بس كل متدرّب بدأ بمسار مختلف.</p>
          <ol className="list-decimal space-y-1 ps-5">
            <li>المتدرّب الأول: يدوي أولًا في ٥٠ ثانية، وبمساعدة الوكيل ثانيًا في ٣٠ ثانية.</li>
            <li>المتدرّب الثاني: بمساعدة الوكيل أولًا في ٤٩ ثانية، ويدوي ثانيًا في ٣١ ثانية.</li>
          </ol>
          <p><strong>اللي ظهر:</strong> المحاولة الثانية كانت أسرع عند الاثنين، حتى لما كانت يدوية. ممكن التدرّب على المهمة أثّر، لكن الحالتين ما بيثبتوا السبب ولا إن الوكيل أسرع دائمًا. اختلاف الأشخاص أو الحالات ممكن يأثّر كمان.</p>
          <p><strong>قبل ما تعيد القياس:</strong> وزّع الترتيب من البداية بحيث بعض المتدرّبين يبدؤوا يدويًا والباقي بمساعدة الوكيل. استخدم مواد جديدة متقاربة، بدون نقل المسودة من الجولة الأولى. سجّل ترتيب كل محاولة وزمنها وحالتها بدون أسماء. قياس المتابعة ما انعمل في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-timing-correct-result">
          <h3 id="demo-timing-correct-result">أول رسالة نجاح ظهرت أسرع. هل النتيجة الصح وصلت أسرع؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> نقطة البداية نفسها، والشرط هو قراءة الموعد الصحيح من الواجب الاصطناعي. المسار اليدوي وصل لهالنتيجة بعد ٤٠ ثانية. بمساعدة الوكيل، ظهرت «تم الحفظ» بعد ١٤ ثانية، لكن القراءة رجّعت موعدًا غلط. بعد تصحيح الموعد، رجّعت قراءة جديدة لنفس السجل القيمة الصحيحة عند ٥٠ ثانية من البداية.</p>
          <dl className={styles.concepts}>
            <div><dt>لو التصحيح مسموح ضمن الرحلة</dt><dd>سجّل ١٤ ثانية لأول رسالة، و٥٠ ثانية للنتيجة الصحيحة. قارن ٥٠ مع ٤٠؛ في هاي الحالة المسار المساعد أخذ ١٠ ثوانٍ أكثر ليوصل للنتيجة المطلوبة.</dd></div>
            <div><dt>لو الشرط من أول محاولة</dt><dd>سجّل إن المحاولة الأولى خالفت الشرط. التصحيح فحص متابعة منفصل؛ لا تستخدمه لتغيير نتيجة الفحص الأول. اتّفق على قاعدة التصحيح قبل القياس.</dd></div>
          </dl>
          <p>سجّل وقت الرسالة، ووقت القراءة الصحيحة ومصدرها، وخطوة التصحيح إن حصلت. الأرقام للتوضيح؛ ما قسنا زمن تطبيق أو استدعينا نموذجًا في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-timing-session-setup">
          <h3 id="demo-timing-session-setup">كل واجب أسرع مع الوكيل. هل الجلسة كلها أسرع؟</h3>
          <p><strong>مثال حسابي افتراضي:</strong> كل واجب يدوي يأخذ ٣٥ ثانية، ومع الوكيل يأخذ ٢٠ ثانية بعد تجهيز يستغرق ٩٠ ثانية مرة واحدة في الجلسة. في المسارين ينتهي القياس لما تقرأ السجل الصحيح. نفترض في هذا المثال إن ما في تجهيز إضافي للمسار اليدوي.</p>
          <ul className="list-disc space-y-1 ps-5">
            <li><strong>واجب واحد:</strong> ٣٥ ثانية يدويًا، مقابل ١١٠ ثوانٍ مع التجهيز.</li>
            <li><strong>ستة واجبات:</strong> ٢١٠ ثوانٍ في كل مسار.</li>
            <li><strong>سبعة واجبات:</strong> ٢٤٥ ثانية يدويًا، مقابل ٢٣٠ ثانية مع التجهيز، إذا بقي نفس الإعداد صالحًا.</li>
          </ul>
          <p>اذكر زمن الجلسة وعدد الواجبات، مش زمن الواجب وحده. لو لازم تعيد التجهيز مع كل واجب أو كل جلسة، احسبه عند كل إعادة بدل ما تفترض إنه مرة واحدة للأبد. عتبة الستة نتيجة الأرقام المفترضة هنا، مش قاعدة لمشروعك. ما انعمل قياس على تطبيق أو نموذج فعلي.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-timing-active-work">
          <h3 id="demo-timing-active-work" tabIndex={-1} className={styles.jumpTarget}>قلّ وقت الشغل بإيدك. هل وصلت النتيجة أسرع؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> من نفس نص الواجب حتى قراءة الموعد الصحيح، المسار اليدوي أخذ ٤٠ ثانية عمل مباشر. المسار المساعد أخذ ١٢ ثانية عمل مباشر (مراجعة وتأكيد وقراءة) و٣٣ ثانية انتظار، بدون تداخل بينهما في المثال.</p>
          <dl className={styles.concepts}>
            <div><dt>وقت العمل المباشر</dt><dd>١٢ بدل ٤٠ ثانية. قلّ العمل المباشر في هذه المحاولة بمقدار ٢٨ ثانية.</dd></div>
            <div><dt>وقت الوصول للنتيجة</dt><dd>٤٥ بدل ٤٠ ثانية؛ النتيجة وصلت بعد ٥ ثوانٍ إضافية. ما تحكي «وفّرنا ٢٨ ثانية من وقت التسليم».</dd></div>
          </dl>
          <p>حدّد قبل القياس شو بتعدّه عملًا مباشرًا وشو بتعدّه انتظارًا، وخلي بداية الرحلة ونهايتها نفسهما. لو الطالب اشتغل على مهمة ثانية خلال الانتظار، سجّلها منفصلة إذا رصدتها؛ لا تفترض إن وقت الانتظار صار وقتًا مُستفادًا منه. الأرقام للتوضيح، وما قسنا أشخاصًا أو تطبيقًا فعليًا.</p>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>افتح قالب فصل العمل المباشر عن الانتظار</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-timing-percent-aggregation">
          <h3 id="demo-timing-percent-aggregation" tabIndex={-1} className={styles.jumpTarget}>متوسط نسب التوفير ٣٠٪. هل وقت المهمتين كله قلّ ٣٠٪؟</h3>
          <p><strong>مثال حسابي افتراضي مستقل:</strong> مهمتان اصطناعيتان، وفي كل مهمة قارنّا نفس نقطة البداية ونفس شرط قراءة السجل الصحيح. نفترض اكتمال المسارين بكلتا المهمتين، ولا يوجد تجهيز مشترك غير مقاس أو تداخل في زمنهما.</p>
          <dl className={styles.concepts}>
            <div><dt>المهمة أ</dt><dd>١٠ ثوانٍ يدويًا مقابل ٥ بمساعدة الوكيل. الفرق ٥ ثوانٍ، أي ٥٠٪ من زمنها اليدوي.</dd></div>
            <div><dt>المهمة ب</dt><dd>١٠٠ ثانية يدويًا مقابل ٩٠ بمساعدة الوكيل. الفرق ١٠ ثوانٍ، أي ١٠٪ من زمنها اليدوي.</dd></div>
            <div><dt>متوسط نسب المهمتين بالتساوي</dt><dd><bdi dir="ltr"><code>(50% + 10%) / 2 = 30%</code></bdi>. هذا يعطي كل مهمة الوزن نفسه، مهما كان زمنها. هو متوسط نسب التحسّن للمهمتين، مش نسبة الوقت الذي وفّرناه من إجمالي الزمن.</dd></div>
            <div><dt>توفير إجمالي زمن المهمتين</dt><dd>١١٠ ثوانٍ يدويًا، و٩٥ بمساعدة الوكيل؛ فرق ١٥ ثانية. <bdi dir="ltr"><code>(110 - 95) / 110 × 100 ≈ 13.6%</code></bdi> هو انخفاض الزمن المجموع لهاتين المهمتين بالتحديد، وليس ٣٠٪.</dd></div>
          </dl>
          <p>الرقمان يجاوبان سؤالين مختلفين. اختَر طريقة التجميع حسب الادعاء، وسجّل زمن كل زوج ودليل صحة النتيجتين والمقام. إذا زمن الأساس صفرًا، نسبة التوفير لتلك المهمة غير قابلة للحساب؛ سجّل الفرق المطلق وحدود المقارنة بدل القسمة على صفر. وإذا لم تكتمل مهمة، افصلها عن أزمنة المهام المكتملة وسجّلها ضمن تغطية الفحص. لا تعمّم النسبة على كل أنواع الواجبات أو المستخدمين، ولا تعتبرها توفيرًا ماليًا. ما قسنا تطبيقًا أو استدعينا نموذجًا في هذا المثال.</p>
          <div className={styles.evidenceSheetActions}>
            <a href="#demo-timing-incomplete-attempts" className={styles.secondary}>راجع كيف توثّق المحاولة غير المكتملة</a>
            <a href="#demo-case-study-blank" className={styles.secondary}>وثّق طريقة تجميع زمن المقارنة في القالب الفارغ</a>
          </div>
        </section>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق مقارنة الزمن</a>
        <DemoExampleReturn caseId="demo-timing-comparison" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-attempts-not-users" className={styles.jumpTarget}>نجحت ١٠ محاولات. هل بنحكي إن ١٠ مستخدمين نجحوا؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلان من فريق المشروع جرّبا حفظ واجب اصطناعي على نفس نسخة الاختبار. كل واحد نفّذ المحاولة خمس مرّات، وتحقّق الفريق من حفظ الواجب الصحيح في كل مرة.</p>
        <dl className={styles.concepts}>
          <div><dt>الجملة اللي بتحكيها بالعرض</dt><dd>«تحقّقنا من الحفظ في ١٠ من ١٠ محاولات على نسخة الاختبار، نفّذها شخصان من الفريق». اذكر المحاولات والأشخاص منفصلين.</dd></div>
          <div><dt>شو ما بنعرف؟</dt><dd>هذا ما بيعني إن ١٠ مستخدمين جرّبوا الميزة، أو إن طلابًا جددًا قدروا يستخدموها بدون مساعدة. الفريق كان عارف الخطوات؛ فحص الاستخدام لأول مرة لسه ما انعمل في المثال.</dd></div>
          <div><dt>إذا التقرير فيه عدد المحاولات بس</dt><dd>اذكر عدد المحاولات وحالتها، واكتب «عدد الأشخاص غير معروف». لا تخمّن العدد من السجلات ولا تساوي المحاولة بشخص.</dd></div>
        </dl>
        <p>في ملف إنجازك اكتب كيف عرفت كل عدد، ورقم النسخة والبيئة. المثال مش نتيجة تجربة فعلية أو قياس لاستخدام طلاب حقيقيين.</p>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق نطاق النتيجة</a>
        <DemoExampleReturn caseId="demo-attempts-not-users" />
      </details>
      <p><strong>قبل المشاركة:</strong> بالمثال الافتراضي، اسم الواجب تجريبي، بس تسجيل الشاشة بيبيّن بريد طالب حقيقي في قائمة الحساب. كمان رابط نتيجة الاختبار بيفتح بحسابك فقط. أي دليل فيك تشاركه؟</p>
      <details className={styles.releaseAnswer}>
        <summary id="demo-sharing-check" className={styles.jumpTarget}>جاهز تشارك التسجيل؟ جرّب قرارًا قبل النشر</summary>
        <dl className={styles.concepts}>
          <div><dt>التسجيل</dt><dd>لا تشارك هذا التسجيل. أعد التصوير في بيئة تجريبية بحساب وبيانات اصطناعية. راجع الشاشة من البداية للنهاية، بما فيها الإشعارات والروابط المفتوحة.</dd></div>
          <div><dt>نتيجة الاختبار</dt><dd>لا تفتح المستودع أو سجل التشغيل الأصلي للجميع. شارك ملخصًا مسموحًا يذكر ما اختبرته والنسخة والنتيجة دون نسخ بيانات خاصة، أو اذكر أن الدليل غير متاح للمراجعة الخارجية.</dd></div>
          <div><dt>الفحص قبل المشاركة</dt><dd>جرّب النسخة المخصّصة للعرض من حساب بصلاحيات المشاهد. إذا الرابط مطلوب للجمهور وما قدر يفتحه، لا تعتبره دليلًا متاحًا.</dd></div>
        </dl>
        <p><strong>ولو شاركت ملفًا بدل التسجيل؟</strong> في مثال افتراضي، الورقة الظاهرة فيها نتيجة واحدة صالحة للمشاركة، بس ملف الجدول نفسه فيه تبويب مخفي بإجابات المشاركين. إخفاء التبويب ما بشيل البيانات. اعمل ملفًا جديدًا من القيم المسموح مشاركتها فقط، بدون نسخ التبويبات أو الصيغ اللي ترجع للمصدر. افتح الملف النهائي نفسه قبل الإرسال وتأكد إن فيه النتيجة والنسخة وحدود الفحص، بدون بيانات المشاركين.</p>
        <p><strong>ولو الرابط بيفتح اليوم بس بينتهي قبل المراجعة؟</strong> في مثال افتراضي، رابط تسجيل العرض فتح بحساب المشاهد يوم الخميس، لكنه بينتهي مساء الخميس والمراجعة يوم الأحد. اكتب «فتح وقت فحص الخميس؛ الرابط بينتهي قبل المراجعة». نجاح فتحه الخميس ما بيثبت إن دليل الفيديو متاح الأحد.</p>
        <p>لو عندك ملخّص مسموح لنفس النسخة، شاركه بدل تسجيل راح تنتهي صلاحيته ووضّح شو بيغطي الملخّص. إذا ما في بديل مسموح، سجّل إن التسجيل مش متاح للمراجعة عبر هالرابط. لا توسّع الصلاحيات لمجرّد إن الرابط بينتهي.</p>
        <section className={styles.traceTakeaways} aria-labelledby="demo-pdf-overlay">
          <h3 id="demo-pdf-overlay" tabIndex={-1} className={styles.jumpTarget}>غطّينا النص بمستطيل أسود في PDF. هل صار آمنًا للمشاركة؟</h3>
          <p><strong>مثال افتراضي مستقل ببيانات اصطناعية فقط:</strong> ملخّص عرض للتدريب فيه نتيجة فحص مسموح مشاركتها، وسطر داخلي يمثل مادة غير مسموح مشاركتها بالعلامة <bdi dir="ltr"><code>DEMO-PRIVATE-42</code></bdi>. حطّ المقدّم مستطيلًا أسود فوق السطر وصدّر الملف. الصفحة بتبدو كأن السطر اختفى، لكن البحث واستخراج النص من PDF في المثال رجّعا العلامة من طبقة النص نفسها.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ثبت؟</dt><dd>التغطية البصرية نجحت، لكن إزالة النص من الملف فشلت. لا تشارك هالنسخة؛ إخفاء النص عن العين مش حذفًا من الملف.</dd></div>
            <div><dt>شو البديل المسموح؟</dt><dd>اعمل نسخة مشاركة جديدة من المحتوى المصرّح به فقط؛ احتفظ بالنتيجة ونسخة التطبيق وحدود الفحص، ولا تنسخ السطر الداخلي للملف الجديد. ما في داعي تغيّر التقرير الأصلي أو تنشره. لو ما قدرت تنتج نسخة مأذون فيها، اذكر إن الدليل غير متاح للمراجعة الخارجية.</dd></div>
            <div><dt>شو تفحص بالملف النهائي؟</dt><dd>راجع الصفحات المرسومة والنص القابل للبحث والنسخ أو الاستخراج؛ راجع التعليقات والطبقات والمرفقات والبيانات الوصفية إن وُجدت. إذا النص المفروض حذفه لسه موجود، أوقف المشاركة. عدم العثور على علامة واحدة مش شهادة خلو الملف من كل مادة خاصة، ولا يعطي إذنًا بالمشاركة.</dd></div>
          </dl>
          <p><strong>جرّب على ملف تدريب:</strong> اكتب العلامة الاصطناعية وسطر نتيجة مسموح به على صفحة اختبار، غطِّ العلامة بشَكل منفصل وصدّر PDF. جرّب البحث عن العلامة أو استخراج نص الملف. بعدين أنشئ ملفًا ثانيًا من السطر المسموح وحده، وتحقّق إنه بقي قابلًا للقراءة وإن العلامة مش موجودة في النص المستخرج. سجّل فرق النتيجتين ومصدر الفحص. لا تستخدم ملفًا حقيقيًا حساسًا في التجربة ولا ترفع الملف إلى أداة خارجية. المثال مش مراجعة لملف شخصي أو نتيجة فحص ملف تسليمك.</p>
          <div className={styles.evidenceSheetActions}>
            <ProductionReference referenceKey="pdf-sharing" href="/learn/production/18#release-pdf-text-layer" className={styles.secondary}>راجع الفرق بين شكل الصفحة وطبقة النص</ProductionReference>
            <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>افتح قالب فحص إزالة النص قبل المشاركة</a>
          </div>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="demo-caption-sharing-scope">
          <h3 id="demo-caption-sharing-scope">الفيديو الجديد ببيانات تدريب. هل النص المصاحب من نفس النسخة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> أعدنا تصوير العرض بحساب اصطناعي، لكن في حزمة التسليم ملف ترجمة من التسجيل الأول فيه اسم شخص حقيقي. مشاهدة الفيديو بدون تشغيل الترجمة ما بتكشف الملف المرفق، واستبدال الفيديو وحده ما بيحدّث النص.</p>
          <p>سجّل «الصورة الجديدة روجعت؛ النص المصاحب غير صالح للمشاركة». جهّز ترجمة أو بديلًا مكتوبًا من النسخة المسموح نشرها، بدل نشر القديم أو الاكتفاء بإخفاء زر الترجمة. إذا ما في بديل مسموح، سجّل إن بديل القراءة مش جاهز؛ لا تقل إن العرض متاح بالنص.</p>
          <p>قبل المشاركة، افتح الحزمة النهائية وافحص الفيديو بالصوت وكتمه، وكل ملف ترجمة أو نص مرفق، وتأكد إن التوقيت والمضمون بيعكسوا النسخة نفسها. لا تكتب الاسم الحقيقي في تقرير الفحص. ما فحصنا أو شاركنا ملفات حقيقية في هذا المثال.</p>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>افتح قالب مراجعة النص قبل المشاركة</a>
        </section>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>ارجع للقالب وسجّل شو فحصت قبل المشاركة</a>
        <DemoExampleReturn caseId="demo-sharing-check" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-follow-up-experiment" className={styles.jumpTarget}>كيف تحوّل ملاحظة من العرض لتجربة صغيرة؟</summary>
        <p><strong>مثال افتراضي:</strong> بعد الديمو، طالب سأل: «لما أضغط حفظ، الواجب بيروح للدكتور؟». التطبيق بيضيفه لقائمة الطالب الخاصة فقط.</p>
        <dl className={styles.concepts}>
          <div><dt>الملاحظة، مش السبب</dt><dd>الطالب ما عرف وين بيروح الواجب. ممكن اسم الزر مبهم، بس ملاحظة واحدة ما بتثبت السبب ولا بتطلب ميزة إرسال.</dd></div>
          <div><dt>تغيير واحد للتجربة</dt><dd>جرّب نص «احفظ بقائمتي» بدل «حفظ»، بدون تغيير طريقة الحفظ أو إضافة إرسال. استخدم واجبًا وحسابًا تجريبيين.</dd></div>
          <div><dt>شو تقيس؟</dt><dd>قبل الضغط اسأل المتعلّم «وين بتتوقّع تلاقي الواجب؟» من غير تلميح. بعد الضغط، شوف إذا قدر يلاقيه في قائمته بدون مساعدة. سجّل المتوقع والملاحظ، ولا تقل إن النص الجديد أفضل إذا لسه ما جرّبته.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="demo-feedback-coached">
          <h3 id="demo-feedback-coached">الطالب عرف وين الواجب بعد ما دلّيناه. هل النص الجديد كفى؟</h3>
          <p><strong>متابعة افتراضية:</strong> جرّب نفس الطالب زر «احفظ بقائمتي» بعد ما شرح له الفريق إن الواجب بيروح لقائمته الخاصة. اختار القائمة الصح. هالنتيجة بتبيّن إنه وصل بعد الشرح، مش إنه فهم الزر وحده من أول مرة.</p>
          <p>اكتب «وجد الواجب بعد تلميح؛ الفهم من دون تلميح لم يُفحص». لو بدك تفحص وضوح النص، خلّي مشاركًا تجريبيًا ما شاف الشرح يقرأه، وسجّل توقعه قبل الضغط وأول مكان بحث فيه. إذا اضطررت تساعده، سجّل المساعدة وخلّي النتيجتين منفصلتين. ما انعمل فحص مستخدمين حقيقي هون.</p>
        </section>
        <DemoExampleReturn caseId="demo-follow-up-experiment" />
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
        <DemoExampleReturn caseId="demo-assisted-first-use" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="demo-without-audio" className={styles.jumpTarget}>لو المشاهد سكّر الصوت، رح يفهم شو صار بالديمو؟</summary>
        <p><strong>مثال افتراضي:</strong> بالفيديو، بتضغط «حفظ» وبيظهر واجب جديد. بالصوت وحده شرحت إنك استخدمت بيانات اصطناعية وإنك تحقّقت من ظهور الواجب بالقائمة فقط، مش من حفظه في قاعدة البيانات.</p>
        <dl className={styles.concepts}>
          <div><dt>أضف نصًا متزامنًا</dt><dd>اكتب الكلام والحدود المهمة كنص متزامن مع التسجيل. راجع التسميات الآلية بنفسك؛ خطأ صغير مثل سقوط كلمة «ما» من «ما فحصنا قاعدة البيانات» بيقلب المعنى.</dd></div>
          <div><dt>اعطِ بديلًا نصيًا بجانب الفيديو</dt><dd>صف الإجراء والنتيجة المرئية، مش الكلام بس. مثال: «ضغطت حفظ لواجب تجريبي؛ ظهر الواجب في القائمة دون تحديث. الحفظ في قاعدة البيانات لم يُفحص». إذا ما ظهر شيء في التسجيل، اذكره كغير معروض بدل وصفه كملاحظة.</dd></div>
          <div><dt>جرّب النسخة النهائية عند كتم الصوت</dt><dd>افتح التسجيل بحساب مسموح له بالمشاهدة ومن شاشة صغيرة. تأكّد إن النص ما بغطّي زر الحفظ أو رسالة التأكيد، وإن القارئ يقدر يوصل للبديل المكتوب بدون تشغيل الفيديو. هذا فحص لوضوح العرض، مش إعادة لاختبار الحفظ.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="demo-caption-edit">
          <h3 id="demo-caption-edit">النص كان مضبوط قبل القص. هل ظلّ متزامن بعده؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> بالنسخة الأولى، رسالة ظهور الواجب طلعت عند <bdi dir="ltr">00:45</bdi> ومعها النص «ظهر الواجب بالقائمة». قصّ الفريق عشر ثوانٍ من المقدّمة. بالفيديو النهائي، الرسالة صارت عند <bdi dir="ltr">00:35</bdi>، لكن النص استُخدم بتوقيته القديم، فظل يظهر عند <bdi dir="ltr">00:45</bdi>.</p>
          <p>الكلام نفسه صحيح، بس النص تأخّر عشر ثوانٍ عن الإجراء اللي بوصفه. فحص النسخة الأولى ما بكفّي. على الملف أو الرابط النهائي، اكتم الصوت وقارن وقت ظهور الرسالة بوقت النص، وراجع كمان إن جملة «الحفظ في قاعدة البيانات لم يُفحص» ما انشالت مع القص.</p>
          <p>دوّن معرّف التسجيل النهائي ورابط البديل المكتوب المسموح للجمهور بفتحه، والمواضع اللي فحصتها. إذا البديل وحده جاهز، اذكر إنه متاح وما تعتبر تزامن النص بالفيديو مجرّب. ما راجعنا تسجيلًا فعليًا بالمثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby={DEMO_STATUS_WITHOUT_COLOR_ID}>
          <h3 id={DEMO_STATUS_WITHOUT_COLOR_ID} tabIndex={-1} className={styles.jumpTarget}>إذا اختفى اللون، بتقدر تميّز النتيجتين؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> ملخّص العرض حطّ نقطة خضراء جنب المحاولة الأولى ونقطة برتقالية جنب الثانية، من غير أسماء للحالات. في نسخة مطبوعة بتدرّج رمادي، الألوان ما عاد تكفي لنعرف أي واجب ظهر وأي واحد ظلّ قيد الانتظار.</p>
          <dl className={styles.concepts}>
            <div><dt>المحاولة الأولى</dt><dd>ظهر الواجب بالقائمة. الحفظ في قاعدة البيانات لم يُفحص.</dd></div>
            <div><dt>المحاولة الثانية</dt><dd>ظلّ طلب الحفظ قيد الانتظار عند انتهاء العرض. النتيجة النهائية غير معروفة، مش فشل مؤكّد.</dd></div>
          </dl>
          <p>اكتب الوصف جنب كل حالة؛ خَلّي اللون إشارة إضافية مش المعلومة الوحيدة. جرّب النسخة النهائية بدون الاعتماد على اللون وعلى شاشة صغيرة، وشوف إذا كل وصف لسه واضح ومربوط بمحاولته. هذا فحص لقراءة ملخّص العرض، مش اختبار للحفظ. ما فحصنا ملفًا حقيقيًا في المثال.</p>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>ارجع للقالب وسجّل فحص وضوح الحالات</a>
        </section>
        <p>المثال للتدريب؛ فحص التسجيل الفعلي لسه «لم يُنفّذ» لحد ما تجرّب نسختك.</p>
        <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب العرض وسجّل رابط البديل النصي</a>
        <DemoExampleReturn caseId="demo-without-audio" />
      </details>
    </ProductionReadingScope>
  );
}
