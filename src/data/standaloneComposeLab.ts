import { authoredLabDataUrl, authoredLabFileSource, guardedPythonBody } from './authoredLabFileSource';

export const STANDALONE_COMPOSE_LAB = {
  slug: 'docker-container-workflow', anchor: 'docker-compose-config-proof', filename: 'compose_config_lab.py',
} as const;

export function standaloneComposeLab(slug: string | undefined, html: string) {
  if (slug !== STANDALONE_COMPOSE_LAB.slug) return null;
  const source = authoredLabFileSource(STANDALONE_COMPOSE_LAB, html);
  const body = source && guardedPythonBody(source);
  if (!source || !body?.startsWith('import json\nimport os\n') || !body.includes('"DOCKER_CONFIG": str(docker_config)')) return null;
  return { ...STANDALONE_COMPOSE_LAB, source, dataUrl: authoredLabDataUrl(source) };
}

export function standaloneComposeLabArchivePath(file: Pick<typeof STANDALONE_COMPOSE_LAB, 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}

export const COMPOSE_LAB_SETUP = 'يحتاج Python 3.11+ وأداة Compose الرسمية المثبتة مسبقًا؛ لا تُرفق الأداة. يشغّل config فقط داخل مجلد تدريب مؤقت بإعداد Docker مستقل، ولا يشغّل المحرك أو يبني أو يسحب صورة. يتوقف قبل تجهيز المجلد إذا كانت تأكيدات Python معطلة بخيار -O أو PYTHONOPTIMIZE.';
