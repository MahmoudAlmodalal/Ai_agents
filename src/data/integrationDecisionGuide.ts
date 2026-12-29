// Decision shortcuts for Topic 45. Keep each observation and safe next step
// separate, and use the real authored example as the deeper explanation.
export const INTEGRATION_DECISION_GUIDE_ID='integration-decision-guide';
export const integrationDecisionLinkId=(anchor:string)=>'integration-decision-link-'+anchor;
export const INTEGRATION_DECISION_GROUPS=[
  {title:'قراءة البيانات',items:[
    {anchor:'integration-response-contract-proof',observation:'رد 200، لكن المعرّف أو شكل البيانات لا يطابق العقد',decision:'لا تعرض سجلًا آخر أو كمية غير صالحة كنجاح. افحص نوع الرد ومعرّف السجل والقيم قبل تحديث العرض.',runtime:'Node.js 24 · HTTP loopback'},
    {anchor:'integration-response-body-proof',observation:'وصل 200 لكن قراءة جسم الرد لم تكتمل',decision:'افصل استلام الترويسات عن قراءة الجسم وتحليل JSON. لا تعرض صفرًا أو قائمة فارغة بدل نتيجة لم تصل.',runtime:'Node.js 24 · HTTP loopback'},
    {anchor:'api-read-revalidation-proof',observation:'رد 304 بلا جسم',decision:'استخدم التمثيل السابق فقط إذا كان مطابقًا للطلب ومتوفّرًا ضمن سياقه. إن بقيت العلامة وحدها، لا تعرض قائمة فارغة؛ اطلب قراءة جديدة دون الشرط وفق العقد.',runtime:'Node.js 22+ · HTTP loopback'},
    {anchor:'api-rate-retry-proof',observation:'رد 429 على طلب القراءة',decision:'راجع المهلة وعدد المحاولات والتأخير الموثق. لا تعاود القراءة بلا حد أو تفترض أن الترويسة الغائبة تعني صفرًا، ولا تطبق سياسة القراءة على الكتابة تلقائيًا.',runtime:'Node.js 22+ · HTTP loopback'},
    {anchor:'integration-parallel-read-proof',observation:'فشلت مجموعة قراءة لكن بعضها ما زال معلّقًا',decision:'رفض المجموعة لا يلغي القراءات الأخرى. افحص نتيجة كل قراءة ومصدرها، واعرض النجاح الجزئي فقط إذا أجاز العقد استقلال العرض؛ لا تسم الفشل empty.',runtime:'Node.js 22+ · memory'},
  ]},
  {title:'الحفظ والنتيجة غير المؤكدة',items:[
    {anchor:'api-accepted-job-proof',observation:'رد 202 لقبول المعالجة دون تأكيد اكتمالها',decision:'احتفظ بمعرّف العملية، وافصل القبول عن حالة المعالجة المقروءة. إذا لم تتأكد من الحالة لا تعتبرها فشلًا ولا تعاود الكتابة؛ الجاهزية لا تثبت بايتات الملف.',runtime:'Node.js 22+ · HTTP loopback'},
    {anchor:'integration-conditional-write-proof',observation:'العقد يشترط نسخة السجل؛ وصل 412 أو 428',decision:'حافظ على المسودة، اقرأ السجل الحالي وراجع التعارض. بعد قرار مقصود أرسل الشرط الجديد وفق العقد؛ لا تستبدل تعديلًا أحدث تلقائيًا.',runtime:'Node.js 22+ · HTTP loopback'},
    {anchor:'api-abort-write-proof',observation:'ألغيت انتظار الحفظ أو انقطع الرد',decision:'النتيجة غير مؤكدة، لا فشل مؤكد. بعد عودة الاتصال والصلاحية، تحقّق بقراءة مأذونة مرتبطة بالعملية؛ لا ترسل كتابة ثانية عشوائيًا.',runtime:'Node.js 22+ · HTTP loopback'},
    {anchor:'api-replay-key-proof',observation:'العقد يدعم مفتاحًا لمنع تكرار نفس العملية',decision:'إذا أجاز العقد إعادة المحاولة، حافظ على الهوية والنطاق والمفتاح والحمولة المطابقة ضمن صلاحيته. المفتاح وحده لا يعطي إذنًا ولا يضمن عدم التكرار.',runtime:'Node.js 22+ · HTTP loopback'},
  ]},
  {title:'السياق والآثار المنفصلة',items:[
    {anchor:'integration-session-switch-proof',observation:'انتهت جلسة وبدأت أخرى، لكن ردًا قديمًا وصل',decision:'أزل بيانات الجلسة السابقة من العرض، ولا تطبّق نجاحها أو خطأها المتأخر على الجلسة الحالية. افحص دورة الجلسة والطلب الحالي؛ هذا ليس إبطال مصادقة الخادم.',runtime:'Node.js 22+ · memory'},
    {anchor:'integration-notification-status-proof',observation:'قراءة مأذونة تؤكد حفظ الموعد، وحالة الإشعار فاشلة أو غير معلومة',decision:'افصل حالة الحفظ عن قراءة حالة الإشعار المرتبط بالتغيير نفسه. لا تعِد حفظ الموعد لمعالجة الإشعار. لو تعذّرت قراءة الحالة اذكر أنها غير مؤكدة.',runtime:'تمرين تصميم اختبار · لم يُنفّذ'},
  ]},
] as const;

