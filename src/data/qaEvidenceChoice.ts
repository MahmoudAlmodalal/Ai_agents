// Native, question-led choices for Topic 49. These select a lesson example,
// not a verification result, additional downloadable file, or new QA task.
export const QA_EVIDENCE_CHOICE_ID='qa-evidence-choice';
export const qaEvidenceChoiceLinkId=(anchor:string)=>'qa-evidence-choice-link-'+anchor;
export const QA_EVIDENCE_CHOICES=[
  {title:'المتطلب ونتيجة الفحص',items:[
    {anchor:'qa-filtered-test-evidence',question:'نجحت المجموعة؛ هل شغّلت حالة الرفض المطلوبة؟',runtime:'مثال نصي',scope:'قارن معرّف الحالة بفلتر التشغيل؛ لا نتيجة تنفيذ فعلية.'},
    {anchor:'qa-blank-title-contract-proof',question:'أعدنا إنتاج العيب؛ هل اجتاز شرط القبول؟',runtime:'HTML + JavaScript',scope:'قارن ثلاث مسافات وعنوانًا صالحًا قبل/بعد؛ لا تحقق خادمي أو حفظ حقيقي.'},
    {anchor:'qa-keyboard-issue-example',question:'الزر يعمل باللمس؛ هل فُحص مسار لوحة المفاتيح؟',runtime:'بلاغ نصي افتراضي',scope:'حدّد الخطوات والمعيار وأثر العيب؛ لا فحص جهاز أو تطبيق منشور.'},
  ]},
  {title:'تفاصيل واجهة يمكن قياسها',items:[
    {anchor:'qa-row-action-name-proof',question:'الزران باسم تفاصيل؛ هل نعرف المعدّة المقصودة؟',runtime:'HTML + JavaScript',scope:'قارن الاسم المحسوب ومعرّف الصف؛ لا صلاحيات أو قراءة حقيقية.'},
    {anchor:'qa-focus-after-removal-proof',question:'اختفى الصف المركّز؛ وين صار التركيز؟',runtime:'HTML + JavaScript',scope:'افحص المعرفات المتبقية والوجهة الفعلية للتركيز؛ لا حذف خلفي.'},
    {anchor:'qa-status-description-proof',question:'رسالة الفشل ظاهرة؛ هل هي وصف الزر المحسوب؟',runtime:'HTML + JavaScript',scope:'قارن النص والاسم والوصف قبل الفشل وبعد الاستعادة؛ لا إثبات لنطق قارئ شاشة.'},
  ]},
] as const;

export function renderQaEvidenceChoice(){
  return `<section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="${QA_EVIDENCE_CHOICE_ID}">
    <h4 id="${QA_EVIDENCE_CHOICE_ID}" class="text-lg font-black">اختَر مثال QA حسب الدليل الناقص</h4>
    <p class="mt-2 text-sm leading-7">حدد شرطًا واحدًا من مشروعك والشيء اللي لسه ما بتعرفه. اختَر أقرب مثال من الستة بدل ما تعيد كل الفحوص بلا هدف. الأمثلة النصية للتخطيط وقراءة الأدلة؛ أمثلة HTML للتجربة محليًا بعد نسخ الكود أو تنزيل الملف المتاح. الروابط هنا تفتح الشرح فقط؛ لا تشغيل أو تنزيل تلقائي ولا تسجيل نتيجة.</p>
    <div class="mt-3 grid min-w-0 gap-3 lg:grid-cols-2">
      ${QA_EVIDENCE_CHOICES.map((group,i)=>`<div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3" role="group" aria-labelledby="qa-evidence-choice-group-${i+1}">
        <p id="qa-evidence-choice-group-${i+1}" class="px-1 font-bold">${group.title}</p>
        <ul class="mt-1 divide-y divide-[var(--border-color)]">
          ${group.items.map(item=>`<li class="min-w-0 py-1">
            <a id="${qaEvidenceChoiceLinkId(item.anchor)}" href="#${item.anchor}" aria-describedby="${qaEvidenceChoiceLinkId(item.anchor)}-scope" class="inline-flex w-full min-h-[44px] min-w-0 scroll-mt-28 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">${item.question}</a>
            <p id="${qaEvidenceChoiceLinkId(item.anchor)}-scope" class="px-1 pb-1 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="auto" class="block [overflow-wrap:anywhere]">${item.runtime}</bdi>${item.scope}</p>
          </li>`).join('')}
        </ul>
      </div>`).join('')}
    </div>
    <p class="mt-3 text-sm leading-7">إذا كان شرطك عن صلاحيات أو API أو حفظ دائم، لا تستبدله بمثال DOM. اختر مسار التكامل في مشروعك على بيئة اختبار مناسبة، أو سجّل «لم يُنفّذ» مع السبب. في <bdi dir="ltr"><code>docs/FINAL_QA_REPORT.md</code></bdi> افصل شرط القبول والبيئة والنتيجة المرصودة عن حدود العينة، وأعد الفحص بعد الإصلاح.</p>
  </section>`;
}
export function qaEvidenceChoiceReturn(anchor:string){
  return `<a href="#${qaEvidenceChoiceLinkId(anchor)}" class="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لسؤال هذا المثال في دليل QA</a>`;
}
