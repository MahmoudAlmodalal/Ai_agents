import { promptSourceRevision } from '@/src/lib/promptCustomization';
import type { PromptLibraryRecord } from '@/src/lib/promptLibrary';

// An edition check for accidental stale/truncated responses, not an authentication hash.
export function dashboardPromptRevision(payload: string) {
  return `${promptSourceRevision(payload)}-${payload.length}`;
}

export function dashboardPromptPath(revision: string) {
  return `/dashboard/archive-prompts/${encodeURIComponent(revision)}`;
}

export function readDashboardPromptPayload(payload: string, revision: string): PromptLibraryRecord[] {
  if (dashboardPromptRevision(payload) !== revision) throw new Error('Archive prompt edition mismatch');
  const parsed: unknown = JSON.parse(payload);
  if (!Array.isArray(parsed)) throw new Error('Invalid archive prompt list');
  return parsed;
}
