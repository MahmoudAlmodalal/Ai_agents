import test from 'node:test';
import assert from 'node:assert/strict';
import { onlineTrainingFiles } from './onlineTrainingFiles';
import { getAllTopics } from './topicRegistry';
import { searchTrainingFiles } from './trainingFileSearch';

const entries=onlineTrainingFiles(getAllTopics());
test('training filename search resolves published names and complete archive paths without guessing',()=>{
  for(const query of ['Quantity_Lab.PY','«QUANTITY_LAB.PY»،','\u200equantity_lab.py\u200f']){
    const result=searchTrainingFiles(query,entries);
    assert.equal(result.mode,'exact-name');
    assert.deepEqual(result.files.map(f=>f.filename),['quantity_lab.py']);
  }
  const pack=searchTrainingFiles('course/topics/nextjs-app-router/build-sources/README.md',entries);
  assert.equal(pack.mode,'exact-path');
  assert.deepEqual(pack.files.map(f=>f.filename),['next-layout-lab-sources.zip']);
  for(const query of ['https://example.test/quantity_lab.py','/tmp/quantity_lab.py','wrong/quantity_lab.py','course/topics/project-idea-mvp/labs/quantity_lab.py','quantity_lab.py.bak','README.md','///','?']){
    assert.equal(searchTrainingFiles(query,entries).mode,'none',query);
  }
  assert.equal(searchTrainingFiles('  ',entries).mode,'idle');
});
test('training file partial search finds actual filenames only, with technical separator variants',()=>{
  const variants=['sources.zip','sources zip','SOURCES-ZIP'].map(query=>searchTrainingFiles(query,entries));
  for(const result of variants){
    assert.equal(result.mode,'partial');
    assert.deepEqual(result.files.map(f=>f.filename),['next-layout-lab-sources.zip','next-public-build-sources.zip','react-row-keys-sources.zip']);
  }
  assert.deepEqual(searchTrainingFiles('quantity lab',entries).files.map(f=>f.filename),['quantity_lab.py']);
  assert.equal(searchTrainingFiles('الموضوع ٣٨',entries).mode,'none');
});
