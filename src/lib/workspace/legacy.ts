import { LAUNCH_KEY, readLaunch, type LaunchDraft } from '../launchGuide';
import type { ProjectV1 } from './schema';

export function newProject(title: string, kind: string, launch: LaunchDraft): ProjectV1 {
  const now = new Date().toISOString();
  return { schemaVersion: 1, id: crypto.randomUUID(), title: title.trim(), kind,
    createdAt: now, updatedAt: now, revision: 1, launch, documents: [], decisions: [], tasks: [] };
}

export function legacyPreview(storage: Pick<Storage, 'getItem'>) {
  const raw = storage.getItem(LAUNCH_KEY);
  if (raw === null) return { status: 'absent' } as const;
  const draft = readLaunch(raw);
  if (!draft) return { status: 'invalid' } as const;
  return { status: 'available', draft } as const;
}

// Keep only an opaque key in meta. Two tabs importing the same snapshot
// contend for this key in the same transaction as their project creation.
export async function legacyKey(draft: LaunchDraft) {
  const bytes = new TextEncoder().encode(JSON.stringify(draft));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
