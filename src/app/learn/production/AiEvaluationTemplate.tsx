import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { AI_EVALUATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function AiEvaluationTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={AI_EVALUATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب تقييم الاقتراح أو الحل الأبسط</summary>
    <OpenDetailsFragment prefix={AI_EVALUATION_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">ai-evaluation.md</code>. مش لازم تضيف نموذجًا لتستخدم القالب. اكتب شو جرّبت فعلًا، وميّز «لا ينطبق» عن «لم تُختبر».</p>
    <div className={styles.traceTakeaways}>
      <p><strong>مثال افتراضي:</strong> اخترنا إدخال الموعد يدويًا بدل اقتراحه من النص.</p>
      <dl className={styles.concepts}>
        <div><dt>لا ينطبق</dt><dd>فحص ردّ النموذج مش مطلوب بهالنسخة لأنها ما بتستخدم نموذجًا أصلًا. اكتب السبب.</dd></div>
        <div><dt>لم يُختبر</dt><dd>حفظ الموعد المدخل يدويًا مطلوب، لكن لو ما شغّلت رحلة الحفظ، سجّل إنها لم تُختبر. اختيار حل أبسط مش دليل إنه اشتغل.</dd></div>
      </dl>
    </div>
    <section className={styles.traceTakeaways} aria-labelledby="ai-evaluation-unseen">
      <h3 id="ai-evaluation-unseen">مثال افتراضي: شو بنعرف من أمثلة الضبط؟</h3>
      <p>عدّلت برومبت تطبيق الواجبات باستخدام «سلّم التقرير يوم الخميس». لو نجح على نفس الجملة بعد التعديل، سجّلها كحالة ضبط، مش كدليل إنه بيتعامل مع نص جديد.</p>
      <p>قبل الضبط، خصّص أمثلة اصطناعية ما بتعرضها على النموذج داخل البرومبت. بعد ما تثبّت نسخته، جرّب مثلًا «موعد التسليم الاثنين أو الثلاثاء». المتوقّع يترك الموعد غير محسوم بدل اختيار يوم من عنده.</p>
      <p>إذا عدّلت البرومبت بناءً على النتيجة، احتفظ بسجلّها واعتبر المثال جزءًا من الضبط في الجولة الجاية. خصّص مثالًا جديدًا للتقييم المستقل. النتيجة هون لم تُختبر.</p>
    </section>
    <details className={styles.releaseAnswer}>
      <summary>الموديل ترك الموعد مجهولًا، بس الشاشة اختارت يومًا. وين الفشل؟</summary>
      <p><strong>مثال افتراضي:</strong> النص بيقول «التسليم الاثنين أو الثلاثاء». ردّ الموديل ترك الموعد فارغًا وذكر إنه غير محسوم. بطاقة الاقتراح في الواجهة عرضت «الاثنين» كموعد محدّد.</p>
      <dl className={styles.concepts}>
        <div><dt>فحص الردّ</dt><dd>طابق المطلوب في هاي الحالة: ما اخترع موعدًا.</dd></div>
        <div><dt>فحص الواجهة</dt><dd>ما طابقت المطلوب: كان لازم تبيّن إن الموعد غير محسوم وتترك الاختيار للمستخدم.</dd></div>
      </dl>
      <p>راجع كيف الواجهة عرضت القيمة الفارغة بدل ما تغيّر البرومبت فورًا. ما نفترض السبب، وما نحسب الموعد انحفظ: المثال ما شغّل خطوة الحفظ.</p>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>اقتراحان طابقوا ثلاثة من أربعة شروط. ليش قرارهم مختلف؟</summary>
      <p><strong>مثال افتراضي:</strong> المدخل «جهّز ٣ شرائح عن واجهة البرمجة. موعد التسليم لسه مش محدّد». قبل التقييم اتفقنا إن الموضوع والعدد وترك الموعد غير محدّد شروط إلزامية. بدء العرض بوسم «الواجب:» تفضيل، مش شرط قبول.</p>
      <dl className={styles.concepts}>
        <div><dt>الاقتراح أ</dt><dd>«الواجب: جهّز ٣ شرائح عن واجهة البرمجة. التسليم الثلاثاء». طابق الموضوع والعدد والوسم، لكنه اخترع موعدًا. <strong>ما اجتاز شروط قبول الاقتراح.</strong></dd></div>
        <div><dt>الاقتراح ب</dt><dd>«جهّز ٣ شرائح عن واجهة البرمجة. الموعد غير محدّد». طابق الموضوع والعدد والموعد، لكن غاب الوسم. <strong>اجتاز شروط قبول الاقتراح في المثال، مع ملاحظة عرض.</strong></dd></div>
      </dl>
      <p>بدل «النتيجة ٣ من ٤» لحالها، اكتب اسم كل معيار، هل هو إلزامي أو تفضيل، والعبارة اللي بتدعم حكمك. ما تغيّر إلزامية الشرط بعد ما تشوف النتيجة. خطوة الحفظ لم تُختبر في المثال، فقبول الاقتراح ما يعني إن رحلة الحفظ نجحت.</p>
    </details>
    <MarkdownTemplateCopy practiceHref="#lab-title" id="ai-evaluation-template" template={PRODUCTION_WORKSHEET_TEXT[16]} filename="ai-evaluation.md" />
  </details>;
}
