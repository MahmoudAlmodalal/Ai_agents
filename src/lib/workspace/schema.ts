import { launchCount, readLaunch, type LaunchDraft } from '../launchGuide';

export type Task = { id: string; title: string; status: 'todo' | 'doing' | 'done'; dependsOn: string[] };
export const decisionKeys = ['problem','audience','goal','scope','excluded','requirement','accept','reject',
  'role','benefit','screen','run','storyRef','screenRef','blueprint','stack'] as const;
export const documentKeys = ['PRD','SRS','STORIES','SCREENS','README'] as const;
export type DocumentKey = typeof documentKeys[number];
export type ProjectDocument = { sourceRevision: number; generated: string; edited: string | null };
export interface ProjectV1 {
  schemaVersion: 1;
  id: string;
  title: string;
  kind: 'static' | 'server' | 'undecided';
  revision: number;
  createdAt: string;
  updatedAt: string;
  launch: LaunchDraft;
  decisions: Partial<Record<typeof decisionKeys[number], string>>;
  documents: Partial<Record<DocumentKey, ProjectDocument>>;
  tasks: Task[];
}

export const isRecord = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === 'object' && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype;
const only = (x: unknown, keys: readonly string[]) => isRecord(x) && Object.keys(x).every(k => keys.includes(k));
const validId = (x: unknown): x is string => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(x);
const validTitle = (x: unknown) => typeof x === 'string' && !!x.trim() && Array.from(x).length <= 100;
export const utc = (x: unknown): x is string => typeof x === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{3})?Z$/.test(x) && Number.isFinite(Date.parse(x)) &&
  new Date(x).toISOString() === x.replace(/(\d\d)Z$/, (_, s) => x.includes('.') ? s+'Z' : s+'.000Z');

export function invalidTaskPath(tasks: Task[]): string | null {
  if (!Array.isArray(tasks)) return 'tasks';
  const byId = new Map<string, Task>();
  for (const [i,t] of tasks.entries()) {
    const key = 'tasks.' + i;
    if (!only(t, ['id','title','status','dependsOn']) || !validId(t.id) || byId.has(t.id)) return key+'.id';
    if (!validTitle(t.title)) return key+'.title';
    if (!['todo','doing','done'].includes(t.status)) return key+'.status';
    if (!Array.isArray(t.dependsOn) || new Set(t.dependsOn).size !== t.dependsOn.length) return key+'.dependsOn';
    byId.set(t.id,t);
  }
  // Topological traversal keeps large imports off the call stack.
  const children = new Map<string, string[]>();
  const pending = new Map<string, number>();
  const ready: string[] = [];
  for (const [i,t] of tasks.entries()) {
    pending.set(t.id,t.dependsOn.length);
    if (!t.dependsOn.length) ready.push(t.id);
    for (const parent of t.dependsOn) {
      if (!byId.has(parent) || (t.status !== 'todo' && byId.get(parent).status !== 'done')) return 'tasks.'+i+'.dependsOn';
      if (!children.has(parent)) children.set(parent,[]);
      children.get(parent).push(t.id);
    }
  }
  for (const id of ready) for (const child of children.get(id) ?? []) {
    pending.set(child,pending.get(child)-1);
    if (!pending.get(child)) ready.push(child);
  }
  return ready.length === tasks.length ? null : 'tasks.'+tasks.findIndex(t=>pending.get(t.id)>0)+'.dependsOn';
}

export type Parsed = { ok: true; value: ProjectV1 } | { ok: false; path: string; reason: string };
export function parseProject(input: unknown): Parsed {
  const fail = (path: string, reason = 'بيانات غير صالحة. راجع الحقل ثم أعد المحاولة.'): Parsed => ({ok:false,path,reason});
  if (!isRecord(input) || input.schemaVersion !== 1) return fail('schemaVersion','اختر ملف مشروع من الإصدار الأول.');
  const p = input as unknown as ProjectV1;
  if (!only(p,['schemaVersion','id','title','kind','revision','createdAt','updatedAt','launch','decisions','documents','tasks'])) return fail('$');
  if (!validId(p.id)) return fail('id');
  if (!validTitle(p.title)) return fail('title');
  if (!['static','server','undecided'].includes(p.kind)) return fail('kind');
  if (!Number.isSafeInteger(p.revision) || p.revision < 1) return fail('revision');
  if (!utc(p.createdAt)) return fail('createdAt');
  if (!utc(p.updatedAt) || Date.parse(p.updatedAt)<Date.parse(p.createdAt)) return fail('updatedAt');
  if (!only(p.launch,['idea','hosting','note','results','url'])) return fail('launch');
  const {results} = p.launch;
  if (!Array.isArray(results) || results.length>launchCount) return fail('launch.results');
  for (const [i,r] of results.entries()) if (typeof r !== 'string' || !r.trim()) return fail('launch.results.'+i);
  if (['idea','hosting','note','url'].some(k=>typeof p.launch[k] !== 'string')) return fail('launch');
  const launch = readLaunch(JSON.stringify(p.launch));
  if (!launch) return fail(results.length === launchCount ? 'launch.url' : 'launch');
  if (!only(p.decisions,decisionKeys)) return fail('decisions');
  for (const [k,v] of Object.entries(p.decisions)) if (typeof v !== 'string' || v.length>2000) return fail('decisions.'+k);
  if (!only(p.documents,documentKeys)) return fail('documents');
  for (const [k,d] of Object.entries(p.documents)) {
    if (!only(d,['sourceRevision','generated','edited']) || !Number.isSafeInteger(d.sourceRevision) ||
      d.sourceRevision < 1 || d.sourceRevision > p.revision || typeof d.generated !== 'string' ||
      !(d.edited === null || typeof d.edited === 'string')) return fail('documents.'+k);
  }
  const path = invalidTaskPath(p.tasks);
  if (path) return fail(path, 'تحقّق من أسماء المهام ومراجعها وأزل أي اعتماد دائري.');
  return {ok:true,value:{...p,launch}};
}
