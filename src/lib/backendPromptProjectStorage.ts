import { VARIABLE_PLACEHOLDERS, type ProjectVariableKey, type ProjectVariables } from './promptCustomizer';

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
  return {
    read() {
      try {
        return parseProject(getStorage().getItem(BACKEND_PROMPT_PROJECT_KEY));
      } catch {
        return { status: 'read-error' as const };
      }
    },
    save(variables: ProjectVariables) {
      let storage: ProjectStorage;
      let existing: StoredProject;
      try {
        storage = getStorage();
        existing = parseProject(storage.getItem(BACKEND_PROMPT_PROJECT_KEY));
      } catch {
        return 'read-error' as const;
      }
      if (existing.status === 'invalid') return 'invalid' as const;
      try {
        const prior = existing.status === 'restored' ? existing.rawFields : {};
        storage.setItem(BACKEND_PROMPT_PROJECT_KEY, JSON.stringify({ ...prior, ...variables }));
        return 'saved' as const;
      } catch {
        return 'write-error' as const;
      }
    },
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
