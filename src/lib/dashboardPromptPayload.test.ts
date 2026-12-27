import assert from 'node:assert/strict';
import test from 'node:test';
import { PROMPT_LIBRARY } from './promptLibrary';
import { dashboardPromptPath, dashboardPromptRevision, readDashboardPromptPayload } from './dashboardPromptPayload';

test('the deferred archive payload preserves every authored prompt and rejects another edition', () => {
  const payload = JSON.stringify(PROMPT_LIBRARY);
  const revision = dashboardPromptRevision(payload);
  assert.match(dashboardPromptPath(revision), /^\/dashboard\/archive-prompts\/fnv1a-[a-f0-9]{8}-[0-9]+$/);
  assert.deepEqual(readDashboardPromptPayload(payload, revision), PROMPT_LIBRARY);
  const stale = JSON.stringify(PROMPT_LIBRARY.slice(1));
  assert.throws(() => readDashboardPromptPayload(stale, revision), /edition mismatch/);
  assert.throws(() => readDashboardPromptPayload(payload.slice(0, -1), revision), /edition mismatch/);
  assert.throws(() => readDashboardPromptPayload('{}', dashboardPromptRevision('{}')), /Invalid archive prompt list/);
});
