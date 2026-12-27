import type { DocumentKey, ProjectV1 } from './schema';

export const requirementFields = {
  problem: 'المشكلة', audience: 'الجمهور', goal: 'الهدف', scope: 'النطاق', excluded: 'المستبعد',
  role: 'دور المستخدم', benefit: 'الفائدة', screen: 'اسم الشاشة',
  requirement: 'المتطلب', accept: 'شرط القبول', reject: 'حالة الرفض',
};

const missing = 'غير محدد';

// Quote multiline inputs as text, never as raw HTML, headings or embedded images.
function section(name: string, value?: string) {
  const text = value?.trim() || missing;
  return '## ' + name + '\n\n' + text.replace(/[\\`*_<>[\]#]/g, '\\$&')
    .split(/\r\n?|\n/).map(line => '> ' + line).join('\n');
}

function documentText(project: ProjectV1, title: string, ...sections: string[]) {
  return ['# ' + title, section('المشروع', project.title), section('الفكرة', project.launch.idea), ...sections].join('\n\n') + '\n';
}

export function generatePRD(p: ProjectV1) {
  const d = p.decisions;
  return documentText(p, 'متطلبات المنتج', section('المشكلة', d.problem), section('الجمهور', d.audience),
    section('الهدف', d.goal), section('النطاق', d.scope), section('المستبعد', d.excluded));
}

export function generateSRS(p: ProjectV1) {
  const d = p.decisions;
  return documentText(p, 'المواصفات البرمجية', section('FR-001 · المتطلب', d.requirement),
    section('شرط القبول', d.accept), section('حالة الرفض', d.reject));
}

export const runChoices = ['npm run dev', 'npm start', 'python -m http.server 8000 --bind 127.0.0.1'];

function generateStories(p: ProjectV1) {
  const d = p.decisions;
  return documentText(p, 'قصص المستخدم', '## US-001 · FR-001 · UI-001',
    section('الدور', d.role), section('الهدف', d.goal), section('الفائدة', d.benefit),
    section('شرط القبول', d.accept), section('حالة الرفض', d.reject));
}

function generateScreens(p: ProjectV1) {
  const d = p.decisions;
  return documentText(p, 'جرد الشاشات', section('UI-001 · US-001 · FR-001', d.screen),
    section('الفراغ', 'اشرح أول إجراء متاح عندما لا توجد بيانات.'),
    section('التحميل عند انتظار البيانات', 'أظهر حالة الانتظار وامنع تكرار الطلب.'),
    section('الخطأ', d.reject), section('النجاح', d.accept));
}

function generateReadme(p: ProjectV1) {
  // Do not insert arbitrary commands, private notes, project URLs or environment variables.
  const command = p.decisions.run;
  return ['# دليل تشغيل المشروع', '## أمر التشغيل من مجلد المشروع',
    runChoices.includes(command) ? '```sh\n' + command + '\n```' : missing,
    '## فحص يدوي', 'جرّب إجراءً صحيحًا ثم حالة رفض من الشاشة UI-001. قارن النتيجة بشرط القبول في FR-001.',
    'دوّن ما شاهدته بنفسك قبل مشاركة النسخة.'].join('\n\n') + '\n';
}

export const generators = {
  PRD: generatePRD, SRS: generateSRS, STORIES: generateStories, SCREENS: generateScreens, README: generateReadme,
};

function preview(p: ProjectV1, key: DocumentKey) {
  const doc = p.documents[key];
  return doc?.edited ?? doc?.generated ?? generators[key](p);
}

export function documentWarnings(project: ProjectV1, key: DocumentKey): string[] {
  const doc = project.documents[key];
  const warnings: string[] = [];
  if (doc && doc.generated !== generators[key](project)) {
    warnings.push('تغيّرت مدخلات الوثيقة. راجع المسودة قبل التنزيل أو أعد توليدها.');
  }
  if (key === 'SRS' || key === 'PRD') return warnings;
  const text = preview(project, key);
  if (!project.decisions.requirement?.trim() || !/^## FR-001\b/m.test(preview(project, 'SRS')) ||
      !/\bFR-001\b/.test(text) || /\bFR-(?!001\b)\d+/.test(text)) {
    warnings.push('مرجع المتطلب معطّل. أكمل المتطلب وراجع FR-001 في المواصفات والوثيقة.');
  }
  if (!project.decisions.screen?.trim() || !/^## UI-001\b/m.test(preview(project, 'SCREENS')) ||
      !/\bUI-001\b/.test(text) || /\bUI-(?!001\b)\d+/.test(text)) {
    warnings.push('مرجع الشاشة معطّل. أدخل اسم الشاشة وراجع UI-001 في الجرد والوثيقة.');
  }
  return warnings;
}
