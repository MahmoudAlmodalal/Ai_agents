import test from 'node:test';
import assert from 'node:assert/strict';
import { LEARNING_SESSIONS } from '../../lib/learningSessions';
import { applicationChecklistItemKey } from '../../lib/applicationChecklist';

/** Extracts the visible label text of each rendered checklist item, the same
 *  text attachLegacyHtmlChecklist uses to build the persistence key. */
function renderedChecklistLabels(html: string): string[] {
  const labels: string[] = [];
  const pattern = /<label class="checklist-item">([\s\S]*?)<\/label>/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const text = match[1].replace(/<[^>]+>/g, '');
    labels.push(applicationChecklistItemKey(text));
  }
  return labels;
}

for (const session of LEARNING_SESSIONS) {
  test(`${session.slug}: checklist metadata matches rendered labels text-for-text`, () => {
    const rendered = renderedChecklistLabels(session.htmlContent);
    const metadata = session.checklist.map(applicationChecklistItemKey);
    assert.deepEqual(rendered, metadata);
  });
}
