import { ProductionCaseFinder } from './ProductionCaseFinder';
import {PRODUCTION_CSV_ID_SAMPLE,PRODUCTION_CSV_LF_SAMPLE,PRODUCTION_CSV_MULTILINE_SAMPLE,PRODUCTION_CSV_SAMPLE_PREFIX,PRODUCTION_CSV_NULL_RELEASE_CASE,productionCsvSampleAnchor} from '@/src/data/productionCsvSamples';
import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { ReleaseReadingScope, ReleaseReference, ReleaseReferenceStatus } from './ReleaseReadingScope';
import { PRODUCTION_ROLLBACK_LAB_ID } from '@/src/data/productionSupplement';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { RELEASE_CASE_INDEX_ID as decisionIndex, CODE_ROLLBACK_GLOSSARY_ID, RELEASE_CODE_ROLLBACK_ID, QA_RETEST_EXAMPLE_PATH, RELEASE_COMPATIBILITY_STATUS_ID, RELEASE_FLAG_EXAMPLE_ID, RELEASE_FLAG_GLOSSARY_ID, RELEASE_SIDE_EFFECT_ID, RELEASE_WORKSHEET_ID, RELEASE_FIRST_DECISION_ID, RELEASE_BLANK_ID, RELEASE_EXPORT_DAY_ID, QA_LOCALE_SWITCH_PATH, RELEASE_MISSING_INTERVAL_ID, INCIDENT_COVERAGE_EXAMPLE_PATH } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

const cases = [
  {
    id: 'release-exercise-build-save',
    shortcut: 'اختبار الحفظ',
    title: 'البناء نجح لكن اختبار الحفظ فشل',
    evidence: 'تقرير التشغيل يقول إن البناء نجح، بس اختبار إضافة الواجب فشل قبل النشر على بيئة التجربة.',
    decision: 'أوقف الإصدار قبل النشر.',
    reasoning: 'راجع فشل الاختبار، صحّح السبب، وأعد تشغيل البناء والاختبارات على النسخة المصحّحة.',
  },
  {
    id: 'release-exercise-home-only',
    shortcut: 'فتح الرئيسية',
    title: 'الرئيسية تفتح لكن الواجب لا يظهر',
    evidence: 'نجح البناء والاختبار، وفتحت الرئيسية في Staging. بعد الضغط على «حفظ»، الواجب التجريبي ما ظهر بالقائمة.',
    decision: 'لا تنقل النسخة إلى الإنتاج.',
    reasoning: 'فتح الصفحة يثبت الوصول إلها. الفحص المطلوب هو إكمال الرحلة: حفظ واجب وظهوره بالقائمة بدون تحديث يدوي.',
  },
  {
    id: 'release-exercise-journey-rollback',
    shortcut: 'خطة التراجع',
    title: 'الرحلة نجحت وخطة التراجع محددة',
    evidence: 'على نفس النسخة المرشّحة نجح البناء والاختبارات. ظهر الواجب بعد الحفظ في Staging، وموثّق لأي نسخة نرجع وكيف نفحصها.',
    decision: 'النسخة جاهزة لمراجعة قرار النشر.',
    reasoning: 'سجّل رقم النسخة ونتيجة الفحص وخطة التراجع. خلي قرار النشر النهائي منفصل عن نجاح التمرين.',
  },
  {
    id: 'release-exercise-excluded-journey',
    shortcut: 'اختبار مستبعَد',
    title: 'التشغيل أخضر لكن اختبار الرحلة ما انشغّل',
    evidence: 'على النسخة المرشّحة نجح البناء ونجح اختبارا وحدة. فلتر التشغيل استبعد اختبار حفظ الواجب وظهوره بالقائمة. آخر تشغيل ناجح للرحلة كان على نسخة أقدم.',
    decision: 'خلّي قرار النشر معلّقًا.',
    reasoning: 'سجّل فحص الرحلة «لم يُفحص»، مش «ناجح» ولا «فشل». شغّل الحالة المطلوبة على نفس النسخة المرشّحة في بيئة التجربة، وتأكّد إنها انشغّلت فعلًا قبل مراجعة القرار.',
  },
] as const;

const observedBuildId = 'release-observed-build';
const sampleCsv = PRODUCTION_CSV_ID_SAMPLE.contents;
const lfSampleCsv = PRODUCTION_CSV_LF_SAMPLE.contents;
const multilineCsv = PRODUCTION_CSV_MULTILINE_SAMPLE.contents;
const decisionCaseGroups = [
  {
    id: 'candidate',
    title: 'أي نسخة أو إعداد فحصت؟',
    cases: [
      [observedBuildId, 'النسخة التي خدمت الاختبار'],
      ['release-rebuilt-package', 'نفس الكود، بس حزمة بناء ثانية'],
      ['release-changed-config', 'نفس الكود بإعدادات مختلفة'],
      [RELEASE_FLAG_EXAMPLE_ID, 'اختبار ميزة مطفّية'],
      ['release-cohort-expansion', 'قرار توسيع التجربة'],
    ],
  },
  {
    id: 'save-journey',
    title: 'مين جرّب رحلة الحفظ، وكيف؟',
    cases: [
      ['release-student-role', 'صلاحية الطالب'],
      ['release-first-save', 'أول حفظ من قائمة فارغة'],
      ['release-keyboard-save', 'رحلة الحفظ بالكيبورد'],
      ['release-overlapping-saves', 'الحفظ بالتتابع مش الحفظ بالتزامن'],
    ],
  },
  {
    id: 'reports',
    title: 'شو ثبت عن التقرير أو التصدير؟',
    cases: [
      ['release-report-queued', 'قبول الطلب مش جاهزية التقرير'],
      ['release-report-data-time', 'بيانات وقت الطلب أو وقت التجهيز؟'],
      ['release-report-row-scope', 'عدد الصفوف صحيح، بس هل السجلات نفسها؟'],
      [RELEASE_MISSING_INTERVAL_ID, 'فترة بلا قراءة مش فترة بصفر'],
      ['release-pdf-locale', 'لغة ملف PDF'],
      ['release-csv-id-preview', 'معرّف CSV تغيّر في برنامج الجداول'],
      ['release-scheduled-report', 'التشغيل اليدوي مش فحصًا للجدولة'],
      ['release-schedule-catch-up', 'الخدمة رجعت بس التقرير الفائت ما تعوّض'],
      ['release-schedule-repeated-hour', 'الساعة تكرّرت والتقرير طلع مرتين'],
    ],
  },
  {
    id: 'rollback',
    title: 'لو وقفنا الإصدار، شو بضل وشو برجع؟',
    cases: [
      [RELEASE_CODE_ROLLBACK_ID, 'رجوع الكود ومخطط القاعدة'],
      ['release-rollback-new-write', 'قراءة تعديل جديد بعد الرجوع'],
      ['release-migration-preview', 'معاينة الترحيل دون تنفيذ'],
      [RELEASE_COMPATIBILITY_STATUS_ID, 'توافق التبويب القديم'],
      [RELEASE_SIDE_EFFECT_ID, 'آثار خارج التطبيق'],
      ['release-restore-missing-write', 'نسخة احتياطية لا تشمل حفظًا أحدث'],
    ],
  },
] as const;

const releaseIndexLinkId = (caseId: string) => `release-index-link-${caseId}`;

function ReleaseExampleReturn({ caseId }: { caseId: string }) {
  return <a href={`#${releaseIndexLinkId(caseId)}`} className={`${styles.secondary} mt-2`}>ارجع لنفس المثال في فهرس الإصدار</a>;
}

