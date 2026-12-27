import { authoredLabDataUrl, authoredLabFileSource } from './authoredLabFileSource';

// Single-file training programs that need an isolated Python environment with
// the named framework installed. They are not standalone application projects.
export const STANDALONE_FRAMEWORK_LABS = [
  { slug: 'django-backend', anchor: 'django-choices-constraint-proof', filename: 'django_choices_lab.py', setup: 'django-5.2' },
  { slug: 'fastapi-backend', anchor: 'fastapi-strict-contract-proof', filename: 'fastapi_contract_lab.py', setup: 'fastapi-pydantic-v2' },
  { slug: 'backend-database-deployment', anchor: 'backend-schema-readiness-proof', filename: 'schema_readiness_lab.py', setup: 'fastapi-pydantic-v2' },
] as const;

export function standaloneFrameworkLab(slug: string | undefined, html: string) {
  const entry = STANDALONE_FRAMEWORK_LABS.find(item => item.slug === slug);
  if (!entry) return null;
  const source = authoredLabFileSource(entry, html);
  if (!source || !/^(?:# New standalone file|from fastapi import|import sqlite3)/.test(source)) return null;
  return { ...entry, source, dataUrl: authoredLabDataUrl(source) };
}

export function standaloneFrameworkLabArchivePath(file: Pick<typeof STANDALONE_FRAMEWORK_LABS[number], 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}

export function standaloneFrameworkLabSetup(setup: typeof STANDALONE_FRAMEWORK_LABS[number]['setup']) {
  return setup === 'django-5.2'
    ? 'يحتاج بيئة Python تدريبية منفصلة مثبت فيها Django 5.2؛ لا تُرفق الحزمة نفسها. يستخدم SQLite بالذاكرة، وليس إعدادات مشروعك.'
    : 'يحتاج بيئة Python تدريبية منفصلة مثبت فيها FastAPI متوافق مع Pydantic v2 وhttpx؛ لا تُرفق الحزم نفسها. يستخدم TestClient داخل العملية دون خادم شبكة.';
}
