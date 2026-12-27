import test from 'node:test';
import assert from 'node:assert/strict';
import { auditSourceFamilies, SOURCE_AUDIT_EVALUATION, SOURCE_AUDIT_TUNING } from './aiEvaluationSourceAudit';

test('a new evaluation case ID may reuse a tuning source, and unknown lineage is not independent',()=>{
  const result=auditSourceFamilies(SOURCE_AUDIT_TUNING,SOURCE_AUDIT_EVALUATION)!;
  assert.deepEqual(result.rows.map(row=>row.status),['overlap','no-recorded-overlap','no-recorded-overlap','unknown']);
  assert.deepEqual([result.total,result.knownOverlap,result.unknown,result.noRecordedOverlap,result.separateFamilies],[4,1,1,2,1]);
});
test('an unknown tuning source prevents claiming lack of overlap for otherwise separate labels',()=>{
  const result=auditSourceFamilies([SOURCE_AUDIT_TUNING[0],{id:'T-02',family:null}],SOURCE_AUDIT_EVALUATION)!;
  assert.deepEqual(result.rows.map(row=>row.status),['overlap','unknown','unknown','unknown']);
  assert.deepEqual([result.knownOverlap,result.unknown,result.noRecordedOverlap,result.separateFamilies],[1,3,0,0]);
});
test('reusing an exact case ID cannot be made independent by relabeling its family; duplicate IDs refuse the audit',()=>{
  const repeated=auditSourceFamilies(SOURCE_AUDIT_TUNING,[{id:'T-01',family:'F-07'}])!;
  assert.equal(repeated.rows[0].status,'reused-case');
  assert.equal(repeated.knownOverlap,1);
  assert.equal(auditSourceFamilies(SOURCE_AUDIT_TUNING,[SOURCE_AUDIT_EVALUATION[0],SOURCE_AUDIT_EVALUATION[0]]),null);
  assert.equal(auditSourceFamilies([{id:'',family:'F-01'}],SOURCE_AUDIT_EVALUATION),null);
});
