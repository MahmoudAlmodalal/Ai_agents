import { designIndex, launchCount, NOTE_LIMIT, PROJECT_LIMIT, readLaunch, type LaunchDraft } from '../launchGuide';

export interface ProjectDecision {
  id: string;
  choice: string;
  reason: string;
}

export interface ProjectDocument {
  id: string;
  generated: string;
  edited: string | null;
  sourceRevision: number;
}

export interface ProjectTask {
  id: string;
  title: string;
  status: 'todo' | 'doing' | 'done';
  dependsOn: string[];
}

export interface ProjectV1 {
  schemaVersion: 1;
  id: string;
  title: string;
  kind: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
  launch: LaunchDraft;
  decisions: ProjectDecision[];
  documents: ProjectDocument[];
  tasks: ProjectTask[];
}

type Invalid = { ok: false; path: string; reason: string };
export type ProjectParseResult = { ok: true; project: ProjectV1 } | Invalid;

function invalid(path: string, reason = 'راجع قيمة الحقل ونوعه.'): Invalid {
  return { ok: false, path, reason };
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function unexpected(data: Record<string, unknown>, fields: string[], prefix = '') {
  const key = Object.keys(data).find(name => !fields.includes(name));
  return key === undefined ? null : invalid(prefix + key, 'حقل غير معرّف في هذا الإصدار.');
}

function label(value: unknown, limit: number): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= limit;
}

function id(value: unknown): value is string {
  return label(value, 128) && value === value.trim();
}

function revision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function utc(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === (value.length === 20 ? value.slice(0, -1) + '.000Z' : value);
}

function parseDraft(value: unknown): LaunchDraft | Invalid {
  if (!record(value)) return invalid('launch');
  const extra = unexpected(value, ['idea', 'hosting', 'note', 'results', 'url'], 'launch.');
  if (extra) return extra;
  const { idea, hosting, note, url, results } = value;
  if (!Array.isArray(results) || results.length > launchCount) return invalid('launch.results');
  for (let i = 0; i < results.length; i++) {
    if (!label(results[i], NOTE_LIMIT)) return invalid('launch.results[' + i + ']', 'اكتب نتيجة لكل خطوة بالترتيب.');
  }
  if (typeof idea !== 'string' || idea.length > PROJECT_LIMIT || (results.length && !idea.trim())) return invalid('launch.idea');
  if (typeof note !== 'string' || note.length > NOTE_LIMIT) return invalid('launch.note');
  if (typeof url !== 'string' || url.length > 500) return invalid('launch.url');
  if (hosting !== 'server' && hosting !== 'static' && !(hosting === 'undecided' && results.length <= designIndex)) {
    return invalid('launch.hosting', 'حدّد مسار الاستضافة قبل تجاوز خطوة التصميم.');
  }
  // The workshop owns the final URL policy and the canonical draft representation.
  return readLaunch(JSON.stringify({ idea, hosting, note, url, results })) ??
    invalid('launch.url', 'راجع صيغة رابط النشر في الخطوة الأخيرة.');
}

// Remove tasks with no outstanding dependencies first. Iterative for large imports.
function taskGraph(tasks: ProjectTask[]): Invalid | null {
  const positions = new Map(tasks.map((task, i) => [task.id, i] as const));
  const followers = tasks.map(() => [] as number[]);
  const outstanding = tasks.map(task => task.dependsOn.length);
  const queue: number[] = [];
  for (const [i, task] of tasks.entries()) {
    if (!outstanding[i]) queue.push(i);
    const seen = new Set<string>();
    for (const [j, dep] of task.dependsOn.entries()) {
      const index = positions.get(dep);
      if (index === undefined || seen.has(dep) || index === i) {
        return invalid('tasks[' + i + '].dependsOn[' + j + ']', 'اختر مهمة أخرى موجودة مرة واحدة.');
      }
      seen.add(dep);
      followers[index].push(i);
    }
  }
  for (let head = 0; head < queue.length; head++) {
    for (const i of followers[queue[head]]) if (--outstanding[i] === 0) queue.push(i);
  }
  const blocked = outstanding.findIndex(n => n > 0);
  return blocked < 0 ? null : invalid('tasks[' + blocked + '].dependsOn', 'راجع الحلقة في اعتماديات المهام.');
}

