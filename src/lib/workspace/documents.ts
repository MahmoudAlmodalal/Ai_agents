import type { DocumentKey, ProjectV1 } from './schema';

export const requirementFields = {
  problem: 'المشكلة', audience: 'الجمهور', goal: 'الهدف', scope: 'النطاق', excluded: 'المستبعد',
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

export const generators = { PRD: generatePRD, SRS: generateSRS };

export function documentWarnings(project: ProjectV1, key: DocumentKey): string[] {
  const doc = project.documents[key];
  if (doc && Object.hasOwn(generators, key) && doc.generated !== generators[key](project)) {
    return ['تغيّرت مدخلات الوثيقة. راجع المسودة قبل التنزيل أو أعد توليدها.'];
  }
  return [];
}
