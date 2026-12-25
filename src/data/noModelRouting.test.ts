import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTING_FIXTURES, ROUTING_PAYLOAD, ROUTING_TEST_DESTINATION, routingFixtureAttachments, simulateAttachmentRouting } from './noModelRouting';

test('deterministic routing records exactly one readable image fixture in the configured local sink',()=>{
  const result=simulateAttachmentRouting(ROUTING_FIXTURES,routingFixtureAttachments());
  assert.deepEqual(result.rows,[
    {id:'R-01',status:'recorded'},
    {id:'R-02',status:'skip-text'},
    {id:'R-03',status:'unknown-kind'},
    {id:'R-04',status:'missing-reference'},
    {id:'R-05',status:'unreadable'},
    {id:'R-06',status:'destination-mismatch'},
  ]);
  assert.deepEqual(result.records,[{eventId:'R-01',destination:ROUTING_TEST_DESTINATION,payload:ROUTING_PAYLOAD}]);
});
test('the attachment reference does not authorize a different destination, and missing content writes nothing',()=>{
  const fixtures=[ROUTING_FIXTURES[5],ROUTING_FIXTURES[0]];
  const result=simulateAttachmentRouting(fixtures,new Map());
  assert.deepEqual(result.rows.map(row=>row.status),['destination-mismatch','unreadable']);
  assert.deepEqual(result.records,[]);
  const valid=simulateAttachmentRouting([{...ROUTING_FIXTURES[0],requestedDestination:ROUTING_TEST_DESTINATION}],routingFixtureAttachments());
  assert.deepEqual(valid.records,[{eventId:'R-01',destination:ROUTING_TEST_DESTINATION,payload:ROUTING_PAYLOAD}]);
});
test('a known text event with conflicting attachment metadata and an empty image payload are not sent',()=>{
  const result=simulateAttachmentRouting([{...ROUTING_FIXTURES[1],attachmentRef:'A'},ROUTING_FIXTURES[0]],new Map([['A','']]));
  assert.deepEqual(result.rows.map(row=>row.status),['unknown-kind','unreadable']);
  assert.deepEqual(result.records,[]);
});
