import { addSupplementalTrainingLogs, supplementalTrainingLogSections } from './supplementalTrainingLog';
// Full-reader HTML generation is separate from the client-side reading-place
// module. The local-lab catalog is needed here, not by the browser's storage UI.
import { supplementalExampleSources, supplementalExampleSetup, supplementalExampleLinkId, supplementalExampleIndexId } from '@/src/data/supplementalExampleSources';
import { exampleNeighborNavigation } from './exampleNeighborNavigation';
import { trainingFileEntryId } from './trainingFileIndex';
import { supplementalExampleSourcePath } from '@/src/data/supplementalExampleSources';
import { QUANTITY_LAB_EVIDENCE } from '@/src/data/quantityLabEvidence';
import { renderQuantityEvidence } from './quantityEvidenceMarkup';
import { LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_BEFORE_RUN_GUIDE, LOCAL_LAB_AFTER_RUN_GUIDE, localLabDirectoryLinkId } from '@/src/data/localLabs';
import { authoredHeadingSections, focusReaderHeadings, supplementaryExampleEvidenceIds, type ReaderSection } from '@/src/lib/readerPlace';
import { READER_ANCHORS, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';
import { standaloneBrowserLab } from '@/src/data/standaloneBrowserLabs';
import { standaloneComposeLab, COMPOSE_LAB_SETUP } from '@/src/data/standaloneComposeLab';
import { buildLabSourcePack, buildLabSourcePackDataUrl } from '@/src/data/buildLabSourcePacks';
import { standaloneFrameworkLab, standaloneFrameworkLabSetup } from '@/src/data/standaloneFrameworkLabs';
import { standaloneBashLab, standaloneBashLabSetup } from '@/src/data/standaloneBashLabs';
import { standaloneNodeLab, standaloneNodeLabSetup } from '@/src/data/standaloneNodeLabs';
import { standalonePythonLab, standalonePythonLabSetup } from '@/src/data/standalonePythonLabs';
import { labEvidenceRoundFor } from '@/src/data/labEvidenceActivity';
import { AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, AGENT_TASK_REVIEW_ID, agentTaskReviewStepFor } from '@/src/data/agentTaskReview';

/** Wire authored headings and opt-in return slots to the full reader index before hydration. */
export function withReaderHeadingTargets(html: string, sections: readonly ReaderSection[], topicSlug?: string, includeRubricLink = false) {
  const targets = new Set(sections.map(([id]) => id));
  if (targets.size === 0) return html;
  let headings = focusReaderHeadings(html, sections);
  const python = standalonePythonLab(topicSlug, html);
  const node = standaloneNodeLab(topicSlug, html);
  const bash = standaloneBashLab(topicSlug, html);
  const framework = standaloneFrameworkLab(topicSlug, html);
  const compose = standaloneComposeLab(topicSlug, html);
  const file = standaloneBrowserLab(topicSlug, html) ?? python ?? node ?? bash ?? framework ?? compose;
  if (file && targets.has(file.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + file.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const instructions = python
      ? 'ملف Python تدريبي مستقل مطابق للكود أدناه. التنزيل لا يشغّله؛ اقرأ الكود واحفظه في مجلد تدريب منفصل، ثم نفّذ أمر التشغيل المكتوب في الشرح بنفسك (لا تستخدم مجلد مشروعك). ' + standalonePythonLabSetup(python.slug)
      : node ? 'ملف Node.js تدريبي مستقل مطابق للكود أدناه. التنزيل لا يشغّله؛ اقرأ الكود واحفظه في مجلد تدريب منفصل، ثم نفّذ أمر التشغيل المكتوب في الشرح بنفسك. ' + standaloneNodeLabSetup(node.setup)
      : bash ? 'ملف Bash تدريبي مستقل مطابق للكود أدناه. التنزيل لا يشغّله؛ اقرأ الكود كاملًا وشغّله يدويًا من مجلد تدريب منفصل بالطريقة الموجودة في الشرح. ' + standaloneBashLabSetup(bash.setup)
      : framework ? 'ملف Python تدريبي مستقل مطابق للكود أدناه، يحتاج تجهيز الاعتماديات. التنزيل لا يشغّله؛ اقرأ الكود كاملًا وشغّله يدويًا من بيئة تدريب منفصلة دون خيار -O. ' + standaloneFrameworkLabSetup(framework.setup)
      : compose ? 'ملف تدريبي لإعداد Compose مطابق للكود أدناه. التنزيل لا يشغّله؛ اقرأ الكود وشغّله يدويًا في مجلد تدريب منفصل. ' + COMPOSE_LAB_SETUP
      : 'ملف تدريب HTML مستقل مطابق للكود أدناه. التنزيل لا يشغّله؛ افتحه يدويًا في المتصفح بعد قراءة التعليمات، ولا تستبدل ملفات مشروعك به.';
    const download = '<div class="no-print my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">' +
      '<p class="text-sm leading-7 text-[var(--text-muted)]">' + instructions + '</p>' +
      '<a class="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" href="' +
      file.dataUrl + '" download="' + file.filename + '" aria-label="تنزيل ملف المختبر: ' + file.filename + '">نزّل ملف التدريب <bdi dir="ltr">' +
      file.filename + '</bdi></a></div>';
    headings = headings.replace(heading, (_, original: string) => original + download);
  }
  for (const example of supplementalExampleSources(topicSlug, html)) {
    if (!targets.has(example.anchor)) continue;
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + example.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const action = 'inline-flex min-h-[44px] max-w-full items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
    const download = '<aside class="no-print my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3" aria-label="مصدر المثال الإضافي">' +
      '<p class="text-sm leading-7">ملف مثال إضافي مطابق للكود أدناه، مش مختبر الموضوع الأساسي ولا اختبارًا منجَزًا في مشروعك. ' + supplementalExampleSetup(example.runtime) + ' التنزيل لا يشغّل الكود.</p>' +
      '<a id="' + supplementalExampleLinkId(example.filename) + '" class="' + action + ' scroll-mt-28" href="' + example.dataUrl + '" download="' + example.filename + '" aria-label="تنزيل مصدر المثال الإضافي: ' + example.filename + '">نزّل المصدر <bdi dir="ltr">' + example.filename + '</bdi></a>' +
      '<a class="' + action + '" href="#' + supplementalExampleIndexId(example.filename) + '" aria-label="ارجع لاختصار المصدر الإضافي: ' + example.filename + '">ارجع لاختصار المصدر الإضافي</a>' +
      '<a class="' + action + '" href="/learn/training-files#' + trainingFileEntryId(supplementalExampleSourcePath(example)) + '" aria-label="ارجع لمدخل المصدر الإضافي في الفهرس: ' + example.filename + '">ارجع لمدخل المصدر الإضافي في الفهرس</a></aside>';
    headings = headings.replace(heading, (_, original: string) => original + download);
  }
  const pack = buildLabSourcePack(topicSlug, html);
  if (pack && targets.has(pack.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + pack.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<div class="no-print my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">' +
      '<p class="text-sm leading-7 text-[var(--text-muted)]">حزمة المصادر تضم ' + pack.sources.length + ' من ملفات JSX وتعليمات فقط. ليست مشروع Next.js جاهزًا للتشغيل؛ تحتاج مشروع تدريب جديدًا وRoot Layout واعتماديات مثبتة. لا تستبدل ملفات مشروعك.</p>' +
      '<a class="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" href="' +
      buildLabSourcePackDataUrl(pack) + '" download="' + pack.filename + '" aria-label="تنزيل حزمة مصادر المختبر: ' + pack.filename + '">نزّل حزمة المصادر <bdi dir="ltr">' + pack.filename + '</bdi></a></div>';
    headings = headings.replace(heading, (_, original: string) => original + link);
  }
  // Insert after the actual authored heading, before any source link, so students
  // can record a prediction before seeing or running the code. Old saved HTML is unchanged.
  const lessonLab = LOCAL_LABS.find(item => item.slug === topicSlug && targets.has(item.anchor));
  const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (lessonLab) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + lessonLab.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const guide = '<aside class="no-print my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7" aria-label="جهّز سجل التدريب قبل التشغيل">' +
      '<p class="font-bold text-[var(--text-main)]">قبل التشغيل: حضّر توقعك</p>' +
      '<p class="text-[var(--text-muted)]">' + LOCAL_LAB_BEFORE_RUN_GUIDE + '</p>' +
      '<p><strong>شو تقيس:</strong> ' + escapeText(lessonLab.evidence) + '</p>' +
      '<p class="text-[var(--text-muted)]"><strong>حدود التدريب:</strong> ' + escapeText(lessonLab.limit) + '</p>' +
      '<a class="inline-flex min-h-[44px] max-w-full items-center rounded-md px-2 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" href="data:text/plain;charset=utf-8,' +
      encodeURIComponent(LOCAL_LAB_LOG) + '" download="' + LOCAL_LAB_LOG_FILENAME + '">نزّل سجل المختبر قبل التشغيل</a></aside>';
    headings = headings.replace(heading, (_, original: string) => original + guide);
  }
  const catalogLab = LOCAL_LABS.find(item => item.slug === topicSlug);
  const trainingLogs = addSupplementalTrainingLogs(headings, catalogLab
    ? supplementalTrainingLogSections(html, sections, catalogLab.anchor) : [], 'reader');
  headings = trainingLogs.markup;
  const supplemental = new Set(includeRubricLink ? supplementaryExampleEvidenceIds(html, sections, lessonLab?.anchor) : []);
  const exampleNeighbors = exampleNeighborNavigation(html, sections, 'reader');
  const actualHeadings = new Set(authoredHeadingSections(html).map(([id]) => id));
  // Preview uses the original HTML: comments stay invisible when the index isn't present.
  return headings.replace(/<!-- reader-example-return:([a-z][a-z0-9_-]*) -->/g, (slot, id: string) => {
    if (!targets.has(id)) return slot;
    const action = 'inline-flex min-h-[44px] items-center rounded-md px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
    // Keep the short visible label (and existing keyboard target), but give
    // the focused link context from the actual unique authored heading.
    const description = actualHeadings.has(id) ? ' aria-describedby="' + id + '"' : '';
    const returnLink = '<a' + description + ' href="#' + readerExampleIndexEntryId(id) +
      '" class="' + action + '">ارجع لنفس المثال في فهرس الدرس</a>';
    const lab = LOCAL_LABS.find(item => item.slug === topicSlug && item.anchor === id);
    const text = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const witness = lab ? agentTaskReviewStepFor(topicSlug, id) : undefined;
    const agentReviewLinks = witness ? '<div class="mt-2 border-t border-[var(--border-color)] pt-2" role="group" aria-label="مراجعة مهمة وكيل من مشروعك">' +
      '<p id="agent-project-review-scope" class="text-sm leading-7 text-[var(--text-muted)]">سجلّ المختبر فوق خاص بكود التدريب. لمراجعة مهمة وكيل من مشروعك، نزّل قالبًا فارغًا مستقلًا: الإذن، نسخة المصدر، الفرق والفحص والقرار. لا يتضمن إجابات الحالة أو نتائج مفترضة، ولا يمنح إذنًا بالدفع أو النشر.</p>' +
      '<a class="' + action + '" href="data:text/plain;charset=utf-8,' + encodeURIComponent(AGENT_TASK_PROJECT_TEXT) + '" download="' + AGENT_TASK_PROJECT_FILENAME + '" aria-describedby="agent-project-review-scope">نزّل قالب مراجعة مهمة مشروعك الفعلي</a>' +
      '<a class="' + action + '" href="/learn#' + witness.onlineAnchor + '">ارجع للشاهد ' + witness.position + ' في مراجعة المهمة عند الاتصال</a>' +
      '<a class="' + action + '" href="/learn#' + AGENT_TASK_REVIEW_ID + '">راجع الحالة المتكاملة للوكيل عند الاتصال</a></div>' : '';
    const evidenceRound = lab ? labEvidenceRoundFor(topicSlug, id) : undefined;
    const evidenceRoundLink = evidenceRound ? '<div class="mt-2 border-t border-[var(--border-color)] pt-2" role="group" aria-label="جولة مزاد الدليل المرتبطة بالمختبر">' +
      '<p class="text-sm leading-7 text-[var(--text-muted)]">هذه جولة مراجعة لنفس المختبر؛ اقرأ الحالة قبل كشف المفتاح وحدّد ما يثبته الدليل وما لا يثبته. الرابط إلى الموقع يحتاج إنترنت ولا ينقل نتيجة تشغيلك.</p>' +
      '<a class="' + action + '" href="/learn#' + evidenceRound.onlineAnchor + '">ارجع لجولة مزاد الدليل ' + evidenceRound.position + ' عند الاتصال</a></div>' : '';
    const referenceRun = python?.slug === QUANTITY_LAB_EVIDENCE.slug && python.anchor === id
      ? renderQuantityEvidence('reader') : '';
    const rubricLink = includeRubricLink ? '<div class="mt-2 border-t border-[var(--border-color)] pt-2"><p class="text-sm leading-7 text-[var(--text-muted)]">سجلّ المختبر يخصّ هالتجربة فقط. إذا بدك تراجع مخرج مشروعك، استخدم ورقة معايير هذا الدرس واربط دليل مشروعك الفعلي؛ لا تعطي نفسك حكمًا من نجاح المختبر وحده.</p><a class="' + action + '" href="#' + READER_ANCHORS.rubric + '">افتح معايير هذا الدرس وورقة الدليل الفارغة</a></div>' : '';
    const labLinks = lab ? '<div id="' + READER_ANCHORS.labEvidence + '" tabindex="-1" role="group" aria-label="بعد المختبر: سجّل الدليل وراجع المعايير" class="mt-2 scroll-mt-28 rounded-lg border border-[var(--border-color)] p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">' +
      '<p class="text-sm leading-6 text-[var(--text-muted)]">' + LOCAL_LAB_AFTER_RUN_GUIDE + '</p>' +
      '<a class="' + action + '" href="data:text/plain;charset=utf-8,' + encodeURIComponent(LOCAL_LAB_LOG) +
      '" download="' + LOCAL_LAB_LOG_FILENAME + '">نزّل سجل المختبر الفارغ</a>' +
      '<a class="' + action + '" href="/learn#' + localLabDirectoryLinkId(lab.slug) + '">ارجع لنفس المختبر في الفهرس عند الاتصال</a>' +
      '<a class="' + action + '" href="#' + READER_ANCHORS.localLabJump + '">ارجع لاختصار المختبر أعلى الدرس</a>' +
      '<div class="mt-2 border-t border-[var(--border-color)] pt-2"><p class="text-sm font-bold">خطوتك في مشروعك بعد التدريب</p>' +
      '<p class="mt-1 text-sm leading-7">' + text(lab.projectNext) + '</p>' +
      '<p class="mt-1 text-xs leading-6 text-[var(--text-muted)]">مخرج الدرس المرتبط: <bdi dir="auto"><code class="[overflow-wrap:anywhere]">' + text(lab.projectOutput) + '</code></bdi>. هذا مخرج بتجهّزه أنت؛ التجربة بالمختبر ليست دليل إنك نفّذته. إذا الفحص لم يُنفّذ، اكتبها كما هي.</p>' +
      '<a class="' + action + '" href="#' + READER_ANCHORS.outputs + '">شوف مخرجات الدرس المرتبطة بالمختبر</a></div>' + rubricLink + agentReviewLinks + evidenceRoundLink + referenceRun + '</div>' : '';
    const supplementalLink = supplemental.has(id) ? '<div data-supplemental-example-evidence="' + id + '" class="mt-2 rounded-lg border border-[var(--border-color)] p-2">' +
      '<p class="text-sm leading-7 text-[var(--text-muted)]">بعد المثال: جرّب الفكرة على مخرج مشروعك الفعلي. نتيجة التدريب أو قراءة المثال ليست دليل تنفيذ ولا حكم تقييم. سجّل ما شاهدته أو «لم يُنفّذ».</p>' +
      '<a class="' + action + '" href="#' + READER_ANCHORS.rubric + '">افتح معايير مشروعك وورقة الدليل الفارغة</a></div>' : '';
    return '<div class="no-print mt-2">' + returnLink + labLinks + (trainingLogs.returns.get(id) ?? '') + supplementalLink + (exampleNeighbors.get(id) ?? '') + '</div>';
  });
}
