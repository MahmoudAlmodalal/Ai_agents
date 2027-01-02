import { PORTFOLIO_SHEET_FILENAME } from '@/src/data/productionTrack';
import { PORTFOLIO_SHEET_ID, PRODUCTION_OUTPUT_ID, PRODUCTION_WORKSHEETS, PRODUCTION_WORKSHEET_DIRECTORY_PATH, TEST_EVIDENCE_WORKSHEET_ID, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { PROJECT_TEST_RESULTS_DRAFT } from '@/src/data/projectStarterDrafts';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';

const lessonNumber = new Intl.NumberFormat('ar', { numberingSystem: 'arab' });

function ApplyToPortfolio({ label }: { label: string }) {
  return <a href="#portfolio-blank-template" className={`${styles.secondary} no-print mt-2`}>{label}</a>;
}

export function PortfolioEvidenceSheet({ template }: { template: string }) {
  return (
    <ProductionReadingScope kind="portfolio">
      <p className={styles.eyebrow}>قالب اختياري</p>
      <h2 id="portfolio-evidence-title">اجمع أدلة مشروعك لملف الإنجاز</h2>
      <p>نزّل ملف <code dir="ltr">{PORTFOLIO_SHEET_FILENAME}</code> أو انسخ القالب لمستودع مشروعك. هو فهرس فارغ لروابط أدلتك، مش حزمة ملفات المحاضرات. بعد كل محاضرة أضف اللي جرّبته والنتيجة اللي شفتها ورابط الدليل. القالب ما بحفظ شيء بالمنصّة ولا بيسجّل نجاح اختبارات.</p>
      <ProductionReferenceStatus />
      <OpenDetailsFragment prefix="portfolio-" openBeforeNavigation allowNestedTarget />
      <details className={styles.workshopHelp}>
        <summary id={PORTFOLIO_SHEET_ID} className={styles.jumpTarget}>افتح قالب أدلة ملف الإنجاز</summary>
        <nav aria-labelledby="portfolio-section-index" className={styles.lessonContents}>
          <h3 id="portfolio-section-index" tabIndex={-1} className={styles.jumpTarget}>اختصارات فهرس الأدلة</h3>
          <ul>
            <li><a id="portfolio-shortcut-blank-template" className={styles.jumpTarget} href="#portfolio-blank-template">انتقل للقالب الفارغ</a></li>
            <li><a id="portfolio-shortcut-exact-evidence" className={styles.jumpTarget} href="#portfolio-exact-evidence">حدّد مكان الدليل داخل التقرير</a></li>
            <li><a id="portfolio-shortcut-claim-scope" className={styles.jumpTarget} href="#portfolio-claim-scope">اضبط الجملة حسب اللي فُحص</a></li>
            <li><a id="portfolio-shortcut-reviewer-access" className={styles.jumpTarget} href="#portfolio-reviewer-access">تأكّد شو بيقدر المراجع يفتح</a></li>
          </ul>
        </nav>
        <div className={styles.traceTakeaways}>
          <p><strong>مثال افتراضي لسطر واحد في الفهرس:</strong> هاي صياغة للتدريب، مش فحص نفّذناه على مشروعك.</p>
          <dl className={styles.concepts}>
            <div><dt>الحالة والنسخة</dt><dd>المحاضرة ١٥: حفظ واجب بعنوان صالح في بيئة اختبار على النسخة «أ».</dd></div>
            <div><dt>المتوقّع والمشاهَد في المثال</dt><dd>المتوقّع ظهور واجب واحد بعد الحفظ. في المثال ظهر واجب واحد بالقائمة.</dd></div>
            <div><dt>الدليل وحدّه</dt><dd>اربط السطر بتقرير الفحص الذي تملكه. الحالة ما اختبرت الحفظ بعد انقطاع الاتصال. إذا ما عندك تقرير، لا تحط رابطًا وهميًا.</dd></div>
          </dl>
          <ProductionReference referenceKey="test-worksheet" href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} className={styles.secondary}>افتح قالب توثيق الاختبار نفسه</ProductionReference>
        </div>
        <section className={styles.traceTakeaways} aria-labelledby="portfolio-exact-evidence">
          <h3 id="portfolio-exact-evidence" tabIndex={-1} className={styles.jumpTarget}>تقرير واحد فيه أكثر من نتيجة. وين أشير داخل الملف؟</h3>
          <p><strong>مثال افتراضي:</strong> في تقرير النسخة «أ»، الحالة <bdi dir="ltr"><code>QA-11</code></bdi> نجحت في إظهار الواجب بعد الحفظ. فحص ظهور الواجب بعد تحديث الصفحة مسجّل تحت <bdi dir="ltr"><code>QA-12</code></bdi>، وحالته «لم يُشغّل».</p>
          <p>اكتب <bdi dir="ltr"><code>QA-11</code></bdi> وروابط القسم أو اسم عنوانه ورقم النسخة بجانب النتيجة اللي يدعمها. فتح التقرير لحاله ما بيثبت كل الحالات؛ لا تنقل نجاح الأولى إلى الثانية. إذا الرابط ما بيوصل لعنوان محدّد، اذكر رقم الصفحة أو معرّف الحالة حتى يلاقيها المراجع.</p>
          <p>إذا ما عندك دليل مناسب، خلّي النتيجة غير مؤكّدة أو «لم يُشغّل» حسب اللي صار. الأرقام في المثال معرّفات تدريبية، مش نتائج مشروعك.</p>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>الرابط نفسه، بس التقرير اتبدّل. أي نسخة أربط؟</summary>
            <p><strong>مثال افتراضي:</strong> يوم الاختبار كان ملف التقرير فيه نتيجة النسخة «أ». بعدين اتحدّث نفس الملف على الفرع وصار يعرض نتائج النسخة «ب». الرابط لآخر نسخة من الملف ما عاد يثبت نتيجة «أ».</p>
            <p>إذا التقرير محفوظ في <bdi dir="ltr">Git</bdi>، اربط نسخة الملف عند معرّف التعديل اللي فيه نتيجة «أ»، واكتب معرّف الحالة. فرّق بين معرّف تعديل ملف التقرير ومعرّف نسخة التطبيق اللي اختبرتها. إذا ما عندك النسخة القديمة أو رابط مسموح للمراجع، وثّق هالحدّ بدل ما تستبدل الدليل بنتيجة «ب».</p>
            <p><strong>ولو صدّرنا التقرير بعد الاختبار بأيام؟</strong> في مثال افتراضي، فحصنا النسخة «أ» يوم الاثنين، وصدّرنا نفس نتيجة التشغيل إلى <bdi dir="ltr">PDF</bdi> يوم الخميس بعد تجهيز النسخة «ب». تاريخ تصدير الملف مش تاريخ تشغيل الاختبار، وما بيثبت إن «ب» انجرّبت.</p>
            <p>خلي وقت التشغيل ومعرّف النسخة مرتبطين بالنتيجة. إذا تاريخ الفحص مش موجود، اكتب «وقت الفحص غير مؤكّد» بدل ما تنقل تاريخ الملف. لو جرّبت «ب» لاحقًا، أضف سطرًا جديدًا بدليله وما تستبدل نتيجة «أ».</p>
          </details>
          <ProductionReference referenceKey="test-report" href={`/templates#${PROJECT_TEST_RESULTS_DRAFT.id}`} className={styles.secondary}>افتح مسودة لتوثيق كل حالة في تقرير الاختبار</ProductionReference>
          <ApplyToPortfolio label="دوّن مكان دليلك في القالب الفارغ" />
          <a href="#portfolio-shortcut-exact-evidence" className={`${styles.secondary} no-print mt-2`}>ارجع لاختصار مكان الدليل</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="portfolio-claim-scope">
          <h3 id="portfolio-claim-scope" tabIndex={-1} className={styles.jumpTarget}>شو الجملة اللي بيدعمها الدليل فعلًا؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الفريق جرّب حفظ واجب بحساب طالب تجريبي على شاشة كبيرة. الواجب ظهر بالقائمة. ما جرّب الحفظ على الجوال، وما فحص ظهور الواجب بعد إعادة التحميل.</p>
          <p><strong>بدل:</strong> «الحفظ شغّال على كل الأجهزة».</p>
          <p><strong>اكتب:</strong> «على النسخة أ وفي بيئة الاختبار، ظهر الواجب في قائمة الطالب على شاشة كبيرة بعد الحفظ. الجوال وإعادة التحميل لم يُفحصا».</p>
          <p>إذا جرّبت الجوال لاحقًا، اربط نتيجته بسطر منفصل يذكر البيئة والنسخة. لا توسّع الجملة الأولى بناءً على دليل من حالة ثانية، ولا تعتبر ظهور الواجب بالقائمة دليلًا على بقاء البيانات.</p>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>عندي دليل لكل خطوة، بس من نسختين. بقدر أجمعهم؟</summary>
            <p><strong>مثال افتراضي:</strong> في النسخة «أ»، الطالب حفظ واجبًا تجريبيًا وظهر بالقائمة، لكن ما اختبر تحديث الصفحة. في النسخة «ب»، الطالب حدّث الصفحة وظهر واجب قديم كان مجهّزًا قبل الفحص؛ ما جرّب حفظ واجب جديد.</p>
            <p>اكتب سطرين واربط كل نتيجة بدليلها: «أ: ظهور الواجب بعد الحفظ» و«ب: ظهور سجل قديم بعد التحديث». لا تجمعهم كدليل إن الواجب المحفوظ حديثًا ظلّ موجودًا بعد التحديث على «ب». إذا هاي هي الجملة المطلوبة، جرّب الحفظ والتحديث على نفس النسخة وبنفس معرّف الواجب. الرحلة المجمّعة لم تُفحص في المثال.</p>
          </details>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>عندي تقرير ونسخة PDF منه. أنسبهم لتجربتين؟</summary>
            <p><strong>مثال افتراضي:</strong> فحص الفريق ظهور واجب بعد الحفظ على النسخة «ب» مرة واحدة. التقرير الأصلي والملف المصدّر <bdi dir="ltr">PDF</bdi> بيعرضوا نفس الحالة ومعرّف التشغيل <bdi dir="ltr"><code>RUN-07</code></bdi>. ما صار فحص جديد وقت التصدير.</p>
            <dl className={styles.concepts}>
              <div><dt>عدد مرات التشغيل المؤكّدة</dt><dd>تشغيل واحد، مش اثنين. الملف الثاني طريقة أخرى لعرض نفس النتيجة.</dd></div>
              <div><dt>شو تكتب في الفهرس؟</dt><dd>سطر واحد بمعرّف التشغيل ونسخة التطبيق. اربط الأصل المسموح أو النسخة المصدّرة منه، واذكر إنها من نفس التشغيل إذا أدرجت الرابطين.</dd></div>
              <div><dt>إذا ما قدرت تربط الملفين بالتشغيل؟</dt><dd>اكتب «علاقة الملفين بالتشغيل غير مؤكّدة». لا تعدّهما تشغيلين مستقلّين من اختلاف اسم الملف أو وقت تصديره.</dd></div>
            </dl>
            <p>إذا أعدت الفحص فعلًا، سجّل معرّف التشغيل الجديد وما شاهدته فيه كسطر مستقل، حتى لو النتيجة كانت مطابقة.</p>
          </details>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>قست وقت النسخة الجديدة بس. بقدر أقول إنها أسرع؟</summary>
            <p><strong>مثال افتراضي:</strong> نتائج البحث ظهرت بعد ثانية واحدة في تجربة وحدة على النسخة «ب». ما في قياس للنسخة «أ». اربط سجل القياس بعبارة «ثانية واحدة في تجربة البحث المحدّدة»، واكتب «المقارنة مع النسخة السابقة لم تُنفّذ». ما تكتب «البحث صار أسرع».</p>
            <p>إذا بدك تقارن، سجّل القياسين لنفس البحث والبيانات وظروف التشغيل. لا تقارن فتحًا أوليًا لنسخة مع محاولة ثانية لنسخة تانية بعد ما صارت البيانات جاهزة. احتفظ بنتائج المحاولات، وما تعمّم رقم تجربة وحدة على كل المستخدمين.</p>
          </details>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>لقطة الشاشة بتعرض ثلاث نتائج. هل هي كل النتائج؟</summary>
            <p><strong>مثال افتراضي:</strong> لقطة لقائمة الواجبات في النسخة «أ» بتبيّن فلتر «الواجبات المفتوحة»، الصفحة ١، وثلاثة صفوف. الفريق ما فتح صفحة ثانية وما نزّل ملف التصدير. وما في عدّ مستقل لكل الواجبات.</p>
            <p><strong>الصياغة المناسبة:</strong> «ظهر ثلاثة صفوف في الصفحة الأولى مع فلتر الواجبات المفتوحة». ما تقول «هاي كل الواجبات» أو «التصدير فيه نفس الصفوف». عدد الصفوف اللي شفناها مش عدد كل السجلات، والتصدير لم يُفحص.</p>
            <p>سجّل الفلتر والصفحة الظاهرين. إذا قصّيت اللقطة وخفيت هالسياق، أضفه بالنص فقط إذا توثّق وقت الفحص. بدون دليل عليه، اكتب إن الفلتر أو الصفحة غير مؤكّدَين. لو مطلوب إثبات التصدير، قارنه بمصدر مستقل من نفس البيانات والفلتر.</p>
            <ProductionReference referenceKey="row-scope" href={productionWorksheetPath(18, 'release-report-row-scope')} className={styles.secondary}>راجع فحص صفوف التصدير في محاضرة ١٨</ProductionReference>
          </details>
          <details className={styles.workshopHelp}>
            <summary id="portfolio-retest-evidence" className={styles.jumpTarget}>أعدت الفحص بعد الإصلاح. شو أعرض عن النتيجتين؟</summary>
            <p><strong>مثال افتراضي:</strong> الفريق اختبر الوصول لزر «تأكيد» بالكيبورد، بنفس المتصفح ونفس العرض <bdi dir="ltr">320px</bdi> ومن زر فتح المراجعة. في النسخة «أ»، التركيز طلع من المراجعة قبل ما يوصل لـ«تأكيد». في النسخة «ب»، وصل للزر وصار التركيز ظاهر، بس الفريق ما ضغط <kbd dir="ltr">Enter</kbd> وما فحص الحفظ.</p>
            <dl className={styles.concepts}>
              <div><dt>قبل الإصلاح · <bdi dir="ltr"><code>FOCUS-01-A</code></bdi></dt><dd>الوصول لزر «تأكيد» فشل على النسخة «أ». اربط تقرير الفحص الأول بسطر مستقل.</dd></div>
              <div><dt>بعد الإصلاح · <bdi dir="ltr"><code>FOCUS-01-B</code></bdi></dt><dd>الوصول للزر نجح على النسخة «ب» ضمن نفس الشروط. التفعيل والحفظ لم يُفحصا في الإعادة.</dd></div>
            </dl>
            <p>في العرض قل «أعدنا فحص الوصول للزر ونجح على ب». ما تقول «الحفظ بالكيبورد صار ناجحًا». نتيجة الإعادة ما بتمسح الفشل الأول، ولا بتعوّض اختبار الخطوات اللي ما جرّبتها.</p>
            <ProductionReference referenceKey="keyboard-path" href={productionWorksheetPath(15, 'qa-proof-keyboard-path')} className={styles.secondary}>راجع الفرق بين الوصول للزر وتفعيله</ProductionReference>
          </details>
          <ProductionReference referenceKey="partial-journey" href={productionWorksheetPath(15, 'qa-proof-partial-journey')} className={styles.secondary}>راجع مثال خطوة نجحت وخطوة لم تُفحص</ProductionReference>
          <ApplyToPortfolio label="اكتب حدود دليلك في القالب الفارغ" />
          <a href="#portfolio-shortcut-claim-scope" className={`${styles.secondary} no-print mt-2`}>ارجع لاختصار حدود الدليل</a>
        </section>
        <aside className={styles.traceTakeaways} aria-labelledby="portfolio-reviewer-access">
          <h3 id="portfolio-reviewer-access" tabIndex={-1} className={styles.jumpTarget}>إتاحة الدليل للمراجع</h3>
          <p><strong>الرابط بيفتح عندك بس؟</strong> في المثال، الاختبار انشغّل، لكن تقريره الخاص ما فتح للمراجع. خَلّي نتيجة الفحص كما هي، وسجّل إتاحة الدليل «غير متاح للمراجع». وإذا ما جرّبت صلاحياته، اكتب «لم تُتحقّق الإتاحة» بدل ما تفترض إنه فتح.</p>
          <p>لا تغيّر صلاحيات الملف عشان تمرّر التسليم. لو مسموح تشارك ملخّصًا منقّحًا، اربطه بنفس النسخة والنتيجة واختبر وصول الشخص المقصود. لا تضع رابطًا خاصًا في ملف إنجاز للنشر، ولا تشارك رموز وصول أو بيانات أشخاص.</p>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>التقرير فتح، بس مرفق النتيجة لا. شو أسجّل؟</summary>
            <p><strong>مثال افتراضي:</strong> المراجع قدر يفتح تقرير اختبار الحفظ للنسخة «ب»، لكن رابط لقطة النتيجة داخله طلب صلاحية. سجّل «التقرير متاح، مرفق النتيجة غير متاح للمراجع». نجاح فتح التقرير ما بكفّي لإثبات إتاحة المرفق، والنتيجة المسجّلة ما بتتغيّر بسبب الصلاحية.</p>
            <p>إذا في دليل بديل مسموح، تأكّد إنه لنفس الحالة والنسخة وافحص فتحه بصلاحيات المراجع. إذا ما في بديل قابل للمراجعة، اترك هالحدّ واضحًا بالفهرس بدل ما توسّع صلاحيات الملف من نفسك.</p>
          </details>
          <p className="mt-2"><strong>ولو نفس الرابط بيفتح نسختين حسب صلاحية الحساب؟</strong> في مثال افتراضي، بحساب الكاتب ظهر سطر <bdi dir="ltr"><code>QA-21</code></bdi> للنسخة «أ» وفيه النتيجة. بحساب المراجع فتح التقرير نفسه، بس ظهر الملخّص العام فقط. سجّل «التقرير فتح؛ نتيجة الحالة المحدّدة مش ظاهرة للمراجع». فتح الرابط ما بيثبت إتاحة النتيجة، وغيابها بهالعرض ما بيعني إن الاختبار فشل.</p>
          <p>في مشروعك افحص معرّف الحالة والنسخة والنتيجة في العرض المسموح للمراجع. إذا ظهروا كلهم، سجّل شو ظهر. إذا فتحت التقرير وما فحصت السطر، اكتب «فتح التقرير؛ إتاحة السطر لم تُفحص». لا تستخدم صلاحيات الكاتب بديلًا عن فحص المراجع.</p>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>الملخّص المنقّح فتح. هل فيه الدليل المطلوب؟</summary>
            <p><strong>مثال افتراضي:</strong> شرط التسليم إن إرسال واجب بلا عنوان يعرض سبب الرفض وما ينشئ سجلًا. الملخّص المسموح بالمشاركة يُظهر رسالة «العنوان مطلوب»، لكن نتيجة قراءة مخزن الاختبار مش موجودة فيه.</p>
            <p>اكتب «الملخّص متاح وبيبيّن رسالة الرفض؛ عدم إنشاء سجل لا يمكن مراجعته من هذا الملخّص». إتاحة الملخّص ما بتبدّل نتيجة التقرير الأصلي، وما بتكفي لإثبات الشرطين للمراجع.</p>
            <p>إذا مسموح، أضف نتيجة قراءة منقّحة من نفس الحالة والمحاولة، مع معرّف غير حساس ونسخة التطبيق. إذا بدك تعيد الفحص ببيانات اصطناعية للمشاركة، سمِّها محاولة جديدة ووثّقها لحالها. لا تكشف الأصل الخاص، ولا تقدّم الإعادة كأنها نفس الفحص.</p>
          </details>
          <details className={styles.workshopHelp}>
            <summary className={styles.jumpTarget}>المراجع قدر يفتح الدليل. هل بنحط نفس الرابط في النسخة العامة؟</summary>
            <p><strong>مثال افتراضي:</strong> المراجع المصرّح له فتح نتيجة الحالة <bdi dir="ltr"><code>REVIEW-21</code></bdi> في التقرير الخاص. نسخة ملف الإنجاز العامة جمهورها مختلف. فتح التقرير بحساب المراجع يثبت وصوله هو، مش صلاحية الرابط للنشر أو وصول زائر بلا حساب.</p>
            <p>خلّي مرجع التقرير الخاص في تسليم المراجع فقط. بالنسخة العامة، إذا مسموح، استخدم ملخّصًا منقّحًا يدعم نفس الجملة وافحص الموضع النهائي بصلاحيات الزائر. إذا ما جهّزت بديلًا، اكتب «الدليل التفصيلي غير متاح للنشر» بدون الرابط الخاص. فحص الزائر لم يُنفّذ في المثال، وما انغيّرت أي صلاحية.</p>
          </details>
          <ProductionReference referenceKey="sharing-check" href={productionWorksheetPath(20, 'demo-sharing-check')} className={styles.secondary}>شوف مثال فحص الرابط بصلاحيات المشاهد</ProductionReference>
          <ApplyToPortfolio label="دوّن شو متاح للمراجع في القالب الفارغ" />
          <a href="#portfolio-shortcut-reviewer-access" className={`${styles.secondary} no-print mt-2`}>ارجع لاختصار إتاحة الدليل</a>
        </aside>
        <section aria-labelledby="portfolio-blank-template" className={styles.traceTakeaways}>
          <h3 id="portfolio-blank-template" tabIndex={-1} className={styles.jumpTarget}>القالب الفارغ لأدلة ملف الإنجاز</h3>
          <MarkdownTemplateCopy id="portfolio-evidence-template" template={template} filename={PORTFOLIO_SHEET_FILENAME} />
          <a href="#portfolio-shortcut-blank-template" className={`${styles.secondary} no-print mt-2`}>ارجع لاختصار القالب الفارغ</a>
        </section>
      </details>
      <nav className="mt-4" aria-label="ارجع إلى مخرجات المحاضرات">
        <p className="mb-2 text-sm font-bold">محتار شو تحط بالفهرس؟ راجع المخرج لتعرف شو مطلوب، أو افتح القالب الفارغ لتوثّق تجربة مشروعك. فتح القالب ما بيبدأ تنزيل.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {PRODUCTION_WORKSHEETS.map(({ lesson, id, artifact }) => (
            <li key={lesson} className="min-w-0 rounded-xl border border-[var(--border-color)] p-3">
              <p className="mb-1 break-words text-sm font-bold">المحاضرة {lessonNumber.format(lesson)}: <code className="[overflow-wrap:anywhere]"><bdi dir="ltr">{artifact}</bdi></code></p>
              <div className="flex flex-wrap gap-2">
                <ProductionReference referenceKey={`output-${lesson}`} href={productionWorksheetPath(lesson, PRODUCTION_OUTPUT_ID)} className={styles.secondary} ariaLabel={`راجع المخرج المطلوب: ${artifact}`}>راجع المخرج المطلوب</ProductionReference>
                <ProductionReference referenceKey={`worksheet-${lesson}`} href={productionWorksheetPath(lesson, id)} className={styles.secondary} ariaLabel={`افتح قالب المحاضرة الفارغ: ${artifact}`}>افتح قالب المحاضرة الفارغ</ProductionReference>
              </div>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-3 text-sm">
        <ProductionReference referenceKey="worksheet-directory" href={PRODUCTION_WORKSHEET_DIRECTORY_PATH} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline underline-offset-4`}>افتح قائمة قوالب الإنتاج</ProductionReference>
      </p>
    </ProductionReadingScope>
  );
}
