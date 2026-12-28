import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from '../lib/topicRegistry';
import {exampleDirectory} from '../lib/exampleDirectory';
import {QA_EVIDENCE_CHOICES,QA_EVIDENCE_CHOICE_ID,qaEvidenceChoiceLinkId} from './qaEvidenceChoice';

test('QA choices target six authored examples with correct code availability and exact reciprocal links',()=>{
  const topic=getAllTopics().find(topic=>topic.slug==='integrated-project-qa')!;
  const entries=exampleDirectory([topic])[0].entries;
  const choices=QA_EVIDENCE_CHOICES.map(group=>group.items).flat();
  assert.equal(choices.length,6);
  assert.equal(new Set(choices.map(item=>item.anchor)).size,6);
  assert.deepEqual(QA_EVIDENCE_CHOICES.map(group=>group.items.length),[3,3]);
  const guide=entries.find(entry=>entry.anchor===QA_EVIDENCE_CHOICE_ID);
  assert.ok(guide);
  assert.deepEqual(guide.codeFilenames,[]);
  for(const item of choices){
    const entry=entries.find(entry=>entry.anchor===item.anchor);
    assert.ok(entry,item.anchor);
    assert.equal(entry.codeFilenames.length,item.runtime==='HTML + JavaScript'?1:0,item.anchor);
    const id=qaEvidenceChoiceLinkId(item.anchor);
    assert.equal(topic.htmlContent.split('id="'+id+'"').length,2,id);
    assert.match(topic.htmlContent,new RegExp('id="'+id+'" href="#'+item.anchor+'" aria-describedby="'+id+'-scope"'));
    const start=topic.htmlContent.indexOf('id="'+item.anchor+'"');
    const section=topic.htmlContent.slice(start,topic.htmlContent.indexOf('\n  </section>',start));
    assert.ok(section.includes('href="#'+id+'"'),item.anchor);
  }
});
