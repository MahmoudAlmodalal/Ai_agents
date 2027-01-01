import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {POSTGRES_PRACTICE_ID,postgresPracticeExamples,POSTGRES_PRACTICE_CANDIDATES} from './postgresPracticeExamples';

test('PostgreSQL practice shortcuts require actual unique included heading and exact copy-only filename',()=>{
  const topics=exampleDirectory(getAllTopics());
  const practices=postgresPracticeExamples(topics);
  assert.equal(practices.length,11);
  assert.deepEqual(practices.map(item=>[item.entry.slug,item.entry.anchor,item.entry.codeFilenames[0]]),POSTGRES_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  const subset=topics.filter(topic=>topic.slug==='relational-erd-design');
  assert.equal(postgresPracticeExamples(subset).length,2);
  const html=renderArchiveExampleDirectory(subset,true);
  assert.match(html,new RegExp('id="'+POSTGRES_PRACTICE_ID+'"'));
  assert.match(html,/data-postgres-practice="relational-erd-design#erd-postgres-null-unique-proof"/);
  assert.match(html,/index\.html#archive-postgres-practice-entry/);
  assert.match(renderArchiveExampleDirectory(subset,true,{node:true}),/index\.html#archive-local-labs/);
  assert.doesNotMatch(html,/data-postgres-practice="services-selectors#/);
  assert.doesNotMatch(html,/index\.html#archive-lab-runtime-node/);
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),/index\.html#archive-(local-labs|postgres-practice-entry)/);
  assert.doesNotMatch(renderArchiveExampleDirectory([],false),new RegExp('id="'+POSTGRES_PRACTICE_ID+'"'));
  const mismatched=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='erd-postgres-null-unique-proof'?{...entry,codeFilenames:['different.mjs']}:entry)}));
  assert.equal(postgresPracticeExamples(mismatched).length,1);
  assert.equal(postgresPracticeExamples([...subset,...subset]).length,0);
});
