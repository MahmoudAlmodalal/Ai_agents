import { PRODUCTION_INCIDENT_LAB_ID } from '@/src/data/productionSupplement';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INCIDENT_CASE_INDEX_ID, INCIDENT_FIRST_REPORT_ID, INCIDENT_BLANK_ID, INCIDENT_COVERAGE_EXAMPLE_ID, INCIDENT_VISIBILITY_EXAMPLE_ID, INCIDENT_WORKSHEET_ID, RELEASE_MISSING_INTERVAL_PATH } from '@/src/lib/productionAnchors';
import { ProductionCaseFinder } from './ProductionCaseFinder';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';

const deviceMix = [
  { label: 'الكمبيوتر', before: { failures: 9, attempts: 1800 }, after: { failures: 1, attempts: 200 } },
  { label: 'الهاتف', before: { failures: 11, attempts: 200 }, after: { failures: 11, attempts: 200 } },
] as const;
const periods = [['before', 'قبل الإصدار'], ['after', 'بعد الإصدار']] as const;
const windows = periods.map(([period, label]) => ({
  label,
  failures: deviceMix.reduce((sum, device) => sum + device[period].failures, 0),
  attempts: deviceMix.reduce((sum, device) => sum + device[period].attempts, 0),
}));

const count = new Intl.NumberFormat('ar-u-nu-arab');
const percent = new Intl.NumberFormat('ar-u-nu-arab', { style: 'percent' });
const decimalPercent = new Intl.NumberFormat('ar-u-nu-arab', { style: 'percent', maximumFractionDigits: 1 });
const scaleMax = 0.04;
const coverageReport = 'خلال ساعة في بيئة الاختبار: ٠ فشل من ٦٠ محاولة وصلت نتيجتها. نتيجة ٤٠ محاولة غير معروفة؛ تغطية القياس ٦٠ من أصل ١٠٠ محاولة. ما في دليل كافٍ لإغلاق الحادث.';
const coverageDownload = 'data:text/plain;charset=utf-8,' + encodeURIComponent('# تقرير تغطية القياس (مثال افتراضي)\n\n' + coverageReport + '\n');

const incidentExamples = [
  ['incident-example-no-errors', 'صفر أخطاء أو لا بيانات'],
  ['incident-example-stale-sample', 'تحديث اللوحة مش وصول قياس جديد'],
  ['incident-example-counter-reset', 'العدّاد رجع للصفر بعد إعادة التشغيل'],
  ['incident-example-before-request', 'تعطّل قبل وصول طلب الحفظ'],
  [INCIDENT_COVERAGE_EXAMPLE_ID, 'نتائج ناقصة'],
  ['incident-example-device-mix', 'اختلاف خليط الأجهزة'],
  ['incident-example-rollout-split', 'قياس الفشل حسب النسخة قبل توسيع النشر'],
  ['incident-example-volume', 'النسبة نزلت وعدد الفشل زاد'],
  ['incident-example-combined-rate', 'متوسط النسب مش نسبة كل المحاولات'],
  ['incident-example-close', 'شروط إغلاق الحادث'],
  ['incident-example-two-changes', 'تخفيف بعد تغييرين معًا'],
  ['incident-example-new-session', 'الصفحة متاحة والدخول الجديد غير مفحوص'],
  ['incident-example-recovery-consecutive', 'التعافي في فترتين متتاليتين'],
  ['incident-example-rounded-rate', 'تقريب النسبة عند حدّ التعافي'],
  ['incident-example-overlapping-windows', 'قراءتان متداخلتان لنسبة الفشل'],
  ['incident-example-attempts', 'محاولة فاشلة أو عملية فاشلة'],
  ['incident-pending-before-recovery', 'الطلبات العالقة'],
  ['incident-example-latency', 'متوسط السرعة والمحاولات البطيئة'],
  ['incident-example-changed-slow-rule', 'نفس المحاولات، بس تغيّر حدّ البطء'],
  [INCIDENT_VISIBILITY_EXAMPLE_ID, 'نجاح الخادم وظهور الواجب'],
  ['incident-example-late-measurement', 'نتيجة وصلت بعد إغلاق الفترة'],
  ['incident-example-duplicate-events', 'تكرار سطر القياس'],
  ['incident-example-alert-delivery', 'إنشاء التنبيه أو وصوله'],
] as const;

type IncidentExampleId = (typeof incidentExamples)[number][0];
const incidentIndexLinkId = (id: IncidentExampleId) => `incident-index-entry-${id}`;

function IncidentExampleReturn({ id }: { id: IncidentExampleId }) {
  return <a href={`#${incidentIndexLinkId(id)}`} className={`${styles.secondary} no-print mt-2`}>ارجع لنفس المثال في فهرس الأعطال</a>;
}

