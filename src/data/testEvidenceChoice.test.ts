import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from '../lib/topicRegistry';
import {exampleDirectory} from '../lib/exampleDirectory';
import {TEST_EVIDENCE_CHOICES,TEST_EVIDENCE_CHOICE_ID,testEvidenceChoiceLinkId} from './testEvidenceChoice';

test('the testing question guide targets eleven real, distinct authored examples with an exact reciprocal link',()=>{
  const topic=getAllTopics().find(topic=>topic.slug==='full-stack-journey-testing')!;
  const entries=exampleDirectory([topic])[0].entries;
  const choices=TEST_EVIDENCE_CHOICES.map(group=>group.items).flat();
  assert.equal(choices.length,11);
  assert.equal(new Set(choices.map(item=>item.anchor)).size,11);
  assert.deepEqual(TEST_EVIDENCE_CHOICES.map(group=>group.items.length),[4,4,3]);
  const guideEntry=entries.find(entry=>entry.anchor===TEST_EVIDENCE_CHOICE_ID);
  assert.ok(guideEntry);
  assert.deepEqual(guideEntry.codeFilenames,[]);
  for(const item of choices){
    const entry=entries.find(entry=>entry.anchor===item.anchor);
    assert.ok(entry,item.anchor);
    assert.equal(entry.codeFilenames.length,1,item.anchor);
    const id=testEvidenceChoiceLinkId(item.anchor);
    assert.equal(topic.htmlContent.split('id="'+id+'"').length,2,id);
    assert.match(topic.htmlContent,new RegExp('id="'+id+'" href="#'+item.anchor+'" aria-describedby="'+id+'-scope"'));
    const section=topic.htmlContent.slice(topic.htmlContent.indexOf('id="'+item.anchor+'"'),topic.htmlContent.indexOf('<!-- reader-example-return:'+item.anchor+' -->'));
    assert.ok(section.includes('href="#'+id+'"'),item.anchor);
  }
});
