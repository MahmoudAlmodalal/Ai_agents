// A question-led index of the existing Topic 46 exercises. These are native
// links to explanations, not another inventory of files or completed checks.
export const TEST_EVIDENCE_CHOICE_ID='test-evidence-choice';
export const testEvidenceChoiceLinkId=(anchor:string)=>'test-evidence-choice-link-'+anchor;
export const TEST_EVIDENCE_CHOICES=[
  {title:'مصدر النتيجة وهوية الأثر',items:[
    {anchor:'test-mock-evidence-proof',question:'ظهرت رسالة Saved؛ هل بلغ الطلب الخادم وحُفظ؟',runtime:'Node.js 24 · Playwright · Chromium',scope:'خادم تدريبي محلي وذاكرة؛ قارن سجل POST وقراءة GET.'},
    {anchor:'test-mock-lookup-contract-proof',question:'هل الـMock استبدل التبعية التي يستدعيها التطبيق، وهل المعاملات صحيحة؟',runtime:'Python 3.11+ · unittest.mock',scope:'موصل ذاكرة وهمي، افحص اسم البحث والاستدعاء والتوقيع والأثر؛ لا إرسال أو صلاحيات.'},
    {anchor:'test-row-identity-proof',question:'ظهرت رسالة نجاح الأرشفة؛ هل تغيّر الصف المقصود؟',runtime:'Node.js 22+ · Playwright · Chromium',scope:'صفحة HTML محلية، قارن معرّفَي الصفين بترتيبين؛ لا حفظ خلفي.'},
    {anchor:'test-rejection-snapshot-proof',question:'رُفض الطلب وبقي العدد نفسه؛ هل تغيّرت قيم السجلات؟',runtime:'Python 3.11+ · SQLite :memory:',scope:'رد تمثيلي وقراءة صفوف قبل وبعد في قاعدة تدريبية جديدة.'},
  ]},
  {title:'قوة التأكيد وتغطية الحالات',items:[
    {anchor:'test-empty-loop-proof',question:'نجح اختبار القائمة؛ هل نفّذ أي تأكيد داخل الحلقة؟',runtime:'Node.js 24 · Playwright · Chromium',scope:'ثماني صفحات ثابتة، قارن العدد والمعرّفات والحالات ورسالة الفراغ والظهور.'},
    {anchor:'test-async-boundary-proof',question:'المجموعة خضراء؛ هل انتظر الاختبار التأكيد غير المتزامن؟',runtime:'Node.js 24 · node:test',scope:'أربع عمليات محلية بوعد يدوي؛ لا متصفح أو شبكة أو CI فعلي.'},
    {anchor:'test-assertion-strength-proof',question:'تغطّى السطر؛ هل التأكيد قادر على كشف النتيجة الخاطئة؟',runtime:'Python 3.11+ · unittest',scope:'دالة تدريبية بسطر واحد؛ لا تقرير تغطية المشروع.'},
    {anchor:'test-pairwise-coverage-proof',question:'كل زوج من المدخلات مفحوص؛ هل توجد تركيبة كاملة لم تُشغّل؟',runtime:'Python 3.11+ · itertools',scope:'مثالان اصطناعيان لتغطية الأزواج الممكنة والرفض؛ لا تنفيذ متصفح أو شبكة.'},
  ]},
  {title:'سلامة تشغيل المجموعة وتقريرها',items:[
    {anchor:'test-fixture-isolation-proof',question:'هل ينجح الاختبار وحده وبترتيب مختلف، وهل يُنظّف المورد عند فشل التجهيز؟',runtime:'Python 3.11+ · unittest',scope:'مجموعات وموارد اصطناعية في الذاكرة، لا حذف أو تنظيف قاعدة مشروع.'},
    {anchor:'test-expected-failure-proof',question:'المجموعة خضراء؛ هل الفشل المتوقّع أو التخطي مسجلان منفصلين؟',runtime:'Python 3.11+ · unittest',scope:'خمس مجموعات للفئات والسبب، ومجموعتان لعدّ الطرق والحالات الفرعية.'},
    {anchor:'test-pipeline-status-proof',question:'حُفظ سجل الاختبار؛ هل رمز خروج الاختبار نفسه نجح؟',runtime:'Bash · Linux / WSL · tee · cmp',scope:'سلسلة محلية وهمية وملفان مؤقتان؛ ليست بوابة CI الفعلية.'},
  ]},
] as const;

export function renderTestEvidenceChoice(){
  return `<section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="${TEST_EVIDENCE_CHOICE_ID}">
    <h4 id="${TEST_EVIDENCE_CHOICE_ID}" class="text-lg font-black">اختَر تمرين الاختبار حسب الدليل الناقص</h4>
    <p class="mt-2 text-sm leading-7">حدد ما الذي لا تعرفه من نتيجة الاختبار، ثم اختَر تجربة واحدة تناسب بيئتك. كل الروابط تفتح الشرح فقط؛ لا تشغيل أو تنزيل تلقائي ولا تسجيل نتيجة. المختبرات مع Playwright تحتاج الحزمة ومتصفحًا متوافقًا (التثبيت الأول يحتاج إنترنت)، أما أمثلة Python هنا فلا تحتاج إطار عمل. إن لم تتوفر الأداة، اختر بديلًا مناسبًا ودوّن «لم يُنفّذ» لما لم تشغّله.</p>
    <div class="mt-3 grid min-w-0 gap-3 lg:grid-cols-3">
      ${TEST_EVIDENCE_CHOICES.map((group,i)=>`<div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3" role="group" aria-labelledby="test-evidence-choice-group-${i+1}">
        <p id="test-evidence-choice-group-${i+1}" class="px-1 font-bold">${group.title}</p>
        <ul class="mt-1 divide-y divide-[var(--border-color)]">
          ${group.items.map(item=>`<li class="min-w-0 py-1">
            <a id="${testEvidenceChoiceLinkId(item.anchor)}" href="#${item.anchor}" aria-describedby="${testEvidenceChoiceLinkId(item.anchor)}-scope" class="inline-flex w-full min-h-[44px] min-w-0 scroll-mt-28 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">${item.question}</a>
            <p id="${testEvidenceChoiceLinkId(item.anchor)}-scope" class="px-1 pb-1 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr" class="block [overflow-wrap:anywhere]">${item.runtime}</bdi>${item.scope}</p>
          </li>`).join('')}
        </ul>
      </div>`).join('')}
    </div>
    <p class="mt-3 text-sm leading-7">بعد التجربة: اكتب في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سؤال الدليل، المعيار الذي يحدد المتوقع، المخرج المرصود وحدود الطبقة المفحوصة. لا تحول نتيجة المثال الاصطناعي إلى نتيجة مشروعك.</p>
  </section>`;
}

export function testEvidenceChoiceReturn(anchor:string){
  return `<a href="#${testEvidenceChoiceLinkId(anchor)}" class="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لسؤال هذا التمرين في دليل الاختيار</a>`;
}
