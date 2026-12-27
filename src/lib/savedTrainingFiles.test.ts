import assert from 'node:assert/strict';
import test from 'node:test';
import { savedTrainingFilename, matchSavedCatalogTrainingFile,matchSavedRubricPrintFilename } from './savedTrainingFiles';

test('saved filename search accepts only the complete rubric name, not project Markdown or archive paths',()=>{
  const name='rubric-evidence-project-idea-mvp.md';
  for(const value of [name,'«'+name.toUpperCase()+'»،','\u200e'+name+'\u200f']) assert.equal(savedTrainingFilename(value),name);
  for(const value of ['docs/PRD.md','qa-evidence.md','file.md','rubric-evidence-.md',name+'.bak',name.slice(0,-3),'course/topics/project-idea-mvp/'+name,'/tmp/'+name,'https://example.test/'+name]) assert.equal(savedTrainingFilename(value),null);
  for(const value of ['quantity_lab.py','next-layout-lab-sources.zip','plantuml-intro.puml','broken.mmd']) assert.equal(savedTrainingFilename(value),value);
});

const catalog=[{filename:'quantity_lab.py',path:'course/topics/python-backend-foundation/labs/quantity_lab.py',href:'/learn/python-backend-foundation#python-type-hints-lab',topicSlug:'python-backend-foundation',kind:'core-files' as const}];
test('saved catalog guidance accepts exact published metadata without manufacturing a local file',()=>{
  assert.equal(matchSavedCatalogTrainingFile('«QUANTITY_LAB.PY»،',catalog),catalog[0]);
  assert.equal(matchSavedCatalogTrainingFile(catalog[0].path,catalog),catalog[0]);
  assert.equal(savedTrainingFilename(catalog[0].path),null);
  assert.equal(matchSavedCatalogTrainingFile('quantity_lab.py',[...catalog,...catalog]),null);
  for(const query of ['quantity','/tmp/quantity_lab.py','https://example.test/quantity_lab.py','course/topics/other/labs/quantity_lab.py','quantity_lab.py.bak']){
    assert.equal(matchSavedCatalogTrainingFile(query,catalog),null);
  }
});


test('saved print catalog metadata resolves exact name/path separately without claiming a cached copy',()=>{
  const slug='project-idea-mvp',filename='rubric-evidence-'+slug+'-print.html';
  const topic={slug,number:'01',title:'MVP',rubricPrintFilename:filename};
  const path='course/topics/'+slug+'/'+filename;
  for(const query of [filename,'«'+filename.toUpperCase()+'»،',path]){
    assert.deepEqual(matchSavedRubricPrintFilename(query,[topic]),{filename,path,href:'/learn/'+slug+'#reader-rubric-print',topic});
  }
  assert.equal(savedTrainingFilename(filename),filename);
  assert.equal(savedTrainingFilename(path),null);
  assert.equal(matchSavedRubricPrintFilename(filename,[{...topic,rubricPrintFilename:undefined}]),null);
  assert.equal(matchSavedRubricPrintFilename(filename,[topic,topic]),null);
  for(const query of ['/tmp/'+filename,'https://example.test/'+path,'wrong/'+path,filename+'.bak','rubric-evidence-'+slug+'.md'])
    assert.equal(matchSavedRubricPrintFilename(query,[topic]),null);
});

test('catalog guidance for additional example uses exact basename or archive path without claiming it is cached',()=>{
  const example={filename:'row_identity_lab.mjs',path:'course/topics/full-stack-journey-testing/examples/row_identity_lab.mjs',href:'/learn/full-stack-journey-testing#test-row-identity-proof',topicSlug:'full-stack-journey-testing',kind:'supplemental-examples' as const};
  const files=[...catalog,example];
  assert.equal(matchSavedCatalogTrainingFile('«ROW_IDENTITY_LAB.MJS»،',files),example);
  assert.equal(matchSavedCatalogTrainingFile(example.path,files),example);
  assert.equal(savedTrainingFilename(example.path),null);
  assert.equal(matchSavedCatalogTrainingFile('/tmp/'+example.filename,files),null);
  assert.equal(matchSavedCatalogTrainingFile(example.filename,[example,example]),null);
});