// Parse one decoded JSON object. Import envelopes, upgrades and new IDs belong to callers.
export function parseProject(value: unknown): ProjectParseResult {
  if (!record(value)) return invalid('$', 'اختر سجلّ مشروع واحد.');
  if (value.schemaVersion !== 1) return invalid('schemaVersion', 'إصدار المشروع غير مدعوم. احتفظ بالنسخة الأصلية.');
  const extra = unexpected(value, ['schemaVersion', 'id', 'title', 'kind', 'revision', 'createdAt', 'updatedAt', 'launch', 'decisions', 'documents', 'tasks']);
  if (extra) return extra;
  if (!id(value.id)) return invalid('id');
  if (!label(value.title, 100)) return invalid('title', 'اكتب عنوانًا من 1 إلى 100 محرف.');
  if (!label(value.kind, 100)) return invalid('kind');
  if (!revision(value.revision)) return invalid('revision');
  if (!utc(value.createdAt)) return invalid('createdAt');
  if (!utc(value.updatedAt) || Date.parse(value.updatedAt) < Date.parse(value.createdAt)) return invalid('updatedAt');
  const launch = parseDraft(value.launch);
  if ('ok' in launch) return launch;

  const decisions: ProjectDecision[] = [];
  const documents: ProjectDocument[] = [];
  const tasks: ProjectTask[] = [];
  for (const collection of ['decisions', 'documents', 'tasks'] as const) {
    const rows = value[collection];
    if (!Array.isArray(rows)) return invalid(collection);
    const ids = new Set<string>();
    for (let i = 0; i < rows.length; i++) {
      const row: unknown = rows[i];
      const path = collection + '[' + i + ']';
      if (!record(row)) return invalid(path);
      if (!id(row.id) || ids.has(row.id)) return invalid(path + '.id', 'يجب أن يكون المعرّف موجودًا وفريدًا.');
      ids.add(row.id);
      if (collection === 'tasks') {
        const extra = unexpected(row, ['id', 'title', 'status', 'dependsOn'], path + '.');
        if (extra) return extra;
        if (!label(row.title, 320)) return invalid(path + '.title');
        if (row.status !== 'todo' && row.status !== 'doing' && row.status !== 'done') return invalid(path + '.status');
        if (!Array.isArray(row.dependsOn)) return invalid(path + '.dependsOn');
        tasks.push({ id: row.id, title: row.title, status: row.status, dependsOn: [...row.dependsOn] });
      } else if (collection === 'decisions') {
        const extra = unexpected(row, ['id', 'choice', 'reason'], path + '.');
        if (extra) return extra;
        if (!label(row.choice, 320)) return invalid(path + '.choice');
        if (!label(row.reason, 2000)) return invalid(path + '.reason');
        decisions.push({ id: row.id, choice: row.choice, reason: row.reason });
      } else {
        const extra = unexpected(row, ['id', 'generated', 'edited', 'sourceRevision'], path + '.');
        if (extra) return extra;
        if (typeof row.generated !== 'string') return invalid(path + '.generated');
        if (row.edited !== null && typeof row.edited !== 'string') return invalid(path + '.edited');
        if (!revision(row.sourceRevision) || row.sourceRevision > value.revision) return invalid(path + '.sourceRevision');
        documents.push({ id: row.id, generated: row.generated, edited: typeof row.edited === 'string' ? row.edited : null, sourceRevision: row.sourceRevision });
      }
    }
  }
  const graphError = taskGraph(tasks);
  if (graphError) return graphError;
  return { ok: true, project: {
    schemaVersion: 1, id: value.id, title: value.title, kind: value.kind, revision: value.revision,
    createdAt: value.createdAt, updatedAt: value.updatedAt, launch, decisions, documents, tasks,
  } };
}
