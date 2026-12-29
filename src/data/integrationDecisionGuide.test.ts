import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from '../lib/topicRegistry';
import {exampleDirectory} from '../lib/exampleDirectory';
import {INTEGRATION_DECISION_GROUPS,INTEGRATION_DECISION_GUIDE_ID,integrationDecisionLinkId} from './integrationDecisionGuide';

test('the integration decision guide targets eleven actual examples and distinguishes observed events from safe next steps',()=>{
  const topic=getAllTopics().find(topic=>topic.slug==='frontend-backend-integration')!;
  const entries=exampleDirectory([topic])[0].entries;
  const choices=INTEGRATION_DECISION_GROUPS.map(group=>group.items).flat();
  assert.equal(choices.length,11);
  assert.equal(new Set(choices.map(item=>item.anchor)).size,11);
  assert.deepEqual(INTEGRATION_DECISION_GROUPS.map(group=>group.items.length),[5,4,2]);
  const guideEntry=entries.find(entry=>entry.anchor===INTEGRATION_DECISION_GUIDE_ID);
  assert.ok(guideEntry);
  assert.deepEqual(guideEntry.codeFilenames,[]);
  for(const item of choices){
    const entry=entries.find(entry=>entry.anchor===item.anchor);
    assert.ok(entry,item.anchor);
    assert.equal(entry.codeFilenames.length,item.anchor==='integration-notification-status-proof'?0:1,item.anchor);
    const id=integrationDecisionLinkId(item.anchor);
    assert.equal(topic.htmlContent.split('id="'+id+'"').length,2,id);
    assert.match(topic.htmlContent,new RegExp('id="'+id+'" href="#'+item.anchor+'" aria-describedby="'+id+'-detail"'));
    const section=topic.htmlContent.slice(topic.htmlContent.indexOf('id="'+item.anchor+'"'),topic.htmlContent.indexOf('<!-- reader-example-return:'+item.anchor+' -->'));
    assert.ok(section.includes('href="#'+id+'"'),item.anchor);
  }
});
