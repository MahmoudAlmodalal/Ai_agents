import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCTION_LESSONS } from '@/src/data/productionTrack';
import {
  DEMO_CASE_STUDY_PATH,
  PRODUCTION_WORKSHEET_DIRECTORY_PATH,
  PRODUCTION_WORKSHEETS,
  productionWorksheetPath,
} from './productionAnchors';

test('every production lesson has exactly one matching worksheet destination', () => {
  assert.deepEqual(
    PRODUCTION_WORKSHEETS.map(({ lesson, artifact }) => [lesson, artifact]),
    PRODUCTION_LESSONS.map(({ number, artifact }) => [number, artifact]),
  );
  assert.equal(new Set(PRODUCTION_WORKSHEETS.map(({ id }) => id)).size, PRODUCTION_LESSONS.length);
  assert.equal(new Set(PRODUCTION_WORKSHEETS.map(({ firstCardId }) => firstCardId)).size, PRODUCTION_LESSONS.length);
  for (const { id, firstCardId, examplesId } of PRODUCTION_WORKSHEETS) {
    assert.match(firstCardId, /^[a-z]+(?:-[a-z]+)*$/);
    assert.notEqual(firstCardId, id);
    assert.notEqual(firstCardId, examplesId);
  }
  for (const { id } of PRODUCTION_WORKSHEETS) assert.match(id, /^[a-z]+(?:-[a-z]+)*$/);
  const demo = PRODUCTION_WORKSHEETS.find(({ lesson }) => lesson === 20);
  assert.ok(demo);
  assert.equal(DEMO_CASE_STUDY_PATH, productionWorksheetPath(demo.lesson, demo.id));
  assert.equal(PRODUCTION_WORKSHEET_DIRECTORY_PATH, '/templates#production-worksheets');
});
