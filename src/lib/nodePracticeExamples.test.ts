import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {NODE_PRACTICE_ID,NODE_PRACTICE_LINK,nodePracticeExamples,NODE_PRACTICE_CANDIDATES} from './nodePracticeExamples';

test('Node practice selects exact present code headers, never guessed or duplicated headings',()=>{
  const topics=exampleDirectory(getAllTopics());
  const practices=nodePracticeExamples(topics);
  assert.equal(practices.length,6);
  assert.deepEqual(practices.map(item=>[item.entry.slug,item.entry.anchor,item.entry.codeFilenames[0]]),NODE_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  const subset=topics.filter(topic=>topic.slug==='backend-architecture-api-contracts');
  assert.equal(nodePracticeExamples(subset).length,1);
  const html=renderArchiveExampleDirectory(subset,true);
  assert.match(html,new RegExp('id="'+NODE_PRACTICE_ID+'"'));
  assert.match(html,/data-node-practice="backend-architecture-api-contracts#api-json-id-precision-proof"/);
  assert.match(html,/index\.html#archive-node-practice-entry/);
  assert.doesNotMatch(html,/data-node-practice="frontend-backend-integration#/);
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),/index\.html#archive-node-practice-entry/);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+NODE_PRACTICE_ID+'"'));
  const mismatched=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='api-json-id-precision-proof'?{...entry,codeFilenames:['different.mjs']}:entry)}));
  assert.equal(nodePracticeExamples(mismatched).length,0);
  assert.equal(nodePracticeExamples([...subset,...subset]).length,0);
});
test('partial materials with a Node example but no Node core lab still have the exact return anchor',()=>{
  const topic=getAllTopics().find(item=>item.slug==='backend-architecture-api-contracts')!;
  const archive=buildCourseMaterialsExportFiles('2026-12-27T00:00:00Z',[topic],[],[],[]);
  const content=(path:string)=>{
    const file=archive.find(file=>file.path===path);
    assert.ok(file,path);
    return typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  };
  const index=content('index.html');
  assert.match(index,/id="archive-node-practice-entry"/);
  assert.match(index,new RegExp(NODE_PRACTICE_LINK));
  assert.doesNotMatch(index,/id="archive-lab-runtime-node"/);
  assert.match(content('resources/examples.html'),/href="..\/index\.html#archive-node-practice-entry"/);
  assert.ok(!archive.some(file=>file.path.endsWith('/json_id_precision_lab.mjs')));
});
