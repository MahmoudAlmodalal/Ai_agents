import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {FRAMEWORK_PRACTICE_ID,frameworkPracticeExamples,FRAMEWORK_PRACTICE_CANDIDATES} from './frameworkPracticeExamples';

test('framework practice shortcuts resolve to twenty-three actual unique authored headings and their exact code labels',()=>{
  const topics=exampleDirectory(getAllTopics());
  const practices=frameworkPracticeExamples(topics);
  assert.equal(practices.length,23);
  assert.deepEqual(practices.map(item=>[item.entry.slug,item.entry.anchor,item.entry.codeFilenames[0]]),FRAMEWORK_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  const subset=topics.filter(topic=>topic.slug==='fastapi-backend');
  assert.equal(frameworkPracticeExamples(subset).length,9);
  const html=renderArchiveExampleDirectory(subset,false);
  assert.match(html,new RegExp('id="'+FRAMEWORK_PRACTICE_ID+'"'));
  assert.match(html,/data-framework-practice="fastapi-backend#fastapi-partial-patch-proof"/);
  assert.doesNotMatch(html,/data-framework-practice="django-backend#/);
  assert.doesNotMatch(html,/index\.html#archive-lab-runtime-framework/);
  assert.doesNotMatch(renderArchiveExampleDirectory([],false),new RegExp('id="'+FRAMEWORK_PRACTICE_ID+'"'));
  const mismatched=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='fastapi-partial-patch-proof'?{...entry,codeFilenames:['different.py']}:entry)}));
  assert.deepEqual(frameworkPracticeExamples(mismatched).map(item=>item.anchor),['fastapi-alias-contract-proof','fastapi-background-proof','fastapi-response-boundary-proof','fastapi-merged-invariant-proof','fastapi-dependency-cleanup-proof','fastapi-lifespan-proof','fastapi-query-cardinality-proof','fastapi-route-order-proof']);
  assert.equal(frameworkPracticeExamples([...subset,...subset]).length,0);
});
