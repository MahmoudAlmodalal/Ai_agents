import test from 'node:test';
import assert from 'node:assert/strict';
import { RESTORE_CLOCK_EXAMPLE as example, restoreClockResult } from './recoveryClockExample';

test('restore clock counts confirmed recovery from outage rather than finishing the file copy or unverified read',()=>{
  const result=restoreClockResult(example.outage,example.fileRestored,example.confirmedJourney,example.targetMinutes);
  assert.deepEqual(result,{fileMinutes:20,confirmedMinutes:42,deadline:670,status:'missed',overrun:2});
  assert.equal(example.unverifiedRead-example.outage,25);
  assert.deepEqual(restoreClockResult(example.outage,example.fileRestored,null,example.targetMinutes),
    {fileMinutes:20,confirmedMinutes:null,deadline:670,status:'unconfirmed',overrun:null});
  assert.equal(restoreClockResult(example.outage,example.fileRestored,670,40)?.status,'met');
  assert.equal(restoreClockResult(example.outage,example.fileRestored,669,40)?.status,'met');
  assert.equal(restoreClockResult(example.outage,example.fileRestored,671,40)?.status,'missed');
  assert.equal(restoreClockResult(example.outage,example.fileRestored,example.outage-1,40),null);
});
