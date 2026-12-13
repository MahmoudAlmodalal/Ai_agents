// Authored local practice; never reads or writes learner records.
export const archivePracticeSheet = {
  path: 'first-five-minutes.html',
  title: 'جرّب المسار في ٥ دقايق',
  topicSlug: 'integrated-project-qa',
  topicAnchor: 'qa-filtered-test-evidence',
  draftId: 'starter-test-results',
} as const;

export function renderArchivePracticeSheet(draftReaderPath: string): string {
  const { title, topicSlug, topicAnchor, draftId } = archivePracticeSheet;
  const answerLabel = 'اكشف مثالًا للجواب بعد المحاولة';
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { font: 1rem/1.65 system-ui, sans-serif; margin: 0; padding: 1rem; }
  main { margin: auto; max-width: 42rem; overflow-wrap: anywhere; }
  h1 { line-height: 1.2; margin-block: .4em; }
  h2 { font-size: 1.1em; margin: 0; }
  p { margin-block: .45em; }
  section, details { padding: .7em .85em; margin-block: .7em; border: 1px solid GrayText; border-radius: .6em; }
  dl { margin: .5em 0 0; }
  dt { font-weight: 700; }
  dd { margin: 0 0 .5em; min-block-size: 1.15em; border-block-end: 1px solid GrayText; }
  a, summary { display: inline-flex; align-items: center; min-block-size: 44px; }
  summary { display: list-item; cursor: pointer; font-weight: 700; padding-block: .55em; }
  :focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
  .print-only { display: none; }
  @page { size: A4; margin: 16mm; }
  @media print {
    :root { color-scheme: light; }
    body { color: #000; background: #fff; padding: 0; font-size: 11pt; }
    main { max-width: none; }
    .screen-only { display: none; }
    .print-only { display: block; break-inside: avoid; margin-block-start: 1em; }
    section { border-color: #555; break-inside: avoid; }
    dd { min-block-size: 1.65em; border-color: #555; }
  }
</style>
</head>
<body><main>
<nav aria-label="فهرس الحزمة" class="screen-only"><a href="index.html">ارجع لفهرس مواد المسار</a></nav>
<header><p>ورقة بداية اختيارية · BorrowHub التعليمي</p><h1>${title}</h1>
<p>اكتب بقلم على الورقة أو في ملاحظاتك. الصفحة ما بتحفظ ولا ترسل إجاباتك.</p></header>
<section aria-labelledby="scenario">
<h2 id="scenario">١. اقرأ النتيجة</h2>
<p>نجح ١٢ اختبارًا لمكوّنات الواجهة. الحالة <bdi dir="ltr">QA-07</bdi> تطلب رفض طلب استعارة من مستخدم غير مسجّل الدخول. أمر الفحص اختار اختبارات المكوّنات فقط، و<bdi dir="ltr">QA-07</bdi> غير موجودة في قائمة ما اشتغل.</p>
<p>هل تكتب أمام <bdi dir="ltr">QA-07</bdi> ‏<bdi dir="ltr">Passed</bdi>، <bdi dir="ltr">Failed</bdi>، أم <bdi dir="ltr">Not Run</bdi>؟ ليش؟</p>
<p class="screen-only"><a href="course/topics/${topicSlug}/lesson.html#${topicAnchor}">افتح المثال في الدرس المرفق</a></p>
</section>
<section aria-labelledby="evidence">
<h2 id="evidence">٢. اكتب سطر دليل</h2>
<dl>
<dt>الحالة والنتيجة:</dt><dd><span aria-hidden="true">&nbsp;</span></dd>
<dt>الدليل أو سبب عدم التشغيل:</dt><dd><span aria-hidden="true">&nbsp;</span></dd>
<dt>الفحص المطلوب بعد هذا التشغيل:</dt><dd><span aria-hidden="true">&nbsp;</span></dd>
</dl>
<p class="screen-only"><a href="${draftReaderPath}#${draftId}">افتح مسودة نتائج الاختبارات من الحزمة</a></p>
</section>
<section aria-labelledby="reflection">
<h2 id="reflection">٣. خذ معك فكرة وخطوة</h2>
<dl>
<dt>شغلة واحدة تعلّمتها أو غيّرت رأيك فيها:</dt><dd><span aria-hidden="true">&nbsp;</span></dd>
<dt>قدّيش حاسس حالك جاهز تبدأ؟ من ٠ إلى ١٠٠، وشو أقرب خطوة؟</dt><dd><span aria-hidden="true">&nbsp;</span></dd>
</dl>
<p>هاي الدرجة إلك، مش علامة ولا دليل على نجاح الاختبار.</p>
</section>
<details class="screen-only">
<summary>${answerLabel}</summary>
<p><bdi dir="ltr">QA-07: Not Run</bdi>. الفلتر شغّل اختبارات المكوّنات فقط. الخطوة الجاية: شغّل حالة طلب الإعارة بدون جلسة بالمتصفح وسجّل النتيجة الفعلية. نجاح الـ١٢ يظل صحيح ضمن اللي اشتغل، وما بيحسم نتيجة <bdi dir="ltr">QA-07</bdi>.</p>
</details>
<footer class="print-only">
<p><strong>للمراجعة بعد الحل:</strong> من حزمة مواد المسار افتح <bdi dir="ltr">index.html</bdi>. اختَر «${title}»، ثم «${answerLabel}».</p>
</footer>
</main></body></html>
`;
}
