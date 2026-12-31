import {
  PRODUCTION_ASSERTION_LAB_FILENAME, PRODUCTION_ASSERTION_LAB_ID,
  PRODUCTION_ASSERTION_LAB_SOURCE, PRODUCTION_ASSERTION_LAB_OUTPUT, PRODUCTION_ASSERTION_LAB_URL,
} from '@/src/data/productionAssertionLab';
import { QA_ASSERTION_EXAMPLE_ID, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function AssertionReachLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_ASSERTION_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_ASSERTION_LAB_ID} />
    <h3 id={PRODUCTION_ASSERTION_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: هل وصل الاختبار لشرط التحقّق؟</h3>
    <p>ملف Python مستقل يشغّل <bdi dir="ltr">unittest</bdi> فعليًا على نتائج قراءة اصطناعية في الذاكرة. شرط القبول في التدريب: وجود الواجب <bdi dir="ltr"><code>HW-LOCAL-41</code></bdi> بعنوان <bdi dir="ltr"><code>Read chapter</code></bdi>. هذا المختبر الإضافي للمحاضرة 15 منفصل عن المختبرات الأساسية والقوالب.</p>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ الاختبار. شوف كيف النسخة الشرطية بتخرج لما المعرّف مش موجود بدون فشل، وقارنها بالنسخة اللي بتفرض وجوده.</li>
      <li>نزّل الملف لمجلد تدريب مستقل. تحتاج Python 3.11+ مع مكتبة <bdi dir="ltr">unittest</bdi> القياسية. شغّل يدويًا <bdi dir="ltr"><code>python3 assertion_reach_lab.py</code></bdi>.</li>
      <li>قارن التقرير الفعلي وعدّادات الوصول لكل شرط، مش عدد الحالات وحده. في الحالات الخمس عشرة نقارن الفشل والتخطي وخطأ القراءة والفشل المعلّم، ثم نميّز الخطأ أثناء التهيئة وجسم الاختبار والتنظيف، ونتتبّع معرّفات الفحوص الفرعية ضمن اختبار واحد.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_ASSERTION_LAB_URL} download={PRODUCTION_ASSERTION_LAB_FILENAME} aria-label={`تنزيل مختبر التحقّق: ${PRODUCTION_ASSERTION_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_ASSERTION_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر وصول التحقّق"><code>{PRODUCTION_ASSERTION_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر وصول التحقّق">{PRODUCTION_ASSERTION_LAB_OUTPUT}</pre>
      <dl className={styles.concepts}>
        <div><dt>الأولى: سجل غائب</dt><dd>تقرير نجاح، لكن عدّادَا الوجود والعنوان صفر. حتى عدد الاختبارات المتخطّاة رسميًا صفر: الخروج المبكر مش تخطّي معلن.</dd></div>
        <div><dt>الثانية: نفس السجل الغائب</dt><dd>فشل شرط الوجود، ولم يصل لشرط العنوان. لا تسجّل أن العنوان فشل؛ لم يُفحص.</dd></div>
        <div><dt>الثالثة: عنوان خاطئ</dt><dd>الوجود نجح والعنوان فشل. هذا يلتقط خطأ مختلف عن غياب السجل.</dd></div>
        <div><dt>الرابعة: سجل مطابق</dt><dd>الشرطان نُفّذا ونجحا في بيانات التدريب.</dd></div>
        <div><dt>الخامسة: تخطٍّ معلن</dt><dd><bdi dir="ltr"><code>skipTest</code></bdi> يعطي skipped=1. في هذه الحالة wasSuccessful=True لكن الوجود والعنوان لم يُفحصا. لا تعتمد التخطي لإخفاء فشل معيار مطلوب؛ سجّل السبب واتفق على إعادة فحصه.</dd></div>
        <div><dt>السادسة: خطأ قراءة اصطناعي</dt><dd>أُطلق ConnectionError قبل أي تأكيد، فكانت errors=1 وfailures=0. نتيجة تشغيل الاختبار غير ناجحة؛ لا نعرف هل السجل موجود أو عنوانه صحيح لأن القراءة لم تتوفر. الخطأ مُحقن في الكود وليس انقطاع اتصال حقيقي.</dd></div>
        <div><dt>السابعة: عيب معروف معلّم</dt><dd>العنوان خاطئ والتأكيد نُفّذ وفشل؛ <bdi dir="ltr"><code>expectedFailure</code></bdi> يجعل expectedFailures=1 وwasSuccessful=True، مع failures=0. هذا ليس نجاح معيار العنوان. احتفظ بمرجع العيب في تقريرك.</dd></div>
        <div><dt>الثامنة: نجح التأكيد غير المتوقع</dt><dd>العنوان مطابق لكن علامة الفشل المتوقّع بقيت، لذلك unexpectedSuccesses=1 وwasSuccessful=False رغم failures=0 وerrors=0. راجع سبب تغيير النتيجة، ولا تكتفِ بحذف العلامة أو إغلاق العيب. أعد الفحص العادي بمعيار مستقل على النسخة المقصودة.</dd></div>
        <div><dt>التاسعة: خطأ القراءة داخل الاختبار المعلّم</dt><dd>داخل جسم الاختبار أطلقنا ConnectionError قبل شرط العنوان. <bdi dir="ltr"><code>expectedFailure</code></bdi> يسجّل expectedFailures=1 وwasSuccessful=True مع title=0. نفس علامة الحالة السابعة، لكن لم نصل للعيب المعروف أصلًا. راجع مرحلة الخطأ ونوع الاستثناء والتأكيد الذي وصلت إليه.</dd></div>
        <div><dt>العاشرة: خطأ التهيئة</dt><dd>نفس نوع الخطأ الاصطناعي داخل <bdi dir="ltr"><code>setUp</code></bdi> يمنع دخول جسم الاختبار، فكانت errors=1 وexpectedFailures=0 وtitle=0. العلامة لا تجعل خطأ التهيئة فشلًا متوقّعًا.</dd></div>
        <div><dt>الحادية عشرة: خطأ التنظيف</dt><dd>العنوان مطابق والتأكيد نجح (title=1)، بعده أطلقنا RuntimeError في <bdi dir="ltr"><code>tearDown</code></bdi>. النتيجة errors=1 وunexpectedSuccesses=0 وwasSuccessful=False. نجاح التأكيد منفصل عن نجاح تشغيل الاختبار كله؛ وثّق خطأ التنظيف ولا تدّعِ أن العنوان فشل أو أن الاختبار اكتمل بنجاح.</dd></div>
        <div><dt>الثانية عشرة: فحوص فرعية متعددة</dt><dd>خطة التدريب المستقلة تطلب A وB وC. نفّذ اختبارًا واحدًا باستخدام subTest: A عنوانه خاطئ، B يطابق، C غائب. tests=1 لكن failures=2، ووصلنا لتأكيد العنوان لـA وB فقط؛ لا نضع C ضمن العناوين الخاطئة.</dd></div>
        <div><dt>الثالثة عشرة: تخطٍّ فرعي</dt><dd>تمت زيارة الثلاثة، لكن C تخطّيناه قبل تأكيد الوجود والعنوان. tests=1 وskipped=1 وwasSuccessful=True، ومعرّفا النجاح A وB فقط.</dd></div>
        <div><dt>الرابعة عشرة والخامسة عشرة: مدخلات فارغة أو جزئية</dt><dd>قائمة فارغة تعطي tests=1 بلا شروط منفّذة، وقائمة B وحده تعطي نجاحًا فعليًا لـB فقط. في الحالتين wasSuccessful=True، لكن المرجع المستقل يثبت معرّفات مطلوبة لم تُزر أصلًا. لا تعِد بناء خطة التحقق من نفس قائمة النتائج.</dd></div>
      </dl>
      <p>رسالة <bdi dir="ltr"><code>TRAINING CHECKS OK</code></bdi> تعني أن التجربة رصدت النتائج الخمس عشرة المتوقّعة، بما فيها الفشل والتخطي وخطأ المراحل الثلاث. ليست تقرير نجاح للحالات الخمس عشرة ولا لمشروعك. PASS وFAIL في السطور هنا تلخّصان wasSuccessful() لكل تشغيل منفصل، ولا تعنيان تنفيذ كل شروط القبول.</p>
    </details>
    <p><strong>حدّ الدليل:</strong> هذه اختبارات فعلية لقراءة اصطناعية، لا تحاكي متصفحًا ولا تشغّل طلب حفظ أو API أو قاعدة بيانات. في مشروعك جهّز بيانات مأذونة ومعيارًا مستقلًا، وثّق التحقّق من نتيجة الحفظ الفعلية ومن كل حقل مطلوب. اكتب «لم يُنفّذ» قبل الفحص.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href={`#${QA_ASSERTION_EXAMPLE_ID}`}>ارجع لمثال الاختبار الأخضر</a>
      <a className={styles.secondary} href={`#${TEST_EVIDENCE_WORKSHEET_ID}`}>وثّق دليل مشروعك في القالب الفارغ</a>
      <ProductionLabDirectoryReturn lesson={15} />
    </div>
  </section>;
}
