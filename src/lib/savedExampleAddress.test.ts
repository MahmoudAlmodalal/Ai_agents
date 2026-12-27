import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedExampleAddress, savedExampleTitleQuery, matchSavedExampleTitles, savedExampleCodeQuery, matchSavedExampleCode, matchedSavedExampleCodeNames } from './savedTrainingFiles';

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

test('saved code lookup is explicit filename search and separate from download or title search',()=>{
  for(const input of ['كود: sample.mjs','CODE： “SAMPLE.MJS”','code: «sample.mjs»،']){
    assert.deepEqual(savedExampleCodeQuery(input),{filename:'sample.mjs'});
  }
  for(const input of ['sample.mjs','مثال: sample.mjs','/learn/srs#srs-trace-evidence-title'])assert.equal(savedExampleCodeQuery(input),null);
  for(const input of ['code:','كود: folder/sample.mjs','كود: /sample.mjs','code: https://other.example/sample.mjs','code: sample.mjs.bak','code: sam','code: file.xlsx'])
    assert.deepEqual(savedExampleCodeQuery(input),{filename:null});
  const actual=[{anchor:'first',label:'First',codeFilenames:['sample.mjs']},{anchor:'second',label:'sample.mjs'},{anchor:'third',label:'Other',codeFilenames:['sample.mjs','other.py']}];
  assert.deepEqual(matchSavedExampleCode('sample.mjs',actual),[actual[0],actual[2]]);
  assert.deepEqual(matchSavedExampleCode('other.py',actual),[actual[2]]);
  assert.deepEqual(matchSavedExampleCode(null,actual),[]);
});

test('saved code lookup accepts only the two explicit optional paths and matches cached literal metadata',()=>{
  const examples=[
    {anchor:'next-template-boundary-proof',label:'Template',codeFilenames:['template.jsx','app/layout-lab/template.jsx']},
    {anchor:'next-server-render-env-proof',label:'Runtime',codeFilenames:['app/render-dynamic-lab/page.jsx']},
  ];
  for(const [index,path] of ['app/layout-lab/template.jsx','app/render-dynamic-lab/page.jsx'].entries()){
    assert.deepEqual(savedExampleCodeQuery('كود: “'+path.toUpperCase()+'”'),{filename:path});
    assert.deepEqual(matchSavedExampleCode(path,examples),[examples[index]]);
    assert.deepEqual(matchSavedExampleCode(path,[{...examples[index],codeFilenames:[]}]),[]);
    for(const invalid of ['src/'+path,'./'+path,'/tmp/'+path,'https://other.example/'+path,path+'.bak']){
      assert.deepEqual(savedExampleCodeQuery('code: '+invalid),{filename:null});
    }
  }
  assert.deepEqual(savedExampleCodeQuery('code: app/page.jsx'),{filename:null});
});

test('explicit partial cached code names match simple real names only, never inferred paths or labels',()=>{
  const actual=[
    {anchor:'a',label:'Cache',codeFilenames:['cache_filter_key_lab.py','cache_filter_key_lab.mjs']},
    {anchor:'b',label:'cache_filter_key_lab.py'},
    {anchor:'c',label:'Path',codeFilenames:['app/layout-lab/template.jsx']},
    {anchor:'d',label:'Older',codeFilenames:['older_read_lab.mjs']},
  ];
  for(const query of ['cache_filter_key_lab','filter_key','CACHE_FILTER_KEY_LAB.P']){
    const parsed=savedExampleCodeQuery('كود: “'+query+'”');
    assert.deepEqual(parsed,{filename:query.toLowerCase()});
    assert.deepEqual(matchSavedExampleCode(parsed?.filename??null,actual),[actual[0]]);
  }
  assert.deepEqual(matchedSavedExampleCodeNames('filter_key',actual[0]),actual[0].codeFilenames);
  assert.deepEqual(matchedSavedExampleCodeNames('cache_filter_key_lab.py',actual[0]),['cache_filter_key_lab.py']);
  assert.deepEqual(matchSavedExampleCode('cache_filter_key_lab.py',actual),[actual[0]]);
  assert.deepEqual(matchSavedExampleCode('cache_filter_key_lab.ts',actual),[]);
  assert.deepEqual(matchSavedExampleCode('template',actual),[]);
  assert.deepEqual(matchSavedExampleCode('app/layout-lab/template.jsx',actual),[actual[2]]);
  assert.deepEqual(matchSavedExampleCode('older_read_lab',actual),[actual[3]]);
});
