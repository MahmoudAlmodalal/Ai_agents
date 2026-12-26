import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedExampleAddress, savedExampleTitleQuery, matchSavedExampleTitles } from './savedTrainingFiles';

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

test('explicit example title mode matches only actual cached labels with normalized words', () => {
  const saved = [
    {anchor:'a-example',label:'مختبر الرابط الرمزي'},
    {anchor:'b-example',label:'مثال: الرابط المكسور'},
    {anchor:'secret-body-only',label:'فحص الحالة'},
  ];
  assert.deepEqual(savedExampleTitleQuery('مثال: الرَّابط'),['الرابط']);
  assert.deepEqual(savedExampleTitleQuery('EXAMPLE:  الرابط  الرمزي '),['الرابط','الرمزي']);
  assert.deepEqual(savedExampleTitleQuery('مثال:'),[]);
  assert.equal(savedExampleTitleQuery('الرابط الرمزي'),null);
  assert.equal(savedExampleTitleQuery('/learn/srs#srs-trace-evidence-title'),null);
  assert.deepEqual(matchSavedExampleTitles(['الرابط'],saved),saved.slice(0,2));
  assert.deepEqual(matchSavedExampleTitles(['الرابط','الرمزي'],saved),[saved[0]]);
  assert.deepEqual(matchSavedExampleTitles(['secret'],saved),[]);
  assert.deepEqual(matchSavedExampleTitles([],saved),[]);
});
