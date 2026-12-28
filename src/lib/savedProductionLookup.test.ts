import test from 'node:test';
import assert from 'node:assert/strict';
import {PRODUCTION_WORKSHEETS,productionWorksheetPath} from '@/src/lib/productionAnchors';
import { productionLectureIndex } from '@/src/data/productionTrack';
import { matchSavedProductionMaterial } from './savedProductionLookup';

const lookup = (query: string) => matchSavedProductionMaterial(query, productionLectureIndex());

test('saved production guidance is exact and separate from core-topic numbers', () => {
  for (const query of ['محاضرة ٢٠', 'Lecture #۲۰', '/learn/production/20', 'https://example.invalid/learn/production/20?private=1#wrong']) {
    const match = lookup(query);
    assert.equal(match?.kind, 'lecture');
    assert.equal(match?.onlineHref, '/learn/production/20');
    assert.equal(match?.sourcePath, 'resources/production-labs/handoff_evidence_lab.py');
    assert.equal(match?.readerPath, 'resources/production-labs/read.html');
    assert.equal(match?.readerAnchor, 'read-production-lab-20');
    assert.equal(match?.worksheetPath, 'resources/production-worksheets/case-study.md');
  }
  for (const query of ['20', 'درس ٢٠', '#20', 'محاضرة 99', 'محاضرة 20 مشروع آخر', '/tmp/handoff_evidence_lab.py', 'handoff_evidence_lab.py.bak', '/tmp/case-study.md']) {
    assert.equal(lookup(query), null, query);
  }
});

test('exact supplemental and worksheet names use only canonical lesson destinations and relative archive paths', () => {
  for (const query of ['«HANDOFF_EVIDENCE_LAB.PY»،', 'resources/production-labs/handoff_evidence_lab.py']) {
    const match = lookup(query);
    assert.equal(match?.kind, 'supplement');
    assert.equal(match?.onlineHref, '/learn/production/20#demo-handoff-evidence-lab');
    assert.equal(match?.sourceFilename, 'handoff_evidence_lab.py');
  }
  for (const query of ['case-study.md', 'resources/production-worksheets/case-study.md']) {
    const match = lookup(query);
    assert.equal(match?.kind, 'worksheet');
    assert.equal(match?.onlineHref, '/learn/production/20#demo-case-study-worksheet');
    assert.equal(match?.worksheetFilename, 'case-study.md');
  }
  assert.equal(matchSavedProductionMaterial('case-study.md', []), null);
});

test('every production worksheet uses the same exact saved guidance and canonical lesson path',()=>{
  for(const item of PRODUCTION_WORKSHEETS){
    const path='resources/production-worksheets/'+item.artifact;
    for(const query of [item.artifact,path,'«'+item.artifact.toUpperCase()+'»،']){
      const match=lookup(query);
      assert.equal(match?.kind,'worksheet');
      assert.equal(match?.worksheetPath,path);
      assert.equal(match?.onlineHref,productionWorksheetPath(item.lesson,item.id));
      assert.equal(match?.lecture.number,String(item.lesson));
    }
    for(const query of ['docs/'+item.artifact,'/tmp/'+item.artifact,item.artifact+'.bak'])assert.equal(lookup(query),null);
  }
});