export function ReleaseDecisionPractice() {
  return (
    <ReleaseReadingScope>
      <p className={styles.eyebrow}>تمرين قرار · حالات افتراضية</p>
      <h2 id="release-practice-title" tabIndex={-1} className={styles.jumpTarget}>ننشر النسخة ولا نوقف؟</h2>
      <p>في تطبيق الواجبات، نجاح الرحلة يعني إن الطالب يضيف واجبًا تجريبيًا ويشوفه فورًا بالقائمة. اقرأ الدليل بكل حالة وخذ قرارك قبل ما تفتح الإجابة.</p>
      <ReleaseReferenceStatus />
      <nav className={`${styles.lessonContents} no-print`} aria-label="اختصارات حالات تمرين الإصدار">
        <ul>
          {cases.map((item, index) => <li key={item.id}>
            <a id={`${item.id}-shortcut`} className={styles.jumpTarget} href={`#${item.id}`}>
              {index + 1}. {item.shortcut}
            </a>
          </li>)}
        </ul>
      </nav>
      <ol className={`${styles.starterCards} ${styles.releaseCases}`}>
        {cases.map(item => <li key={item.id}>
          <h3 id={item.id} tabIndex={-1} className={styles.jumpTarget}>{item.title}</h3>
          <p>{item.evidence}</p>
          <details className={styles.releaseAnswer}>
            <summary aria-label={`راجع القرار: ${item.title}`}>راجع القرار</summary>
            <p><strong>{item.decision}</strong> {item.reasoning}</p>
            {item.id === 'release-exercise-excluded-journey' && <>
              <ReleaseReference referenceKey="excluded-qa" href="/learn/production/15#qa-proof-test-not-run" className={`${styles.secondary} no-print mt-2`}>راجع كيف توثّق اختبارًا ما انشغّل</ReleaseReference>
              <a href={`#${RELEASE_FIRST_DECISION_ID}`} className={`${styles.secondary} no-print mt-2`}>شوف كيف توثّق قرار النشر المعلّق</a>
            </>}
          </details>
          <a href={`#${item.id}-shortcut`} className={`${styles.secondary} no-print mt-2`}>ارجع لاختصار الحالة</a>
        </li>)}
      </ol>
      <div className={styles.traceTakeaways}>
        <p><strong>طبّقها على مشروعك:</strong> اكتب في <code dir="ltr">release-checklist.md</code> رقم النسخة، البيئة، الرحلة اللي جرّبتها، النتيجة الفعلية، ومتى توقف أو ترجع لنسخة سابقة.</p>
        <a href={`#${RELEASE_FIRST_DECISION_ID}`} className={`${styles.secondary} no-print mt-2`}>شوف أول بطاقة قرار إصدار</a>
        <a href={`#${RELEASE_BLANK_ID}`} className={`${styles.secondary} no-print mt-2`}>تخطّ الأمثلة وافتح قالب الإصدار الفارغ</a>
        <p>إذا دليل النجاح من نسخة أقدم، ما تحسبه للنسخة المرشّحة. <ReleaseReference referenceKey="retest" href={QA_RETEST_EXAMPLE_PATH} className={styles.secondary}>افتح مثال توثيق إعادة الاختبار</ReleaseReference></p>
        <p>إذا الإصدار يغيّر قاعدة البيانات، <ReleaseReference referenceKey="column-plan" href="/learn/backend-database-deployment#compatible-column-rename">شوف مثال تغيير اسم عمود بدون كسر النسخة القديمة</ReleaseReference> قبل كتابة خطة الرجوع.</p>
      </div>
      <OpenDetailsFragment prefix="release-" openBeforeNavigation />
      <OpenDetailsFragment prefix={PRODUCTION_CSV_SAMPLE_PREFIX} allowNestedTarget />
      <h3 id={decisionIndex} tabIndex={-1} className={`${styles.caseIndexTitle} ${styles.jumpTarget}`}>أمثلة قرار الإصدار</h3>
      <ProductionCaseFinder kind="release" />
      <nav className={styles.lessonContents} aria-labelledby={decisionIndex}>
        <div className="grid w-full min-w-0 gap-3 sm:grid-cols-2">
          {decisionCaseGroups.map(({ id, title, cases }) => (
            <section key={id} aria-labelledby={`release-case-group-${id}`} className="min-w-0 border-t border-[var(--border-color)] pt-2">
              <h4 id={`release-case-group-${id}`} className="mb-1 text-sm font-bold">{title}</h4>
              <ul>{cases.map(([target, label]) => <li key={target}><a id={releaseIndexLinkId(target)} className={styles.jumpTarget} href={`#${target}`}>{label}</a></li>)}</ul>
            </section>
          ))}
        </div>
      </nav>
      <p><strong>جرّب قرارًا ثانيًا:</strong> النسخة الجديدة بتشتغل في Staging، بس ترحيلها حذف العمود القديم اللي بتحتاجه نسخة الرجوع. هل رقم النسخة القديمة وحده بكفي كخطة رجوع؟</p>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_CODE_ROLLBACK_ID} className={styles.jumpTarget}>شو بيصير لو رجّعنا الكود لحاله؟</summary>
        <dl className={styles.concepts}>
          <div><dt>قبل الإصدار</dt><dd>النسخة القديمة من تطبيق الواجبات تقرأ الموعد من <code dir="ltr">due_on</code>.</dd></div>
          <div><dt>بعد الترحيل</dt><dd>النسخة الجديدة تقرأ من <code dir="ltr">due_date</code>، والعمود <code dir="ltr">due_on</code> انحذف في المثال. رجوع الكود ما بيرجّع العمود؛ النسخة القديمة ما رح تلاقيه.</dd></div>
          <div><dt>القرار</dt><dd>أجّل النشر إذا كانت خطة الرجوع شرطًا وما ثبتت. اختبر القديم والجديد على مخطط بيئة اختبار مماثل، أو اختر ترحيلًا يحافظ على التوافق. ما تعتبر استرجاع نسخة احتياطية حلًا فوريًا: افحصه منفصلًا، وراجع أثره على البيانات اللي انكتبت بعدها.</dd></div>
        </dl>
        <a href={`#${PRODUCTION_ROLLBACK_LAB_ID}`} className={`${styles.secondary} mt-2`}>جرّب مختبر SQLite لتوافق القراءة والرجوع</a>
        <ReleaseReference referenceKey="rollback-glossary" href={`/glossary#${CODE_ROLLBACK_GLOSSARY_ID}`} className={`${styles.secondary} mt-2`}>اقرأ تعريف الرجوع عن إصدار الكود</ReleaseReference>
        {' '}
        <ReleaseExampleReturn caseId={RELEASE_CODE_ROLLBACK_ID} />
      </details>

      <details className={styles.releaseAnswer}>
        <summary id="release-rollback-new-write" className={styles.jumpTarget}>النسخة القديمة قرأت البيانات القديمة. هل بتقرأ التعديل الجديد بعد الرجوع؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار معزولة:</strong> الموعد في الواجب الاصطناعي <bdi dir="ltr"><code>HW-72</code></bdi> كان يوم ١٠ يونيو في النسختين. الإصدار الجديد حفظه يوم ١٢ يونيو، وقراءته المستقلة من نفس الإصدار أكّدت الموعد الجديد. بعد تجربة رجوع الكود، فتحت النسخة القديمة نفس المعرّف وعرضت ١٠ يونيو.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نجح؟</dt><dd>النسخة القديمة فتحت وقرأت نفس السجل. اختبار قراءة البيانات القديمة لحاله ما فحص أي تعديل حُفظ بالإصدار الجديد.</dd></div>
          <div><dt>شو فشل؟</dt><dd>إذا شرط الرجوع إن المستخدم يشوف آخر تعديل مؤكّد، فشل فحص الرجوع في المثال: المفروض يظل الموعد ١٢ يونيو، لكن النسخة القديمة عرضت ١٠ يونيو. هذا يثبت اختلاف القيمة المعروضة، مش إن التعديل انحذف من قاعدة البيانات أو إننا عرفنا سبب الاختلاف.</dd></div>
          <div><dt>شو بنعمل قبل النشر؟</dt><dd>أجّل الإصدار إذا كان هذا الشرط مطلوبًا. على بيانات اختبار مستقلة، وثّق نسخة الكتابة ونسخة القراءة، نفس معرّف السجل، والقيمة المتوقّعة والمشاهَدة قبل الرجوع وبعده. كرّر بالعكس إذا كانت النسختان ستكتبان أثناء التداخل. ما في داعي تجرّب الرجوع على بيانات حقيقية حتى توثّق هذا السيناريو.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-write-on-rollback">
          <h3 id="release-write-on-rollback">القراءة بعد الرجوع نجحت. هل حفظنا تعديلًا جديدًا؟</h3>
          <p><strong>مثال افتراضي مختلف:</strong> بعد الرجوع في بيئة اختبار معزولة، ظهر موعد الثلاثاء الصحيح لواجب اصطناعي. عدّلناه للخميس من النسخة الراجعة. الشاشة عرضت الخميس مؤقتًا، لكن قراءة مستقلة لنفس السجل بعد الحفظ رجّعت الثلاثاء.</p>
          <p>سجّل نتيجتين: «قراءة القيمة السابقة بعد الرجوع: نجحت» و«بقاء التعديل الجديد بعد الحفظ: فشل في المثال». قراءة الثلاثاء الصحيحة قبل التعديل ما تثبت إن النسخة الراجعة قادرة على الكتابة. النتيجة بتحدّد الاختلاف، مش سببه.</p>
          <p>إذا خطة الرجوع تشترط استمرار الكتابة، لا تعتبرها محقّقة. إذا الخطة المعتمدة بتسمح بالقراءة فقط، نجاح الكتابة خارج النطاق، بس منعها جزء من الشرط. افحصه بشكل مستقل.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-read-only-rollback">
          <h3 id="release-read-only-rollback">الرجوع للقراءة فقط: اختفاء زر الحفظ بكفي؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الخطة بتسمح بقراءة المواعيد وبتمنع أي تعديل مؤقتًا. بعد الرجوع في بيئة اختبار معزولة، فتح الطالب واجبًا اصطناعيًا وظهر موعد الثلاثاء. الشاشة الجديدة ما فيها زر حفظ، لكن نموذج تعديل كان مفتوحًا من قبل ولسه فيه الزر. ما جرّبنا الحفظ منه في المثال.</p>
          <p><strong>شو تسجّل؟</strong> «قراءة الثلاثاء نجحت؛ منع الكتابة من النموذج المفتوح لم يُفحص». اختفاء الزر من الشاشة الجديدة لحاله مش دليل على منع التعديل. ما منسجّل رفضًا متوقّعًا كأنه صار.</p>
          <p><strong>شو تفحص قبل اعتماد الخطة؟</strong> على نفس الواجب الاصطناعي وبحساب الاختبار المخوّل بالقراءة، جرّب الحفظ من النموذج المفتوح مسبقًا. تحقّق إنه انرفض برسالة واضحة بدل تأكيد مضلّل، واقرأ نفس السجل من جديد بشكل مستقل للتأكّد إن القيمة بقيت الثلاثاء. لو نجح التعديل أو تغيّرت القيمة، الشرط ما تحقق. ولو ظهر رفض لكن القراءة المستقلة ما انعملت، سجّل إن بقاء القيمة غير مؤكّد.</p>
          <p>هذا تمرين لتصميم الفحص. لا نفّذنا تراجعًا فعليًا ولا جرّبنا على بيانات حقيقية.</p>
          <details className={styles.releaseAnswer}>
            <summary>وإذا طلب الحفظ انرسل قبل بدء وضع القراءة فقط؟</summary>
            <p><strong>مثال افتراضي منفصل:</strong> قدّم الطالب طلب تعديل اصطناعي قبل بدء وضع القراءة فقط. وقت التحويل ما كان فيه ردّ نهائي للطلب. بعد التحويل، الخادم رفض طلب تعديل جديد. هالرفض ما بحسم مصير الطلب الأول وهل اكتمل أو انلغى.</p>
            <p>سجّل «طلب جديد: رُفض» و«الطلب اللي سبق التحويل: نتيجته غير مؤكّدة». قبل اعتماد الخطة اتّفقوا شو يصير بالطلبات المعلّقة، وبفحص معزول اربط حالة كل طلب بمعرّفه واقرأ السجل نفسه. ما تعتبر غياب التأكيد دليل إلغاء، ولا تعِد طلب الحفظ لحسم النتيجة. فحص الطلب الأول لم يُنفّذ هون.</p>
          </details>
          <section className={styles.traceTakeaways} aria-labelledby="release-read-only-report">
            <h4 id="release-read-only-report">نزلنا تقريرًا موجودًا. هل جرّبنا منع إنشاء تقرير جديد؟</h4>
            <p><strong>مثال افتراضي منفصل:</strong> خطة الرجوع في مشروع التدريب بتسمح بفتح التقارير الجاهزة، لكنها بتمنع إنشاء مهام تجهيز جديدة أثناء القراءة فقط. تقرير قديم نزل وفتح ببيانات اصطناعية. زر «جهّز تقريرًا جديدًا» ما انجرّب.</p>
            <p>دوّن «تنزيل الملف الموجود نجح؛ منع إنشاء مهمة جديدة لم يُفحص». تنزيل الملف مش إنشاء تقرير. ولو إعداد المشروع بيسمح بإنشاء تقارير حتى في وضع القراءة فقط، سجّل هالاستثناء صراحة بدل افتراض إنه ممنوع في كل مشروع.</p>
            <p>إذا المنع شرط عندك، افحص محاولة التجهيز من حساب الاختبار المصرّح به، وتحقّق من رسالة الرفض ومن عدم إنشاء مهمة مرتبطة بمحاولة الاختبار. افحص تنزيل الملف الموجود لحاله. ما نفّذنا رجوعًا أو تجهيز تقرير حقيقي بالمثال.</p>
          </section>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب فحص الرجوع للقراءة فقط</a>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فحص التعديل بعد الرجوع</a>
          <ReleaseReference referenceKey="column-compatibility" href="/learn/backend-database-deployment#compatible-column-rename" className={styles.secondary}>شوف كيف نختبر توافق النسختين وقت تغيير عمود</ReleaseReference>
          <ReleaseExampleReturn caseId="release-rollback-new-write" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-migration-preview" className={styles.jumpTarget}>راجعنا خطة الترحيل. هل هيك انجرّب الترحيل؟</summary>
        <p><strong>مثال افتراضي:</strong> الفريق راجع خطة إضافة عمود لموعد الواجب. المعاينة عرضت الخطوات بدون تنفيذها. ما انطبّق الترحيل على قاعدة اختبار تحتوي سجلات من الإصدار القديم.</p>
        <dl className={styles.concepts}>
          <div><dt>ما الذي شوهد؟</dt><dd>راجعنا الخطوات المتوقّعة فقط. سجّل «الخطة روجعت، تطبيق الترحيل لم يُنفّذ»، مش «الترحيل نجح».</dd></div>
          <div><dt>شو الدليل المطلوب قبل النشر؟</dt><dd>في قاعدة اختبار معزولة ببيانات اصطناعية تمثّل الإصدار القديم، سجّل النسخة وشغّل الترحيل المعتمد. بعدها اقرأ موعد واجب قديم بمعرّفه وجرّب حفظ واجب جديد. نجاح تطبيق المخطط لا يثبت وحده إن البيانات والرحلة اشتغلوا.</dd></div>
        </dl>
        <p>إذا الترحيل شرط للإصدار، المعاينة وحدها ما بتكفي. المثال لتصميم الفحص، مش نتيجة تنفيذ.</p>
        <section className={styles.traceTakeaways} aria-labelledby="release-migration-row-outcomes">
          <h3 id="release-migration-row-outcomes">الترحيل اكتمل. هل كل خانة فارغة مشكلة؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> في قاعدة اختبار معزولة، نقلنا مواعيد واجبات قديمة إلى الحقل الجديد. القاعدة المتفق عليها: انقل كل موعد موجود، واترك الخانة فارغة فقط إذا كانت فارغة أصلًا. مهمة الترحيل بلغت «اكتملت».</p>
          <ul className="list-disc space-y-1 ps-5">
            <li><bdi dir="ltr"><code>HW-11</code></bdi>: كان موعده ١٠ يونيو، وقراءة الحقل الجديد رجّعت ١٠ يونيو. طابق المتوقّع.</li>
            <li><bdi dir="ltr"><code>HW-12</code></bdi>: ما كان له موعد، والحقل الجديد لسه فارغ. طابق المتوقّع؛ الفراغ هون مقصود.</li>
            <li><bdi dir="ltr"><code>HW-13</code></bdi>: كان موعده ١٢ يونيو، والحقل الجديد فارغ. خالف شرط نقل الموعد.</li>
          </ul>
          <p><strong>القرار:</strong> اكتمال المهمة مش نجاح كل السجلات. سجّل الثلاثة بمعرّفاتهم والفرق بين المتوقع والمقروء، ولا تستبعد الثالث من الفحص بس لأنه فاضي. إذا نقل المواعيد الموجودة إلزامي للنشر، الشرط فشل في المثال. سبب غياب الموعد غير مؤكّد؛ ما نفّذنا ترحيلًا فعليًا هون.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-migration-resume-duplicates">
          <h3 id="release-migration-resume-duplicates">استكملنا الترحيل بعد توقّف. هل ظهر كل سجل مرة وحدة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> خطة تدريب معزولة تنقل مواعيد واجبين إلى جدول جديد، بسجل موعد واحد لكل واجب. توقّفت العملية بعد نقل موعد <bdi dir="ltr"><code>HW-41</code></bdi> وقبل نقل موعد <bdi dir="ltr"><code>HW-42</code></bdi>. بعد الاستكمال المصرّح به في المثال، ظهر «اكتمل الترحيل».</p>
          <p>القراءة من الجدول الجديد رجّعت موعدَين متطابقين لنفس <bdi dir="ltr"><code>HW-41</code></bdi> وموعدًا واحدًا لـ <bdi dir="ltr"><code>HW-42</code></bdi>. الموعد الثاني وصل صح، لكن شرط سجل واحد لكل واجب فشل. لا تعتبر العثور على أول موعد صحيح لكل واجب فحصًا لعدم التكرار.</p>
          <p>في تجربة اصطناعية معزولة، وثّق نقطة التوقّف وما كان محفوظًا، واستعمل فقط مسار الاستكمال اللي اعتمده المشروع. بعده اقرأ عدد وقيمة السجلات لكل معرّف، ودوّن أي اختلاف من غير حذف سجلات أو تعديل بيانات حقيقية. إذا ما في مسار استكمال معتمد، سجّل إنه غير مفحوص. ما نفّذنا ترحيلًا فعليًا في المثال.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فحص استكمال الترحيل</a>
        </section>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-3`}>افتح قالب توثيق معاينة الترحيل وتطبيقه</a>
        <ReleaseExampleReturn caseId="release-migration-preview" />
      </details>
      <p><strong>فحص منفصل:</strong> فتحنا تطبيق الواجبات بنسختين مدعومتين على API الجديدة في Staging. النسخة الجديدة أظهرت الموعد. نسخة أقدم بتبويب مفتوح استلمت ردّ <code dir="ltr">200</code> لنفس الواجب، بس الموعد اختفى. ما في ترحيل قاعدة بيانات في هاي الحالة.</p>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_COMPATIBILITY_STATUS_ID} className={styles.jumpTarget}>إذا اشتغلت النسخة الجديدة، هل نتجاهل التبويب القديم؟</summary>

        <p><strong>لا. فحص التوافق فشل.</strong> الواجهة القديمة ما زالت مدعومة، وغياب الموعد نتيجة شفناها، مش حالة «لم تُفحص». أوقف النشر، راجع اسم الحقل في العقد، وأعد نفس الفحص على النسختين مع API المصحّحة. سجّل النتيجتين في خانة توافق الواجهة، مش في خانة ترحيل القاعدة.</p>
        <p><strong>خانة ترحيل القاعدة:</strong> اكتب «لا ينطبق» مع السبب: هذا الإصدار لا يتضمن ترحيلًا. لو فيه ترحيل مطلوب لكن ما جرّبته، اكتب «لم يُفحص» مع السبب. ولا وحدة تعني إن الفحص نجح.</p>
        <p><ReleaseReference referenceKey="old-json" href="/learn/backend-architecture-api-contracts#api-old-client-example">شوف كيف تغيير اسم حقل JSON يكسر واجهة أقدم</ReleaseReference>.</p>
        <ReleaseExampleReturn caseId={RELEASE_COMPATIBILITY_STATUS_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-pdf-locale" className={styles.jumpTarget}>القائمة بالعربي، هل هيك تأكّدنا من ملف PDF؟</summary>
        <p><strong>مثال افتراضي:</strong> في بيئة التجربة ظهرت قائمة الواجبات بالعربي، وتحقّقنا من زر التنزيل. الإصدار يشترط إن قائمة الواجبات قابلة للقراءة بالعربي في <bdi dir="ltr">PDF</bdi>، بس لسه ما فتحنا الملف الناتج.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>القائمة على الشاشة ظهرت بالعربي. فتح صفحة أو وجود ملف منزّل ما بثبت لغة محتوى الملف ولا اتجاهه.</dd></div>
          <div><dt>شو تفحص؟</dt><dd>افتح ملف PDF الناتج من نفس النسخة بواجب اصطناعي. طابق عنوان الواجب وموعده ومعرّفه مثل <bdi dir="ltr">HW-17/A</bdi>. راجع اتجاه القراءة واتصال الحروف وأي نص مقصوص، وسجّل النتيجة لكل لغة مطلوبة.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>اكتب «الواجهة فُحصت؛ ملف PDF لم يُفحص». إذا المستند شرط للإصدار، خلّي القرار معلّقًا حتى تشوف نتيجة الملف نفسه. لو بعد فتحه بان اتجاه أو نص غلط، وقتها الفحص فشل، مش «لم يُفحص».</dd></div>
        </dl>
        <details className={styles.releaseAnswer}>
          <summary>بدّلنا لغة الشاشة. شو لو التنزيل الجديد ظل باللغة القديمة؟</summary>
          <p><strong>مثال افتراضي تابع:</strong> فتحنا تنزيلًا إنجليزيًا صالحًا، ثم بدّلنا الواجهة للعربي وطلبنا تنزيلًا جديدًا لنفس الواجب. فتحنا الملف المرتبط بالطلب الجديد، وعناوينه لسه إنجليزية رغم إن الشاشة بالعربي.</p>
          <p>سجّل ثلاث نتائج منفصلة: عرض الواجهة بالعربي نجح، فحص الملف الإنجليزي الأول نجح في المثال، وتصدير العربي بعد التبديل فشل. ما نفترض إن السبب التخزين المؤقت، والتبديل العكسي لم يُفحص؛ ما جرّبناه.</p>
          <p>في فحص مشروعك، اربط كل ملف بطلب التنزيل وسجّل اللغة المطلوبة واللغة اللي شفتها فعلًا داخل الملف. اسم الملف المتطابق أو بقاء معرّف الواجب ما بيثبت إنك فتحت نتيجة الطلب الجديد.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق لغة الملف</a>
        </details>
        <section className={styles.traceTakeaways} aria-labelledby="release-pdf-text-layer">
          <h3 id="release-pdf-text-layer" tabIndex={-1} className={styles.jumpTarget}>الملف واضح بالعين. هل النص قابل للبحث والنسخ؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> المطلوب ملف عربي مقروء وبنقدر نبحث فيه عن عنوان الواجب. في الملف النهائي قدرنا نقرأ «ملخّص الشبكات» بالعين، لكن البحث عن العنوان ما لقاه في عارض الاختبار. وضوح النص طابق الشرط اللي فحصناه؛ البحث عن العنوان فشل في العارض، والنسخ لم يُفحص.</p>
          <p>إذا البحث أو النسخ شرط للإصدار، افحص النص من نفس الملف النهائي وبعارض مدعوم. سجّل العبارة الاصطناعية المطلوبة ونتيجة البحث. وللنسخ، الصق المعرّف والعنوان في محرّر نص عادي وقارنهم بالمصدر، مش بصورة الصفحة. لا تفترض من فشل البحث وحده إن الملف كله صور أو إن كل العارضات رح تعطي نفس النتيجة. المثال ما استخدم ملفًا حقيقيًا.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-pdf-page-boundary">
          <h3 id="release-pdf-page-boundary" tabIndex={-1} className={styles.jumpTarget}>البحث لقى المعرّف. هل الصف كامل عند آخر الصفحة؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> المصدر فيه واجب بمعرّف <bdi dir="ltr"><code>HW-18/B</code></bdi> وتعليمات من سطرين. عارض ملف <bdi dir="ltr">PDF</bdi> لقى المعرّف في آخر الصفحة الأولى، لكن السطر الثاني من التعليمات ما ظهر لا في نهاية الصفحة الأولى ولا في بداية الثانية.</p>
          <p><strong>شو تسجّل؟</strong> البحث عن المعرّف نجح؛ اكتمال الصف المقروء عند انتقال الصفحة فشل. ما ثبت سبب نقص النص، والطباعة على ورق لم تُفحص. إذا اكتمال الصف شرط للإصدار، نجاح البحث ما بيسمح تتجاوز الفشل.</p>
          <p>في اختبارك استخدم صفًا اصطناعيًا طويلًا يصل لحدّ الصفحة فعلًا. طابق أول وآخر النص مع المصدر واقرأ الصفحتين. لو كمل الصف على الصفحة التالية وضل واضح لأي معرّف بينتمي، الانقسام وحده مش فشل ما لم يشترط الإصدار بقاء الصف كاملًا في صفحة واحدة. ملف حقيقي ما اتفحص بهالمثال.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الصف عند انتقال الصفحة</a>
        </section>
        <ReleaseExampleReturn caseId="release-pdf-locale" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-report-queued" className={styles.jumpTarget}>الخدمة قبلت طلب التقرير. هل صار الملف جاهزًا؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> تقرير الواجبات بيتجهّز بالخلفية. ردّ طلب الإنشاء يحمل <bdi dir="ltr"><code>202 Accepted</code></bdi> ومعرّف <bdi dir="ltr"><code>REPORT-17</code></bdi>. الفريق متفق إن الطالب لازم يقدر ينزّل التقرير الصحيح خلال ٣٠ ثانية من الطلب.</p>
        <dl className={styles.concepts}>
          <div><dt>لو وقف الفحص عند ردّ القبول</dt><dd>سجّل «الطلب مقبول؛ جاهزية الملف لم تُفحص». معرّف الطلب بيساعدك تتابعه، مش دليل إن الملف اتولّد أو صار قابل للتنزيل.</dd></div>
          <div><dt>لو تابعنا لحدّ المهلة</dt><dd>إذا التقرير ظلّ «قيد التجهيز» عند ٣٠ ثانية وظهر بعد ٤٥، سجّل إن الملف ظهر لاحقًا وإن شرط الـ٣٠ ثانية فشل. لا تعتبر التأخّر نجاحًا، ولا تعتبر الملف مفقودًا إذا ظهر لاحقًا.</dd></div>
          <div><dt>شو لازم يغطّي الفحص؟</dt><dd>تابع نفس المعرّف في بيئة اختبار معزولة ببيانات اصطناعية. افتح التقرير لما يصير متاح وتحقّق إنه لنفس الطلب وإنه فيه الواجبات المتوقّعة. إذا الشرط إلزامي، لا تمرّر الإصدار بنتيجة «مقبول» وحدها.</dd></div>
        </dl>
        <p>الأوقات والنتائج افتراضية؛ ما شغّلنا تصديرًا حقيقيًا بهذا المثال.</p>
        <details className={styles.releaseAnswer}>
          <summary>طلبنا تقريرين بلغتين، والثاني جهز أولًا. لأي طلب هذا الملف؟</summary>
          <p><strong>افتراض للتمرين:</strong> لغة كل تقرير بتتثبّت وقت طلبه. طلبنا الإنجليزي ثم غيّرنا الواجهة للعربي وطلبنا تقريرًا عربيًا. في الشاشة ظهر ملف عربي أولًا مربوط بمعرّف الطلب الثاني، والطلب الأول لسه «قيد التجهيز».</p>
          <p>اربط الملف العربي بالطلب الثاني، وافحص محتواه كدليل له وحده. تابع الطلب الإنجليزي بمعرّفه؛ ظهور العربي ما بيعني إن الإنجليزي جهز أو فشل. لما يجهز الإنجليزي، افحص إن محتواه ظل إنجليزي رغم تغيّر لغة الواجهة.</p>
          <p>لو الملفين إلهم نفس الاسم، ما تعتمد على الاسم أو ترتيب ظهورهم. إذا ما قدرت تربط ملفًا بطلبه، سجّل المطابقة «غير مؤكّدة»، وقِس مهلة كل طلب من لحظة إرساله، مش من لحظة ظهور أول ملف.</p>
        </details>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق جاهزية التقرير</a>
          <a href="#release-pdf-locale" className={styles.secondary}>راجع فحص محتوى PDF بعد التنزيل</a>
          <ReleaseExampleReturn caseId="release-report-queued" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-report-data-time" className={styles.jumpTarget}>التقرير جهز بوقته. بس صفوفه بتمثّل أي لحظة؟</summary>
        <p><strong>مثال افتراضي:</strong> في بيئة اختبار معزولة، الاتفاق إن تقرير «الواجبات المفتوحة» يعكس حالة الواجبات عند قبول الطلب، حتى لو تأخّر تجهيزه. نفس الفلتر بيضلّ ثابت طول الفحص.</p>
        <ol className="list-decimal space-y-1 ps-5">
          <li>وقت قبول الطلب، الواجب الاصطناعي <bdi dir="ltr"><code>HW-53</code></bdi> مفتوح.</li>
          <li>بعد القبول وقبل بدء تجهيز الملف، حساب الاختبار أرشف الواجب. قائمة الواجبات الحالية صارت تستبعده.</li>
          <li>الملف الصحيح من حيث معرّف الطلب وصل ضمن المهلة، لكن ما فيه <bdi dir="ltr"><code>HW-53</code></bdi>.</li>
        </ol>
        <dl className={styles.concepts}>
          <div><dt>نتيجتان منفصلتان</dt><dd>الجاهزية ضمن المهلة نجحت. محتوى التقرير خالف اتفاق وقت الطلب: المفروض الواجب يظهر لأنه كان مفتوح وقت القبول. توافق الملف مع القائمة الحالية مش دليل على نجاح الفحص.</dd></div>
          <div><dt>متى يكون غيابه صحيحًا؟</dt><dd>لو مواصفة مشروعك بتقول إن التقرير يعكس البيانات عند بدء التجهيز، غيابه هو المتوقّع في هاي الحالة. إذا المرجع الزمني مش متفق عليه، وثّق اللي شفته واتفقوا على قاعدة واضحة قبل الحكم على المحتوى.</dd></div>
          <div><dt>شو توثّق؟</dt><dd>وثّق ترتيب القبول وتغيير السجل وبدء التجهيز، واربط الملف بمعرّف الطلب نفسه. سجّل حالة السجل المتوقّعة حسب اللحظة المتّفق عليها وما ظهر داخل الملف، وحكم الجاهزية بشكل منفصل. لا تستنتج سبب الخلل من غياب صف واحد.</dd></div>
        </dl>
        <p>المثال للتعلّم؛ ما شغّلنا تقريرًا أو غيّرنا بيانات مشروعك.</p>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق توقيت بيانات التقرير</a>
        <ReleaseExampleReturn caseId="release-report-data-time" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-report-row-scope" className={styles.jumpTarget}>التقرير فيه ٣ صفوف مثل المتوقع. هل هي نفس الواجبات؟</summary>
        <p><strong>مثال افتراضي:</strong> المطلوب تصدير كل الواجبات المفتوحة للطالب، مش بس اللي ظاهرة بالصفحة الحالية. في بيانات الاختبار الثابتة، أول صفحة فيها <bdi dir="ltr"><code>HW-11</code></bdi> و<bdi dir="ltr"><code>HW-12</code></bdi>، والثانية فيها <bdi dir="ltr"><code>HW-13</code></bdi>. الواجب <bdi dir="ltr"><code>HW-99</code></bdi> مؤرشف، وما لازم يظهر في التقرير.</p>
        <dl className={styles.concepts}>
          <div><dt>العدد طابق، والمحتوى خالف</dt><dd>فتحنا الملف في المثال: أول واجبين موجودين، بس بدل <bdi dir="ltr"><code>HW-13</code></bdi> فيه <bdi dir="ltr"><code>HW-99</code></bdi>. سجّل «٣ صفوف متوقّعة و٣ فعليّة، سجل مفتوح ناقص وسجل مؤرشف زائد». تطابق العدد مش نجاح لفحص المحتوى.</dd></div>
          <div><dt>اعمل فحص تقدر تعيده</dt><dd>حدّد المعرّفات المتوقّعة من بيانات اختبار معزولة قبل التنزيل، وتحقّق من اللي لازم يدخل واللي لازم يظل برّا. اطلب التقرير من الصفحة الثانية بنفس الفلتر وتحقّق من نفس المجموعة بدون تكرار. إعادة الفحص من الصفحة الثانية لم تُنفّذ في المثال.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>إذا شمول كل النتائج المطابقة للفلتر شرط للإصدار، أوقفه: محتوى الملف خالف الشرط. لو عرفت العدد بس وما فتحت الصفوف، سجّل «محتوى الصفوف لم يُفحص»، مش «فشل» ولا «نجاح».</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-export-row-order">
          <h3 id="release-export-row-order" tabIndex={-1} className={styles.jumpTarget}>نفس الواجبات ظهرت. هل لازم الملف يحافظ على ترتيب الشاشة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الطالب اختار «الموعد الأقرب أولًا». شاشة الواجبات عرضت بالترتيب <bdi dir="ltr"><code>HW-13 → HW-11 → HW-12</code></bdi>. الملف احتوى نفس المعرّفات مرة واحدة لكل واجب، لكن بالترتيب <bdi dir="ltr"><code>HW-11 → HW-12 → HW-13</code></bdi>.</p>
          <dl className={styles.concepts}>
            <div><dt>إذا الملف لازم يتبع الفرز المختار</dt><dd>فحص وجود الصفوف نجح، وفحص الترتيب فشل. لا تعيد فرز الملف قبل تسجيل التسلسل اللي طلع فعليًا؛ هيك ممكن تخبّي الفرق عن المراجع.</dd></div>
            <div><dt>إذا للملف ترتيب مستقل</dt><dd>لو مواصفته بتقول «حسب المعرّف تصاعديًا»، الترتيب المشاهَد صحيح في المثال. ولو ترتيب الملف مش موثّق، سجّل التسلسل نفسه واترك حكم الترتيب معلّقًا. اختلافه عن الشاشة مش فشل تلقائيًا.</dd></div>
          </dl>
          <p>في مشروعك، استخدم سجلات اختبار بتطلع بترتيبين مختلفين، وسجّل خيار الشاشة ومصدر ترتيب الملف المتوقع. افتح الملف كما نزل، وانقل ترتيب المعرّفات قبل أي فرز. ما نزّلنا تقريرًا فعليًا بالمثال.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق ترتيب صفوف التقرير</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby={RELEASE_EXPORT_DAY_ID}>
          <h3 id={RELEASE_EXPORT_DAY_ID} tabIndex={-1} className={styles.jumpTarget}>التقرير لليوم نفسه، بس اليوم محسوب بأي توقيت؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> معيار التقرير هو الواجبات التي حُفظت يوم ١٢ يونيو بتوقيت ثابت <bdi dir="ltr">UTC+02:00</bdi>. نضمّ بداية اليوم ونستثني بداية اليوم التالي. لمقارنة سجلات الخدمة المكتوبة بتوقيت <bdi dir="ltr">UTC</bdi>، الفترة تبدأ عند <bdi dir="ltr">11 Jun 22:00 UTC</bdi> وتشمل هذه اللحظة، وتنتهي قبل <bdi dir="ltr">12 Jun 22:00 UTC</bdi>.</p>
          <dl className={styles.concepts}>
            <div><dt><bdi dir="ltr"><code>DAY-START</code></bdi></dt><dd>محفوظ عند بداية الفترة بالضبط، فالمتوقّع يظهر في ملف يوم ١٢.</dd></div>
            <div><dt><bdi dir="ltr"><code>DAY-END</code></bdi></dt><dd>محفوظ عند بداية يوم ١٣ بالتوقيت المتفق عليه، فالمتوقّع ما يظهر في ملف يوم ١٢.</dd></div>
          </dl>
          <p>إذا الملف طلع بصف واحد لكن فيه <bdi dir="ltr"><code>DAY-END</code></bdi> بدل <bdi dir="ltr"><code>DAY-START</code></bdi>، العدد طابق وعضوية الصفوف خالفت الشرط. هذا ما بيثبت سبب الخلل. في مشروعك سجّل أي وقت اعتمدت (وقت الحفظ هون، مش وقت آخر تعديل) وحدود الفترة بأوقاتها، وقارن المعرّفات في الملف الفعلي. إذا التوقيت أو حقل الوقت غير محسوم، وثّق السؤال قبل الحكم على الملف.</p>
          <p>مطابقة التقرير للفترة ما بتثبت إن الطالب حفظ نفس يوم التسليم لما غيّر اللغة قبل الحفظ. هداك فحص للمسودة وقراءة نفس السجل، مش لمحتوى التقرير.</p>
          <ReleaseReference referenceKey="locale" href={QA_LOCALE_SWITCH_PATH} className={styles.secondary}>راجع مثال تبديل اللغة قبل حفظ الموعد</ReleaseReference>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-report-summary-total">
          <h3 id="release-report-summary-total">كل الصفوف صحيحة. هل ملخّص التقرير صحيح كمان؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> إجمالي الدقائق في التقرير لازم يجمع الواجبات المفتوحة المصدّرة فقط. بيانات الاختبار فيها واجبان مفتوحان: ١٥ و٢٥ دقيقة، وواجب مؤرشف مدّته ٢٠ دقيقة.</p>
          <dl className={styles.concepts}>
            <div><dt>من بيانات البداية</dt><dd>المتوقّع صفّان مفتوحان ومجموع ٤٠ دقيقة. احسبه من بيانات الاختبار حسب القاعدة، مش من الدالّة اللي بتحسب ملخّص التقرير.</dd></div>
            <div><dt>في الملف الافتراضي</dt><dd>الصفّان وقيمهما طابقوا المتوقّع، لكن الملخّص كتب ٦٠ دقيقة. سجّل «فحص الصفوف نجح، وفحص الملخّص فشل». الفرق يساوي مدة الواجب المؤرشف، بس السبب غير مؤكّد؛ ما نفترض إنه دخل بالحساب.</dd></div>
            <div><dt>قبل قرار الإصدار</dt><dd>إذا تطابق الملخّص شرط، لا تعتبره مستوفى. افحص ملخّص الشاشة لو كان مطلوبًا وسجّل حكمه منفصلًا؛ الشاشة لم تُفحص في المثال.</dd></div>
          </dl>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-report-rounding-stage">
          <h3 id="release-report-rounding-stage">الصفّان بيقولوا دقيقة ودقيقة. ليش الملخّص بيقول ثلاث؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> القيم الأصلية في بيانات التدريب ١٫٤ دقيقة لكل واحد من واجبين. المواصفة بتطلب عرض كل صف لأقرب دقيقة، وبالملخّص تجمع القيم الأصلية أولًا ثم تقرّب المجموع. الصفّان بيعرضوا ١ و١، والمجموع قبل التقريب ٢٫٨ دقيقة؛ الملخّص المتوقع ٣ دقائق.</p>
          <p>إذا الملف أظهر هيك، الصفوف والملخّص طابقوا القاعدة، حتى لو ١ + ١ يساوي ٢. ولو المواصفة بتطلب إن الملخّص يجمع الأرقام المعروضة بالصفوف، المتوقع وقتها ٢. احسب المتوقع من البيانات الأصلية والقاعدة، مش من ناتج دالّة التقرير.</p>
          <p>دوّن الوحدة ومكان التقريب في القاعدة، واقترح توضيحه داخل التقرير إذا الأرقام بتربك القارئ. إذا مكان التقريب غير متفق عليه، سجّل الاختلاف كسؤال قبل قبول الملف أو رفضه، ولا تغيّر بيانات السجلات عشان تتطابق الأرقام المعروضة. ما نفّذنا تصديرًا فعليًا بالمثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-report-empty-filter">
          <h3 id="release-report-empty-filter" tabIndex={-1} className={styles.jumpTarget}>الفلتر الصحيح ما إله نتائج. هل التقرير الفارغ فشل؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> بيانات الاختبار ما فيها واجبات مفتوحة ضمن الفترة المطلوبة. المواصفة بتطلب ملفًا قابلًا للفتح فيه الفترة وعبارة «لا توجد نتائج»، بدون صفوف واجبات. إذا الملف اتنزّل وظهر فيه المطلوب، فحص حالة الصفر نجح؛ ما لازم تعبي صفوفًا افتراضية لتبيّن إن التصدير اشتغل.</p>
          <p>عدم تنزيل ملف أو تنزيل ملف ما بيفتح مش نفس حالة الصفر. ولو بيانات البداية تؤكّد وجود سجل مطابق، ملف قابل للفتح بدون صفوف بيخالف شرط المحتوى، حتى لو كتب «لا توجد نتائج».</p>
          <p>في مشروعك حضّر حالتين: فلتر بلا نتائج وفلتر فيه سجل اصطناعي معروف. حدّد شكل الحالة الفارغة حسب المواصفة قبل الفحص. سجّل فتح الملف والفترة وعدد الصفوف أو رسالة الصفر لكل حالة. ما جرّبنا تصديرًا فعليًا هنا.</p>
        </section>
        <p>الملف والسجلات للتوضيح؛ ما شغّلنا تصديرًا حقيقيًا.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق صفوف التصدير</a>
          <ReleaseExampleReturn caseId="release-report-row-scope" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_MISSING_INTERVAL_ID} className={styles.jumpTarget}>الشاشة بتقول «لا توجد قراءة»، والملف فيه ٠. هل هاد نفس التقرير؟</summary>
        <p><strong>مثال افتراضي:</strong> تقرير يقارن عدد المواقف المشغولة في فترتين. الشرط المتفق عليه: اعرض كل فترة، وميّز غياب القراءة الصالحة عن الصفر المقاس في الشاشة والملف. الفترتان بتوقيت ثابت <bdi dir="ltr">UTC+02:00</bdi>.</p>
        <dl className={styles.concepts}>
          <div><dt><bdi dir="ltr">09:00–09:15</bdi></dt><dd>وصلت قراءة صالحة: ٠ مواقف مشغولة. الصفر صحيح في الشاشة والملف.</dd></div>
          <div><dt><bdi dir="ltr">09:15–09:30</bdi></dt><dd>ما في قراءة صالحة. الشاشة بتقول «لا توجد قراءة»، لكن الملف في المثال سجّل ٠ بدل إظهار إن الحالة مجهولة.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>العرض اجتاز هالحالة، والتصدير خالف الشرط. أجّل نشر التصدير إذا كان إظهار الفجوات شرطًا للإصدار. لا تعتبر الفترة الثانية خالية ولا تستنتج سبب غياب القراءة.</dd></div>
        </dl>
        <p>في مشروعك جهّز فترة بصفر مقاس وفترة بلا قراءة صالحة. افحص نفس الفترتين في العرض وفي الملف اللي نزّلته، وسجّل نتيجة كل واحدة لحالها. إذا ما فتحت الملف، نتيجة التصدير «لم تُفحص». المثال مش قياسًا حقيقيًا ولا شغّل جهاز استشعار.</p>
        <p>هون شفنا مخالفة في الملف نفسه. لو اللي ناقص هو نتائج المحاولات بعد عطل، ما بتقدر تحكم إنها فشلت أو نجحت. هناك بتوثّق حدود القياس قبل ما تقرّر إغلاق الحادث.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فجوات التقرير</a>
          <ReleaseReference referenceKey="incident-coverage" href={INCIDENT_COVERAGE_EXAMPLE_PATH} className={styles.secondary}>راجع مثال نتائج الحادث الناقصة</ReleaseReference>
          <ReleaseExampleReturn caseId={RELEASE_MISSING_INTERVAL_ID} />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-csv-id-preview" className={styles.jumpTarget}>الملف فيه 00017، ليش برنامج الجداول أظهر 17؟</summary>
        <p><strong>مثال افتراضي:</strong> في هذا التطبيق المعرّف نص، و<bdi dir="ltr"><code>00017</code></bdi> غير <bdi dir="ltr"><code>17</code></bdi>. محتوى ملف <bdi dir="ltr">CSV</bdi> فيه المعرّفان بشكل صحيح، لكن برنامج الجداول في المثال قرأ العمود كأرقام وأظهر <bdi dir="ltr"><code>17</code></bdi> للسجلين.</p>
        <pre dir="ltr" aria-label="محتوى ملف CSV التدريبي" className="my-2 max-w-full overflow-x-auto rounded-lg border border-[var(--border-color)] p-2 text-start text-xs"><code>{sampleCsv.replace(/\r\n/g, '\n')}</code></pre>
        <dl className={styles.concepts}>
          <div><dt>افصل النتيجتين</dt><dd>فحص المعرّف في الملف نفسه نجح في المثال؛ عرضه بطريقة الفتح المجرّبة فشل. ما تحوّل المعرّفات لأرقام في التطبيق لمجرد إن برنامج الجداول عرضها هيك.</dd></div>
          <div><dt>أعِد الفحص بالطريقة المطلوبة</dt><dd>افتح النسخة الأصلية من الملف بمحرّر نصوص، ثم جرّب استيراد نفس الملف مع اختيار نوع عمود المعرّف «نص» إذا كانت أداة الفريق بتدعمه. طابق المعرّف مع عنوان الواجب في الحالتين. لا تعِد حفظ الملف من برنامج الجداول قبل ما تفحص الأصل.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>إذا الفتح المباشر في برنامج الجداول شرط، خلّي القرار معلّق لحد ما تحقق الشرط. نجاح الاستيراد كنص، لو ثبت، دليل لطريقة ثانية فقط. الاستيراد كنص لم يُفحص في المثال.</dd></div>
        </dl>
        <p>العينة اصطناعية، مش ناتجة عن تصدير مشروع. لو جرّبتها، سجّل اسم البرنامج وطريقة الفتح والقيمة اللي ظهرت، بدل ما تفترض إن كل البرامج بتتصرف بنفس الطريقة.</p>
        <details className={styles.workshopHelp}>
          <summary className={styles.jumpTarget}>الملاحظة فيها فاصلة وسطر جديد. قديش عدد السجلات؟</summary>
          <p><strong>عينة اصطناعية مستقلة:</strong> الملف أدناه فيه سطر عناوين وسجلّان. ملاحظة <bdi dir="ltr">HW-21</bdi> حقل واحد بين علامتَي اقتباس، وفيها فاصلة وكسر سطر. «الفقرة الثانية» جزء من نفس الحقل، مش سجلًا ثالثًا.</p>
          <pre dir="ltr" tabIndex={0} aria-label="عينة CSV بحقل ممتد على سطرين" className="my-2 max-w-full overflow-x-auto rounded-lg border border-[var(--border-color)] p-2 text-start text-xs"><code>{multilineCsv.replace(/\r\n/g, '\n')}</code></pre>
          <p>افحص بالبرنامج المطلوب إن الملف يطلع بسجلّين وعمودين، وإن قيمة <bdi dir="ltr">HW-21</bdi> احتفظت بالفاصلة والسطرين. العدّ حسب أسطر الملف أو تقسيم كل سطر عند كل فاصلة ما بكفي. إذا عدد السجلات طابق بس الملاحظة مبتورة، فحص المحتوى ما نجح. استيراد العينة في برنامجك لم يُفحص هون.</p>
          <div className={styles.evidenceSheetActions}>
            <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(multilineCsv)}`} download={PRODUCTION_CSV_MULTILINE_SAMPLE.filename} id={productionCsvSampleAnchor(PRODUCTION_CSV_MULTILINE_SAMPLE.filename)} className={`${styles.secondary} ${styles.jumpTarget}`}>نزّل عينة الحقل الممتد</a>
            <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق السجلات والحقول</a>
          </div>
        </details>
        <section className={styles.traceTakeaways} aria-labelledby="release-csv-arabic-encoding">
          <h3 id="release-csv-arabic-encoding">العنوان العربي ظهر رموز. هل ضاع النص من الملف؟</h3>
          <p><strong>حالتان افتراضيتان مستقلتان:</strong> العنوان المتوقع لنفس المعرّف التدريبي هو «واجب الشبكات». افحص نسخة الملف الأصلية قبل أي إعادة حفظ، وافتحها بالترميز المتفق عليه للتصدير، <bdi dir="ltr"><code>UTF-8</code></bdi> في هذا المثال.</p>
          <dl className={styles.concepts}>
            <div><dt>الملف الأصلي صحيح، وطريقة الفتح لا</dt><dd>برنامج الفريق أظهر رموزًا في الفتح المباشر، لكن قراءة نفس الملف بالترميز المطلوب أعادت «واجب الشبكات». النص موجود في الملف؛ طريقة العرض المجرّبة لم تنجح. إذا الفتح المباشر شرط تسليم، ما بتعتبره مستوفى من فحص محرّر النصوص.</dd></div>
            <div><dt>الملف الأصلي يحتوي علامات استفهام فعلًا</dt><dd>قراءة الملف الأصلي بالترميز المطلوب أعادت <bdi dir="ltr"><code>????</code></bdi> بدل العنوان. تغيير إعداد الفتح مش دليل إن النص الأصلي ممكن يرجع. سجّل إن محتوى الملف خالف العنوان المتوقع، ولا تنسب السبب لمرحلة التصدير قبل مقارنة القيمة التي دخلتها.</dd></div>
          </dl>
          <p>دوّن معرّف الصف، والترميز المطلوب، والقيمة المقروءة في الملف، والقيمة اللي عرضها برنامج المراجع. إذا ما قدرت تتحقق من الأصل، اترك سبب الاختلاف غير مؤكّد. ما فتحنا ملفًا فعليًا ببرنامج جداول في هالحالتين.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق قراءة النص العربي</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-csv-byte-proof">
          <h3 id="release-csv-byte-proof" tabIndex={-1} className={styles.jumpTarget}>هل الملفان مختلفان بالبايتات أو بالسجلات؟</h3>
          <p>جرّب نسختين اصطناعيتين من عينة المعرّفات نفسها، مش ملفين صادرين من مشروع. الأولى بنهايات أسطر <bdi dir="ltr">CRLF</bdi>، والثانية بنهايات <bdi dir="ltr">LF</bdi> فقط. نتوقّع اختلاف البايتات والبصمة مع بقاء المعرّفين وعنوانَي الواجبين كما هما لدى قارئ CSV يقبل الشكلين؛ الأداة التي سيستخدمها المراجع لم تُفحص هنا.</p>
          <dl className={styles.concepts}>
            <div><dt>فحص الملف الأصلي</dt><dd>احتفظ بالأصل كما نزل وسجّل مرجع المحاولة وبصمة الملف أو مقارنة بايتاته قبل فتحه وإعادة حفظه. تطابق الاسم أو طول الملف وحده لا يثبت أنه نفس الملف.</dd></div>
            <div><dt>فحص السجلات والقيم</dt><dd>استخدم قارئ CSV مع الترميز والفاصل المتفق عليهما، وطابق الرأس والسجلات والمعرّفات والنصوص؛ اختلاف البصمة لا يثبت وحده أن قيم السجلات تغيّرت. إذا كان شكل نهايات الأسطر جزءًا من العقد، اختلافه قد يفشل هذا الشرط حتى مع تطابق القيم.</dd></div>
            <div><dt>فحص برنامج المراجع</dt><dd>افتح الأصل بطريقة الفتح المطلوبة وسجّل القيم المعروضة. إذا أعاد البرنامج تصدير ملف، احتفظ به منفصلًا وقارنه بالأصل. نجاح قارئ Python لا يحلّ محل فحص الأداة المطلوبة، ولا يثبت أن التصدير الحقيقي في مشروعك نجح.</dd></div>
          </dl>
          <p>مختبر Python في الموضوع 38 يشرح طريقة قراءة CSV بالأسماء النصية والحقول متعددة الأسطر بعينة أخرى في الذاكرة. لا تفترض أن تشغيله فحص هذين الملفين؛ افحصهما هما أيضًا إذا استخدمتهما في دليلك.</p>
          <div className={styles.evidenceSheetActions}>
            <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(sampleCsv)}`} download={PRODUCTION_CSV_ID_SAMPLE.filename} id={productionCsvSampleAnchor(PRODUCTION_CSV_ID_SAMPLE.filename)} className={`${styles.secondary} ${styles.jumpTarget}`}>نزّل عينة CSV للتجربة</a>
            <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(lfSampleCsv)}`} download={PRODUCTION_CSV_LF_SAMPLE.filename} id={productionCsvSampleAnchor(PRODUCTION_CSV_LF_SAMPLE.filename)} className={`${styles.secondary} ${styles.jumpTarget}`}>نزّل العينة بنهايات LF</a>
            <ReleaseReference referenceKey="csv-id" href="/learn/python-backend-foundation#python-csv-roundtrip-proof" className={styles.secondary}>افتح مختبر Python لقراءة CSV في الموضوع 38</ReleaseReference>
            <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق مقارنة الملف والقيم</a>
          </div>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-csv-null-contract">
          <h3 id="release-csv-null-contract" tabIndex={-1} className={styles.jumpTarget}>{PRODUCTION_CSV_NULL_RELEASE_CASE.title}</h3>
          <p>{PRODUCTION_CSV_NULL_RELEASE_CASE.context}</p>
          <dl className={styles.concepts}>
            {PRODUCTION_CSV_NULL_RELEASE_CASE.steps.map(step=><div key={step.title}><dt>{step.title}</dt><dd>{step.body}</dd></div>)}
          </dl>
          <p>{PRODUCTION_CSV_NULL_RELEASE_CASE.evidence}</p>
          <div className={styles.evidenceSheetActions}>
            <ReleaseReference referenceKey="csv-null" href="/learn/python-backend-foundation#python-csv-null-contract-proof" className={styles.secondary}>افتح مختبر Python للقيم المجهولة والفارغة</ReleaseReference>
            <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق استعادة معنى القيم</a>
          </div>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فحص المعرّف</a>
          <ReleaseExampleReturn caseId="release-csv-id-preview" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-scheduled-report" className={styles.jumpTarget}>التقرير طلع لما شغّلناه يدويًا. هل بيطلع بموعده؟</summary>
        <p><strong>مثال افتراضي:</strong> الشرط إن تقرير الواجبات الداخلي يتولّد تلقائيًا بالموعد المتفق عليه. الفريق ضغط «ولّد الآن» في بيئة التجربة، وفتح تقريرًا جديدًا ببيانات اصطناعية. ما راقب أي تشغيل تلقائي.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نجح وشو لسه؟</dt><dd>التوليد اليدوي نجح في المثال. التشغيل المجدول لم يُفحص؛ وجود تقرير جديد ما بيقول كيف بدأ. خلّي قرار الإصدار معلّق إذا الجدولة شرط للتسليم.</dd></div>
          <div><dt>شو تفحص؟</dt><dd>على النسخة المرشّحة ببيئة اختبار معزولة، حدّد الموعد والمنطقة الزمنية ونافذة الانتظار المقبولة قبل الفحص. تأكّد إنه ما في تقرير جديد قبل الموعد. من دون ضغط «ولّد الآن»، راقب أثر بدء التشغيل من المجدول واربطه بتقرير جديد قابل للفتح لنفس الفترة. لا تستخدم بيانات حقيقية ولا ترسل التقرير لحدا.</dd></div>
          <div><dt>شو تكتب بالنتيجة؟</dt><dd>إذا توقّفت قبل نهاية النافذة، سجّل «الفحص لم يكتمل». إذا انتهت النافذة وتحقّقت إن التقرير ما تولّد، سجّل فشل شرط التوليد ضمن المهلة، من غير ما تفترض سبب الفشل. إذا ما قدرت تعرف شو بدأ التوليد، سجّل مصدر التشغيل غير مؤكّد. هاي خطة فحص، مش تجربة شغّلناها.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الجدولة</a>
          <ReleaseExampleReturn caseId="release-scheduled-report" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-schedule-catch-up" className={styles.jumpTarget}>الخدمة رجعت بعد ما فات موعد تقرير. هل عوّضته؟</summary>
        <p><strong>مثال افتراضي بتوقيت ثابت:</strong> تقرير كل ساعة يغطي الساعة السابقة. اتفقنا إن الموعد اللي بيفوت أثناء التوقّف ينولد تلقائيًا مرة واحدة خلال ٥ دقائق من رجوع خدمة الجدولة، وبنفس فترة التقرير الأصلية. هذه قاعدة هذا المثال، مش افتراض عن كل نظام.</p>
        <dl className={styles.concepts}>
          <div><dt>التقرير الفائت</dt><dd>الخدمة توقفت قبل <bdi dir="ltr">09:00</bdi> ورجعت جاهزة عند <bdi dir="ltr">09:20</bdi>. تقرير فترة <bdi dir="ltr">08:00–09:00</bdi> مطلوب حتى <bdi dir="ltr">09:25</bdi>. بعد ما انتهت المهلة، المصدر المعتمد ما أظهر أي ملف لتلك الفترة.</dd></div>
          <div><dt>التقرير التالي</dt><dd>عند <bdi dir="ltr">10:00</bdi> ظهر ملف صالح لفترة <bdi dir="ltr">09:00–10:00</bdi>. الموعد التالي نجح في المثال، لكن تعويض التقرير الفائت فشل. ملف جديد لفترة ثانية ما بسدّ الفجوة.</dd></div>
          <div><dt>شو تفحص قبل الإصدار؟</dt><dd>في اختبار معزول بساعة مضبوطة، افصل وقت جاهزية خدمة الجدولة عن وقت رجوع الموقع. افحص معرّف الفترة داخل الملف وعدد الملفات لكل فترة. إذا سياستك بتتجاوز الموعد الفائت بدل تعويضه، افحص شرطك الفعلي؛ وإذا السياسة مو مكتوبة، وثّق السؤال بدل اعتبار أي سلوك نجاحًا. ما شغّلنا جدولة حقيقية أو أرسلنا تقارير.</dd></div>
        </dl>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التقرير الفائت</a>
        <ReleaseExampleReturn caseId="release-schedule-catch-up" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-schedule-repeated-hour" className={styles.jumpTarget}>الساعة تكرّرت عند تغيير التوقيت. هل لازم يطلع التقرير مرتين؟</summary>
        <p><strong>مثال افتراضي:</strong> الشرط المتفق عليه في منطقة تدريبية إن تقرير الواجبات الداخلي يطلع مرة واحدة لكل يوم محلي، وعند تكرار الساعة يُستخدم ظهور الموعد الأول. ما بنفترض إن هذه سياسة كل التطبيقات أو المناطق.</p>
        <dl className={styles.concepts}>
          <div><dt>نفس قراءة الساعة، لحظتان مختلفتان</dt><dd><bdi dir="ltr">02:30 UTC+02:00</bdi> تساوي <bdi dir="ltr">00:30 UTC</bdi>؛ وبعد إرجاع الساعة صارت <bdi dir="ltr">02:30 UTC+01:00</bdi> تساوي <bdi dir="ltr">01:30 UTC</bdi> لنفس اليوم في المثال.</dd></div>
          <div><dt>المتوقّع والمرصود</dt><dd>المتوقّع تقرير واحد عند الظهور الأول. في المثال تولّد عنده تقرير صالح، وبعد ساعة تولّد ملف ثانٍ بمعرّف مختلف لنفس اليوم المحلي. شرط التوقيت الأول نجح، وشرط التقرير الواحد فشل. لا تدمج الأثرين لمجرد إن الساعة المكتوبة نفسها.</dd></div>
          <div><dt>شو تفحص قبل قرار الإصدار؟</dt><dd>وثّق السياسة للساعة المتكرّرة أولًا. بساعة اختبار مضبوطة وبيئة معزولة، راقب الظهورين بدون توليد يدوي وبدون إرسال لأي جهة. اربط كل تشغيل بلحظته وباليوم المقصود، وتحقّق كم ملفًا جاهزًا ظهر. فحص يوم عادي لا يغطي حالة تكرار الساعة. فحص الساعة التي يتم تجاوزها عند تغيير التوقيت حالة ثانية لم تُفحص في المثال.</dd></div>
        </dl>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق الساعة المتكرّرة</a>
        <ReleaseExampleReturn caseId="release-schedule-repeated-hour" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-student-role" className={styles.jumpTarget}>الحفظ نجح للمشرف. هل جرّبنا رحلة الطالب؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط الإصدار إن الطالب يضيف واجبًا لقائمته. في بيئة التجربة، الحفظ اشتغل بحساب مشرف تجريبي، لكن الفريق ما جرّب حساب طالب.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ اشتغل مع دور المشرف. رحلة الطالب «لم تُفحص»، حتى لو فتح نفس الشاشة.</dd></div>
          <div><dt>لو جرّبنا ودخلنا بحساب طالب؟</dt><dd>إذا الطالب المصرّح بإضافة واجب لقائمته استلم <bdi dir="ltr">403</bdi> وما انحفظ الواجب، الفحص فشل لهذا الدور. ما تخلط بين رفض متوقّع في اختبار صلاحيات ورفض عملية مسموحة حسب المتطلب.</dd></div>
          <div><dt>القرار</dt><dd>خلّي قرار الإصدار معلّق إذا رحلة الطالب ما انجرّبت. إذا انجرّبت وفشلت، أوقف النشر وراجع قاعدة الصلاحيات؛ لا تعطِ الطالب دور المشرف عشان يمرّ الاختبار. سجّل الدور المتوقع والنتيجة الفعلية لكل حساب اختبار.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-account-report-scope">
          <h3 id="release-account-report-scope" tabIndex={-1} className={styles.jumpTarget}>الطالب شايف واجبه فقط. هل تقريره كمان محصور بحسابه؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة اختبار معزولة حسابان اصطناعيان بنفس دور الطالب. شرط المثال إن كل حساب يشوف ويصدّر واجباته وحدها. طالب «أ» عنده <bdi dir="ltr"><code>HW-A</code></bdi> وطالب «ب» عنده <bdi dir="ltr"><code>HW-B</code></bdi>، وكل قائمة على الشاشة عرضت سجل حسابها الصحيح.</p>
          <dl className={styles.concepts}>
            <div><dt>فحص القائمة</dt><dd>طابق التوقّع لكل حساب في المثال.</dd></div>
            <div><dt>فحص ملف التصدير</dt><dd>طالب «ب» أنشأ تقريرًا من الواجهة المسموح له فيها. الملف الذي فتحه فيه صفّ واحد، لكن معرّفه <bdi dir="ltr"><code>HW-A</code></bdi> بدل <bdi dir="ltr"><code>HW-B</code></bdi>. العدد صحيح، لكن نطاق البيانات في التصدير خالف الشرط. تقرير طالب «أ» لم يُفحص.</dd></div>
            <div><dt>قرار الإصدار</dt><dd>أوقف إصدار هذا المسار إلى أن تُراجع قاعدة عزل بيانات الحساب في التصدير. نجاح القائمة لا يكفي، حتى لو نجح الحفظ لنفس الدور في فحص منفصل. ما نستنتج من الملف إن الطالب يقدر يعدّل واجبًا ثانيًا؛ هذا فحص مستقل لم يُنفّذ.</dd></div>
          </dl>
          <p>في اختبار مشروعك، جهّز بيانات اصطناعية مميزة لكل حساب اختبار مصرح به. حدّد مجموعة المعرّفات المتوقعة لكل حساب قبل التشغيل، ثم قارن القائمة والملف لكل واحد مع مجموعته. لا تستخدم سجلات طلاب حقيقيين أو توسّع صلاحية الحساب لتجاوز الفحص. هاي حالة تعليمية، ما شغّلنا خدمة تصدير أو قرأنا بيانات حسابات حقيقية.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق نطاق بيانات الحساب</a>
          <ReleaseReference referenceKey="auth-scope" href="/learn/auth-permissions" className={`${styles.secondary} ms-2`}>راجع درس المصادقة والصلاحيات</ReleaseReference>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-report-access-after-change">
          <h3 id="release-report-access-after-change" tabIndex={-1} className={styles.jumpTarget}>التقرير تولّد قبل تغيير الصلاحية. هل لسه مسموح تنزيله؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة اختبار معزولة، حساب تدريبي مخوّل أنشأ التقرير الاصطناعي <bdi dir="ltr"><code>REPORT-27</code></bdi> وفتح ملفه وقرأ المعرّف المتوقع. سياسة المثال تشترط صلاحية التقرير الحالية عند كل تنزيل جديد، حتى للملفات المنشأة سابقًا. بعد قرار تجريبي مخوّل بسحب إذن التقرير من الحساب، اختفى الزر من القائمة.</p>
          <dl className={styles.concepts}>
            <div><dt>قبل تغيير الإذن</dt><dd>إنشاء التقرير وفتحه نجحا في المثال. هذا دليل على المسار المصرّح به قبل التغيير فقط.</dd></div>
            <div><dt>بعد تغيير الإذن</dt><dd>في محاولة تنزيل جديدة لنفس التقرير الاصطناعي عبر خدمة الاختبار، رجعت الخدمة <bdi dir="ltr"><code>200</code></bdi> وظهر محتوى الملف، مع إن الشرط المتفق عليه رفض الطلب من هذا الحساب. اختفاء الزر حقّق شرط العرض، لكن شرط منع تنزيل جديد فشل. أوقف الإصدار لهذا المسار حتى يُراجع فحص الإذن عند الوصول للملف.</dd></div>
            <div><dt>كيف تفصل الفحصين؟</dt><dd>سجّل نتيجة تنزيل مسموح قبل تغيير الإذن، ووقت القرار ومتى يصبح نافذًا، وهوية الحساب والملف الاصطناعي، ثم نتيجة طلب جديد بعد نفاذ التغيير. تحقّق إنه رد خدمة جديد مش نسخة محلية سابقة، واطلب دليل رفض الطلب وعدم تسليم محتوى الملف. افحص إن الحساب الذي ما زال مخوّلًا يقدر يفتح الملف المسموح له. لا توسّع صلاحيات الحساب الذي سُحب إذنه ولا تستخدم ملفات حقيقية.</dd></div>
          </dl>
          <p>منع الطلبات الجديدة مش وعد بمسح نسخة سبق تنزيلها على جهاز المستخدم. إذا ما قدرت تميّز بين الرد الجديد والملف المحلي، سجّل «دليل منع التنزيل الجديد غير مؤكّد». هذه حالة تعليمية، لا تغيير صلاحية أو تنزيل فعلي؛ إعادة الفحص لم تُنفّذ.</p>
          <div className={styles.evidenceSheetActions}>
            <ReleaseReference referenceKey="auth-action" href="/learn/auth-permissions#auth-action-scope-proof" className={styles.secondary}>راجع مختبر فصل الإذن حسب الإجراء في درس الصلاحيات</ReleaseReference>
            <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الإذن وقت التنزيل</a>
          </div>
        </section>
        <ReleaseExampleReturn caseId="release-student-role" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-first-save" className={styles.jumpTarget}>الطالب حفظ من قائمة فيها واجبات. هل أول حفظ جاهز؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط الإصدار إن الطالب يقدر يضيف أول واجب من القائمة الفارغة. على النسخة المرشّحة، جرّبنا حساب طالب تجريبي عنده واجبات أصلًا. زر الإضافة فتح والحفظ نجح، لكن ما جرّبنا الشاشة الفارغة.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ من قائمة فيها واجبات نجح في المثال. أول حفظ من قائمة فارغة لم يُفحص، حتى لو الدور والنسخة متطابقين. القائمة اللي فرغت بسبب فلتر مش نفس حالة حساب ما عنده واجبات.</dd></div>
          <div><dt>شو القرار؟</dt><dd>خلّي الشرط معلّقًا. جرّب حساب طالب تجريبي مجهّز بإذن ومن دون واجبات في بيئة اختبار معزولة، من غير ما تمسح بيانات حساب موجود. ابدأ من الشاشة الفارغة وتحقّق إن الطالب بقدر يوصل للإضافة وإن الواجب الاصطناعي ظهر مرة واحدة.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>دوّن حالة البداية والنسخة والدور، وآخر خطوة والنتيجة بكل رحلة. إذا شاشة القائمة الفارغة ظهرت لكن زر الإضافة ما اشتغل لما جرّبته، هذا فشل مرصود للمسار. الفحص المقترح لم يُنفّذ.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق حالة أول حفظ</a>
          <ReleaseExampleReturn caseId="release-first-save" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_FLAG_EXAMPLE_ID} className={styles.jumpTarget}>اختبار الحفظ نجح والميزة مطفّية. هل نفعّلها؟</summary>

        <p><strong>مثال افتراضي:</strong> للإصدار زر جديد لحفظ عدة واجبات معًا. إعداد التفعيل بيخفي الزر لحين اختباره. في بيئة التجربة كان الإعداد مطفّيًا، والاختبار حفظ واجبًا واحدًا بالطريقة القديمة ونجح.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ الفردي اشتغل والميزة الجديدة مطفّية. الحفظ الجماعي «لم يُفحص»؛ نفس رقم الإصدار ما بيعني إن المسارين اشتغلوا.</dd></div>
          <div><dt>قرار التفعيل</dt><dd>خلّي تفعيل الميزة معلّق لحد ما تختبر الحفظ الجماعي بالإعداد المفعّل في بيئة اختبار، وتتأكد من الواجبات اللي ظهرت فعلًا. سجل حالة التفعيل والمسار والنتيجة. إذا كانت الميزة المطلوبة شرطًا للإصدار، نجاح الحفظ الفردي ما بيغطي الشرط.</dd></div>
          <div><dt>لو جرّبنا الدور والتفعيل بمحاولتين منفصلتين؟</dt><dd>في حالة افتراضية ثانية، نجح حفظ واجب واحد بحساب طالب والميزة مطفّية، ونجح الحفظ الجماعي بحساب مشرف والميزة مفعّلة. إذا الشرط إن الطالب يستخدم الحفظ الجماعي، سجّل «طالب + الحفظ الجماعي مفعّل: لم يُفحص». ما تجمع نجاح المحاولتين وتعتبره دليلًا على حالة ثالثة. اترك تفعيل الميزة للطلاب معلّق لحد ما تختبرها بحساب طالب تجريبي وبالإعداد المطلوب.</dd></div>
          <div><dt>لو احتجنا نطفيها</dt><dd>إطفاء زر الحفظ الجماعي ما بحذف الواجبات اللي انحفظت قبل الإطفاء. افحص أثر الإطفاء على المسار القديم وعلى السجلات الموجودة بشكل منفصل.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-flag-cohort-boundary">
          <h3 id="release-flag-cohort-boundary">الميزة لمجموعة تجريبية. شو ظهر للطالب اللي برّاها؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> على نفس النسخة وفي بيئة اختبار، شرط التفعيل يقول إن زر الحفظ الجماعي يظهر لمجموعة تجريبية فقط. بحساب طالب ضمنها، الزر ظهر والحفظ الجماعي نجح بالقراءة بعد الحفظ. بحساب طالب خارجها، الزر ظهر كمان، لكن الطالب ما ضغطه وما جرّب الحفظ الفردي.</p>
          <dl className={styles.concepts}>
            <div><dt>ضمن المجموعة</dt><dd>ظهر الزر وحُفظت سجلات التجربة حسب الفحص على هذا الحساب. ما نعمّمها على كل الطلاب.</dd></div>
            <div><dt>خارج المجموعة</dt><dd>شرط إخفاء الزر فشل، لكن الحفظ الجماعي والحفظ الفردي لم يُفحصا. ظهور الزر ما بيثبت إن الخدمة بتقبل طلب الحفظ من هالحساب.</dd></div>
          </dl>
          <p>خلّي التوسيع معلّق إذا حدود العرض شرط. سجّل مجموعة كل حساب اصطناعي والإعداد المطبّق وما ظهر، وافحص بقاء المسار الفردي بشكل منفصل. الإعادة مقترحة؛ ما فعّلنا ميزة حقيقية أو جرّبنا حفظًا على خدمة فعلية.</p>
        </section>
        <ReleaseReference referenceKey="flag-glossary" href={`/glossary#${RELEASE_FLAG_GLOSSARY_ID}`} className={`${styles.secondary} mt-3`}>افتح تعريف مفتاح التفعيل</ReleaseReference>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>سجّل الدور والإعداد مع نتيجة الفحص</a>
        <ReleaseExampleReturn caseId={RELEASE_FLAG_EXAMPLE_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_SIDE_EFFECT_ID} className={styles.jumpTarget}>رجع الإصدار القديم. هل اختفت الإشعارات اللي أرسلها الجديد؟</summary>

        <p><strong>مثال افتراضي:</strong> في بيئة اختبار مع صندوق بريد تجريبي معزول، وصل إشعار موعد واجب اصطناعي، وإشعار ثاني لسه ظاهر في طابور الإرسال. بعدها رجعنا لإصدار التطبيق القديم، وما أجرينا أي فحص للطابور بعد الرجوع.</p>
        <dl className={styles.concepts}>
          <div><dt>اللي وصل</dt><dd>رجوع الكود ما بسحب الرسالة من الصندوق. وصولها للصندوق التجريبي لا يعني إنها وصلت لمستخدم حقيقي.</dd></div>
          <div><dt>اللي كان بالطابور</dt><dd>مصيره بعد الرجوع غير مؤكّد. لا تفترض إنه انلغى، ولا تعيد إرساله بلا تحقق. طابق معرّف الإشعار مع سجلّ الإرسال وصندوق الاختبار قبل تسجيل النتيجة.</dd></div>
          <div><dt>دليل التراجع</dt><dd>سجّل نتيجة رجوع التطبيق منفصلة عن حالة كل إشعار. إذا شرط الرجوع منع الإرسال المكرّر أو المتأخر، ما تعتبره ناجحًا قبل فحصه في بيئة اختبار معزولة.</dd></div>
        </dl>
        <details className={styles.releaseAnswer}>
          <summary>صفحة التطبيق رجعت للإصدار القديم. هل خدمة التقارير رجعت كمان؟</summary>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة اختبار معزولة، رجع تطبيق الويب للإصدار <bdi dir="ltr"><code>A</code></bdi> حسب معرّف الإصدار في ردّه. بعد الرجوع طلب الطالب تقريرًا اصطناعيًا، وسجلّ مهمة التقرير <bdi dir="ltr"><code>JOB-08</code></bdi> بيّن إنه خدمها برنامج الخلفية من الإصدار <bdi dir="ltr"><code>B</code></bdi>. ما فتحنا ملف التقرير لنتأكد من محتواه.</p>
          <dl className={styles.concepts}>
            <div><dt>نتيجتان مش نتيجة وحدة</dt><dd>رجوع الويب تأكّد. رجوع برنامج التقارير ما تأكّد؛ الدليل يثبت إن الطلب المحدّد خدمه <bdi dir="ltr">B</bdi>. إذا الخطة بتشترط رجوع الخدمتين، الشرط ما تحقق. هذا ما بيقول إن كل طلبات التقارير راحت لنفس النسخة.</dd></div>
            <div><dt>فحص الملف منفصل</dt><dd>شو كانت نسخة الخدمة اللي نفّذت الطلب؟ وشو طلع في الملف؟ سجّل «محتوى التقرير لم يُفحص» حتى لو المهمة ظهرت كمكتملة. إذا ما عندك معرّف يربط السجل بالطلب، دوّن إن نسخة التنفيذ غير مؤكّدة بدل الاعتماد على رقم إصدار واجهة الويب.</dd></div>
          </dl>
          <p>لحسم الخطة، افحص كل خدمة مطلوبة من مسارها وببيانات اختبار، وراجع الملف الناتج إذا كان جزءًا من القبول. ما صار تراجع أو تشغيل حقيقي ضمن الدرس.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق نسخ الخدمات بعد الرجوع</a>
        </details>
        <section className={styles.traceTakeaways} aria-labelledby="release-queued-job-version">
          <h3 id="release-queued-job-version" tabIndex={-1} className={styles.jumpTarget}>التقرير الجديد نجح. شو صار بالطلب اللي ظلّ بالطابور قبل التحديث؟</h3>
          <p><strong>مثال افتراضي مستقل في بيئة اختبار:</strong> شرط الإصدار المتّفق عليه إن طلبات التقارير المقبولة قبل التحديث تظل قابلة للتنفيذ. برنامج الويب القديم A أنشأ المهمة الاصطناعية <bdi dir="ltr"><code>JOB-31</code></bdi> بإعداد اللغة تحت اسم <bdi dir="ltr"><code>language</code></bdi>، وبقيت تنتظر في الطابور. بعد نشر برنامج التجهيز الجديد B، صار منتج الطلبات الجديد يستخدم <bdi dir="ltr"><code>locale</code></bdi>. في المثال، B قرأ المهمتين المختلفتين.</p>
          <dl className={styles.concepts}>
            <div><dt>الطلب الجديد</dt><dd>المهمة <bdi dir="ltr"><code>JOB-32</code></bdi> من منتج B وصلت للعامل B، اكتملت، وفُتح تقريرها الاصطناعي باللغة المطلوبة. هذا يثبت نجاح التركيبة B إلى B في هذه المحاولة فقط.</dd></div>
            <div><dt>الطلب المعلّق من النسخة القديمة</dt><dd>سجلّ معالجة <bdi dir="ltr"><code>JOB-31</code></bdi> ربطها بالعامل B وسجّل فشلًا نهائيًا بسبب غياب حقل اللغة بالاسم الجديد؛ القراءة المصرّح بها لحالة المهمة أكّدت عدم وجود ملف مرتبط بها. شرط التوافق مع طلب قديم فشل. لا نعرف من ذلك مصير كل المهام الأخرى.</dd></div>
            <div><dt>قرار الإصدار وخطة الرجوع</dt><dd>لا تعتمد الإصدار استنادًا للطلب الجديد فقط. اتّفق مع الفريق على توافق صيغة المهام، أو مسار انتقال معتمد يكمل القديم قبل التبديل. إذا كان الرجوع متاحًا بعد قبول مهام من B، افحص أيضًا كيف يعالجها العامل A؛ هذه التركيبة لم تُفحص. لا تفرغ الطابور ولا تعِد إرسال طلبات معلّقة بلا تحديد حالتها وسياسة المعالجة المعتمدة.</dd></div>
          </dl>
          <p>في مشروعك استخدم مهامًا اصطناعية في طابور منفصل، وثّق معرّف كل مهمة ونسخة المنتج (اللي وضعها في الطابور) والعامل (اللي نفّذها) وصيغة البيانات، ودليل الحالة النهائية ومحتوى الملف. سجّل «غير مؤكّد» لو تعذّر ربط الحالة بالمعرّف. ما نفّذنا نشرًا أو رجوعًا أو معالجة طابور حقيقيًا في هذا المثال؛ إعادة الفحص لم تُنفّذ.</p>
          <div className={styles.evidenceSheetActions}>
            <ReleaseReference referenceKey="old-json-job" href="/learn/backend-architecture-api-contracts#api-old-client-example" className={styles.secondary}>راجع أثر تغيير اسم حقل على عميل قديم</ReleaseReference>
            <ReleaseReference referenceKey="accepted-job" href="/learn/frontend-backend-integration#api-accepted-job-proof" className={styles.secondary}>جرّب الفرق بين قبول الطلب وجاهزية التقرير</ReleaseReference>
            <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق توافق المهام المعلّقة</a>
          </div>
        </section>
        <ReleaseExampleReturn caseId={RELEASE_SIDE_EFFECT_ID} />
      </details>

      <details className={styles.releaseAnswer}>
        <summary id={observedBuildId} className={styles.jumpTarget}>رابط التجربة شغّال، بس أي نسخة فحصنا؟</summary>
        <p><strong>مثال افتراضي:</strong> بناء النسخة <bdi dir="ltr">B</bdi> نجح. على رابط بيئة التجربة ظهر واجب جديد بعد الحفظ، لكن معرّف النسخة اللي رجّعته الخدمة في نفس التجربة كان <bdi dir="ltr">A</bdi>.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ اشتغل على النسخة A في هذا المثال. نجاح بناء B ما بثبت إنها النسخة اللي خَدَمت الطلب أو إن فحص الحفظ عليها نجح.</dd></div>
          <div><dt>شو القرار؟</dt><dd>سجّل «فحص الحفظ على B لم يُنفّذ». لا توسّع النشر اعتمادًا على نجاح A. تحقّق من النسخة اللي بتخدم مسار الحفظ في بيئة التجربة، وبعد ما تتأكد إنها B أعد الرحلة بنفس الشروط.</dd></div>
          <div><dt>إذا ما في معرّف ظاهر؟</dt><dd>اكتب «النسخة المشاهَدة غير مؤكّدة» إلى أن تربط الفحص بمعرّف نشر موثوق. لا تستنتج النسخة من عنوان الرابط أو وقت تشغيل البناء.</dd></div>
        </dl>
        <p>هاد مثال لتسجيل الدليل، مش فحص نشر حقيقي.</p>
        <section className={styles.traceTakeaways} aria-labelledby="release-version-approval">
          <h3 id="release-version-approval">النسخة الجديدة نجحت بالفحص. هل موافقة النسخة القديمة بتكفي؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> المسؤول وافق على نشر النسخة <bdi dir="ltr">A</bdi> تحديدًا. الفريق جهّز <bdi dir="ltr">B</bdi> وفحص عليها رحلة الحفظ بنجاح في بيئة اختبار، لكن ما عرضها على المسؤول بعد.</p>
          <p>سجّل «فحص الحفظ على B نجح»، و«موافقة نشر B لم تُعطَ». موافقة A ما تنتقل تلقائيًا، ونجاح الفحص مش إذن نشر. اترك B «جاهزة للمراجعة» إذا باقي الشروط مستوفاة، وخلي قرار النشر لمَن إله الصلاحية. ما صار نشر فعلي في المثال.</p>
          <h4 id="release-approval-rollback-condition" className="mt-3 font-bold">نفس النسخة ونفس الموافقة. شو لو شرط التراجع تغيّر؟</h4>
          <p><strong>مثال افتراضي مستقل:</strong> فريق الإصدار فحص الحفظ على النسخة المرشّحة، والمسؤول وافق على نشرها بشرط يكون مسؤول التراجع الأساسي أو بديله المخوّل متاح. قبل النشر صار الأساسي غير متاح، وما في تأكيد إن البديل قادر يستلم. النسخة نفسها ما تغيّرت.</p>
          <p>خلي نتيجة فحص الحفظ كما هي. سجّل «الموافقة مشروطة، وجاهزية مسؤول التراجع لم تتأكّد». وجود خطوات الرجوع بالمستند ما بيثبت إن في شخص مخوّل وجاهز ينفّذها. علّق النشر وارجع لصاحب القرار لتأكيد بديل مخوّل أو لتأجيل النافذة؛ ما منعتبر الشرط متحقق ولا فاشل بلا دليل.</p>
          <p>وثّق الشرط والمرجع واللي تغيّر وقت القرار. هذا مثال، ما صار نشر أو تمرين تراجع فعلي.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق صلاحية قرار النشر</a>
        </section>
        <p className="mt-2">تحقّق من شيئين منفصلين: إن الطلب راح لبيئة التجربة المقصودة، وإن النسخة اللي ردّت هي المرشّحة. حتى على <bdi dir="ltr">Staging</bdi> الصحيحة، ممكن تكون النسخة اللي بتخدم الطلب أقدم.</p>
        <ReleaseReference referenceKey="staging-glossary" href="/glossary#term-staging" className={`${styles.secondary} mt-2`}>اقرأ تعريف بيئة التجربة قبل الإنتاج <bdi dir="ltr">(Staging)</bdi></ReleaseReference>
        <p><strong>ولو فحصنا B فعلًا، وبعدها تغيّر زر التأكيد؟</strong> نجاح رحلة الحفظ على <bdi dir="ltr">B</bdi> بضل موثّق لها. سجّل فحص الرحلة المعدّلة على <bdi dir="ltr">C</bdi> «لم يُفحص بعد». راجع أثر تغيير الزر وأعد رحلة التأكيد والحفظ على المرشّحة الجديدة. لا تنقل نتيجة <bdi dir="ltr">B</bdi> إلى <bdi dir="ltr">C</bdi>، ولا تعتبر <bdi dir="ltr">C</bdi> فاشلة قبل تجربتها.</p>
        <section className={styles.traceTakeaways} aria-labelledby="release-mixed-versions">
          <h3 id="release-mixed-versions">ولو الواجهة والخدمة إلهم نسختان منفصلتان؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> أثناء نشر تدريجي في بيئة اختبار، ظهر الواجب بعد الحفظ من واجهة <bdi dir="ltr"><code>UI-2</code></bdi> وخدمة <bdi dir="ltr"><code>API-1</code></bdi>. الفريق عرف نسخة الواجهة من معرّف بنائها بالمُتصفّح، وعرف نسخة الخدمة من دليل مرتبط بطلب الحفظ نفسه.</p>
          <p>النجاح يخص التركيبة اللي جُرّبت. إذا الهدف واجهة <bdi dir="ltr"><code>UI-2</code></bdi> مع خدمة <bdi dir="ltr"><code>API-2</code></bdi>، فهاي التركيبة لم تُفحص بعد. خلّي قرار النشر معلّقًا إذا كانت شرطًا، وأعد رحلة الحفظ والقراءة بعد التحقّق من النسختين. إذا تعذّر تحديد نسخة أحد الطرفين، سجّلها «غير مؤكّدة» بدل افتراض إنها الحالية.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-status-vs-transaction">
          <h3 id="release-status-vs-transaction">صفحة حالة الخدمة بتقول إنها محدّثة. هل هي اللي حفظت؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> صفحة الحالة في بيئة التجربة عرضت <bdi dir="ltr"><code>API-2</code></bdi>. وفي طلب منفصل، ظهر الواجب التجريبي بعد الحفظ والقراءة. لكن ما في دليل مرتبط بطلب الحفظ أو القراءة يبيّن أي نسخة عالجت كل واحد منهم.</p>
          <dl className={styles.concepts}>
            <div><dt>اللي شوهد</dt><dd>صفحة الحالة أظهرت <bdi dir="ltr"><code>API-2</code></bdi> والواجب ظهر في تجربة الحفظ والقراءة. نسخة معالجة هالطلبين غير مؤكّدة.</dd></div>
            <div><dt>اللي بضل معلّق</dt><dd>إذا الشرط إن النسخة المرشّحة تعالج الحفظ والقراءة، اربط كل طلب بدليل نسخته وأعد الرحلة إذا تعذّر ربط المحاولة الأولى. نجاح صفحة الحالة ما بيعوّض هالدليل، وما منسجّل فشلًا للمرشّحة لمجرّد إن النسخة غير معروفة.</dd></div>
          </dl>
          <p>استخدم مراجع اختبار غير حسّاسة؛ مش مطلوب تنسخ سجلّ الخدمة الكامل. ما صار فحص نشر حقيقي في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-instances-mixed">
          <h3 id="release-instances-mixed">مرّة ردّت A ومرّة ردّت B من نفس الرابط. هل اكتمل النشر؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> على رابط Staging واحد، اختبر الفريق ثلاث محاولات حفظ بواجبات اصطناعية منفصلة. النسخة المرشّحة هي <bdi dir="ltr">B</bdi>، وشرط التوسيع إن مسار الحفظ المقصود يكون انتقل إلها بالكامل.</p>
          <dl className={styles.concepts}>
            <div><dt><bdi dir="ltr"><code>TRY-01</code></bdi></dt><dd>الحفظ نجح وردّت A.</dd></div>
            <div><dt><bdi dir="ltr"><code>TRY-02</code></bdi></dt><dd>الحفظ نجح وردّت B.</dd></div>
            <div><dt><bdi dir="ltr"><code>TRY-03</code></bdi></dt><dd>الحفظ نجح، والنسخة التي ردّت غير مؤكّدة.</dd></div>
          </dl>
          <p>اكتب «ثلاث عمليات حفظ نجحت، واحدة مؤكّدة على B». العينة فيها خلط: ظهور A على المسار المقصود يمنع اعتبار الانتقال كاملًا، ونتيجة B الواحدة ما بتبيّن حصة الطلبات اللي بتروح إلها. المحاولة بلا معرّف ما بننسبها لأي نسخة بالتخمين.</p>
          <p>خلّي قرار التوسيع معلّق لحد ما يوجَد دليل من حالة النشر ورحلة جديدة على المسار المقصود بعد الانتقال. سجّل كل نتيجة ومعرّف نسختها المثبت. ما صار نشر أو فحص خدمة حقيقي في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-reviewer-preview-access">
          <h3 id="release-reviewer-preview-access" tabIndex={-1} className={styles.jumpTarget}>المعاينة فتحت عند صاحب المشروع. هل المراجع بقدر يفحصها؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> تعديل <bdi dir="ltr"><code>REV-B</code></bdi> موجود على الفرع. صاحب المشروع فتح رابط المعاينة وشاف معرّف النسخة نفسه. المراجع المقصود فتح نفس الرابط بحسابه، فظهرت له صفحة تسجيل الدخول بدل التطبيق.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ثبت؟</dt><dd>الكود موجود على الفرع، والمعاينة عرضت النسخة المطلوبة لصاحب المشروع. وصول المراجع لم يُتحقّق منه؛ ما شاف التطبيق ولا جرّب رحلة الحفظ.</dd></div>
            <div><dt>شو نعمل بعدين؟</dt><dd>خلّي مراجعة النسخة «معلّقة» إذا وصول المراجع شرط. اطلب من مسؤول المعاينة ترتيب الوصول المسموح، وبعدها خَلّي المراجع يعيد الفحص بحسابه. لا تشارك حساب صاحب المشروع ولا تفتح الرابط للعامة من غير إذن.</dd></div>
          </dl>
          <p>صفحة الدخول ما بتثبت إن البناء فشل، وفتح المعاينة ما يعني إن التطبيق نُشر للعامة. ما تغيّرت صلاحيات فعلية وما صار فحص نشر حقيقي هون.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>ارجع للقالب وسجّل وصول المراجع وفحصه</a>
        </section>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق النسخة المشاهَدة</a>
        <ReleaseExampleReturn caseId={observedBuildId} />
      </details>

      <details className={styles.releaseAnswer}>
        <summary id="release-rebuilt-package" className={styles.jumpTarget}>أعدنا البناء من نفس الكود. هل الحزمة الجديدة مجرّبة؟</summary>
        <p><strong>مثال افتراضي:</strong> فحص الفريق الحفظ وقراءة الواجب من حزمة الخادم <bdi dir="ltr"><code>BUILD-41</code></bdi> في بيئة التجربة. قبل النشر أعاد البناء من نفس معرّف الكود، وطلعت حزمة <bdi dir="ltr"><code>BUILD-42</code></bdi> ببصمة ملف مختلفة. الحزمة الثانية هي المرشّحة، لكن رحلة الحفظ ما انجرّبت عليها بعد.</p>
        <dl className={styles.concepts}>
          <div><dt>نفس المصدر، مش نفس الملف</dt><dd>بصمة الحزمة رقم يمثّل محتوى الملف. اختلاف البصمة بيثبت إن الملفين مش متطابقين، لكن ما بيثبت إن سلوك الحفظ تغيّر. لا تنقل نجاح الأولى للثانية ولا تسجّل الثانية فاشلة قبل الفحص.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>إذا فحص الحزمة المرشّحة شرط، خلّي القرار معلّق. جرّب الحزمة الثانية نفسها في بيئة اختبار معزولة، وتحقّق من الحفظ وقراءة نفس السجل. أو استخدم الحزمة المفحوصة نفسها إذا كانت مناسبة ومسموح بإعادة استخدامها. حتى وقتها، اختلاف إعدادات البيئة أو الصلاحيات يحتاج دليلًا منفصلًا.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>معرّف الكود، مرجع الحزمة اللي فحصتها وبصمتها، مرجع الحزمة المرشّحة، ونتيجة كل فحص أو «لم يُنفّذ». لا تربط النتيجة باسم الحزمة وحده. ما صار بناء أو نشر فعلي في المثال.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-build-provenance">
          <h3 id="release-build-provenance">الحزمة إلها بيان مصدر بناء موقّع. هل صارت جاهزة للنشر؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> اتفق الفريق قبل الإصدار إن الحزمة لازم تكون من المستودع المعتمد <bdi dir="ltr"><code>training/app</code></bdi>، ومسار البناء المعتمد <bdi dir="ltr"><code>release.yml</code></bdi>، ونسخة الكود المرشّحة «ب». بيان مصدر البناء (<bdi dir="ltr">artifact attestation</bdi>) بربط الحزمة بمعلومات عن الجهة والكود وطريقة البناء، وبيحتاج تحققًا من التوقيع وهوية المصدِر وتطابق الحزمة، مش مجرد وجود ملف بجانبها.</p>
          <dl className={styles.concepts}>
            <div><dt>بصمة مطابقة لكن المصدر غير مؤكّد</dt><dd>وصلت حزمة وبصمة من نفس مكان غير موثوق، والملف طابق البصمة المرفقة. هاد لا يثبت إن الحزمة صدرت من المستودع أو مسار البناء المطلوبين. لا تشغّلها اعتمادًا على التطابق وحده.</dd></div>
            <div><dt>بيان موقّع لكن خارج السياسة</dt><dd>في تقرير التدريب الافتراضي، التوقيع وتطابق الحزمة وهوية جهة التوقيع تحقّقوا، لكن البيان يخص مستودع التدريب <bdi dir="ltr"><code>training/sandbox</code></bdi> بدل المستودع المعتمد. شرط المصدر لم يتحقّق. توقيع صالح لحزمة من مصدر مختلف ما بصير إذن لاعتمادها.</dd></div>
            <div><dt>بيان يطابق السياسة فعلًا</dt><dd>لو تحقّقت أداة موثوقة من التوقيع والبصمة وهوية المصدِر، وراجع الفريق المستودع ومسار البناء ونسخة الكود ووجدها مطابقة للسياسة، سجّل نجاح تحقق مصدر الحزمة ضمن هذا النطاق. فحص الحفظ والثغرات وقرار الموافقة على النشر أدلة منفصلة؛ إذا لم تُفحص، لا تعتبرها ناجحة.</dd></div>
          </dl>
          <p>وثّق المرجع الآمن للحزمة وسياسة المصدر ونتيجة تحقق كل شرط. لو تعذّر الحصول على بيان أو التحقق منه، اكتب «مصدر الحزمة غير مؤكّد»، ولا تتجاوز بوابة مطلوبة. إذا مشروعك لا يستعمل بيانات المصدر الموقّعة، لا تفترض اشتراطها من هذا المثال. اقرأ <a href="https://docs.github.com/en/actions/concepts/security/artifact-attestations" className="underline">مرجع GitHub لبيانات مصدر البناء</a>. المثال للتعليم فقط؛ ما أنشأنا توقيعًا أو تحقّقنا من حزمة حقيقية أو نشرنا شيئًا.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق مصدر الحزمة وبوابة الإصدار</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-image-tag-identity">
          <h3 id="release-image-tag-identity" tabIndex={-1} className={styles.jumpTarget}>اسم صورة الحاوية نفسه. هل النسخة اللي رح تنزل هي اللي فحصناها؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة تجربة معزولة فُحص حفظ واجب اصطناعي على صورة من الوسم <bdi dir="ltr"><code>training-app:demo</code></bdi>. الدليل ربط التشغيل ببصمة بيان الصورة (manifest digest) «أ» لمنصة <bdi dir="ltr"><code>linux/amd64</code></bdi>. بعد ذلك تغيّر المرجع الذي يشير إليه الوسم في سجل الصور إلى بصمة بيان أخرى «ب» لنفس المنصة. الألف والباء رمزان للتوضيح، مش بصمات حقيقية.</p>
          <dl className={styles.concepts}>
            <div><dt>النسخة اللي فحصناها</dt><dd>نجاح الحفظ موثّق للصورة «أ» في بيئة الاختبار. نفس الوسم ممكن يشير لمحتوى مختلف في وقت لاحق؛ ما بننقل نتيجة الفحص إلى «ب» لمجرد بقاء الاسم.</dd></div>
            <div><dt>النسخة اللي رح تُستخدم</dt><dd>قراءة السجل تشير إلى «ب» الآن، لكن ما شغّلنا حاوية جديدة. الحاوية القائمة لا تتغيّر فقط لأن الوسم اتغيّر، وقد تكون سياسة الجلب أو النسخة المحلية مختلفة بين البيئات. لا نعرف أي بصمة رح تُشغّل قبل ربطها بدليل تشغيل فعلي.</dd></div>
            <div><dt>نوع البصمة مهم</dt><dd>قارِن معرّفين من نفس النوع والمنصة؛ معرّف إعداد الصورة المحلي وبصمة فهرس متعدد المنصات مش نفس نوع بصمة manifest للمنصة المحدّدة. اختلاف هالمعرّفات وحده ما بحسم تطابق الصورة اللي خَدَمت الطلب. إذا نوع المعرف أو المنصة غير مؤكّد، سجّل المقارنة «غير محسومة».</dd></div>
          </dl>
          <p>إذا شرط الإصدار استخدام الصورة المفحوصة نفسها، ثبّت المرجع غير القابل للتبديل المتفق عليه، وتحقّق من البصمة والمنصة التي شغّلت الرحلة في بيئة معزولة. لو اختار الفريق «ب»، فحص الحفظ والموافقة عليها منفصلان. ما صار جلب صور أو تغيير وسوم أو تشغيل حاويات أو نشر حقيقي في المثال.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق هوية صورة الحاوية</a>
        </section>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق حزمة البناء الفعلية</a>
        <ReleaseExampleReturn caseId="release-rebuilt-package" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-changed-config" className={styles.jumpTarget}>ما تغيّر الكود، بس تغيّر إعداد التوقيت. هل بيكفي الفحص القديم؟</summary>
        <p><strong>مثال افتراضي:</strong> تقرير الواجبات لازم يتولّد الساعة <bdi dir="ltr">09:00</bdi> حسب المنطقة المضبوطة للتطبيق. في بيئة اختبار معزولة اشتغل التقرير عند <bdi dir="ltr">09:00 UTC</bdi> مع إعداد <bdi dir="ltr">UTC</bdi>. قبل الإصدار، تغيّر الإعداد إلى فرق ثابت <bdi dir="ltr">UTC+02:00</bdi>، لكن معرّف الكود ظل نفسه.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>النتيجة الأولى تخص الكود مع الإعداد القديم. نفس معرّف الكود ما بيثبت توقيت التشغيل بعد تغيير الإعداد.</dd></div>
          <div><dt>شو نعيد فحصه؟</dt><dd>ثبّت وقت الاختبار بنفس إصدار الكود والإعداد الجديد. تحقّق إنه يتولّد عند <bdi dir="ltr">09:00 UTC+02:00</bdi>، أي <bdi dir="ltr">07:00 UTC</bdi>، وما ينتظر <bdi dir="ltr">09:00 UTC</bdi>. اقرأ وقت إنشاء التقرير نفسه، مش بس رسالة بدء المهمة.</dd></div>
          <div><dt>شو القرار؟</dt><dd>إذا توقيت التقرير شرط للإصدار، خلّي القرار معلّق لحد ما تفحصه بالإعداد الجديد. احتفظ بنتيجة الإعداد القديم وما تنقل نجاحها للإعداد الجديد. الفحص المقترح لم يُنفّذ.</dd></div>
        </dl>
        <p><strong>مش كل دليل لازم ينعاد:</strong> بنفس المثال، اختبار وحدة عدّ ٣ سجلات اصطناعية وطلع الناتج ٣. دالة العد تأخذ السجلات فقط، والفريق راجع إن الكود وبيانات الاختبار ما تغيّروا، وإن الاختبار ما يقرأ الوقت أو إعداد المنطقة بشكل مباشر أو عبر خدمة ثانية. احتفظ بنتيجة العد للدالة فقط؛ هذا مش دليل إن التقرير اتولّد بموعده. وإذا مش معروف هل الفحص بيعتمد على الإعداد، سجّل الاعتماد «غير مؤكّد» ولا تستخدمه لإقرار المسار المتأثّر قبل المراجعة أو إعادة الفحص.</p>
        <section className={styles.traceTakeaways} aria-labelledby="release-config-mixed">
          <h3 id="release-config-mixed">لوحة الإعداد عرضت القيمة الجديدة. هل كل عملية قرأتها؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> لوحة بيئة التدريب عرضت إن المنطقة المطلوبة <bdi dir="ltr">UTC+02:00</bdi>. للخدمتين نفس نسخة الكود. سجلّ التجهيز ربط محاولة من مسار التقارير اليدوي بالإعداد الجديد، بينما سجلّ محاولة مجدولة ربطها بالإعداد القديم <bdi dir="ltr">UTC</bdi>.</p>
          <p>سجّل «المسار اليدوي استخدم الإعداد الجديد؛ المسار المجدول استخدم الإعداد القديم في المحاولة المقاسة». ظهور القيمة في اللوحة لا يثبت تطبيقها على المسارين. إذا الإعداد الجديد شرط للمجدول، ما توسّع الإصدار استنادًا للمسار اليدوي، وما تستنتج إن مهمة التقارير المجدولة فشلت في إنشاء الملف إذا ما فحصت الملف.</p>
          <p>في تجربة مأذون فيها، اربط كل ملاحظة بمعرّف طلب اصطناعي ومسار تشغيله وسجلّ آمن يبيّن القيمة الفعلية. إذا ما ظهر مصدرها اكتب «الإعداد الفعلي غير مؤكّد». إعادة الفحص بعد توحيد الإعداد لم تُنفّذ في المثال.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الإعداد لكل مسار</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-credential-rotation">
          <h3 id="release-credential-rotation" tabIndex={-1} className={styles.jumpTarget}>الاعتماد الجديد شغّال. هل انتهت صلاحية القديم فعلًا؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> بخدمة التقارير التدريبية، بدّلنا اعتماد الخدمة من نسخة اسمها <bdi dir="ltr"><code>CRED-A</code></bdi> إلى <bdi dir="ltr"><code>CRED-B</code></bdi>. هاي أسماء نسخ اصطناعية، مش قيم أسرار. خطة التدوير المعتمدة للمثال تسمح بفترة انتقال محدّدة وبعدها لازم الاعتماد الجديد يعمل والقديم يُرفض.</p>
          <dl className={styles.concepts}>
            <div><dt>فحص الاعتماد الجديد</dt><dd>محاولة اتصال جديدة بالاعتماد B بعد انتهاء فترة الانتقال رجّعت التقرير الاصطناعي المطلوب، وسجلّ التحقّق في خدمة الاختبار أكّد قبول B لهذه المحاولة. هذا يثبت نتيجة المحاولة بالاعتماد الجديد في المثال. لا يثبت إبطال الاعتماد القديم.</dd></div>
            <div><dt>فحص انتهاء صلاحية القديم</dt><dd>محاولة منفصلة ومصرّح بها في نفس بيئة التدريب بالاعتماد A أعادت التقرير نفسه بعد الحدّ المحدّد، وسجلّ التحقّق أكّد قبول A لهذه المحاولة. شرط رفض الاعتماد القديم فشل، حتى لو التحديث ظاهر في لوحة الإعداد. ما منستنتج إن خدمة ثانية لا تزال تستخدمه أو إن بيانات تسرّبت.</dd></div>
            <div><dt>ولو تعذّر الاتصال بدل ما يظهر قبول أو رفض؟</dt><dd>انقطاع الشبكة أو انتهاء المهلة مش رد رفض من الخدمة. سجّل نتيجة إبطال القديم «غير مؤكّدة» لحد وجود دليل معتمد على رفضه. إذا إبطاله شرط للإصدار، خلّي قرار الإطلاق معلّقًا، ولا تعوّض الفحص بتخمين.</dd></div>
          </dl>
          <p>في مشروعك خطّط حالات التدريب باعتمادات وحسابات اختبار اصطناعية فقط، قبل وبعد حدّ الانتقال المتفق عليه. تأكّد من نفس الخدمة ونطاق الوصول، وجلسة جديدة لكل محاولة حتى ما تعتمد على جلسة قديمة، وردّ خدمة غير مخزّن بدل نسخة تقرير سابقة. سجّل معرّف نسخة الاعتماد غير الحسّاس، معرّف المحاولة ونتيجة الخدمة لكل حالة؛ لا تطبع الاعتماد أو تجلبه من تاريخ Git أو تختبر مفاتيح مسرّبة على خدمة حقيقية. لو صار تسريب فعلي، عالج الإبطال والتدوير مع المسؤول وفق إجراء الحوادث. المثال لم ينفّذ تدويرًا أو اتصالًا بخدمة حقيقية.</p>
          <div className={styles.evidenceSheetActions}>
            <ReleaseReference referenceKey="ignore-history" href="/learn/git-project-docs#git-ignore-history-local-lab" className={styles.secondary}>راجع مختبر الفرق بين تجاهل الملف ووجوده في التاريخ</ReleaseReference>
            <a href={`#${RELEASE_BLANK_ID}`} className={styles.secondary}>وثّق قبول الاعتماد الجديد ورفض القديم في القالب الفارغ</a>
          </div>
        </section>
        <p>سجّل اسم الإعداد والإصدار المختبَر والقيمة غير الحسّاسة فقط. لا تنسخ ملف البيئة ولا بيانات حقيقية إلى التقرير.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الإعداد الذي جُرّب</a>
          <ReleaseExampleReturn caseId="release-changed-config" />
        </div>
      </details>

      <details className={styles.releaseAnswer}>
        <summary id="release-cohort-expansion" className={styles.jumpTarget}>الأخطاء قليلة بالمجموع. هل نوسّع تجربة الإصدار؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> من ١٠٠ رحلة حفظ ببيانات اصطناعية، ٥ اشتغلت على النسخة المرشّحة و٩٥ ظلّت على النسخة الحالية. اتفق الفريق قبل التجربة إن أي فشل حفظ مرصود على المرشّحة يوقّف التوسيع للمراجعة.</p>
        <dl className={styles.concepts}>
          <div><dt>الرقم العام</dt><dd>فشل واحد من ١٠٠، أي ١٪، لكن الرقم بيجمع النسختين ولا يصف المرشّحة لحالها.</dd></div>
          <div><dt>الجزء اللي جرّب النسخة المرشّحة</dt><dd>فشل واحد من ٥، أي ٢٠٪ من هذه العيّنة. على النسخة الحالية: صفر من ٩٥. المقارنة الصغيرة ما بتثبت سبب الفشل ولا إن النسبة رح تظل نفسها لما يتوسّع الإصدار.</dd></div>
          <div><dt>قرار التوسيع</dt><dd>وقّف التوسيع حسب الشرط المتّفق عليه. سجّل النسخة والنتيجة لكل مجموعة وراجع رحلة الفشل بدون بيانات حساسة. ما تستبدل شرط التوسيع بمتوسط عام مريح.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-cohort-route-coverage">
          <h3 id="release-cohort-route-coverage">كل الحفظ بالدفعة نجح، بس هل جرّبنا التعديل كمان؟</h3>
          <p><strong>مثال افتراضي آخر:</strong> النسخة المرشّحة أنشأت ٥ واجبات اصطناعية وقرأناها بعد الحفظ. ولا محاولة عدّلت واجبًا موجودًا. شرط التوسيع المتّفق عليه يشمل إنشاء واجب وتعديل موعد واجب موجود مع إبقاء عنوانه كما هو.</p>
          <p>سجّل «الإنشاء: ٥ من ٥ في العيّنة»، و«تعديل واجب موجود: لم يُفحص». ما بنحسب التعديل بلا أخطاء، وما بنسجّله فشلًا. خلّي التوسيع معلّق. افحص التعديل على نفس النسخة وإعدادها، واقرأ نفس المعرّف للتحقّق من الموعد الجديد والعنوان القديم. ما شغّلنا تجربة نشر في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="release-cohort-account-coverage">
          <h3 id="release-cohort-account-coverage" tabIndex={-1} className={styles.jumpTarget}>خمس عمليات حفظ نجحت. هل جرّبنا خمسة حسابات مختلفة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الفريق اتفق إن توسيع النسخة المرشّحة يحتاج رحلة حفظ وقراءة ناجحة لكل واحد من خمسة حسابات طلاب اصطناعية محدّدة مسبقًا: <bdi dir="ltr"><code>ST-1 … ST-5</code></bdi>. سجلّ محاولات هذه الدفعة يبيّن خمس عمليات حفظ ناجحة بمعرّفات طلبات وواجبات مختلفة، لكن جميعها مرتبطة بحساب <bdi dir="ltr"><code>ST-1</code></bdi> وحده. في هذا المثال السجل يغطي الدفعة المعنية كاملة.</p>
          <dl className={styles.concepts}>
            <div><dt>نتيجة المحاولات</dt><dd>٥ من ٥ عمليات نجحت وفق دليل حفظ وقراءة لكل محاولة، على نفس النسخة المرشّحة. لا يوجد فشل مرصود ضمن هذه العمليات.</dd></div>
            <div><dt>تغطية الحسابات المتفق عليها</dt><dd>حساب واحد من خمسة حسابات مخطّطة اجتاز الرحلة، والأربعة الباقية لم تُفحص. اختلاف معرّف الطلب أو الواجب مش دليل على اختلاف حساب الطالب. استخدام حساب واحد مرات كثيرة لا يثبت إن بقية الحسابات تقدر تحفظ.</dd></div>
            <div><dt>قرار التوسيع</dt><dd>خلّي التوسيع معلّقًا، لأن شرط تغطية الحسابات مختلف عن نسبة نجاح المحاولات. ما تسجّل الأربعة كحالات فشل في الحفظ؛ الشرط المطلوب لم يُستكمل. نجاح خمسة حسابات اختبار لاحقًا ما بيثبت أن كل الحسابات الحقيقية أو كل أحمال الإنتاج آمنة.</dd></div>
          </dl>
          <p>في مشروعك، اتّفق على مجموعة الاختبار قبل التنفيذ، واربُط كل محاولة بمعرّف حساب وطلب اصطناعيين ودليل النسخة والحفظ والقراءة. سجّل عدد المحاولات وعدد الحسابات المميزة التي غطاها الفحص كلّ واحد بمقامه المناسب. إذا تعذّر ربط بعض الطلبات بالحساب أو كانت تغطية السجل ناقصة، اترك عدد الحسابات غير مؤكّد بدل أن تحسب كل طلب حسابًا جديدًا. لم نُنفّذ تجربة نشر أو طلبات حسابات حقيقية في هذه الحالة.</p>
          <div className={styles.evidenceSheetActions}>
            <a href="#release-student-role" className={styles.secondary}>راجع فصل فحص أدوار الحسابات</a>
            <a href="#release-checklist-blank" className={styles.secondary}>وثّق تغطية الحسابات وعدد المحاولات في القالب الفارغ</a>
          </div>
        </section>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>وثّق المسارات اللي غطّتها الدفعة</a>
        <ReleaseExampleReturn caseId="release-cohort-expansion" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-keyboard-save" className={styles.jumpTarget}>الحفظ نجح بالماوس. هل رحلة الكيبورد جاهزة؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> على النسخة المرشّحة، الطالب فتح مراجعة الواجب وضغط «تأكيد» بالماوس، وظهر الواجب في القائمة. لما أعاد الرحلة بالكيبورد، تجاوز <bdi dir="ltr">Tab</bdi> زر «تأكيد»، فما قدر يوصل للحفظ. المواصفة بتطلب إكمال نفس الرحلة بالكيبورد.</p>
        <dl className={styles.concepts}>
          <div><dt>سجّل النتيجتين منفصلتين</dt><dd>رحلة الماوس نجحت في المثال. رحلة الكيبورد فشلت عند زر التأكيد؛ مش «لم تُفحص» لأنها انجرّبت فعلًا. هاد ما بيثبت إن طلب الحفظ وصل للخادم في محاولة الكيبورد.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>أجّل نشر التغيير حسب شرط الوصول المتفق عليه. لا تعتبر نجاح الماوس بديلًا عن نجاح مسار مطلوب، ولا تعطي مسارًا ثانيًا للمستخدم يغيّر طريقة الحفظ لمجرد إنه يستخدم الكيبورد.</dd></div>
          <div><dt>شو تعيد فحصه؟</dt><dd>بنفس الدور وعلى النسخة المرشّحة المحدّثة، جرّب الوصول لزر «تأكيد» بالكيبورد وشوف وين التركيز. فعّل الزر وتحقّق إن الواجب التجريبي ظهر مرة واحدة. سجّل أول خطوة وقف عندها الفحص إن بقي عائق. هاد مثال تعليمي، مش نتيجة فحص لمشروعك.</dd></div>
        </dl>
        <p><strong>ولو وصل التركيز للزر بس وقف الفحص قبل التفعيل؟</strong> في محاولة ثانية، وصل الطالب لزر «تأكيد» بالكيبورد، لكن انتهت جلسة الاختبار قبل ما يضغطه. سجّل «الوصول للزر نجح»، و«التفعيل والحفظ لم يُفحصا». لا تعتبر انتهاء الجلسة فشلًا للزر ولا نجاحًا للرحلة. إذا الرحلة كاملة شرط للنشر، اترك قرارها معلّق لحد ما تعيد الفحص.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فحص الكيبورد</a>
          <ReleaseExampleReturn caseId="release-keyboard-save" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-overlapping-saves" className={styles.jumpTarget}>خمس عمليات حفظ نجحت بالتتابع. هل جرّبناها وهي شغّالة بنفس الوقت؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط الإصدار إن خمس حسابات اختبار تقدر تحفظ خمس واجبات مختلفة لما تتداخل طلباتها، وكل واجب ينحفظ مرة واحدة. بالتجربة، الفريق انتظر اكتمال كل حفظ قبل بدء الحفظ اللي بعده. الخمسة ظهروا بالقائمة.</p>
        <dl className={styles.concepts}>
          <div><dt>شو سجّلنا؟</dt><dd>الحفظ المتتابع نجح في المثال. الحفظ المتزامن لم يُفحص؛ العدد نفسه ما يعني إن الطلبات تداخلت. لا تعتبره ناجح ولا فاشل قبل تجربة الشرط نفسه.</dd></div>
          <div><dt>شو الفحص المطلوب؟</dt><dd>على النسخة المرشّحة في بيئة اختبار معزولة، استخدم خمسة حسابات وواجبات اصطناعية بمعرّفات مختلفة. تحقّق من تداخل أوقات معالجة الطلبات، مش بس إن النقرات قريبة من بعض. بعد اكتمالها، اقرأ كل واجب تحت حسابه وتحقّق إنه موجود مرة واحدة. إذا ما قدرت تثبت التداخل، لا تحسب التجربة دليلًا عليه.</dd></div>
          <div><dt>شو قرار الإصدار؟</dt><dd>خلّي القرار معلّق إذا كان التزامن شرطًا. سجّل ما ظهر لكل طلب ونتيجة القراءة بعده. نجاح خمس عمليات متزامنة ما بيثبت سعة أعلى أو تحمّل ضغط لفترة طويلة. الفحص المقترح لم يُنفّذ.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-overlap-count">
          <h3 id="release-overlap-count">ثلاثة طلبات تداخلت جزئيًا. هل كانت الثلاثة شغّالة مع بعض؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> افترض إن أوقات البداية والنهاية الدقيقة انقاسَت داخل نفس خدمة الاختبار، من نفس نقطة الصفر. الطلب بينحسب جاريًا من بدايته لحدّ نهايته، وما بنحسبه جاريًا عند لحظة النهاية.</p>
          <dl className={styles.concepts}>
            <div><dt>الطلب <bdi dir="ltr">A</bdi></dt><dd><bdi dir="ltr">0–80 ms</bdi></dd></div>
            <div><dt>الطلب <bdi dir="ltr">B</bdi></dt><dd><bdi dir="ltr">40–100 ms</bdi></dd></div>
            <div><dt>الطلب <bdi dir="ltr">C</bdi></dt><dd><bdi dir="ltr">80–130 ms</bdi></dd></div>
          </dl>
          <p>قبل <bdi dir="ltr">80 ms</bdi> كان <bdi dir="ltr">A</bdi> مع <bdi dir="ltr">B</bdi>. عند <bdi dir="ltr">80 ms</bdi> خلص <bdi dir="ltr">A</bdi> وبدأ <bdi dir="ltr">C</bdi> مع <bdi dir="ltr">B</bdi>. أعلى عدد شغّال سويًا كان اثنين، مش ثلاثة. مهما كانت نتائج الحفظ، هذا السجل ما بيثبت إننا جرّبنا ثلاثة طلبات بنفس الوقت.</p>
          <p>لو السجل الحقيقي يقرّب الوقت أو يجمع طوابع من ساعات ما تأكّدت إنها متوافقة، تساوي الأوقات المعروضة ما بحسم التداخل. سجّل «التداخل غير مؤكّد» بدل ما تفترضه، واذكر مصدر القياس ودقّته والطلب اللي بيرتبط بكل وقت. هاي أرقام للتوضيح، مش قياسًا نفّذناه.</p>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الحفظ المتزامن</a>
          <ReleaseExampleReturn caseId="release-overlapping-saves" />
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-restore-missing-write" className={styles.jumpTarget}>الاستعادة فتحت التطبيق. هل رجع كل واجب كان محفوظًا؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار معزولة:</strong> أخد الفريق نسخة احتياطية وكان الواجب التجريبي <bdi dir="ltr"><code>A-101</code></bdi> موجودًا. بعد أخذ النسخة حفظ واجبًا آخر وتحقّق من قراءته: <bdi dir="ltr"><code>A-102</code></bdi>. لما فتح تطبيق الاختبار بعد الاستعادة، ظهر الأول، لكن قراءة المعرّف الثاني من القاعدة المستعادة ما رجّعت سجلًا.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>فتح التطبيق ورجع الواجب الأول في المثال. الواجب المحفوظ بعد أخذ النسخة مش موجود في البيانات المستعادة. لا تعتبر فتح التطبيق أو وجود ملف النسخة دليلًا على استرجاع كل الحفظ.</dd></div>
          <div><dt>شو قرار الإصدار؟</dt><dd>إذا الشرط المتفق عليه هو ألّا يضيع أي حفظ مؤكّد، خطة الرجوع بهاي النسخة وحدها ما حقّقت الشرط. أجّل القرار إلى أن تتفق على طريقة لحفظ أو استرجاع السجلات الأحدث وتتحقّق منها في بيئة اختبار منفصلة.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>وقت أخذ النسخة، ومعرّفات اصطناعية محفوظة قبلها وبعدها، وما رجع فعليًا. اجعل فحص فتح التطبيق منفصلًا عن فحص البيانات. لا تسترجع فوق قاعدة الإنتاج لتجربة الفكرة، ولا تفترض إن السجل مفقود في كل مكان. هذا تمرين قرار، مش نتيجة استعادة فعلية.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="release-restore-linked-file">
          <h3 id="release-restore-linked-file" tabIndex={-1} className={styles.jumpTarget}>رجع الواجب ورابط مرفقه. هل رجع الملف نفسه؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> ببيئة اختبار معزولة، استُعيدت قاعدة الواجبات من نسخة التقطت الساعة <bdi dir="ltr">10:00</bdi>، وتخزين الملفات من نسخة التقطت الساعة <bdi dir="ltr">09:00</bdi> في نفس اليوم والمنطقة الزمنية. عند <bdi dir="ltr">09:30</bdi> انربط ملف اصطناعي <bdi dir="ltr"><code>ATT-39</code></bdi> بواجب موجود. القراءة بعد الاستعادة رجّعت الواجب ومعرّف المرفق، لكن فتح الملف من التخزين المستعاد رجع «الملف غير موجود».</p>
          <p><strong>النتيجة والقرار:</strong> سجلّ الواجب ورابطه رجعوا في المثال، لكن فحص فتح الملف من النسخة المستعادة فشل. توقيت النسختين يوضح ليش لازم نفحصهم مع بعض؛ لا تستنتج إن الملف انحذف من النظام الأصلي. إذا فتح المرفقات شرط للاستعادة، لا تعتمد خطة الرجوع من هذا الفحص.</p>
          <p>حدّد أي نسخة استُخدمت لكل مصدر، واقرأ المعرّف ثم افتح الملف الاصطناعي من التخزين المستعاد بحساب اختبار مخوّل. قارن المحتوى المتوقع من غير الاعتماد على رابط يرجع للتخزين الأصلي. إذا ما اتفحص الفتح، اكتب «محتوى المرفق لم يُفحص». ما أجرينا استعادة أو فتح ملف حقيقي في المثال.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق استعادة السجل والمرفق</a>
        </section>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق حدود الاستعادة</a>
          <ReleaseReference referenceKey="restore-drill" href="/learn/project-operations-runbook#restore-drill-title" className={styles.secondary}>راجع مثال قياس هدف الاستعادة</ReleaseReference>
          <ReleaseExampleReturn caseId="release-restore-missing-write" />
        </div>
      </details>
      <details className={styles.workshopHelp}>
        <summary id={RELEASE_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب دليل قرار الإصدار</summary>

        <p>هذا قالب فارغ، مش سجل نشر. اكتب «لم يُفحص» قدّام أي شيء ما جرّبته، ولا تضع كلمات مرور في الدليل.</p>
        <details className={styles.releaseAnswer}>
          <summary>القالب طويل؟ ابدأ بقرار إصدار واحد</summary>
          <section className={styles.traceTakeaways} aria-labelledby={RELEASE_FIRST_DECISION_ID}>
            <h3 id={RELEASE_FIRST_DECISION_ID} tabIndex={-1} className={styles.jumpTarget}>أول بطاقة قرار: البناء نجح، والرحلة لم تُفحص</h3>
            <p>هاي طريقة لتحويل الحالة الرابعة من التمرين إلى قرار موثّق. النتائج افتراضية للتعلّم، وما نفّذنا نشرًا أو اختبارًا على مشروعك. في مشروعك اكتب معرّف النسخة والدليل الحقيقيين.</p>
            <dl className="mt-2 space-y-2 text-sm leading-7">
              <div><dt className="font-bold">المرشّحة والبيئة</dt><dd>نسخة تدريبية «ب»، والبيئة المقصودة بيئة التجربة <bdi dir="ltr">Staging</bdi>. ما في دليل إن رحلة الحفظ اتصلت فيها فعلًا على «ب»، لأن الحالة استُبعدت.</dd></div>
              <div><dt className="font-bold">السجل الموجود</dt><dd>حسب تقرير المثال: البناء ناجح، واختبارا وحدة ناجحان على «ب». تقرير الرحلة الناجح يخص نسخة أقدم «أ». اربط كل نتيجة بمرجعها ونسختها؛ لا تنقل نتيجة «أ» للمرشّحة.</dd></div>
              <div><dt className="font-bold">شرط السماح بالنشر</dt><dd>الطالب بحساب اختبار مأذون يحفظ واجبًا اصطناعيًا، ويظهر في القائمة بلا تحديث يدوي. إذا الحفظ عند الخادم شرط، اقرأ نفس المعرّف وقيمه بشكل مستقل.</dd></div>
              <div><dt className="font-bold">النتيجة وحدودها</dt><dd>رحلة «ب»: لم تُفحص، مش فشلًا مرصودًا. سبب غيابها هو فلتر التشغيل، لا دليل على نجاحها أو تعطلها. تحقق من نسخة الواجهة والخدمة التي عالجت الرحلة عند الإعادة.</dd></div>
              <div><dt className="font-bold">التراجع والإعدادات</dt><dd>في المثال خطة الرجوع لم تُفحص. إذا كانت مطلوبة، وثّق النسخة المقصودة وطريقة فحصها وسلامة البيانات في بيئة معزولة. لا تفترض إن ما في ترحيل أو ميزة مفعّلة من غياب الدليل؛ سجّل «لا ينطبق» فقط إذا تحقّقت من عدم انطباق الشرط.</dd></div>
              <div><dt className="font-bold">القرار وخطوة المراجعة</dt><dd>النشر معلّق، لأن دليل شرط مطلوب مفقود. أعد تشغيل الاختبار المطلوب على المرشّحة في بيئة التجربة، وسجّل النتيجة والنسخة والخطوات غير المفحوصة. الإعادة والرجوع والنشر لم تُنفّذ في المثال.</dd></div>
            </dl>
            <p className="mt-2">لو مرّ الفحص بعد الإعادة، حدّث بطاقة القرار بدليلها الجديد. نجاح حالة واحدة ما بيثبت بقية شروط الإصدار، وقرار «جاهز للمراجعة» مش إشعار إن الموقع نُشر.</p>
            <a href={`#${RELEASE_BLANK_ID}`} className={styles.secondary}>ابدأ قرار مشروعك في القالب الفارغ</a>
            <a href="#release-exercise-excluded-journey" className={styles.secondary}>ارجع لحالة اختبار الرحلة المستبعَد</a>
          </section>
        </details>
        <section className={styles.traceTakeaways} aria-labelledby={RELEASE_BLANK_ID}>
          <h3 id={RELEASE_BLANK_ID} tabIndex={-1} className={styles.jumpTarget}>نص قالب قرار الإصدار الفارغ</h3>
          <MarkdownTemplateCopy practiceHref="#lab-title" id="release-decision-template" template={PRODUCTION_WORKSHEET_TEXT[18]} filename="release-checklist.md" />
          <a href={`#${RELEASE_FIRST_DECISION_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمثال أول بطاقة قرار إصدار</a>
        </section>
        <nav aria-label="أمثلة توثيق ملف التصدير" className={`${styles.traceTakeaways} no-print mt-3`}>
          <p>اختَر مثال حسب الشي اللي بدك تثبته في الملف الفعلي.</p>
          <div className={styles.actions}>
            <a href="#release-report-empty-filter" className={styles.secondary}>راجع مثال تقرير بلا نتائج</a>
            <a href="#release-export-row-order" className={styles.secondary}>راجع مثال ترتيب صفوف التقرير</a>
            <a href="#release-pdf-page-boundary" className={styles.secondary}>راجع مثال اكتمال الصف بين صفحتين</a>
          </div>
        </nav>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${observedBuildId}`} className={styles.secondary}>راجع مثال النسخة اللي فحصتها فعلًا</a>
          <a href="#release-reviewer-preview-access" className={styles.secondary}>راجع مثال وصول المراجع للمعاينة</a>
          <a href={`#${RELEASE_FLAG_EXAMPLE_ID}`} className={styles.secondary}>راجع مثال الدور وإعداد التفعيل</a>
          <a href="#release-cohort-expansion" className={styles.secondary}>راجع مثال قرار توسيع التجربة</a>
          <a href="#release-account-report-scope" className={styles.secondary}>راجع مثال نطاق بيانات الحساب في التصدير</a>
          <a href="#release-queued-job-version" className={styles.secondary}>راجع توافق المهام المعلّقة بين الإصدارات</a>
        </div>
      </details>
    </ReleaseReadingScope>
  );
}
