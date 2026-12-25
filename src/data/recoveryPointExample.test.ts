import test from 'node:test';
import assert from 'node:assert/strict';
import { RECOVERY_POINT_EXAMPLE as example, recoveryPointCoverage } from './recoveryPointExample';

test('same latest timestamp cannot establish that the required older committed records were restored',()=>{
  const [a,b,c,d]=example.expected;
  const assess=(recovered: typeof example.expected[number][])=>recoveryPointCoverage(example.outage,example.targetMinutes,example.expected,recovered);
  const complete=assess([a,b,c]);
  const gap=assess([a,c]);
  assert.equal(complete.latestSeen,624);
  assert.equal(complete.latestSeen,gap.latestSeen);
  assert.equal(example.outage-Number(gap.latestSeen),6);
  assert.deepEqual(complete,{cutoff:615,latestSeen:624,missingBeforeCutoff:[],missingWithinWindow:[d.id],status:'cutoff-met-for-fixture'});
  assert.deepEqual(gap,{cutoff:615,latestSeen:624,missingBeforeCutoff:[b.id],missingWithinWindow:[d.id],status:'cutoff-not-met'});
  const changed=recoveryPointCoverage(example.outage,example.targetMinutes,example.expected,[a,{...b,value:'Incorrect value'},c]);
  assert.deepEqual(changed.missingBeforeCutoff,[b.id]);
  const boundary={id:'E-105',minute:615,value:'At cutoff'};
  assert.deepEqual(recoveryPointCoverage(630,15,[boundary],[]).missingBeforeCutoff,[boundary.id]);
  assert.deepEqual(recoveryPointCoverage(example.outage,example.targetMinutes,null,[a,c]),
    {cutoff:615,latestSeen:624,missingBeforeCutoff:null,missingWithinWindow:null,status:'unconfirmed'});
});
