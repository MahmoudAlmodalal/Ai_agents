import { buildPromptFileIndex, type PromptFileMatches } from './promptFileSearch';
import { documentGuidanceDestination, type OutputTopic } from '@/src/data/promptOutputRoutes';

export const PROMPT_DOCUMENT_INDEX_PATH = 'resources/prompt-documents.html';
export const promptDocumentGroupId = (path: string) => 'prompt-document-' + path.replace(/[^A-Za-z0-9-]/g, character => '_' + character.charCodeAt(0).toString(16) + '_');

type PromptRecord = { slug: string; titleAr: string; operation: string; inputFiles: readonly string[]; outputFiles: readonly string[] };
function escape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function archivePromptDocumentInventory(prompts: readonly PromptRecord[]) {
  const index = buildPromptFileIndex(prompts);
  let inputs = 0, outputs = 0;
  for (const entry of index.values()) for (const matches of entry.prompts.values()) {
    inputs += matches.inputs.length;
    outputs += matches.outputs.length;
  }
  return { path: PROMPT_DOCUMENT_INDEX_PATH, documents: index.size, inputReferences: inputs, outputReferences: outputs, scope: 'included-original-prompt-metadata-only' as const };
}

export function renderArchivePromptDocuments(prompts: readonly PromptRecord[], topics: readonly OutputTopic[], includeCourseIndex: boolean) {
  const index = buildPromptFileIndex(prompts);
  const inventory = archivePromptDocumentInventory(prompts);
  const groups = [...index.values()].sort((a,b) => a.path.localeCompare(b.path,'en'));
  const promptBySlug = new Map(prompts.map(prompt => [prompt.slug, prompt]));
  function renderRole(matches: Map<string, PromptFileMatches>, role: 'input'|'output') {
    const rows = [...matches.entries()].flatMap(([slug, value]) => {
      const prompt = promptBySlug.get(slug);
      if (!prompt) return [];
      return (role === 'input' ? value.inputs : value.outputs).map(match => ({prompt,...match}));
    });
    if (!rows.length) return '<p>لا برومبت مرفق يذكر هذا الملف في هذا الدور.</p>';
    return `<ul class="prompt-results">${rows.map(({prompt,label,match}) => `<li>
<a class="action" href="../prompts/original/${encodeURIComponent(prompt.slug)}.txt">${escape(prompt.titleAr)} — افتح النص الأصلي</a>
<p><strong>العملية:</strong> ${escape(prompt.operation)}</p>
<p><strong>النص الأصلي:</strong> <bdi dir="auto">${escape(label)}</bdi></p>
${match === 'named-reference' ? '<p>اسم مرجع، مش مسار مشروع مؤكد.</p>' : match === 'optional-path' ? '<p>عند توفره فقط.</p>' : ''}
</li>`).join('\n')}</ul>`;
  }
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>فهرس وثائق البرومبتات المرفقة</title>
<style>
:root{color-scheme:light dark}body{margin:0;padding:1rem;font:1rem/1.75 system-ui,sans-serif}main{max-width:67rem;margin:auto}
h1{font-size:clamp(1.45rem,5vw,2.2rem);line-height:1.45}h2{font-size:1.15rem}h3{font-size:1rem}
p,h1,h2,h3,li,a,bdi{overflow-wrap:anywhere}
.action{display:inline-flex;box-sizing:border-box;min-width:44px;min-height:44px;max-width:100%;align-items:center;flex-wrap:wrap;padding:.35rem .55rem;border:1px solid GrayText;border-radius:.45rem}
.action:focus-visible,:target{outline:2px solid currentColor;outline-offset:2px}:target{scroll-margin-block-start:.5rem}
section{border:1px solid GrayText;border-radius:.6rem;padding:.75rem;margin-block:1.25rem;min-width:0}
ul{padding:0;list-style:none}.index-grid,.prompt-results{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))}
.index-grid .action{display:flex;flex-direction:column;align-items:stretch;justify-content:center}
.name{display:block;text-align:left;font-family:monospace;font-size:.9rem;max-width:100%;overflow-wrap:anywhere}
.prompt-results li{border:1px solid GrayText;border-radius:.4rem;padding:.5rem;min-width:0}.prompt-results p{margin:.3rem 0;font-size:.875rem}
.notice{border:1px solid GrayText;border-radius:.45rem;padding:.6rem}
</style></head><body><main>
<h1>فهرس وثائق البرومبتات المرفقة</h1>
<p>في هذه الحزمة: <bdi dir="ltr"><strong>${inventory.documents}</strong></bdi> اسم وثيقة · <bdi dir="ltr">${inventory.inputReferences}</bdi> ذكرًا كمدخل · <bdi dir="ltr">${inventory.outputReferences}</bdi> ذكرًا كمخرج.</p>
<p class="notice">استخدم بحث المتصفح (<bdi dir="ltr">Ctrl+F / ⌘+F</bdi> أو «بحث في الصفحة») بالاسم الكامل، أو اختَر الوثيقة من قائمة الأسماء. الفهرس يعتمد بيانات المدخلات والمخرجات الأصلية المرفقة، مش كل ذكر عابر داخل نص البرومبت، ولا يفحص جهازك. أسماء الوثائق هي مخرجات بتجهّزها أنت، مش ملفات مشروع مرفقة. فتح النص الأصلي لا يرسله أو ينفّذ شيئًا. إذا كانت الحزمة جزئية، بتشوف الموجود فيها فقط. لا تعرض هذه الصفحة تخصيصاتك أو سجلاتك.</p>
<a class="action" href="./training-files.html">افتَح فهرس ملفات التدريب المرفقة</a>
${includeCourseIndex ? '<a class="action" href="../index.html">ارجع لفهرس مواد المسار</a>' : '<p>هذا الفهرس متوفر في الحزمة الشخصية أيضًا بدون بيانات المتعلم. فهرس مواد المسار الكامل غير مرفق فيها.</p>'}
<nav aria-label="أسماء وثائق البرومبتات" id="prompt-document-index" tabindex="-1">
${groups.length ? `<ul class="index-grid">${groups.map(entry => {
  const values = [...entry.prompts.values()];
  return `<li><a class="action" href="#${escape(promptDocumentGroupId(entry.path))}"><bdi dir="ltr" class="name">${escape(entry.path)}</bdi><span>${values.filter(value=>value.inputs.length).length} مدخل · ${values.filter(value=>value.outputs.length).length} مخرج</span></a></li>`;
}).join('\n')}</ul>` : '<p>لا أسماء وثائق مطابقة في بيانات البرومبتات المرفقة.</p>'}
</nav>
${groups.map(entry => {
  const id = promptDocumentGroupId(entry.path);
  const destination = documentGuidanceDestination(entry.path, topics, true);
  const context = destination?.status === 'linked'
    ? `<a class="action" href="../course/topics/${encodeURIComponent(destination.slug)}/learning-summary.md">اقرأ شرح الوثيقة من ملخص الموضوع <bdi dir="ltr">${destination.number}</bdi></a>`
    : destination?.status === 'ambiguous'
      ? '<p>اسم مشترك بين أكثر من درس في الفهرس؛ ما حددنا مرجعًا واحدًا.</p>'
      : destination?.status === 'unavailable' ? '<p>مرجع شرح الملف غير مرفق في هذه الحزمة.</p>' : '<p>لا توجد مطابقة مؤكّدة لشرح هذا المسار في الفهرس؛ لا يعني ذلك أن ملف مشروعك غير موجود.</p>';
  return `<section aria-labelledby="${escape(id)}" data-prompt-document="${escape(entry.path)}">
<h2 id="${escape(id)}" tabindex="-1"><bdi dir="ltr" class="name">${escape(entry.path)}</bdi></h2>
${context}
<div data-document-role="output"><h3>برومبتات تسميه مخرجًا</h3>${renderRole(entry.prompts,'output')}</div>
<div data-document-role="input"><h3>برومبتات تذكره مدخلًا</h3>${renderRole(entry.prompts,'input')}</div>
<a class="action" href="#prompt-document-index">ارجع لقائمة أسماء الوثائق</a>
</section>`;
}).join('\n')}
</main></body></html>\n`;
}