export function IncidentRateExample() {
  return (
    <ProductionReadingScope kind="incident">
      <p className={styles.eyebrow}>قراءة إشارة · أرقام افتراضية</p>
      <h2 id="incident-rate-title" tabIndex={-1} className={styles.jumpTarget}>أخطاء أقل، بس نسبة الفشل أعلى؟</h2>
      <p>قارن محاولات حفظ الواجب خلال فترتين مدة كل وحدة ساعة، واحدة قبل إصدار تجريبي والثانية بعده. نسبة الفشل هي عدد المحاولات الفاشلة مقسومًا على كل محاولات الحفظ.</p>
      <ProductionReferenceStatus />
      <figure className={styles.rateFigure} aria-labelledby="save-rate-chart">
        <figcaption id="save-rate-chart">نسبة فشل الحفظ لكل فترة</figcaption>
        <dl className={styles.rateRows}>
          {windows.map(item => {
            const rate = item.failures / item.attempts;
            return <div className={styles.rateRow} key={item.label}>
              <dt>{item.label}</dt>
              <dd>
                <div className={styles.rateTrack} aria-hidden="true">
                  <span className={styles.rateFill} style={{ inlineSize: `${rate / scaleMax * 100}%` }} />
                </div>
                <div className={styles.rateValues}>
                  <strong>{percent.format(rate)}</strong>
                  <span>{count.format(item.failures)} محاولة فاشلة من {count.format(item.attempts)} محاولة</span>
                </div>
              </dd>
            </div>;
          })}
        </dl>
        <div className={styles.rateScale} aria-hidden="true">
          {[0, 0.02, scaleMax].map(value => <span key={value}>{percent.format(value)}</span>)}
        </div>
      </figure>
      <div className={`${styles.evidenceSheetActions} no-print`}>
        <a href={`#${INCIDENT_FIRST_REPORT_ID}`} className={styles.secondary}>حوّل أرقام الرسم إلى أول سجل مراقبة</a>
        <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>تخطّ الأمثلة وافتح قالب المراقبة الفارغ</a>
      </div>
      <OpenDetailsFragment prefix="incident-example-" openBeforeNavigation />
      <OpenDetailsFragment prefix="incident-pending-before-recovery" openBeforeNavigation />
      <h3 id={INCIDENT_CASE_INDEX_ID} tabIndex={-1} className={`${styles.caseIndexTitle} ${styles.jumpTarget}`}>أمثلة قراءة الأعطال</h3>
      <ProductionCaseFinder kind="incident" />
      <nav className={styles.lessonContents} aria-labelledby={INCIDENT_CASE_INDEX_ID}>
        <ul>{incidentExamples.map(([id, label]) => <li key={id}><a id={incidentIndexLinkId(id)} className={styles.jumpTarget} href={`#${id}`}>{label}</a></li>)}</ul>
      </nav>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-no-errors" className={styles.jumpTarget}>شو معنى ما ظهر ولا خطأ؟</summary>
        <dl className={styles.concepts}>
          <div><dt>٠ فشل من ١٠٠ محاولة</dt><dd>نسبة الفشل المرصودة ٠٪ في هاي العيّنة. هذا مش ضمان إن كل الطلبات الجاية رح تنجح.</dd></div>
          <div><dt>٠ فشل من ٠ محاولة</dt><dd>ما في محاولات مسجّلة، فالنسبة غير قابلة للحساب. ما تكتب ٠٪.</dd></div>
          <div><dt>بيانات القياس ما وصلت</dt><dd>ما بنعرف كم محاولة حصلت أصلًا. سجّل «لا توجد بيانات»، وافحص وصول القياس قبل اعتبار الخدمة سليمة.</dd></div>
        </dl>
        <IncidentExampleReturn id="incident-example-no-errors" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-before-request" className={styles.jumpTarget}>الخادم ما سجّل أخطاء. هل كل الطلاب وصلوا للحفظ؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> كرّر الفريق ١٠٠ رحلة بمدخلات صالحة. في ٢٠ منها بقي زر الحفظ غير متاح وما خرج أي طلب. في الـ٨٠ الباقية وصل الطلب وظهر الواجب مرة واحدة كما كان متوقعًا.</p>
        <dl className={styles.concepts}>
          <div><dt>من جهة الخادم</dt><dd>٠ فشل من ٨٠ طلبًا وصلوا، مش ٠ فشل من ١٠٠. الرحلات العشرين ما دخلت في عدّاد الخادم أصلًا؛ مش طلبات ضاع قياس نتيجتها.</dd></div>
          <div><dt>من جهة المستخدم</dt><dd>٢٠ من ١٠٠ رحلة توقّفت قبل الإرسال. سجّلها كتعطّل للرحلة في هذه العيّنة، مش كرفض أو فشل من الخادم.</dd></div>
          <div><dt>شو نراجع قبل الإغلاق؟</dt><dd>إذا الشرط عودة رحلة الحفظ كاملة، خلّي الحادث مفتوحًا. افحص في بيئة اختبار متى بقي الزر غير متاح، وقارن نتائج الرحلة مع الطلبات اللي وصلت. لو ما عندك دليل مستقل لبداية الرحلة، اكتب إن عدد المتوقفين قبل الإرسال غير معروف.</dd></div>
        </dl>
        <p>الأرقام تعليمية؛ ما قسنا رحلة حقيقية، وسبب بقاء الزر غير متاح مش محسوم.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-explicit-cancel">
          <h3 id="incident-explicit-cancel">ما وصل طلب حفظ. هل المستخدم ألغى؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> عدّاد الواجهة سجّل بداية ١٠ رحلات تجريبية. في ٦ منها وصل طلب وظهر الواجب كما هو متوقّع. في رحلتين زر «إلغاء» اتفعّل صراحة قبل إرسال الحفظ. لآخر رحلتين ما في طلب مرتبط ولا حدث بيوضّح كيف انتهتا.</p>
          <p><strong>سجّلها منفصلة:</strong> ٦ رحلات اكتملت، و٢ أُلغيتا صراحة، و٢ نهايتهما غير معروفة. تسجيل ضغطة الإلغاء ما بيوضّح سبب القرار. غياب حدث النهاية مش دليل إن المستخدم ألغى، ولا إن الواجهة تعطّلت.</p>
          <p>حدّد قبل القياس إذا كانت الإلغاءات الصريحة خارج معيار اكتمال الرحلة، وبيّنها بالعدّ حتى لو استبعدتها من النسبة. ما تستبعد الرحلتين المجهولتين باعتبارهما إلغاء. إذا شرط الإغلاق يحتاج نتائج معروفة لمسارات الحفظ، ما بنعلنه متحقّقًا من هالمثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-validation-vs-failure">
          <h3 id="incident-validation-vs-failure">سجّلنا ١٢ رفضًا. هل فشلت ١٢ محاولة صالحة؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> في الاختبار أرسلنا ١٠٠ طلب. عشرة كانت بلا عنوان وانرفضت حسب القاعدة، وتحقّقنا إنها ما أنشأت سجلات. من الـ٩٠ الباقية، انحفظ ٨٨ واجبًا صالحًا وانرفض طلبان صالحان بدل ما ينحفظا.</p>
          <p>سجّل «١٠ حالات رفض متوقّع طابقت القاعدة» و«٢ فشل من ٩٠ محاولة صالحة». عدّاد الرفض الخام فيه ١٢ من ١٠٠، لكنه مش نسبة فشل الحفظ للمدخلات الصالحة. لا تعتمد على كلمة «مرفوض» لحالها. إذا ما قدرت تحدّد شو كان لازم يصير لمحاولة معيّنة، سجّل تصنيفها «غير مؤكّد» بدل إضافتها أو استبعادها بالتخمين. الأرقام تعليمية وليست قياسًا حيًا.</p>
        </section>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التعطّل قبل الإرسال</a>
        <IncidentExampleReturn id="incident-example-before-request" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={INCIDENT_COVERAGE_EXAMPLE_ID} className={styles.jumpTarget}>شو نكتب إذا جزء من نتائج الحفظ ما وصل؟</summary>
        <OpenDetailsFragment prefix={INCIDENT_COVERAGE_EXAMPLE_ID} openBeforeNavigation />
        <p>العداد عند مدخل الخدمة سجّل ١٠٠ محاولة حفظ. سجلّ النتائج وصلته ٦٠ نتيجة، وكلها ناجحة. هذا مش معناه إن الـ١٠٠ محاولة نجحت.</p>
        <p>{coverageReport}</p>
        <p><strong>شو ممكن نحكي عن المعدّل الكلّي؟</strong> إذا النتائج الـ٦٠ تخص محاولات مختلفة من أصل الـ١٠٠، فعدد الفشل بين ٠ و٤٠: صفر إذا كل الناقص نجح، و٤٠ إذا كله فشل. هذا نطاق احتمالات من ٠٪ إلى ٤٠٪، مش قياس فعلي ولا توقّع. اكتب «٠ من ٦٠ مقاسة» بدل «٠٪ من كل المحاولات».</p>
        <p>قارن عداد الدخول بسجلّ النتائج لنفس الساعة. إذا ما عندك عداد مستقل لإجمالي المحاولات، اكتب «التغطية غير معروفة» بدل ما تخمّن النسبة.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-coverage-equal-count">
          <h3 id="incident-coverage-equal-count">العدادان بيقولوا ١٠٠. هل نفس المحاولات؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> عدّاد الدخول فيه ١٠٠ معرّف محاولة مختلف للفترة المطلوبة. التقرير فيه ١٠٠ نتيجة ناجحة لمعرّفات مختلفة، بس بعد المطابقة لقينا ٩٨ منها للفترة المطلوبة، ونتيجتين لمحاولتين من فترة سابقة. مش أسطر مكرّرة؛ هي نتائج صحيحة لمحاولات ثانية.</p>
          <p>سجّل «٠ فشل من ٩٨ محاولة مقاسة في الفترة؛ نتيجتان غير معروفتين من أصل ١٠٠». لا تحسب نتيجتي الفترة السابقة مكان الناقصتين، وما تعتبر التغطية كاملة لمجرد إن العددين تساووا. إذا ما عندك معرّفات قابلة للمطابقة، اكتب «تطابق المحاولات غير مؤكّد».</p>
          <p>في مشروعك استخدم معرّفات اصطناعية، وثبّت قاعدة إسناد المحاولة للفترة. سجّل كم نتيجة كانت من خارج الفترة وكم محاولة من الفترة نفسها ظلّت بلا نتيجة. إذا شرط الإغلاق تغطية كاملة، ما تحقق في المثال.</p>
        </section>
        <p>نزّل المثال إذا بدك تراجع الصياغة. لتوثّق قياسات مشروعك، افتح القالب الفارغ بدل نسخ أرقام المثال.</p>
        <div className={styles.evidenceSheetActions}>
          <a className={styles.secondary} href={`#${PRODUCTION_INCIDENT_LAB_ID}`}>جرّب مختبر Python لمطابقة معرّفات المحاولات</a>
          <a className={styles.secondary} download="incident-coverage-example.md" href={coverageDownload}>نزّل مثال التقرير (Markdown)</a>
          <a className={styles.secondary} href={`#${INCIDENT_WORKSHEET_ID}`}>افتح قالب سجل الحادث الفارغ</a>
        </div>
        <p>المحاولات اللي ما وصلت نتائجها بتضلّ مجهولة. أما لو التقرير كتب صفر مكان فجوة معروفة، عندك مخالفة قابلة للفحص في التقرير، حتى لو السبب لسه مش معروف.</p>
        <ProductionReference referenceKey="report-gap" className={styles.secondary} href={RELEASE_MISSING_INTERVAL_PATH}>ارجع لمثال فجوة القياس في ملف التصدير</ProductionReference>
        <IncidentExampleReturn id={INCIDENT_COVERAGE_EXAMPLE_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-device-mix" className={styles.jumpTarget}>كيف ترتفع النسبة الكلّية ونسبة الفشل ثابتة بكل نوع جهاز؟</summary>
        <p>تقسيم افتراضي لنفس المحاولات، مش تشخيص لحادث حقيقي. احسب نسبة كل نوع جهاز قبل الإصدار وبعده.</p>
        <dl className={`${styles.concepts} ${styles.detailGrid}`}>
          {deviceMix.map(device => <div key={device.label}>
            <dt>{device.label}</dt>
            <dd>
              {periods.map(([period, label]) => {
                const { failures, attempts } = device[period];
                return <p key={period}>{label}: عدد المحاولات الفاشلة {count.format(failures)} من {count.format(attempts)} ({decimalPercent.format(failures / attempts)}).</p>;
              })}
            </dd>
          </div>)}
        </dl>
        <p>حصة محاولات الهاتف ارتفعت من ١٠٪ إلى ٥٠٪. ونسبة فشل الهاتف أصلًا أعلى في المثال، فارتفعت النسبة الكلّية من ١٪ إلى ٣٪ رغم ثباتها داخل كل نوع جهاز.</p>
        <p><strong>شو تعمل؟</strong> سجّل المعدّل العام ومعدّل كل مجموعة، وابدأ بمقارنة نفس نوع الجهاز ونفس العملية. اختلاف طريقة توزيع الطلبات تفسير ممكن، مش إثبات لسبب المشكلة.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-device-unknown">
          <h3 id="incident-device-unknown">الفشل معروف، بس نوع الجهاز مش معروف. وين نعدّه؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> سجل الحفظ فيه ٢٠ محاولة بنتائج مؤكّدة. ١٠ محاولات من الهاتف و٧ من الكمبيوتر نجحت كلها. الثلاث الباقيات فشلن، وسجلّهن ما فيه نوع الجهاز.</p>
          <p><strong>شو تسجّل؟</strong> الإجمالي ٣ فشل من ٢٠ محاولة. ضمن المحاولات المصنّفة: الهاتف ٠ من ١٠، والكمبيوتر ٠ من ٧. اعرض «نوع الجهاز غير معروف: ٣ فشل من ٣» كمجموعة مستقلة، بدل حذفها من الإجمالي أو نسبها للهاتف أو الكمبيوتر بالتخمين.</p>
          <p>غياب نوع الجهاز مش غياب نتيجة المحاولة. ولا يصح تقول إن كل محاولات الهاتف أو الكمبيوتر نجحت، لأن المحاولات غير المصنّفة ممكن تكون من أي نوع. إذا التصنيف شرط لقرار الإغلاق، اتركه معلّقًا وراجع كيف يُسجَّل النوع من غير جمع بيانات شخصية. هاي أرقام تدريب، مش مراقبة فعلية.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق المجموعة غير المعروفة</a>
        </section>
        <IncidentExampleReturn id="incident-example-device-mix" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-rollout-split" className={styles.jumpTarget}>المعدّل العام ضمن الحدّ. هل نوسّع النسخة الجديدة؟</summary>
        <p><strong>مثال افتراضي:</strong> ببيئة الاختبار وجّه الفريق جزءًا من محاولات حفظ الواجب لنسخة جديدة، والباقي للنسخة السابقة. قاعدة التجربة مكتوبة قبل القياس: ما نوسّع النسخة الجديدة إذا تجاوز فشلها ٥٪، ونحسب النسخة اللي خدمت المحاولة فعلًا، مش النسخة اللي كان مفروض تخدمها.</p>
        <dl className={styles.concepts}>
          <div><dt>النسخة السابقة</dt><dd>٠ فشل من ٩٠ محاولة مقاسة (٠٪).</dd></div>
          <div><dt>النسخة الجديدة</dt><dd>٢ فشل من ١٠ محاولات مقاسة (٢٠٪).</dd></div>
          <div><dt>اللوحة الكلّية</dt><dd>٢ فشل من ١٠٠ محاولة مقاسة (٢٪). الرقم صحيح، بس مش هو مقياس قرار توسيع النسخة الجديدة.</dd></div>
        </dl>
        <p><strong>القرار في المثال: لا توسّع الآن.</strong> نسبة النسخة الجديدة تجاوزت حدّها. اكتب البسط والمقام والنسخة المرصودة والفترة. عشر محاولات ما بتكفي لتحكي إن نفس النسبة رح تظهر عند كل الطلاب، والفرق لحاله مش إثبات لسبب الفشل.</p>
        <p>لو معرّف النسخة ناقص لبعض المحاولات، سجّلها «النسخة غير معروفة» ولا توزّعها بالتخمين. إذا التغطية ما بتكفي للحكم، خلّي قرار التوسيع غير مؤكّد بدل استخدام المعدّل الكلّي مكانه.</p>
        <p>ما في نشر أو قياس حي بهالمثال؛ القاعدة والأرقام للتدريب.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الفشل حسب النسخة</a>
          <IncidentExampleReturn id="incident-example-rollout-split" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-volume" className={styles.jumpTarget}>نسبة الفشل نزلت، بس عدد المحاولات الفاشلة زاد. شو نكتب؟</summary>
        <p><strong>مثال افتراضي:</strong> قارنّا ساعتين منفصلتين، وبنفس تعريف محاولة الحفظ والفشل. كل محاولة إلها نتيجة مقاسة في هالمثال.</p>
        <dl className={styles.concepts}>
          {[[5, 100], [10, 500]].map(([failed, total], index) => <div key={total}>
            <dt>{index === 0 ? 'الساعة الأولى' : 'الساعة الثانية'}</dt>
            <dd>{count.format(failed)} محاولات فاشلة من {count.format(total)} ({percent.format(failed / total)}).</dd>
          </div>)}
        </dl>
        <p>اكتب «نسبة الفشل نزلت من ٥٪ إلى ٢٪، وعدد المحاولات الفاشلة زاد من ٥ إلى ١٠». ما منعرف كم طالبًا مختلفًا تأثر؛ ممكن طالب واحد يعيد الحفظ أكثر من مرة. الأرقام ما بتثبت إن زيادة حجم الطلبات سبّبت الفشل.</p>
        <p>راجع شرط الإغلاق المكتوب مسبقًا. إذا كان الحدّ للنسبة، قارن النسبة به. وإذا في حد منفصل للعدد في الساعة، افحصه لحاله. ما تستبدل واحد بالثاني ولا تغلق الحادث بمجرد نزول النسبة. ما في حادث حقيقي أو قياس حي بهالمثال.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-relative-rate-change">
          <h3 id="incident-relative-rate-change" tabIndex={-1} className={styles.jumpTarget}>من ٨٪ إلى ٦٪: نزلت نقطتين ولا ٢٥٪؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> بنفس تعريف الفشل، الساعة الأولى فيها ٨ إخفاقات من ١٠٠ محاولة، والثانية فيها ٦ من ١٠٠، وما في نتائج ناقصة.</p>
          <p><strong>الفرق بين النسبتين:</strong> من ٨٪ إلى ٦٪ يعني نزول نقطتين مئويتين. <strong>الانخفاض نسبةً للقراءة الأولى:</strong> الفرق ٢ من أصل ٨، يعني انخفاض ٢٥٪ مقارنةً بالقراءة الأولى. هاي مش نسبة الفشل الحالية.</p>
          <p>لو شرط الإغلاق إن النسبة تصير ٥٪ أو أقل، الشرط لم يتحقّق: القراءة الحالية ٦٪، حتى لو الانخفاض النسبي ٢٥٪. ولو النص بيقول «تنزل ٢٪» بلا توضيح، اتّفقوا هل المقصود نقطتان ولا انخفاض نسبي قبل ما تحكموا.</p>
          <p>سجّل الأعداد الأصلية وطريقة الحساب. إذا نسبة البداية صفر، التغير النسبي بالطريقة هاي غير قابل للحساب؛ وإذا ما في قراءة بداية، اكتب «المقارنة غير مؤكّدة». هاي أرقام للتعلّم، مش مراقبة حيّة.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فرق النسبة</a>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب تسجيل العدد والنسبة معًا</a>
          <IncidentExampleReturn id="incident-example-volume" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-combined-rate" className={styles.jumpTarget}>كيف كانت النسبة ٢٥٪ و١٪ لنفس الفترتين؟</summary>
        <p><strong>مثال افتراضي:</strong> قارنّا دقيقتين منفصلتين بنفس تعريف محاولة الحفظ، ووصلت نتيجة كل محاولة. بالدقيقة الأولى فشلت محاولة من ٢ (٥٠٪). بالدقيقة الثانية ما فشل إشي من ٩٨ محاولة (٠٪).</p>
        <dl className={styles.concepts}>
          <div><dt>إذا السؤال عن كل المحاولات</dt><dd>اجمع الفشل والإجمالي قبل ما تقسم: ١ فشل من ١٠٠ محاولة = ١٪. الدقيقتان نفس الطول، لكن عدد المحاولات مختلف.</dd></div>
          <div><dt>إذا أعطينا كل دقيقة نفس الوزن</dt><dd>متوسط ٥٠٪ و٠٪ يساوي ٢٥٪. هذا متوسط نسب الدقائق، مش احتمال فشل محاولة من إجمالي الدقيقتين. دوّن أي حساب استخدمت قبل ما تقارن بحدّ التعافي.</dd></div>
          <div><dt>شو يعني للقرار؟</dt><dd>لو الشرط «٢٪ أو أقل من إجمالي محاولات الدقيقتين»، القياس المجمّع حقّق شرط النسبة في المثال. ولو الشرط «٢٪ أو أقل في كل دقيقة»، الدقيقة الأولى تجاوزت الحدّ. نجاح واحد ما بيحقق الشرط الثاني، وما بيثبت وحده إن الحادث انتهى.</dd></div>
        </dl>
        <p>إذا ما عندك الأعداد الأصلية أو في نتائج ناقصة، سجّل إن نسبة كل المحاولات غير مؤكّدة. لا تحسب الدقائق بلا نتائج كأنها ٠٪. هاي أرقام للتوضيح، مش قياسًا فعليًا لخدمة.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق طريقة تجميع النسب</a>
          <IncidentExampleReturn id="incident-example-combined-rate" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-close" className={styles.jumpTarget}>خفّت الأخطاء بعد إجراء مؤقت. هل نغلق الحادث؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> في بيئة الاختبار، أوقف الفريق اقتراحًا اختياريًا وبقي حفظ الواجب اليدوي متاحًا. راقبوا نفس رحلة الحفظ بدل الاكتفاء برسالة إن الإجراء اشتغل.</p>
        <dl className={styles.concepts}>
          <div><dt>قبل الإجراء</dt><dd>٦ محاولات فاشلة من ٢٠٠ (٣٪).</dd></div>
          <div><dt>أول قراءة بعد الإجراء</dt><dd>٠ فشل من ٥ محاولات. هاي إشارة أولية، مش دليل كافٍ لإغلاق الحادث.</dd></div>
          <div><dt>بعد مراقبة فترة قابلة للمقارنة</dt><dd>٢ فشل من ٢٠٠ (١٪). النسبة نزلت، لكن لسه في حالات فشل. راجع معايير التعافي المتفق عليها قبل الإغلاق.</dd></div>
        </dl>
        <p><strong>شو تكتب؟</strong> سجّل وقت الإجراء، النتيجة المرصودة، والشروط اللي لازم تتحقق قبل الإغلاق. نجاح التخفيف مش إثبات لسبب العطل. تابع فحص السبب حتى لو رجعت الخدمة ضمن الحدود المتفق عليها.</p>
        <p><strong>شو رجع بالضبط؟</strong> طول ما الاقتراح الاختياري مطفّي، نتيجة الحفظ بتوصف المسار اليدوي فقط. سجّل حالة الاقتراح «موقوف، رجوعه لم يُفحص». لو شرط الإغلاق يشمل رجوع الاقتراح، تحسّن الحفظ اليدوي ما بكفي. افحص المسار المطلوب قبل ما تعلن إنه رجع.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-recovery-client-builds">
          <h3 id="incident-recovery-client-builds" tabIndex={-1} className={styles.jumpTarget}>الإجمالي تحت الحد. هل تعافت كل نسخة واجهة مدعومة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> شرط الإغلاق هو ٢٪ أو أقل لكل نسخة واجهة مدعومة، مع ٢٠ محاولة مقاسة على الأقل لكل نسخة. في نفس الفترة، الواجهة الجديدة سجلت صفر فشل من ١٠٠، والواجهة الأقدم المدعومة سجلت فشلًا واحدًا من ٢٠. كل النتائج معروفة ومربوطة بنسخة الواجهة التي بدأت المحاولة.</p>
          <p>الإجمالي ١ من ١٢٠، حوالي ٠٫٨٣٪، لكن الأقدم سجلت ٥٪. الشرط ما تحقق للنسخة الأقدم، رغم كفاية حجم القياس لكل نسخة. لا تغلق الحادث من الإجمالي وحده، ولا تستنتج إن سبب الفشل هو كود الواجهة.</p>
          <p>سجّل محاولات كل نسخة ونتيجتها منفصلة. إذا ما عرفت نسخة الواجهة، خلّيها «غير مؤكّدة» بدل نسب المحاولة لأحدث نسخة. ما أجرينا رصدًا حيًا في المثال.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التعافي لكل نسخة</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-close-peak-traffic">
          <h3 id="incident-close-peak-traffic">نفس إجمالي المحاولات. هل رجع الحفظ وقت الذروة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> شرط الإغلاق في هذا المثال يشمل الحفظ لما توصل ١٠٠ محاولة في دقيقة واحدة في بيئة اختبار معزولة. قبل التخفيف وصل ١٢٠ طلب حفظ خلال دقيقتين: ١٠٠ في الأولى و٢٠ في الثانية، وفشلت ٦ محاولات. بعد التخفيف وصل نفس الإجمالي خلال دقيقتين: ٦٠ ثم ٦٠، وكلها نجحت.</p>
          <p><strong>شو ثبت؟</strong> سجّل «٠ فشل من ١٢٠ محاولة موزّعة ٦٠ + ٦٠»، و«التعافي عند ١٠٠ محاولة في الدقيقة لم يُفحص». تحسّن النتيجة في العينة الأخف بالدقيقة لا يثبت رجوع الخدمة عند الذروة، وما بيثبت إن الذروة سبّبت الأعطال الأولى.</p>
          <p><strong>شو بنراجع؟</strong> اكتب حدود الفترة وعدد المحاولات في كل دقيقة، مش الإجمالي لحاله. إذا كان شرط الإغلاق يشمل الذروة، اتركه معلّقًا حتى توثّق نتيجة فحص مكافئ بحمل اصطناعي متفق عليه في بيئة معزولة ومأذون فيها. ما صار فحص أداء حقيقي في المثال.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التوزيع وقت الذروة</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-close-synthetic-traffic">
          <h3 id="incident-close-synthetic-traffic">المراقب جرّب الحفظ ونجح. وين دليل رحلة الطالب؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> اتفق الفريق قبل التخفيف إن قرار الإغلاق يعتمد على نتائج حفظ الطلاب من واجهة التطبيق. بعد التخفيف، لوحة القياس عرضت صفر فشل من ١٠٠ محاولة، لكن سجلّ المصدر بيّن إن المئة كلها طلبات حفظ تجريبية من مراقب آلي بحساب مخصّص للاختبار. ما في قياس لرحلات الطلاب في نفس الفترة.</p>
          <p>سجّل «المراقب الآلي: ١٠٠ من ١٠٠ نجحت في المسار التجريبي» و«حفظ الطلاب من الواجهة: ما في نتائج مرصودة». لا تحسب نجاح المراقب نسبة نجاح عند الطلاب، ولا تعتبر غياب قياسهم إثبات إن ما حدا حاول. خلّي الإغلاق معلّقًا حسب الشرط المتفق عليه.</p>
          <p>وثّق كيف فرّقت بين المصادر من غير نشر بيانات شخصية. إذا ما قدرت تفصل اختبارات المراقب عن حركة المستخدمين، سجّل نسبة مسار الطلاب «غير مؤكّدة» بدل طرح عدد تخميني. هاي أرقام للتدريب، مش مراقبة لخدمة حقيقية.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق مصادر القياس</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-close-duplicate-save">
          <h3 id="incident-close-duplicate-save" tabIndex={-1} className={styles.jumpTarget}>كل عملية انتهت برسالة نجاح. هل حفظنا مرة واحدة لكل عملية؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> معيار التعافي يتطلّب تأكيد حفظ كل واجب وإنشاء سجل واحد فقط لكل عملية مقصودة. في تجربة معزولة من ٢٠ عملية ببيانات اصطناعية، الواجهة عرضت تأكيدًا نهائيًا لكل عملية. في واحدة منها انقطع الرد الأول قبل التأكيد، وظهر النجاح بعد إعادة المحاولة.</p>
          <p><strong>شو أظهرت القراءة المستقلة؟</strong> لقينا ٢١ سجلًا جديدًا. تتبّع دليل الاختبار ربط معرّفين مختلفين <bdi dir="ltr"><code>HW-71</code></bdi> و<bdi dir="ltr"><code>HW-72</code></bdi> بالعملية نفسها <bdi dir="ltr"><code>OP-17</code></bdi>، وواحدًا لكل عملية ثانية. هذول سجلّان فعليان في العينة الافتراضية، مش سطرين نجاح مكرّرين في القياس.</p>
          <p><strong>قرار الإغلاق:</strong> «٢٠ من ٢٠ ظهر إلها تأكيد نهائي، لكن عملية واحدة من ٢٠ أنشأت سجلّين». ما نغلق الحادث لأن شرط عدم التكرار فشل. لو كان عندك العدد ٢١ بدون مطابقة لكل عملية، سجّل الاشتباه وما تجزم أي عملية تكرّرت. الاختلاف ما بيثبت سبب التكرار.</p>
          <p>في مشروعك، استخدم حالة اختبار معزولة ومتفق عليها، وسجّل معرّف العملية ونتيجة تأكيدها والسجلات الجديدة اللي ترتبط فيها. لا تعِد حفظ طلب حقيقي لتجربة الفكرة. ما أجرينا حفظًا أو رصدًا حيًا هون.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التعافي بدون تكرار</a>
        </section>
        <IncidentExampleReturn id="incident-example-close" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-two-changes" className={styles.jumpTarget}>خفّ فشل الحفظ بعد تغييرين. أي واحد ساعد؟</summary>
        <p><strong>مثال افتراضي:</strong> في بيئة اختبار تطبيق الواجبات، فشلت ٨ من ٥٠ محاولة حفظ. الفريق أوقف تصدير التقارير بالخلفية وزاد عدد العمليات اللي بتستقبل طلبات الحفظ في نفس الجولة. في جولة بنفس بيانات الاختبار ونمط الطلبات، فشلت محاولة وحدة من ٥٠.</p>
        <dl className={styles.concepts}>
          <div><dt>النتيجة اللي نقدر نسجّلها</dt><dd>خفّ الفشل من ٨ من ٥٠ إلى ١ من ٥٠ بعد تطبيق التغييرين معًا. أثر كل تغيير لحاله غير معروف، وما منعرف إذا التحسّن بحاجة للاثنين أو لواحد منهم.</dd></div>
          <div><dt>كيف تفحص الفرضية؟</dt><dd>في بيئة معزولة، ثبّت النسخة ونمط الطلبات وتعريف الفشل. قارن الوضع الأول بكل تغيير لوحده وبالاثنين معًا. سجّل نتائج الجولات المنفّذة فقط. إذا ما قدرت تعيد الظروف، اكتب «أثر كل تغيير لم يُفحص» بدل ما تنسب التحسّن للتغيير اللي بتتوقعه.</dd></div>
          <div><dt>شو ما بتعمله؟</dt><dd>لا ترجع تُشغّل التصدير عند المستخدمين لمجرّد اختبار الفرضية. سجّل إنه متوقّف، وإذا رجوعه شرط للإغلاق خلّي القرار معلّق حتى يتحقّق. ما صار فحص لخدمة حقيقية هون.</dd></div>
        </dl>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التغييرات معًا</a>
        <IncidentExampleReturn id="incident-example-two-changes" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-new-session" className={styles.jumpTarget}>الصفحة فتحت. هل الطالب اللي لسه ما سجّل دخوله بقدر يحفظ؟</summary>
        <p><strong>مثال افتراضي:</strong> بعد تخفيف العطل، صفحة البداية فتحت. طالب تجريبي كان مسجّل دخوله من قبل حفظ واجبًا وقرأه بنجاح. الفريق ما جرّب الدخول من جلسة جديدة، وشرط التعافي يشمل الدخول والحفظ.</p>
        <dl className={styles.concepts}>
          <div><dt>شو رجع في المثال؟</dt><dd>فتح الصفحة نجح، والحفظ بجلسة قائمة نجح. تسجيل الدخول من جلسة جديدة لم يُفحص. لا تعتبر الحادث مغلق إذا المسار الكامل شرط للتعافي.</dd></div>
          <div><dt>كيف تفحص الرحلة المطلوبة؟</dt><dd>ابدأ بملف متصفح اختبار منفصل قبل تسجيل الدخول. استخدم حساب طالب تجريبي مصرّح به في بيئة معزولة. افحص الدخول، ثم احفظ واجبًا اصطناعيًا واقرأه بمعرّفه. ما تمسح جلسة المتصفح الأساسية، وما تسجّل أي كلمة مرور في الدليل.</dd></div>
          <div><dt>شو تكتب إذا وقف الفحص عند الدخول؟</dt><dd>سجّل ما ظهر عند محاولة الدخول وأول خطوة توقّفت. في تلك المحاولة فحص الحفظ لم يُنفّذ، مش «الحفظ فشل». احتفظ بدليل الجلسة القائمة منفصلًا. التجربة الجديدة مقترحة وما نفّذناها.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فحص الجلسة الجديدة</a>
          <IncidentExampleReturn id="incident-example-new-session" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-recovery-consecutive" className={styles.jumpTarget}>النسبة الكلّية تحت الحد. هل تحقق شرط التعافي؟</summary>
        <p><strong>مثال افتراضي:</strong> لهذا التمرين، اتفق الفريق قبل المراقبة إن نسبة فشل الحفظ تكون ٢٪ أو أقل في فترتين متتاليتين، كل فترة ١٥ دقيقة وفيها ١٠٠ محاولة على الأقل وصلت نتائجها. راقبوا نفس العملية في نفس بيئة الاختبار، ووصلت نتائج المحاولات كلها.</p>
        <dl className={styles.concepts}>
          <div><dt>الفترة الأولى</dt><dd>١ فشل من ١٠٠ (١٪): ضمن الحد.</dd></div>
          <div><dt>الفترة الثانية</dt><dd>٣ حالات فشل من ١٠٠ (٣٪): فوق الحد، فانقطع التسلسل.</dd></div>
          <div><dt>الفترة الثالثة</dt><dd>٠ فشل من ١٠٠ (٠٪): ضمن الحد، لكنها أول فترة مؤهّلة بعد الانقطاع.</dd></div>
        </dl>
        <p>الإجمالي ٤ من ٣٠٠، أي حوالي ١٫٣٣٪. هذا يوصف كل المحاولات المجمّعة، بس ما بيثبت إن فترتين متتاليتين حققتا الشرط. لا تغلق الحادث بناءً على الإجمالي، وكمل المراقبة. إذا الفترة التالية ناقصة البيانات أو ما فيها العدد المطلوب، ما بتحسبها فترة مؤهّلة.</p>
        <p>سجّل حدّ كل فترة وشروط العدّ وقرار الإغلاق منفصلًا عن معرفة السبب. هاي شروط متفق عليها داخل المثال فقط، مش توصية عامة أو مراقبة نفّذناها فعلًا.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-recovery-low-volume">
          <h3 id="incident-recovery-low-volume">ما فشلت ولا محاولة. ليش الفترة ما تأهّلت؟</h3>
          <p><strong>مثال افتراضي منفصل بنفس الشرط:</strong> في ثلاث فترات متتابعة رصدنا ١٠٠ ثم ١٠ ثم ١٠٠ محاولة. لكل محاولة نتيجة، وكلها ناجحة. الفترة الثانية فيها «٠ فشل من ١٠»، مش فترة بلا بيانات؛ لكن عددها أقل من الـ١٠٠ المطلوبة.</p>
          <p><strong>شو نكتب؟</strong> الأولى والثالثة مؤهّلتان، بس مش متتاليتين حسب الشرط. الثانية لا تتأهّل بسبب حجم العينة، مش بسبب فشل الحفظ أو فقدان القياس. ما تشيلها من الخط الزمني حتى تجمع الأولى والثالثة وتعلن التعافي.</p>
          <p>خلّي الإغلاق معلّق وسجّل العدد لكل فترة وسبب عدم تأهّلها. لو عدد المحاولات نفسه غير مؤكّد، اكتب «حجم القياس غير مؤكّد» بدل ما تسجّل رقمًا من عندك. هذا مثال تدريبي، مش نتيجة رصد حي.</p>
        </section>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق فترات التعافي</a>
        <IncidentExampleReturn id="incident-example-recovery-consecutive" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-rounded-rate" className={styles.jumpTarget}>اللوحة عرضت ٢٫٠٪. هل النسبة الفعلية ضمن الحدّ؟</summary>
        <p><strong>مثال افتراضي:</strong> حدّ الفشل المتفق عليه هو ٢٪ أو أقل، واللوحة تعرض منزلة عشرية واحدة. قارن نافذتين لهما نفس عدد المحاولات المكتملة القياس.</p>
        <dl className={styles.concepts}>
          <div><dt>النافذة أ</dt><dd>٥١ فشلًا من ٢٥٠٠ = ٢٫٠٤٪. اللوحة تعرض ٢٫٠٪، لكن النسبة الفعلية أعلى من الحدّ.</dd></div>
          <div><dt>النافذة ب</dt><dd>٥٠ فشلًا من ٢٥٠٠ = ٢٪ بالضبط. اللوحة تعرض ٢٫٠٪ أيضًا، وشرط النسبة تحقق لهذه النافذة.</dd></div>
          <div><dt>قرار بدون تقريب</dt><dd>حدّ ٢٪ من ٢٥٠٠ يسمح بـ٥٠ فشلًا. قارن الأعداد الأصلية بالحدّ قبل تنسيق النسبة للعرض. إذا ما عندك غير الرقم المقرّب، سجّل «تحقّق الحدّ غير مؤكّد» بدل اعتبار التطابق الظاهري نجاحًا.</dd></div>
        </dl>
        <p>نجاح شرط النسبة لحاله ما بيثبت إن باقي شروط الإغلاق تحققت. الأرقام للتوضيح؛ ما راقبنا خدمة حقيقية.</p>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق النسبة قبل التقريب</a>
        <IncidentExampleReturn id="incident-example-rounded-rate" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-overlapping-windows" className={styles.jumpTarget}>اللوحة كانت خضراء بتحديثين. هل مرّوا فترتين كاملتين؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط إغلاق حادث حفظ الواجب في المثال هو فترتان متتاليتان غير متداخلتين، كل وحدة ١٥ دقيقة وفيها حجم قياس كافٍ. لوحة «آخر ١٥ دقيقة» عرضت ١ فشل من ١٠٠ في قراءتين: الأولى للفترة <bdi dir="ltr">13:00–13:15</bdi>، والثانية للفترة <bdi dir="ltr">13:01–13:16</bdi>، في نفس المنطقة الزمنية.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>القراءتان ضمن حد النسبة في المثال، لكنهما بتتداخلان ١٤ دقيقة. مش فترتين غير متداخلتين، وما بتقدر تجمعهما وتقول إنك قست ٢٠٠ محاولة مختلفة. من دون معرّفات ما بنعرف كم محاولة تكرّرت بينهما.</dd></div>
          <div><dt>شو تعمل؟</dt><dd>اختَر حدودًا ثابتة حسب الشرط: الأولى <bdi dir="ltr">13:00–13:15</bdi> والثانية <bdi dir="ltr">13:15–13:30</bdi>. احسب كل محاولة داخل فترة واحدة وتحقّق من العدد والتغطية والنسبة في كل واحدة. إذا القراءة الثانية المطلوبة لسه ما توفّرت، لا تعتبر شرط الإغلاق متحققًا.</dd></div>
        </dl>
        <p>سجّل حدود الفترات والمنطقة الزمنية بدل تسجيل وقت تحديث الشاشة بسّ. المثال يشرح القرار، مش مراقبة نفّذناها.</p>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق حدود فترات القياس</a>
        <section className={styles.traceTakeaways} aria-labelledby="incident-window-boundary">
          <h3 id="incident-window-boundary">اللوحة بتعرض نفس الدقيقة. ليش كل محاولة في فترة مختلفة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> قاعدة الفريق تعتمد وقت بدء الحفظ: نحسب بداية الفترة وما بنحسب نهايتها. الواجهة قرّبت وقتَي محاولتين لأقرب دقيقة وعرضتهما <bdi dir="ltr">13:15</bdi>، لكن سجل البدء بنفس المنطقة الزمنية ميّز بينهما.</p>
          <dl className={styles.concepts}>
            <div><dt>المحاولة الأولى بدأت <bdi dir="ltr">13:14:59</bdi></dt><dd>تدخل في الفترة الأولى لأنها بدأت قبل الحدّ، حتى لو وصلت نتيجتها في الفترة الثانية.</dd></div>
            <div><dt>المحاولة الثانية بدأت <bdi dir="ltr">13:15:00</bdi></dt><dd>تدخل في الفترة الثانية فقط. هي بداية الثانية، وليست ضمن نهاية الأولى.</dd></div>
          </dl>
          <p>لو عندك الدقيقة المقرّبة فقط، اكتب «إسناد المحاولة للفترة غير مؤكّد». لا توزّع المحاولتين حسب وقت ظهور النتيجة ولا تعتبر تغطية الفترتين كاملة. في مشروعك سجّل حقل الوقت ودقّته وقاعدة الحدّ، وتحقّق من معرّف تجريبي قبل الحدّ وآخر عنده. ما صار فحص لقياس حقيقي هون.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق المحاولات عند الحدّ</a>
        </section>
        <IncidentExampleReturn id="incident-example-overlapping-windows" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-attempts" className={styles.jumpTarget}>محاولتان فشلتا. هل فشلت عمليتا حفظ؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> في بيئة الاختبار، تابع الفريق ١٠ عمليات حفظ. ٨ نجحت من أول مرة. في العمليتين الباقيتين، فشلت المحاولة الأولى، وبعد التحقّق نجحت محاولة ثانية لكل واحدة.</p>
        <dl className={styles.concepts}>
          <div><dt>فشل المحاولات</dt><dd>٢ من ١٢ محاولة شبكة فشلتا، أي حوالي ١٦٫٧٪. المحاولة الثانية تزيد عداد الشبكة، مش عدد عمليات المستخدم.</dd></div>
          <div><dt>النتيجة النهائية للعمليات</dt><dd>٠ من ١٠ عمليات حفظ انتهت بالفشل في هاي العيّنة. هذا ما بيلغي إن عمليتين احتاجتا إعادة، ولا يعني إن الخدمة كانت من غير أخطاء.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>اكتب وحدة القياس مع كل رقم. احسب نتيجة العمليات فقط إذا بتقدر تربط المحاولات بنفس العملية وتعرف نتيجتها النهائية؛ إذا ما قدرت، سجّل إنها غير مؤكدة.</dd></div>
        </dl>
        <p>هذا مثال على قراءة القياس، مش دعوة لإعادة إرسال الحفظ تلقائيًا.</p>
        <IncidentExampleReturn id="incident-example-attempts" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-pending-before-recovery" className={styles.jumpTarget}>الطلبات الجديدة نجحت. شو صار بالطلبات العالقة؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> في بيئة اختبار، تعطّل تجهيز تقارير الواجبات. بعد التخفيف، ٥ من ٥ طلبات جديدة جهّزت ملفات قابلة للفتح. لكن فيه ١٢ طلبًا أُرسلوا قبل التخفيف.</p>
        <dl className={styles.concepts}>
          <div><dt>الطلبات الجديدة</dt><dd>نجاح ٥ من ٥ يصف العيّنة الجديدة، مش مصير الطلبات السابقة.</dd></div>
          <div><dt>الطلبات قبل التخفيف</dt><dd>من أصل ١٢، تأكّدنا إن ٨ ملفات صارت جاهزة؛ الطلبات الأربعة الباقية ما إلها نتيجة نهائية مؤكّدة. لا تحسبها ناجحة أو فاشلة من هالقراءة.</dd></div>
          <div><dt>شو تعمل قبل الإغلاق؟</dt><dd>طابق معرّفات الطلبات العالقة مع الملفات ونتائجها النهائية في بيئة الاختبار. لا تعيد إرسالها لمجرد إنها لسه مش جاهزة. إذا شرط الإغلاق يشمل الطلبات السابقة، خليه معلّق لحد ما توثّق مصيرها أو القرار المتفق عليه لكل طلب.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="incident-empty-queue">
          <h3 id="incident-empty-queue">قائمة الانتظار صارت فاضية. هل كل التقارير وصلت؟</h3>
          <p><strong>متابعة افتراضية لنفس الأرقام:</strong> عدّاد الانتظار صار صفر. بمراجعة معرّفات الطلبات الـ١٢، تأكّدنا إن ٨ ملفات قابلة للفتح. سجلّ المعالجة وثّق إغلاق ٣ طلبات بانتهاء مهلتها، من غير تقارير جاهزة لها. الطلب الأخير اختفى من القائمة وما لقينا له نتيجة نهائية.</p>
          <p><strong>اكتبها منفصلة:</strong> «٨ ملفات جاهزة، ٣ طلبات انتهت مهلتها بدون تقرير، وطلب واحد نتيجته غير معروفة». صفر بانتظار المعالجة مش معناه صفر تأثر، ولا إن كل التقارير اكتملت. إذا اتفقتوا إن الإغلاق يتطلّب حسم مصير كل الطلبات السابقة، الشرط لسه ما تحقق.</p>
          <p>راجع مصدر النتيجة للطلب الأخير وخطّة التعامل المصرّح بها مع الطلبات اللي انتهت مهلتها. اختفاء الطلب لحاله مش مبرّر لإعادته. المثال مش قياسًا أو إجراءً تمّ على خدمة حقيقية.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-oldest-pending-age">
          <h3 id="incident-oldest-pending-age" tabIndex={-1} className={styles.jumpTarget}>عدد الطلبات المعلّقة ثابت. هل وقت الانتظار ثابت كمان؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> شرط التعافي في تطبيق التقارير إن عمر أي طلب مقبول ولسه بلا نتيجة نهائية ما يتجاوز ١٥ دقيقة من وقت قبوله. عدّاد المثال يحسب كل الطلبات المقبولة غير المحسومة، سواء كانت تنتظر بدء العمل أو قيد التنفيذ؛ مش بس طول قائمة انتظار العامل. كل التوقيتات التالية من نفس مرجع الوقت في بيئة التدريب، ومرتبطة بمعرّفات الطلبات.</p>
          <dl className={styles.concepts}>
            <div><dt>لقطة أولى · <bdi dir="ltr">10:00 UTC</bdi></dt><dd>١٠ طلبات معلّقة. أقدمها <bdi dir="ltr"><code>REPORT-41</code></bdi> قُبل الساعة <bdi dir="ltr">09:50 UTC</bdi>، وعمره في اللقطة ١٠ دقائق، ضمن الحدّ.</dd></div>
            <div><dt>لقطة ثانية · <bdi dir="ltr">10:10 UTC</bdi></dt><dd>٨ من الطلبات الأولى اكتملت بملفات تحقّقنا منها، ووصلت ٨ طلبات جديدة لسه معلّقة. العدد بقي ١٠. الطلب <bdi dir="ltr"><code>REPORT-41</code></bdi> لسه أقدم طلب معلّق؛ صار عمره ٢٠ دقيقة، أي تجاوز الحد بخمس دقائق.</dd></div>
            <div><dt>شو بنكتب؟</dt><dd>حصل تقدّم في المعالجة رغم ثبات العدد. لكن شرط أقصى عمر للطلب المعلّق فشل في اللقطة الثانية. لسه ما عنا نتيجة نهائية للطلب القديم، فلا نسجّله فشل تجهيز نهائي ولا نعتبره ملغى، ولا نستنتج إن كل المعلّقات تأخّرت أو إننا عرفنا السبب.</dd></div>
          </dl>
          <p>قبل الإغلاق، افحص في بيئة معزولة معرّفات الطلبات من مصدر القبول والنتيجة، وحدّد أي حالات تدخل في عدّاد المعلّقات. سجّل وقت كل لقطة وعمر أقدم طلب فيها والمهلة المتّفق عليها. افصل عمر طلب لم يكتمل عن مدة طلب مكتمل؛ إذا وقت قبوله أو حالة الطلبات ناقصة، سجّل الحدّ أو الحكم «غير مؤكّد» عندما لا يكفي الدليل. تابع الطلب القديم دون إعادة إرساله بلا تحقق. ما قسنا طابورًا حقيقيًا أو عرفنا نتيجة نهائية له في المثال.</p>
          <div className={styles.evidenceSheetActions}>
            <ProductionReference referenceKey="queued-version" href="/learn/production/18#release-queued-job-version" className={styles.secondary}>راجع توافق الطلبات المعلّقة عند تغيير الإصدار</ProductionReference>
            <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>وثّق عدد الطلبات وعمر أقدمها في القالب الفارغ</a>
          </div>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-report-student-readback">
          <h3 id="incident-report-student-readback">التقرير جاهز، بس هل الطالب قدر يفتحه؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> بعد تعطّل تجهيز التقارير، سجلّ المعالجة قال إن ٣ ملفات اصطناعية صارت جاهزة، وكل ملف فتح من حساب الفحص الداخلي. شرط إغلاق الحادث كان إن الطالب صاحب كل طلب يقدر يفتح تقريره من صفحة «تقاريري».</p>
          <p>بحسابات طلاب اختبار مأذونة، الأول فتح التقرير المطابق لمعرّف طلبه، والثاني شاف رابط تقريره لكن الضغط أظهر «الملف غير متاح». الحساب الثالث ما انجرّب. اكتب: «التجهيز: ٣ من ٣. فتح الطالب لتقريره: ١ نجح، ١ فشل، و١ لم يُفحص».</p>
          <p>خلّي شرط الإغلاق معلّقًا. وجود الرابط وفتح الملف داخليًا ما بيعوّضوا فحص الطالب. سجّل معرّف الطلب الصحيح وطريقة الفتح والنتيجة لكل حالة، وافصل سبب الخطأ إذا ظل غير معروف. المثال تدريبي؛ ما تم فحص حسابات أو تقارير حقيقية.</p>
        </section>
        <IncidentExampleReturn id="incident-pending-before-recovery" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-latency" className={styles.jumpTarget}>متوسط الحفظ نفسه. هل التجربة ظلت بنفس السرعة؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> فريق الواجبات اتّفق إن المحاولة البطيئة هي اللي تستغرق أكثر من ثانيتين. قارن فترتين متماثلتين في بيئة الاختبار، وكل المحاولات فيها نجحت.</p>
        <dl className={styles.concepts}>
          <div><dt>الفترة الأولى</dt><dd>١٠٠ محاولة، كل وحدة استغرقت ٤٤٠ مللي ثانية. المتوسط ٤٤٠ مللي ثانية؛ ٠ من ١٠٠ تجاوزت ثانيتين.</dd></div>
          <div><dt>الفترة الثانية</dt><dd>٩٥ محاولة استغرقت ٢٠٠ مللي ثانية، و٥ استغرقت ٥ ثوانٍ. المتوسط لسه ٤٤٠ مللي ثانية؛ ٥ من ١٠٠ تجاوزت ثانيتين.</dd></div>
        </dl>
        <p><strong>شو تسجّل؟</strong> وقت الرحلة من الضغط إلى ظهور النتيجة، وعدد المحاولات فوق الحد وإجمالي المحاولات المقاسة. نفس المتوسط وما في أخطاء لا يعني إن نفس عدد المحاولات تأخّر. السبب لسه غير معروف.</p>
        <p><strong>مثال ثاني: المتوسط نزل، بس محاولتين ما وصلهم رد ضمن المهلة.</strong> قبل التغيير اكتملت ١٠ من ١٠ محاولات خلال ثانية لكل واحدة. بعده اكتملت ٨ من ١٠ بنصف ثانية لكل واحدة، ومحاولتان انتهت مهلتهما عند ثانيتين.</p>
        <p>متوسط المحاولات المكتملة فقط نزل من ثانية إلى نصف ثانية، لكن حصة المحاولات اللي انتهت مهلتها طلعت من ٠ من ١٠ إلى ٢ من ١٠. اكتب الرقمين معًا، ولا تدخل المحاولتين بالمتوسط كأنهما ردّتا خلال ثانيتين. انتهاء المهلة عند المستخدم ما بحسم إذا الخدمة حفظت السجل.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-latency-clock-boundaries">
          <h3 id="incident-latency-clock-boundaries">الخادم ردّ بنفس السرعة. وين طال انتظار الطالب؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> معالجة الحفظ على الخادم أخذت ٢٠٠ مللي ثانية في الحالتين. ساعة المتصفّح قاست من ضغط «حفظ» لظهور الواجب: ٦٠٠ مللي ثانية أول مرة، و٢٤٠٠ مللي ثانية ثاني مرة. وفي المرة الثانية رصد نفس المتصفّح مرور ١٨٠٠ مللي ثانية من الضغط حتى إرسال الطلب.</p>
          <p>سجّل المعالجة على الخادم والانتظار في المتصفّح كمقياسين مختلفين، واربطهما بمعرّف المحاولة. القياس الثاني بيحدّد إن جزءًا من الانتظار صار قبل الإرسال، لكنه ما بيحدّد السبب. لا تطرح وقتًا مطلقًا من ساعة الخادم من وقت ساعة المتصفّح لتحدّد وين التأخير. إذا ما رصدت الإرسال من المتصفّح، اكتب إن توزيع الانتظار غير معروف. ما في قياس حي بالمثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-latency-across-attempts">
          <h3 id="incident-latency-across-attempts">آخر طلب ردّ بسرعة. قديش انتظر الطالب من أول ضغطة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في نفس رحلة الحفظ ببيئة التدريب، انتهت مهلة الطلب الأول بعد ثانيتين. بعد ثانية انتظار إضافية، سجّل الأثر طلبًا ثانيًا مرتبطًا بنفس العملية، وظهر التأكيد على الشاشة بعد ثانيتين من بدء الطلب الثاني. كل القياسات من ساعة المتصفّح في نفس المحاولة الكاملة.</p>
          <dl className={styles.concepts}>
            <div><dt>زمن الطلب الأخير</dt><dd>ثانيتان من بدايته لظهور التأكيد في المثال. هذا الرقم ما بشمل الطلب الأول أو الانتظار بينهما.</dd></div>
            <div><dt>زمن انتظار الطالب</dt><dd>٥ ثوانٍ من أول ضغطة لظهور التأكيد: ٢ + ١ + ٢. إذا الشرط ظهور التأكيد خلال ٣ ثوانٍ من الضغطة، فشل شرط الزمن رغم ظهور رسالة نجاح بالنهاية.</dd></div>
          </dl>
          <p>سجّل بداية ونهاية كل قياس. إذا ما قدرت تربط الطلبين بنفس العملية، ما تجمع المدد بالتخمين. ظهور التأكيد ما بيثبت عدد السجلات المحفوظة؛ افحصها مستقلًا إذا شرطك حفظ سجل واحد. هذا أثر اصطناعي للتوضيح، مش توصية بإعادة الإرسال ولا قياسًا حيًا.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الانتظار من أول ضغطة</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-latency-unit">
          <h3 id="incident-latency-unit">الزمن صار ١٫٢ بدل ١٢٠٠. هل الحفظ صار أسرع؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> قرأنا نفس محاولة الحفظ من أثر تدريبي: التقرير الأول كتب ١٢٠٠ مللي ثانية، والثاني كتب ١٫٢ ثانية. بدأ القياسان عند نفس الضغطة وانتهيا عند نفس ظهور التأكيد. الرقم تغيّر لأن الوحدة تغيّرت؛ الزمن نفسه.</p>
          <p>إذا الحد المتفق عليه ثانية واحدة، فـ١٢٠٠ مللي ثانية بتجاوز ١٠٠٠ مللي ثانية، و١٫٢ ثانية بتجاوز ثانية. شرط الزمن لم يتحقّق في القراءتين. لا تقارن الرقمين بدون الوحدة، ولا تستنتج تحسّنًا إذا لوحة العرض قرّبت الزمن إلى رقم صحيح.</p>
          <p>سجّل الوحدة من مصدر القياس وحوّل القيم للّوحدة نفسها قبل المقارنة، بدون تغيير عيّنة المحاولات أو بداية القياس ونهايته. إذا وحدة الرقم غير معروفة، سجّل «المقارنة غير مؤكّدة» بدل تخمينها. ما أجرينا قياسًا حيًا بالمثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-latency-percentile">
          <h3 id="incident-latency-percentile" tabIndex={-1} className={styles.jumpTarget}>الوسيط نصف ثانية. هل ٩٥٪ من المحاولات خلصت خلال ثانيتين؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في أثر تدريبي، ١٥ محاولة حفظ أخذت نصف ثانية لكل واحدة، و٥ محاولات أخذت ٤ ثوانٍ لكل واحدة. الشرط في هذه الفترة: ٩٥٪ على الأقل من المحاولات المقاسة لازم تخلص خلال ثانيتين.</p>
          <dl className={styles.concepts}>
            <div><dt>الوسيط</dt><dd>بعد ترتيب المدد، القيمتان ١٠ و١١ كل وحدة نصف ثانية. الوسيط نصف ثانية، لكنه ما بيحكي لحاله عن المحاولات الخمس البطيئة.</dd></div>
            <div><dt>المئين ٩٥ (<bdi dir="ltr"><code>p95</code></bdi>)</dt><dd>بطريقة الرتبة الأقرب، نرتّب المدد من الأسرع للأبطأ ونأخذ المدة عند الترتيب ١٩ من ٢٠. هون هي ٤ ثوانٍ. اكتب طريقة الحساب لأن أدوات القياس ممكن تستخدم طريقة مختلفة.</dd></div>
            <div><dt>فحص الشرط بالأعداد</dt><dd>١٥ من ٢٠ خلال الحدّ، أي ٧٥٪ من المحاولات المقاسة. شرط ٩٥٪ لم يتحقّق، وما بنستنتج عدد الطلاب من عدد المحاولات.</dd></div>
          </dl>
          <p>إذا التقرير فيه الوسيط بس، اطلب مدد المحاولات أو عدد اللي أنجزت خلال الحدّ. لحد ما تتوفر، سجّل «شرط ٩٥٪ غير مؤكّد» بدل اعتباره ناجح. هاي مدد تدريبية، مش قياس خدمة حقيقي.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق زمن أغلب المحاولات</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-percentile-pooling">
          <h3 id="incident-percentile-pooling" tabIndex={-1} className={styles.jumpTarget}>إذا حسبنا المئين ٩٥ لكل خادم، فينا ناخذ متوسطهم؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> في نفس فترة التدريب ونفس رحلة الحفظ ووحدة القياس، كل محاولة إلها نتيجة كاملة وتنتمي لخادم واحد فقط. شرطنا المجمّع: ٩٥٪ على الأقل من المحاولات تنتهي خلال ثانيتين. نستخدم طريقة الرتبة الأقرب نفسها لحساب المئين ٩٥ (<bdi dir="ltr"><code>p95</code></bdi>).</p>
          <dl className={styles.concepts}>
            <div><dt>الخادم أ</dt><dd>١٠٠ محاولة، كل واحدة ١٠٠ مللي ثانية. المئين ٩٥ = ١٠٠ مللي ثانية، وكل المحاولات تحت الحد.</dd></div>
            <div><dt>الخادم ب</dt><dd>١٠ محاولات، كل واحدة ٥٠٠٠ مللي ثانية. المئين ٩٥ = ٥٠٠٠ مللي ثانية، ولا محاولة ضمن الحد.</dd></div>
            <div><dt>حساب خاطئ للمئين المجمّع</dt><dd>لو أخذنا متوسط المئينين مرجّحًا بعدد المحاولات، <bdi dir="ltr"><code>(100 × 100 + 10 × 5000) / 110</code></bdi>، يطلع تقريبًا ٥٤٥ مللي ثانية. هذا متوسط مرجّح، مش المئين ٩٥ لكل المحاولات.</dd></div>
            <div><dt>الحساب الصحيح في المثال</dt><dd>رتّب المدد الـ١١٠ معًا. الرتبة <bdi dir="ltr"><code>ceil(0.95 × 110) = 105</code></bdi> مدتها ٥٠٠٠ مللي ثانية. و١٠٠ من ١١٠ خلال ثانيتين، أي حوالي ٩٠٫٩٪. شرطنا المجمّع لم يتحقّق، رغم أن المتوسط المرجّح السابق أصغر من ثانيتين.</dd></div>
          </dl>
          <p>إذا ما عندك المدد الأصلية، ممكن تجمع أعداد من أنجزوا ضمن الحد من كل خادم، بشرط تطابق التعريف والوحدة والفترة وعدم تكرار المحاولات وتحقّق التغطية. لو ما عندك غير المئين لكل خادم وعدد محاولاته، لا تحاول استخراج المئين الكلي من متوسط المئينات؛ سجّله غير مؤكّد إذا البيانات غير كافية. افصل شرط الخادم الواحد عن الشرط المجمّع لو الاثنين مطلوبين. هاي أرقام اصطناعية، ما قسنا خوادم حقيقية.</p>
          <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>وثّق تجميع مدد المحاولات وأعدادها في القالب الفارغ</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-latency-threshold-bounds">
          <h3 id="incident-latency-threshold-bounds" tabIndex={-1} className={styles.jumpTarget}>النسبة الدقيقة مجهولة. هل حكم الحدّ مجهول كمان؟</h3>
          <p><strong>ثلاث حالات افتراضية مستقلّة:</strong> الشرط العددي المتفق عليه هو اكتمال ٩٥٪ على الأقل من كل محاولات الحفظ المؤهّلة خلال ثانيتين، مش ٩٥٪ من اللي وصل قياسها بس. في كل حالة تحقّقنا من ١٠٠ معرّف مختلف ضمن الفترة نفسها، و٩٨ منها إلها نتيجة زمنية معروفة ومطابقة للمعرّف؛ اثنتان نتائجهما غير معروفة.</p>
          <dl className={styles.concepts}>
            <div><dt>الحالة أ: ٩٥ ضمن الحدّ، و٣ خارجه</dt><dd>أقل عدد ممكن ضمن الحدّ ٩٥، وأكبره ٩٧. النسبة بين ٩٥٪ و٩٧٪؛ الشرط العددي متحقّق في الحالة أ حتى لو المحاولتان المجهولتان تجاوزتا الحدّ.</dd></div>
            <div><dt>الحالة ب: ٩٢ ضمن الحدّ، و٦ خارجه</dt><dd>النسبة بين ٩٢٪ و٩٤٪. الشرط العددي غير متحقّق في الحالة ب حتى لو المحاولتان المجهولتان اكتملتا ضمن الحدّ.</dd></div>
            <div><dt>الحالة ج: ٩٤ ضمن الحدّ، و٤ خارجه</dt><dd>النسبة بين ٩٤٪ و٩٦٪. الشرط العددي غير محسوم في الحالة ج؛ الحدّ ٩٥٪ يقع داخل النطاق ونتيجة المحاولتين بتفرق بالقرار.</dd></div>
          </dl>
          <p><strong>كيف وثّقناها؟</strong> الحد الأدنى هو العدد المعروف ضمن المهلة ÷ إجمالي المحاولات، والحد الأعلى يضيف العدد المجهول للبسط فقط. هدول حدود ممكنة وليست نسبًا مقاسة أو تقديرًا احتماليًا؛ النسبة الدقيقة مجهولة في الحالات الثلاث. إذا المقام أو انتماء القياسات للمحاولات غير مؤكّد فلا تستخدم هاي الحسابات قبل التحقّق.</p>
          <p>حسم الشرط العددي مش قرار إغلاق الحادث: إذا التغطية الكاملة شرط مستقل، ما تحقق في أي حالة من الثلاث (٩٨ من ١٠٠). وثّق حدود النسبة وحكم العتبة وتغطية القياس وباقي شروط الإغلاق منفصلة. ما قسنا خدمة حقيقية أو استنتجنا نتائج المحاولات الناقصة في المثال.</p>
          <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>وثّق نطاق النسبة وحكم الحدّ في القالب الفارغ</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-latency-bucket-boundary">
          <h3 id="incident-latency-bucket-boundary" tabIndex={-1} className={styles.jumpTarget}>كل المحاولات مقاسة. هل نعرف كم وحدة خلصت خلال ثانيتين؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> عندنا ١٠٠ محاولة حفظ ناجحة ومختلفة، وكلها لها مدة قياس من نفس بداية الرحلة إلى التأكيد. التقرير احتفظ بالأعداد التراكمية للفئات الزمنية فقط، مش المدد الفردية. شرط التعافي العددي: ٩٥٪ على الأقل تنتهي خلال ثانيتين.</p>
          <dl className={styles.concepts}>
            <div><dt>حدود الفئات المقاسة</dt><dd>٩٠ محاولة خلال ثانية أو أقل، و٩٨ خلال خمس ثوانٍ أو أقل، و١٠٠ بالإجمال. الفئة الثانية تراكمية، يعني تشمل الـ٩٠ من الفئة الأولى. نستنتج ٨ محاولات فوق ثانية ولحدّ خمس ثوانٍ، و٢ فوق خمس ثوانٍ.</dd></div>
            <div><dt>حدّ الثانيتين مش موجود</dt><dd>نعرف إن ٩٠ على الأقل ضمن ثانيتين، وإن اثنتين بالتأكيد خارجها. مش معروف كم من الثماني يقع بين ثانية وثانيتين. العدد الممكن ضمن الحدّ من ٩٠ إلى ٩٨ (٩٠٪–٩٨٪). بما إن ٩٥٪ داخل النطاق، حكم الشرط غير محسوم رغم اكتمال عدد المحاولات.</dd></div>
            <div><dt>نفس الأعداد، حكمان مختلفان</dt><dd>لو الثماني مدتها ١٫٥ ثانية، يصير ٩٨ ضمن الحدّ ويتحقق الشرط. ولو مدتها ٣ ثوانٍ، يصير ٩٠ ضمن الحدّ ولا يتحقق. هذول توزيعان ممكنان ومتوافقان مع الأعداد المعروضة، لا نتيجتان مرصودتان. لا نفترض توزيعًا منتظمًا داخل الفئة أو نسمّي منتصفها مدة كل محاولة.</dd></div>
          </dl>
          <p>في مشروعك، سجّل نوع الفئات (تراكمية أو منفصلة) وحدودها ووحدتها، الفترة وإجمالي المحاولات ومصدر اكتمال القياس. إذا بقيت المدد الأصلية، احسب العدد عند حدّ الثانيتين بشمول المدة المساوية للحدّ. وإذا ما بقيت، احتفظ بالنطاق والقرار غير المحسوم. تجهيز فئة قياس جديدة عند الحدّ يفيد الفترات القادمة، لكنه لا يسترجع القيم القديمة. لا تغلق الحادث من اكتمال العدد وحده إذا كان شرط الزمن غير محسوم. هاي أرقام تعليمية، مش قياسًا لخدمة حقيقية.</p>
          <div className={styles.evidenceSheetActions}>
            <a href="#incident-latency-threshold-bounds" className={styles.secondary}>راجع الفرق مع قياس محاولات ناقصة</a>
            <a href="#incident-runbook-blank" className={styles.secondary}>وثّق حدود الفئات وحكم العتبة في القالب الفارغ</a>
          </div>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-fast-error-latency">
          <h3 id="incident-fast-error-latency" tabIndex={-1} className={styles.jumpTarget}>متوسط الرد صار أسرع، بس جزء من الردود فشل</h3>
          <p><strong>مثال افتراضي مستقل:</strong> قارنا فترتين متساويتين في بيئة التدريب، ١٠٠ طلب حفظ صالح ومختلف في كل فترة. المدة المقاسة من إرسال الطلب حتى وصول الرد النهائي للمتصفّح، سواء كان رد نجاح أو خطأ. الشرط المتفق عليه: ٩٥٪ على الأقل من الطلبات الصالحة تحصل على تأكيد نجاح خلال ثانية.</p>
          <dl className={styles.concepts}>
            <div><dt>قبل التغيير</dt><dd>١٠٠ رد نجاح، كل واحد بـ٥٠٠ مللي ثانية. متوسط كل الردود ٥٠٠ مللي ثانية، و١٠٠ من ١٠٠ حققت شرط النجاح ضمن المهلة.</dd></div>
            <div><dt>بعد التغيير</dt><dd>٩٠ رد نجاح، كل واحد بـ٥٠٠ مللي ثانية؛ و١٠ ردود خطأ <bdi dir="ltr"><code>503</code></bdi> بعد ٢٠ مللي ثانية لكل رد. كل الردود وصلت، ولا نتائج ناقصة في المثال. متوسط كل الردود <bdi dir="ltr"><code>(90 × 500 + 10 × 20) / 100 = 452 ms</code></bdi>.</dd></div>
            <div><dt>شو تحسّن فعليًا؟</dt><dd>متوسط زمن الرد انخفض، لكن زمن ردود النجاح بقي ٥٠٠ مللي ثانية، وشرط تأكيد النجاح خلال ثانية تحقق عند ٩٠ من ١٠٠ فقط (٩٠٪). الرد السريع بالخطأ لا يُحسب نجاحًا ضمن المهلة. الشرط العددي فشل بعد التغيير؛ لا تغلق الحادث اعتمادًا على سرعة الرد وحدها.</dd></div>
          </dl>
          <p>حدّد من البداية أي ردود تدخل في مقياس زمن الرد، وما الذي يُعد نجاحًا حسب العقد. وثّق مدد الناجحة ومجموع الطلبات الصالحة وعدد الناجحة ضمن المهلة والفشل والمجهول كلٌّ على حدة. رمز الخطأ وحده لا يثبت مصير الكتابة لدى الخادم؛ لا تُعد الحفظ عشوائيًا، وافحص السجل المرتبط إذا كان مطلوبًا. السبب غير مؤكّد، ولا قياس أو طلبات حقيقية في المثال.</p>
          <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>وثّق زمن الرد ونجاحه ضمن المهلة في القالب</a>
        </section>
        <IncidentExampleReturn id="incident-example-latency" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-changed-slow-rule" className={styles.jumpTarget}>نسبة البطء ارتفعت على نفس المحاولات. شو تغيّر؟</summary>
        <p><strong>مثال افتراضي:</strong> في نفس الساعة عنا ١٠٠ محاولة حفظ بمدد معروفة: ٣ تجاوزت ثانيتين، و٥ تجاوزت ثانية بدون تجاوز ثانيتين، و٩٢ استغرقت ثانية أو أقل. ما أضفنا محاولات وما تغيّرت المدد. أعدنا عرض الفترة بعد تعديل تعريف «بطيء» في اللوحة.</p>
        <dl className={styles.concepts}>
          <div><dt>قبل تغيير تعريف البطء</dt><dd>أكثر من ثانيتين: ٣ من ١٠٠ (٣٪).</dd></div>
          <div><dt>بعد تغيير تعريف البطء</dt><dd>أكثر من ثانية: ٨ من ١٠٠ (٨٪)، من نفس المحاولات ونفس المدد. تغيرت قاعدة التصنيف؛ ما ظهر دليل جديد على تدهور الخدمة.</dd></div>
          <div><dt>كيف تقارن فترتين فعلًا؟</dt><dd>اختَر نفس الحدّ لنفس العملية، وأعِد حساب الفترتين من المدد الأصلية إذا كانت متاحة وبنفس التغطية المطلوبة. إذا ما بقيت غير النسب المحسوبة بحدّين مختلفين، سجّل «المقارنة غير مؤكّدة»، مش إن البطء زاد أو قل. لا تحسب نسبة البطء كنسبة فشل إلا إذا الشرط المتفق عليه يعرّفها هيك.</dd></div>
        </dl>
        <p>ما تغيّر شي في الخدمة بالمثال، وما بنحكم على إغلاق حادث أو فتحه من مقارنة مقاييس بتعريفين مختلفين.</p>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق تغيّر حدّ البطء</a>
        <IncidentExampleReturn id="incident-example-changed-slow-rule" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={INCIDENT_VISIBILITY_EXAMPLE_ID} className={styles.jumpTarget}>كل ردود الحفظ نجحت. هل كل الواجبات ظهرت؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> في بيئة الاختبار تابع الفريق ٢٠ رحلة حفظ من الضغط على الزر لظهور الواجب بالقائمة بدون تحديث. الخادم أكّد حفظ السجلات العشرين، بس ٣ واجبات ما ظهرت بالقائمة خلال المهلة المتفق عليها.</p>
        <dl className={styles.concepts}>
          <div><dt>قياس ردّ الحفظ</dt><dd>٠ من ٢٠ ردّ فشل. هذا العدد يصف ردّ الخادم، مش اللي شافه الطالب.</dd></div>
          <div><dt>قياس الرحلة كاملة</dt><dd>٣ من ٢٠ رحلة ما اكتملت بالشكل المطلوب، أي ١٥٪. الفريق قرأ السجلات الثلاثة بمعرّفاتها وتأكد إنها محفوظة. اللي فشل هو الظهور بالقائمة ضمن المهلة، مش تأكيد الحفظ.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>اربط رد الخادم وما ظهر بالمتصفح بمعرّف تجريبي غير حساس. اكتب قاعدة النجاح والمهلة لكل قياس. إذا ما فحصت المتصفح، اكتب «نتيجة الرحلة غير معروفة»، ولا تستنتج سبب اختفاء السجل من ردّ الحفظ وحده.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="incident-visibility-no-observation">
          <h3 id="incident-visibility-no-observation">ولو ما وصل قياس المتصفح أصلًا؟</h3>
          <p><strong>حالة افتراضية ثانية:</strong> الخادم أكّد الحفظ في ٢٠ طلبًا، لكن قياس المتصفح وصل لـ١٧ فقط، وكلها أظهرت الواجب ضمن المهلة. في الثلاثة الباقية ما بنعرف شو ظهر عند الطالب.</p>
          <p>اكتب «١٧ من ١٧ رحلة مقاسة اكتملت؛ ٣ من أصل ٢٠ بلا قياس للعرض». لا تعتبر الثلاثة فشل عرض، ولا تقول إن ٢٠ من ٢٠ رحلة نجحت. إذا قرار إغلاق العطل يحتاج دليلاً عن العرض في كل الحالات، خليه معلّقًا حتى يكتمل القياس أو توثّق تجربة متابعة منفصلة.</p>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق تغطية العرض</a>
          <IncidentExampleReturn id={INCIDENT_VISIBILITY_EXAMPLE_ID} />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-stale-sample" className={styles.jumpTarget}>اللوحة اتحدّثت الآن. هل قياس الحفظ حديث؟</summary>
        <p><strong>مثال افتراضي:</strong> فتحنا لوحة المتابعة الساعة <bdi dir="ltr">10:17</bdi>. الصفحة عرضت «آخر تحديث <bdi dir="ltr">10:17</bdi>»، لكن صف الحفظ ظل يعرض آخر فترة مقاسة: من <bdi dir="ltr">09:50</bdi> إلى <bdi dir="ltr">10:05</bdi>، وفيها ٠ فشل من ١٠٠ نتيجة. ما وصل قياس أحدث للحفظ في المثال، وكل الأوقات بنفس المنطقة الزمنية.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>صفحة المتابعة فتحت. نسبة الفترة القديمة معروفة، لكن آخر قياس للحفظ صار عمره ١٢ دقيقة. تحديث الصفحة ما بيغيّر نهاية فترة القياس.</dd></div>
          <div><dt>شو حكم الفترة الحالية؟</dt><dd>حالة الحفظ الآن غير مؤكّدة. إذا شرط التعافي في التمرين إن آخر قياس ما يكون أقدم من خمس دقايق، فالقياس المتاح ما بستوفي الشرط. هذا مش دليل إن عمليات الحفظ الحالية فشلت، ولا إن عددها صفر.</dd></div>
          <div><dt>شو توثّق وتفحص؟</dt><dd>سجّل وقت فتح اللوحة ونهاية آخر فترة قياس ومصدرها منفصلين. افحص هل ظهرت نتائج أحدث من نفس مصدر القياس وما تغطيتها. إذا البيانات لسه ما وصلت، اترك قرار الإغلاق معلّقًا، من غير تخمين سبب التأخّر أو إعلان إن الخدمة تعطّلت.</dd></div>
        </dl>
        <p>أوقات ونِسَب للتوضيح؛ ما راقبنا خدمة حقيقية.</p>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق حداثة القياس</a>
        <IncidentExampleReturn id="incident-example-stale-sample" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-counter-reset" className={styles.jumpTarget}>العدّاد نزل بعد إعادة التشغيل. هل قلت الأخطاء؟</summary>
        <p><strong>مثال افتراضي:</strong> عدّاد محاولات حفظ الواجب وعدّاد الفشل بيزيدوا من بداية كل تشغيل للخدمة، ويرجعوا للصفر بعد إعادة التشغيل. عند <bdi dir="ltr">09:00</bdi> التشغيل «أ» أظهر ١٢ فشلًا من ١٢٠ محاولة. أُعيد التشغيل قبل القراءة التالية وما في قراءة أخيرة قبل التصفير.</p>
        <dl className={styles.concepts}>
          <div><dt>الفترة العابرة لإعادة التشغيل</dt><dd>عند <bdi dir="ltr">09:06</bdi> التشغيل «ب» أظهر فشلًا واحدًا من ٢٠ محاولة. ما تطرح عدّادات «أ» من عدّادات «ب»، ولا تحسب الفرق السالب تحسّنًا. عدد الفشل وإجمالي المحاولات عبر إعادة التشغيل غير مؤكّدَين من هالقراءتين.</dd></div>
          <div><dt>فترة داخل نفس التشغيل</dt><dd>عند <bdi dir="ltr">09:10</bdi> نفس التشغيل «ب» أظهر فشلين من ٧٠ محاولة. الفرق من <bdi dir="ltr">09:06</bdi> هو فشل واحد من ٥٠ محاولة (٢٪)، إذا قراءتا العدّادين كاملتان وتعريف القياس نفسه. هاي نسبة فترة «ب» المحدّدة، مش نسبة الفترة اللي عبرت إعادة التشغيل.</dd></div>
          <div><dt>شو توثّق في مشروعك؟</dt><dd>سجّل وقت القراءة ومعرّف التشغيل لكل عدّاد، وأي تصفير أو فجوة. افحص المصدر المستقل إن وُجد قبل محاولة حساب الفترة الناقصة. إذا ما عندك تغطية كافية، اكتب «غير مؤكّدة» بدل ٠٪، ولا تغلق الحادث من انخفاض رقم العدّاد. الأرقام للتدريب، مش قياسًا حيًا.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="incident-aggregate-hidden-reset">
          <h3 id="incident-aggregate-hidden-reset">مجموع العدّادين زاد. هل ممكن واحد منهم اتصفّر؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> نسختان من خدمة الحفظ، «أ» و«ب»، وكل نسخة تعدّ محاولاتها الفاشلة مرة واحدة. بمجموعة القراءات الأولى كان عدّاد «أ» ١٠ و«ب» ٢. بالقراءات الأخيرة صار «أ» ١ و«ب» ١٦. مجموع اللوحة طلع من ١٢ إلى ١٧ رغم إن «أ» أُعيد تشغيلها.</p>
          <dl className={styles.concepts}>
            <div><dt>شو نعرف من كل نسخة؟</dt><dd>«ب» ظلّت على نفس التشغيل: زاد عدّادها ١٤. لـ«أ» قراءة صفر مؤكّدة بعد التشغيل الجديد، وبعدها فشل واحد؛ أمّا عدد الفشل بين أول قراءة والتصفير فغير معروف.</dd></div>
            <div><dt>شو نكتب للفترة؟</dt><dd>في ١٥ فشلًا على الأقل من الأجزاء اللي قدرنا نحسبها. زيادة المجموع ٥ مش عدد الفشل في الفترة. العدد الكامل ونسبة الفشل غير مؤكّدين، وما بصير نعتبر غياب القياس صفرًا.</dd></div>
          </dl>
          <p>افصل القياس حسب النسخة ومعرّف تشغيلها قبل الجمع. سجّل الجزء الناقص، وتحقّق إنه ما في عدّ مزدوج قبل جمع الأجزاء المعروفة. هاي أرقام للتدريب، مش قراءة من خدمة حقيقية.</p>
        </section>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق تصفير العدّاد</a>
        <IncidentExampleReturn id="incident-example-counter-reset" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-late-measurement" className={styles.jumpTarget}>نتيجة وصلت متأخرة. ننسبها لأي فترة؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> الفريق اتفق يحسب المحاولة في الفترة اللي بلّشت فيها. بدأ ٢٠ حفظًا من ١٠:٠٠ إلى قبل ١٠:١٥. عند قراءة التقرير أول مرة، وصلته ١٨ نتيجة ناجحة فقط. بعد خمس دقايق وصلته نتيجتا فشل لمحاولتين بدأتا قبل ١٠:١٥، وتطابقت معرّفاتهما مع المحاولتين الناقصتين.</p>
        <dl className={styles.concepts}>
          <div><dt>القراءة الأولى مؤقتة</dt><dd>٠ فشل من ١٨ نتيجة وصلت، ونتيجتان غير معروفتين وقتها. هاي مش نتيجة نهائية للفترة.</dd></div>
          <div><dt>بعد اكتمال النتائج</dt><dd>صحّح تقرير نفس الفترة إلى ٢ فشل من ٢٠. ما تنقل الفشل للفترة التالية لمجرد إن القياس وصل فيها، ولا تحسب نفس المحاولة مرتين.</dd></div>
          <div><dt>شو توثّق؟</dt><dd>اكتب فترة بدء المحاولات ووقت كل قراءة للتقرير، ووضّح ليش صحّحت الرقم. إذا وقت البدء أو مطابقة المعرّف مش مؤكّدة، سجّل النتيجة كمعلّقة بدل توزيعها بالتخمين.</dd></div>
        </dl>
        <div className={styles.traceTakeaways}>
          <h3>إذا التقرير الأول انشارك، شو بتصحّح؟</h3>
          <p>احتفظ بالقراءة الأولى كنسخة مؤقتة <bdi dir="ltr"><code>REPORT-A</code></bdi>. في التصحيح <bdi dir="ltr"><code>REPORT-B</code></bdi> اربط نفس الفترة، واذكر وقت القراءة الجديدة وسبب التغيير: وصل قياس لمحاولتين كانتا مجهولتين. بيّن أي نسخة هي الأحدث؛ لا تستبدل التقرير الأول بصمت.</p>
          <p>لو كان شرط الإغلاق ٥٪ فشل أو أقل، فالقراءة الأولى ناقصة وما بتثبت تحقق الشرط. بعد التصحيح، ٢ من ٢٠ تساوي ١٠٪، فالشرط لم يتحقّق. الرقم اتغيّر لأن القياس اكتمل، مش دليل إن الخدمة تدهورت لحظة تعديل التقرير. المثال للتوضيح فقط.</p>
        </div>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق وصول القياس المتأخر</a>
          <IncidentExampleReturn id="incident-example-late-measurement" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-duplicate-events" className={styles.jumpTarget}>ثلاثة أسطر فشل. هل فشلت ثلاث محاولات؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> في سجل الاختبار ٩ نجاحات لمعرّفات محاولات مختلفة، و٣ أسطر فشل. الأسطر الثلاثة نسخة مكرّرة من نفس القياس: نفس معرّف محاولة الحفظ ونفس النتيجة النهائية بحسب مصدر القياس.</p>
        <dl className={styles.concepts}>
          <div><dt>عدّ الأسطر</dt><dd>٣ من ١٢ سطرًا فيها فشل. هذا وصف للسجل الخام، مش نسبة فشل محاولات الحفظ.</dd></div>
          <div><dt>عدّ المحاولات</dt><dd>١ فشل من ١٠ محاولات مختلفة، أي ١٠٪ في المثال. محاولتا شبكة مختلفتان تظلان محاولتين حتى لو تخصّان واجبًا واحدًا. السطر المكرّر ما بزيد عدد المحاولات.</dd></div>
          <div><dt>إذا الهوية أو النتيجة مش مؤكّدة</dt><dd>لا تدمج أسطرًا لأن نص الخطأ متشابه. وإذا نفس المعرّف له نتيجتان نهائيتان متناقضتان وما قدرت تتحقّق، سجّل نتيجة المحاولة غير مؤكّدة، مش نجاح أو فشل بالتخمين.</dd></div>
        </dl>
        <p>احتفظ بعدّ السجل الخام واذكر قاعدة إزالة التكرار في التقرير. سبب وصول القياس أكثر من مرة مش ثابت هون، وما تغيّر أي سجل حقيقي في المثال.</p>
        <section className={styles.traceTakeaways} aria-labelledby="incident-conflicting-final-events">
          <h3 id="incident-conflicting-final-events" tabIndex={-1} className={styles.jumpTarget}>نفس المعرّف إله نجاح وفشل. أي نتيجة نحسب؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في الفترة ١٠ محاولات معروفة. في ٨ نجحت وواحدة فشلت حسب القياس المتفق عليه. المحاولة العاشرة <bdi dir="ltr"><code>RUN-10</code></bdi> إلها سطران: واحد نجاح والثاني فشل. المصدران بيسمّوا نتيجتهما نهائية، وما قدرنا نتحقّق أي وحدة تمثّل الحفظ فعلًا.</p>
          <p>سجّل «١ فشل من ٩ محاولات بنتيجة مؤكّدة؛ نتيجة محاولة واحدة غير مؤكّدة من أصل ١٠». السطران مش محاولتين، ومش نسختين متطابقتين لنفس القياس. وقت وصول السطر الأخير لحاله ما بحسم النتيجة، وحتى لو استبعدت المحاولة من النسبة لازم تظل ظاهرة في تفسير التغطية.</p>
          <p>ارجع للمصدر المعتمد لنتيجة الحفظ واربطها بنفس معرّف المحاولة، إذا عندك صلاحية. لا تغيّر السجل الخام ولا تحوّل الخلاف لنجاح أو فشل بالتخمين. إذا شرط الإغلاق معرفة نتيجة كل محاولة في الفترة، خلّيه معلّق. هاي حالة تدريبية، مش حادثًا راقبناه.</p>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق تكرار القياس</a>
          <IncidentExampleReturn id="incident-example-duplicate-events" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="incident-example-alert-delivery" className={styles.jumpTarget}>المراقبة أنشأت تنبيهًا. هل وصل للمناوب بوقته؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> الشرط وصول التنبيه لقناة الاختبار خلال خمس دقائق من تحقق شرط الفشل. الشرط تحقق ١٠:٠٠، ونظام المراقبة سجّل إنشاء التنبيه <bdi dir="ltr"><code>ALERT-T7</code></bdi> الساعة ١٠:٠١. كل الأوقات في المثال بنفس المنطقة الزمنية، ونفترض إن الساعات متوافقة بما يكفي لحسم المهلة.</p>
        <dl className={styles.concepts}>
          <div><dt>من سجل المراقبة</dt><dd>الشرط اشتغل والتنبيه انعمل. هذا ما بيثبت إنه وصل لقناة الاختبار.</dd></div>
          <div><dt>من قناة الاختبار</dt><dd>سجل القناة أظهر نفس المعرّف الساعة ١٠:٠٧. وصل التنبيه، بس بعد سبع دقائق من تحقق الشرط؛ فشل شرط الوصول خلال خمس دقائق. لو ما قدرت تقرأ سجل القناة، اكتب «الوصول غير مؤكّد» بدل «ما وصل».</dd></div>
          <div><dt>من الشخص المسؤول</dt><dd>وجود الرسالة بالقناة ما بيثبت إن المناوب شافها أو ردّ عليها. تأكيد الاطّلاع لم يُفحص في المثال.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="incident-alert-clock-uncertainty">
          <h3 id="incident-alert-clock-uncertainty">السجلّان بتوقيت UTC. هل نعرف مدة الوصول بدقّة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> شرط وصول التنبيه لقناة الاختبار هو ٣٠٠ ثانية أو أقل من لحظة تحقق الشرط، ولمعرّف التنبيه نفسه. لو سجلّ المراقب أظهر <bdi dir="ltr">10:00:00 UTC</bdi> وسجلّ القناة أظهر <bdi dir="ltr">10:04:30 UTC</bdi>، فالفرق الظاهر ٢٧٠ ثانية. كتابة UTC بتحدّد المنطقة الزمنية، بس ما بتثبت ضبط الساعتين أو دقّة تسجيل الحدث.</p>
          <p>بنفترض للتدريب إن عندنا دليل مستقل يحدّ خطأ تسجيل وقت كل حدث بالنسبة لنفس المرجع بـ٣٠ ثانية على الأكثر. ممكن الخطآن يكونوا باتجاهين مختلفين، فالفرق الحقيقي يقع ضمن الفرق الظاهر زائد أو ناقص ٦٠ ثانية. ما بنفترض إن الخطأين بيتعادلوا.</p>
          <dl className={styles.concepts}>
            <div><dt>فرق ظاهر ٢٤٠ ثانية</dt><dd>المدة الممكنة من ١٨٠ إلى ٣٠٠ ثانية. كل المجال ضمن المهلة، بما فيه الحدّ الأعلى: تحقق الشرط ضمن حدود القياس المفترضة.</dd></div>
            <div><dt>فرق ظاهر ٢٧٠ ثانية</dt><dd>المدة الممكنة من ٢١٠ إلى ٣٣٠ ثانية. التنبيه وصل، لكن تحقق المهلة غير مؤكّد؛ المجال يعبر ٣٠٠ ثانية.</dd></div>
            <div><dt>فرق ظاهر ٣٧٠ ثانية</dt><dd>المدة الممكنة من ٣١٠ إلى ٤٣٠ ثانية. حتى أقل مدة ممكنة تجاوزت المهلة: لم يتحقّق الشرط ضمن حدود القياس المفترضة.</dd></div>
          </dl>
          <p>لو ما في دليل على حدود الخطأ وقت الحدثين، لا تستخدم مجال الـ٦٠ ثانية من هذا المثال في مشروعك. وثّق الوصول المرتبط بالمعرّف منفصلًا عن حكم المهلة، واستخدم فحصًا معزولًا يقيس البداية والاستلام من ساعة رتيبة واحدة إن أمكن، مع تعريف نفس الحدثين. ما قسنا ساعات فعلية ولا أرسلنا تنبيهًا.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق حدود توقيت التنبيه</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-alert-ack-link">
          <h3 id="incident-alert-ack-link">تنبيهان بنفس العنوان. لأي واحد وصل التأكيد؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> وصل لقناة الاختبار تنبيهان بعنوان «تعذّر الحفظ»: <bdi dir="ltr"><code>ALERT-A</code></bdi> الساعة <bdi dir="ltr">10:00</bdi> و<bdi dir="ltr"><code>ALERT-B</code></bdi> الساعة <bdi dir="ltr">10:04</bdi>. المناوب كتب «شفت التنبيه» الساعة <bdi dir="ltr">10:05</bdi> كَرَدّ على رسالة <bdi dir="ltr"><code>ALERT-A</code></bdi>.</p>
          <p>سجّل إن التنبيهين وصلا للقناة، وإن تأكيد الاطّلاع يخص <bdi dir="ltr"><code>ALERT-A</code></bdi> فقط. الاطّلاع على <bdi dir="ltr"><code>ALERT-B</code></bdi> غير مؤكّد؛ تشابه العنوان أو قرب وقت الرد من الرسالة الثانية ما بيربطه فيها. ولو الرد ما كان مرتبطًا بأي رسالة أو معرّف، لا تنسبه لأي واحد بالتخمين.</p>
          <p>لو شرط المناوبة تأكيد كل تنبيه، لا تحسب وصول الثاني للقناة كأنه تأكيد. وثّق رابط الرد على الرسالة أو معرّف التنبيه تبع التأكيد، وافصل الاطّلاع عن حلّ العطل؛ حتى تأكيد الأول ما بيثبت إن العطل انحل.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-alert-fallback-route">
          <h3 id="incident-alert-fallback-route">المناوب أكّد من القناة البديلة. هل الأساسية نجحت؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> شرط إطلاق تنبيه فشل الحفظ تحقق الساعة <bdi dir="ltr">10:00</bdi>. بفحص التنبيه الاصطناعي <bdi dir="ltr"><code>ALERT-F4</code></bdi>، سجل القناة الأساسية أظهر وصوله الساعة <bdi dir="ltr">10:08</bdi>، بينما المناوب أكّد نفس المعرّف عبر القناة البديلة المأذونة الساعة <bdi dir="ltr">10:04</bdi>. كل الأوقات بنفس المنطقة الزمنية، ونفترض توافق الساعات بما يكفي لحسم المهلة.</p>
          <dl className={styles.concepts}>
            <div><dt>هدف القناة الأساسية: وصول خلال ٥ دقائق</dt><dd>لم يتحقّق: وصلت بعد ٨ دقائق. تأكيد المناوب من قناة ثانية ما بغيّر وقت الوصول على القناة الأساسية.</dd></div>
            <div><dt>هدف المناوبة: تأكيد خلال ٥ دقائق بأي قناة مأذونة</dt><dd>تحقّق في المثال: التأكيد المربوط بنفس التنبيه وصل بعد ٤ دقائق. هالنتيجة بتثبت الاطّلاع فقط، مش إصلاح الحفظ ولا سبب تأخر القناة الأساسية.</dd></div>
          </dl>
          <p>دوّن لكل هدف القناة المطلوبة، ووقت بداية القياس، والدليل على النتيجة. إذا ما توفر سجل القناة الأساسية، اترك نتيجتها غير مؤكّدة حتى لو وصل التأكيد عبر البديلة. ما أرسلنا إشعارًا فعليًا في المثال.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق قناتي التنبيه</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-alert-quiet-window">
          <h3 id="incident-alert-quiet-window">القناة صامتة خلال الصيانة. هل الحفظ تعافى؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> في بيئة تدريب معزولة، نافذة الصيانة المتفق عليها من <bdi dir="ltr">10:00</bdi> إلى <bdi dir="ltr">10:20</bdi> بتوقف إرسال الإشعارات التجريبية للقناة فقط، والقياس بيضل شغّال. سجلّ القياس وثّق ٤ حالات فشل من ١٠٠ محاولة، فوق الحدّ المتفق عليه ٢٪. القناة ما عرضت تنبيهًا خلال النافذة.</p>
          <p><strong>شو بنكتب؟</strong> «القناة صامتة حسب وضع الصيانة، وشرط التعافي لم يتحقّق في الفترة المقاسة». غياب رسالة مش دليل إن عدّاد الفشل نزل. لو سجلّ القياس ما كان متاحًا، اكتب «التعافي غير مؤكّد» بدل تحويل الصمت لصفر فشل.</p>
          <p>دوّن وقت نهاية النافذة ومصدر القياس منفصلين. بعد نهايتها افحص نتيجتين في بيئة التدريب: قياس الحفظ بفترة جديدة، ووصول تنبيه اصطناعي من فحص معروف إذا كان مطلوبًا. انتهاء الصيانة وحده ما بيثبت أي نتيجة. الفحصان لم يُنفّذا في هذا المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-alert-missing-sample">
          <h3 id="incident-alert-missing-sample">آخر ثلاث قراءات فشل. هل كانت ثلاث دقائق متتالية؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> المراقب يجرب الحفظ مرة بالدقيقة. اتفق الفريق إن التنبيه يحتاج ثلاث دقائق متتالية فيها فشل مقاس؛ الدقيقة بلا قياس تقطع التسلسل، بس مش نجاح. سجل التجربة أظهر فشلًا في <bdi dir="ltr">10:00</bdi>، ما فيه قراءة عند <bdi dir="ltr">10:01</bdi>، وفشلًا في <bdi dir="ltr">10:02</bdi> و<bdi dir="ltr">10:03</bdi>. الأوقات كلها بنفس المنطقة الزمنية.</p>
          <p>اكتب «٣ قراءات فشل، ودقيقة واحدة بلا قراءة. أطول سلسلة مؤكّدة دقيقتان؛ شرط التنبيه لم يتحقّق حسب القاعدة». لا ترتّب آخر ثلاثة أسطر كأنها دقائق متتالية، ولا تحوّل القراءة المفقودة لنجاح. غياب التنبيه ما بيثبت إن الحفظ سليم.</p>
          <p>افحص شرط التنبيه وشرط غياب القياس بشكل منفصل في بيئة اختبار. سجّل الفترات المرصودة وتعريف التسلسل. إذا القاعدة عندك ما بتحدّد أثر الدقيقة المفقودة، وضّح إنها حالة غير محسومة قبل اعتبار الصمت صحيحًا. المثال تدريبي؛ ما شغّلنا مراقبًا أو بعثنا تنبيهًا.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="incident-alert-rearm">
          <h3 id="incident-alert-rearm" tabIndex={-1} className={styles.jumpTarget}>التنبيه الأول وصل، وبعد التعافي صار عطل جديد. هل النظام بينبّه مرة ثانية؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> اتفق الفريق على إرسال تنبيه واحد خلال خمس دقائق لكل حالة فشل جديدة، من غير إشعار مكرر طالما الحالة نفسها مستمرة. بعد تحقق معيار التعافي، لازم يعود الشرط جاهزًا للتنبيه عن حالة فشل جديدة. نفترض إن سجل القياس وقناة الاختبار يغطيان كل الفترة، والأوقات من نفس المرجع.</p>
          <dl className={styles.concepts}>
            <div><dt>الحالة الأولى <bdi dir="ltr"><code>EP-1</code></bdi></dt><dd>تحقق شرط الفشل عند <bdi dir="ltr">10:00</bdi>، ووصل التنبيه المرتبط بها عند <bdi dir="ltr">10:01</bdi>. في <bdi dir="ltr">10:02</bdi> بقيت الحالة نفسها مستمرة بلا تنبيه إضافي؛ هذا ضمن سياسة عدم التكرار المتفق عليها.</dd></div>
            <div><dt>فاصل التعافي</dt><dd>عند <bdi dir="ltr">10:05</bdi> تحقق معيار التعافي في سجل القياس. التعافي المرصود يفصل الحالة الأولى عن الجديدة حسب عقد المثال. ما بنستنتج من التعافي إن حالة نظام التنبيه نفسه رجعت جاهزة.</dd></div>
            <div><dt>الحالة الجديدة <bdi dir="ltr"><code>EP-2</code></bdi></dt><dd>تحقق شرط الفشل مرة ثانية عند <bdi dir="ltr">10:10</bdi>. سجل القناة الكامل حتى <bdi dir="ltr">10:16</bdi> ما فيه وصول تنبيه مربوط بالحالة الجديدة بحلول <bdi dir="ltr">10:15</bdi>. شرط وصول تنبيه جديد خلال خمس دقائق فشل في هذه العينة.</dd></div>
          </dl>
          <p>سجّل نجاح وصول التنبيه الأول، وسلوك عدم التكرار ضمن الحالة المستمرة، وفشل مهلة التنبيه للحالة الثانية، كل واحد بشكل منفصل. ما بنعرف هل السبب عدم إعادة التفعيل أو مشكلة بإنشاء التنبيه أو إرساله من دليل القناة وحده. ولو السجل ناقص، بنكتب «وصول التنبيه الجديد غير مؤكّد» بدل الفشل المؤكد. ولو ما ثبت فاصل التعافي أصلًا، لا نفترض إن الفشل الثاني حالة جديدة.</p>
          <p>وثّق في بيئة اختبار معزولة تعريف بدء الحالة ونهايتها، والمعرّف المتفق عليه، ونتيجة إعادة تفعيل التنبيه بعد التعافي. هاي حالة افتراضية؛ ما شغّلنا مراقبًا فعليًا ولا أرسلنا أي تنبيه.</p>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق إعادة تفعيل التنبيه</a>
        </section>
        <p>إذا بدك تجرّب التنبيه في مشروعك، استخدم قناة اختبار مأذون فيها، وسجّل معرّف التنبيه ووقت كل خطوة ودليلها. هاي أرقام للتدريب، وما انبعت أي تنبيه فعلي.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق وصول التنبيه</a>
          <IncidentExampleReturn id="incident-example-alert-delivery" />
        </div>
      </details>
      <div className={styles.traceTakeaways}>
        <p><strong>شو لاحظنا؟</strong> عدد المحاولات الفاشلة نزل، بس احتمال فشل الحفظ في العيّنة صار ثلاثة أضعاف. عدد المحاولات الكلي تغيّر، فلا تقارن الأعداد لوحدها.</p>
        <p><strong>شو لسه ما بنعرف؟</strong> التغيّر صار بعد الإصدار، بس التوقيت ما بثبت السبب. قبل ما تقرر تتراجع، سجّل في <code dir="ltr">runbook.md</code> الفترتين، الإصدار، ومعرّف طلب تجريبي فشل، وقارن سجلّه مع طلب نجح بدون نسخ بيانات شخصية.</p>
      </div>
    </ProductionReadingScope>
  );
}