export function renderIntegrationDecisionGuide(){
  return `<section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="${INTEGRATION_DECISION_GUIDE_ID}">
    <h4 id="${INTEGRATION_DECISION_GUIDE_ID}" class="text-lg font-black">شو تعمل بعد وصول الرد أو ضياعه؟</h4>
    <p class="mt-2 text-sm leading-7">ابدأ من المعلومة التي وصلت فعلًا، وحدّد إن كان الطلب قراءة أو كتابة أو تغيّر سياق الجلسة. الخطوات هنا مبنية على العقود التدريبية في الأمثلة، مش قواعد تلقائية لكل API. طابق عقدك أولًا؛ الرابط يفتح الشرح ولا ينفّذ شبكة أو حفظًا أو إعادة إرسال.</p>
    <div class="mt-3 grid min-w-0 gap-3 lg:grid-cols-3">
      ${INTEGRATION_DECISION_GROUPS.map((group,i)=>`<div role="group" aria-labelledby="integration-decision-group-${i+1}" class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
        <p id="integration-decision-group-${i+1}" class="px-1 font-bold">${group.title}</p>
        <ul class="mt-1 divide-y divide-[var(--border-color)]">
          ${group.items.map(item=>`<li class="min-w-0 py-2">
            <a id="${integrationDecisionLinkId(item.anchor)}" href="#${item.anchor}" aria-describedby="${integrationDecisionLinkId(item.anchor)}-detail" class="inline-flex w-full min-h-[44px] min-w-0 scroll-mt-28 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">${item.observation}</a>
            <div id="${integrationDecisionLinkId(item.anchor)}-detail" class="px-1 text-xs leading-6 text-[var(--text-muted)]">
              <p>${item.decision}</p>
              <p class="mt-1"><bdi dir="auto" class="[overflow-wrap:anywhere]">${item.runtime}</bdi></p>
            </div>
          </li>`).join('')}
        </ul>
      </div>`).join('')}
    </div>
    <p class="mt-3 text-sm leading-7"><strong>في التقرير:</strong> افصل ملاحظة الرد عن قرار العرض وعن دليل الكتابة الفعلية. اكتب معرّف العملية والنتيجة من المصدر المأذون دون أسرار، وسجّل ما لم تستطع تأكيده «غير مؤكّد» أو «لم يُنفّذ» حسب الحالة.</p>
  </section>`;
}
export function integrationDecisionReturn(anchor:string){
  return `<a href="#${integrationDecisionLinkId(anchor)}" class="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للحالة نفسها في دليل قرار الربط</a>`;
}
