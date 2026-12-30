import { BORROWHUB_PRESET, VARIABLE_PLACEHOLDERS, type ProjectVariableKey, type ProjectVariables } from './promptCustomizer';

export const BACKEND_PROMPT_PROJECT_KEY = 'ai-agents-student-backend-customizer-v1';
const fields = Object.keys(VARIABLE_PLACEHOLDERS) as ProjectVariableKey[];
export const EMPTY_BACKEND_PROMPT_PROJECT: ProjectVariables = {
  projectName: '', domainSummary: '', targetUsers: '', coreEntities: '', stateEntity: '', appName: '',
};

type ProjectStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type StoredProject =
  | { status: 'none' }
  | { status: 'invalid' }
  | { status: 'restored'; variables: ProjectVariables; rawFields: Record<string, unknown> };

function parseProject(raw: string | null): StoredProject {
  if (raw === null) return { status: 'none' };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return { status: 'invalid' };
    const rawFields = parsed as Record<string, unknown>;
    const variables = { ...EMPTY_BACKEND_PROMPT_PROJECT };
    for (const field of fields) {
      if (!Object.hasOwn(rawFields, field)) continue;
      const value = rawFields[field];
      if (typeof value !== 'string') return { status: 'invalid' };
      variables[field] = value;
    }
    return { status: 'restored', variables, rawFields };
  } catch {
    return { status: 'invalid' };
  }
}

export function createBackendPromptProjectStorage(getStorage: () => ProjectStorage) {
  type SaveResult =
    | { status: 'saved'; variables: ProjectVariables }
    | { status: 'invalid' | 'read-error' | 'write-error' };

  // Reread the stored record immediately before each field edit. Do not
  // replace other fields using a potentially stale tab's rendered object.
  function savePatch(patch: Partial<ProjectVariables>): SaveResult {
    let storage: ProjectStorage;
    let existing: StoredProject;
    try {
      storage = getStorage();
      existing = parseProject(storage.getItem(BACKEND_PROMPT_PROJECT_KEY));
    } catch {
      return { status: 'read-error' };
    }
    if (existing.status === 'invalid') return { status: 'invalid' };
    const prior = existing.status === 'restored' ? existing.rawFields : {};
    const current = existing.status === 'restored' ? existing.variables : BORROWHUB_PRESET;
    const variables = { ...current, ...patch };
    try {
      storage.setItem(BACKEND_PROMPT_PROJECT_KEY, JSON.stringify({ ...prior, ...variables }));
      return { status: 'saved', variables };
    } catch {
      return { status: 'write-error' };
    }
  }

  function readSnapshot(): { raw: string | null; project: StoredProject } | { raw: undefined; project: { status: 'read-error' } } {
    try {
      const raw = getStorage().getItem(BACKEND_PROMPT_PROJECT_KEY);
      return { raw, project: parseProject(raw) };
    } catch {
      return { raw: undefined, project: { status: 'read-error' } };
    }
  }

  return {
    read() { return readSnapshot().project; },
    // Exact bytes are useful even when a malformed record is intentionally cleared.
    readSnapshot,
    save(variables: ProjectVariables) {
      // A confirmed preset replacement intentionally supplies all fields.
      return savePatch(variables).status;
    },
    savePatch,
    reset() {
      try {
        getStorage().removeItem(BACKEND_PROMPT_PROJECT_KEY);
        return 'cleared' as const;
      } catch {
        return 'clear-error' as const;
      }
    },
  };
}
