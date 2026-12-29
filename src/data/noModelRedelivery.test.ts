import test from 'node:test';
import assert from 'node:assert/strict';
import { REDELIVERY_FIXTURES,REDELIVERY_RECHECK_FIXTURES,simulateRoutingRedeliveries } from './noModelRedelivery';
import { simulateAttachmentRouting } from './noModelRouting';

test('seven delivery attempts produce three exact records instead of six independent candidate records',()=>{
  const naive=REDELIVERY_FIXTURES.flatMap(attempt=>simulateAttachmentRouting([attempt.event],attempt.attachments).records);
  assert.equal(naive.length,6);
  const result=simulateRoutingRedeliveries(REDELIVERY_FIXTURES);
  assert.deepEqual(result.rows.map(row=>[row.status,row.recordCount]),[
    ['recorded',1],['already-recorded',1],['recorded',2],['conflicting-event',2],
    ['unreadable',2],['recorded',3],['already-recorded',3],
  ]);
  assert.deepEqual(result.records,[
    {eventId:'E-01',destination:'TEST-BOX',payload:'DEMO-A'},
    {eventId:'E-02',destination:'TEST-BOX',payload:'DEMO-A'},
    {eventId:'E-03',destination:'TEST-BOX',payload:'DEMO-B'},
  ]);
});
test('changed reference or changed bytes never overwrite the accepted event even if either other value matches',()=>{
  const first=REDELIVERY_FIXTURES[0];
  const changedReference={...first,attemptId:'D-08',event:{...first.event,attachmentRef:'Z'},attachments:new Map([['Z','DEMO-A']])};
  const changedValue={...first,attemptId:'D-09',attachments:new Map([['A','DEMO-Z']])};
  const result=simulateRoutingRedeliveries([first,changedReference,changedValue]);
  assert.deepEqual(result.rows.map(row=>row.status),['recorded','conflicting-event','conflicting-event']);
  assert.deepEqual(result.records,[{eventId:'E-01',destination:'TEST-BOX',payload:'DEMO-A'}]);
});
test('unreadable attempts do not mark an event completed; a fresh run demonstrates memory is not durable',()=>{
  const attempts=REDELIVERY_FIXTURES.slice(4);
  const first=simulateRoutingRedeliveries(attempts);
  assert.deepEqual(first.rows.map(row=>row.status),['unreadable','recorded','already-recorded']);
  const fresh=simulateRoutingRedeliveries([attempts[2]]);
  assert.equal(fresh.rows[0].status,'recorded');
  assert.deepEqual(fresh.records,first.records);
});

test('a repeat with unavailable bytes is unconfirmed unless known event metadata conflicts',()=>{
  const result=simulateRoutingRedeliveries(REDELIVERY_RECHECK_FIXTURES);
  assert.deepEqual(result.rows.map(row=>[row.status,row.recordCount]),[
    ['recorded',1],['repeat-unconfirmed',1],['conflicting-event',1],['repeat-unconfirmed',1],
    ['conflicting-event',1],['conflicting-event',1],['already-recorded',1],
  ]);
  assert.deepEqual(result.records,[{eventId:'E-01',destination:'TEST-BOX',payload:'DEMO-A'}]);
  const first=REDELIVERY_FIXTURES[0];
  const unknownKind={...first,attemptId:'unknown',event:{...first.event,kind:null}};
  const emptyRef={...first,attemptId:'empty-ref',event:{...first.event,attachmentRef:''}};
  const explicitDefault={...first,attemptId:'explicit',event:{...first.event,requestedDestination:'TEST-BOX'}};
  assert.deepEqual(simulateRoutingRedeliveries([first,unknownKind,emptyRef,explicitDefault]).rows.map(row=>row.status),
    ['recorded','repeat-unconfirmed','repeat-unconfirmed','already-recorded']);
});
