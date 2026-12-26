import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedExampleAddress } from './savedTrainingFiles';

test('saved section query accepts only canonical authored heading addresses', () => {
  const origin='https://course.example';
  const path='/learn/srs#srs-trace-evidence-title';
  const expected={slug:'srs',anchor:'srs-trace-evidence-title'};
  for(const input of [path, origin+path, 'srs#srs-trace-evidence-title']){
    assert.deepEqual(savedExampleAddress(input,origin),expected);
  }
  for(const input of ['https://other.example'+path,origin+'.other.example'+path,origin+'/learn/srs?private=marker#srs-trace-evidence-title',
    origin+path+'?private=marker','/learn/srs#reader-explanation','/learn/srs','/learn/../'+path.slice(1),
    origin+'/learn/srs#%73rs-trace-evidence-title','/learn/srs#SRS-trace-evidence-title'])assert.equal(savedExampleAddress(input,origin),null,input);
});
