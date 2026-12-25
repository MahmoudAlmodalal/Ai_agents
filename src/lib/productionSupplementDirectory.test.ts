import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '@/src/data/productionSupplementDirectory';
import { PRODUCTION_SUPPLEMENT_CATALOG, PRODUCTION_SUPPLEMENT_DIRECTORY_PATH } from '@/src/data/productionSupplement';
import { PRODUCTION_WORKSHEETS } from '@/src/lib/productionAnchors';

test('supplement directory covers every production lecture once and keeps worksheet identities separate', () => {
  assert.equal(PRODUCTION_SUPPLEMENT_DIRECTORY_PATH, '/learn/production#production-supplement-directory');
  assert.deepEqual(PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(item => item.resource.lesson), [14, 15, 16, 17, 18, 19, 20]);
  assert.deepEqual(PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(({ resource, lookup, id }) => ({ resource, lookup, id })), PRODUCTION_SUPPLEMENT_CATALOG);
  for (const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
    assert.equal(entry.lookup.href, `/learn/production/${entry.resource.lesson}#${entry.id}`);
    assert.ok(entry.question && entry.activity && entry.limit && entry.library && entry.projectNext);
    assert.equal(entry.worksheet.lesson, entry.resource.lesson);
    assert.notEqual(entry.resource.filename, PRODUCTION_WORKSHEETS.find(item => item.lesson === entry.resource.lesson)?.artifact);
  }
  assert.equal(new Set(PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(item => item.templateId)).size, 7);
  assert.equal(new Set(PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(item => item.directoryCardId)).size, 7);
  assert.equal(new Set(PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(item => item.archiveId)).size, 7);
  assert.ok(PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.every(item => item.archiveLinkTitle && item.archiveNote));
});
