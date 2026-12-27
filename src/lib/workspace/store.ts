import { parseProject, type ProjectV1 } from './schema';

export const WORKSPACE_DB = 'ai-agents-workspace';
export const PREFERENCE = 'ai-agents:workspace:enabled';
export type Failure = { status: 'blocked' | 'quota' | 'conflict' | 'invalid' };
export type Result<T> = { status: 'ok'; value: T } | Failure;
export type Workspace = { projects: ProjectV1[]; archived: string[]; active: string | null };
type State = { projects: Map<string, ProjectV1>; meta: Map<string, string> };
type Operation<T> = (state: State) => Result<T>;
type Run = <T>(write: boolean, operation: Operation<T>) => Promise<Result<T>>;
const ok = <T>(value: T): Result<T> => ({ status: 'ok', value });
const conflict: Failure = { status: 'conflict' };
const invalid: Failure = { status: 'invalid' };

function failure(error: unknown): Failure {
  return { status: (error as Error)?.name === 'QuotaExceededError' ? 'quota' : 'blocked' };
}

export class ProjectStore {
  constructor(private run: Run) {}

  list() {
    return this.run<Workspace>(false, ({projects, meta}) => {
      const sorted = [...projects.values()].sort((a, b) =>
        Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || a.id.localeCompare(b.id));
      const archived = sorted.filter(p => meta.has('archive:' + p.id)).map(p => p.id);
      const active = meta.get('active');
      return ok({ projects: sorted, archived, active: active && projects.has(active) && !archived.includes(active) ? active : null });
    });
  }

  get(id: string) {
    return this.run(false, s => ok(s.projects.get(id) ?? null));
  }

  create(input: ProjectV1, importKey?: string) {
    const parsed = parseProject(input);
    return this.run<ProjectV1>(true, ({projects, meta}) => {
      if (parsed.ok === false) return invalid;
      const project = parsed.project;
      if (projects.has(project.id) || (importKey && meta.has('import:' + importKey))) return conflict;
      projects.set(project.id, project);
      meta.set('active', project.id);
      if (importKey) meta.set('import:' + importKey, project.id);
      return ok(project);
    });
  }

  save(input: ProjectV1, expectedRevision: number) {
    const parsed = parseProject(input);
    return this.run<ProjectV1>(true, ({projects, meta}) => {
      if (parsed.ok === false) return invalid;
      const draft = parsed.project;
      const prev = projects.get(draft.id);
      if (!prev || prev.revision !== expectedRevision || draft.revision !== expectedRevision ||
          meta.has('archive:' + draft.id)) return conflict;
      if (draft.createdAt !== prev.createdAt) return invalid;
      const updated = parseProject({ ...draft, revision: expectedRevision + 1,
        updatedAt: new Date(Math.max(Date.now(), Date.parse(prev.updatedAt) + 1)).toISOString() });
      if (updated.ok === false) return invalid;
      projects.set(draft.id, updated.project);
      return ok(updated.project);
    });
  }

  select(id: string) {
    return this.run<boolean>(true, ({projects, meta}) => {
      if (!projects.has(id) || meta.has('archive:' + id)) return conflict;
      meta.set('active', id);
      return ok(true);
    });
  }

  archive(id: string, revision: number, archive: boolean) {
    return this.run<boolean>(true, ({projects, meta}) => {
      const p = projects.get(id);
      if (!p || p.revision !== revision || meta.has('archive:' + id) === archive) return conflict;
      if (archive) {
        meta.set('archive:' + id, '1');
        if (meta.get('active') === id) meta.delete('active');
      } else meta.delete('archive:' + id);
      const next = parseProject({ ...p, revision: revision + 1,
        updatedAt: new Date(Math.max(Date.now(), Date.parse(p.updatedAt) + 1)).toISOString() });
      if (next.ok === false) return invalid;
      projects.set(id, next.project);
      return ok(true);
    });
  }

  remove(id: string, revision: number) {
    return this.run<boolean>(true, ({projects, meta}) => {
      if (!projects.has(id) || projects.get(id).revision !== revision) return conflict;
      projects.delete(id);
      meta.delete('archive:' + id);
      if (meta.get('active') === id) meta.delete('active');
      for (const [key, value] of meta) if (key.startsWith('import:') && value === id) meta.delete(key);
      return ok(true);
    });
  }
}

export function memoryStore() {
  let current: State = { projects: new Map(), meta: new Map() };
  return new ProjectStore(async (write, op) => {
    const copy = structuredClone(current);
    const result = op(copy);
    if (write && result.status === 'ok') current = structuredClone(copy);
    return result;
  });
}

function connect(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(WORKSPACE_DB, 1);
    let blocked = false;
    request.onblocked = () => { blocked = true; reject(new Error('blocked')); };
    request.onupgradeneeded = () => {
      if (blocked) { request.transaction.abort(); return; }
      request.result.createObjectStore('projects', { keyPath: 'id' });
      request.result.createObjectStore('meta', { keyPath: 'key' });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (blocked) return request.result.close();
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

// Both reads and any writes share one transaction. Never await between the
// last request's success callback and queuing the writes, or IndexedDB may commit.
async function runIndexed<T>(write: boolean, op: Operation<T>): Promise<Result<T>> {
  let db: IDBDatabase;
  try {
    db = await connect();
    return await new Promise<Result<T>>(resolve => {
      const tx = db.transaction(['projects', 'meta'], write ? 'readwrite' : 'readonly');
      const projects = tx.objectStore('projects');
      const meta = tx.objectStore('meta');
      const rows = projects.getAll();
      const keys = meta.getAll();
      let outcome: Result<T> = invalid;
      let error: Failure;
      tx.onerror = event => { error = failure((event.target as IDBRequest).error); };
      tx.onabort = () => resolve(error ?? failure(tx.error));
      tx.oncomplete = () => resolve(outcome);

      keys.onsuccess = () => {
        try {
          const before = new Map<string, ProjectV1>();
          for (const row of rows.result) {
            const parsed = parseProject(row);
            if (parsed.ok === false) return;
            before.set(parsed.project.id, parsed.project);
          }
          const previous = new Map<string, string>();
          for (const pair of keys.result) {
            if (typeof pair?.key !== 'string' || typeof pair.value !== 'string') return;
            previous.set(pair.key, pair.value);
          }
          const state = { projects: new Map(before), meta: new Map(previous) };
          outcome = op(state);
          if (!write || outcome.status !== 'ok') return;
          for (const [id, p] of state.projects) if (p !== before.get(id)) projects.put(p);
          for (const id of before.keys()) if (!state.projects.has(id)) projects.delete(id);
          for (const [key, value] of state.meta) if (value !== previous.get(key)) meta.put({key, value});
          for (const key of previous.keys()) if (!state.meta.has(key)) meta.delete(key);
        } catch (cause) {
          error = failure(cause);
          tx.abort();
        }
      };
    });
  } catch (cause) { return failure(cause); }
  finally { db?.close(); }
}

export function persistentStore() { return new ProjectStore(runIndexed); }
