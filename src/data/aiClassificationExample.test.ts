import assert from 'node:assert/strict';
import test from 'node:test';
import { scoreTaskClassification, TASK_CLASSIFICATION_CASES, TASK_CLASSIFICATION_PARTIAL_CASES, type ClassificationRow } from './aiClassificationExample';

const results = (key: 'decisionA'|'decisionB') => scoreTaskClassification(
  TASK_CLASSIFICATION_CASES.map(({ id, actual, [key]: suggested }) => ({ id, actual, suggested }))
)!;

test('equal accuracy conceals different missed tasks and unsupported suggestions', () => {
  const a = results('decisionA'), b = results('decisionB');
  const ratio = (numerator:number,denominator:number) => ({numerator,denominator});
  assert.deepEqual(a, {total:20,scored:20,unscored:0,tp:0,tn:18,fp:0,fn:2,
    accuracy:ratio(18,20),precision:null,recall:ratio(0,2)});
  assert.deepEqual(b, {total:20,scored:20,unscored:0,tp:2,tn:16,fp:2,fn:0,
    accuracy:ratio(18,20),precision:ratio(2,4),recall:ratio(2,2)});
});

test('unknown review or missing output is not a negative; empty denominators remain undefined', () => {
  const score = scoreTaskClassification([
    {id:'unreviewed',actual:null,suggested:false},
    {id:'missing-response',actual:true,suggested:null},
    {id:'known-negative',actual:false,suggested:false},
  ])!;
  assert.deepEqual(score,{total:3,scored:1,unscored:2,tp:0,tn:1,fp:0,fn:0,
    accuracy:{numerator:1,denominator:1},precision:null,recall:null});
  assert.equal(scoreTaskClassification([])!.accuracy,null);
  assert.equal(scoreTaskClassification([{id:'1',actual:null,suggested:true}])!.accuracy,null);
  assert.equal(scoreTaskClassification([{id:'1',actual:true,suggested:true},{id:'1',actual:false,suggested:false}]),null);
});


test('perfect measured accuracy in the independent partial fixture is not full coverage or recall',()=>{
  const partial=scoreTaskClassification(TASK_CLASSIFICATION_PARTIAL_CASES)!;
  assert.deepEqual(partial,{total:20,scored:16,unscored:4,tp:0,tn:16,fp:0,fn:0,
    accuracy:{numerator:16,denominator:16},precision:null,recall:null});
  assert.equal(TASK_CLASSIFICATION_PARTIAL_CASES.filter(row=>row.actual===true&&row.suggested===null).length,2);
  assert.equal(TASK_CLASSIFICATION_PARTIAL_CASES.filter(row=>row.actual===null&&row.suggested===false).length,2);
});

test('reject malformed labels and identities instead of scoring JavaScript truthiness',()=>{
  for(const malformed of [
    [{id:'A',actual:true,suggested:'false'}],
    [{id:'B',actual:false,suggested:undefined}],
    [{id:'C',actual:0,suggested:false}],
    [{id:1,actual:false,suggested:false}],
    [{id:' ',actual:false,suggested:false}],
    [null],
    [{id:'good',actual:false,suggested:false},{id:'D',actual:true,suggested:'true'}],
  ]){
    assert.equal(scoreTaskClassification(malformed as unknown as ClassificationRow[]),null);
  }
  assert.equal(scoreTaskClassification(null as unknown as ClassificationRow[]),null);
});
