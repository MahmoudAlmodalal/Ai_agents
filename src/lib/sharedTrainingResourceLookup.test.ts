import test from 'node:test';
import assert from 'node:assert/strict';
import { matchSharedTrainingResource } from '@/src/utils/searchUtils';
import { COURSE_NEXT_ACTION_RESOURCE, LOCAL_LAB_LOG_RESOURCE } from '@/src/data/sharedTrainingResources';

test('only exact authored common training resource filenames and archive paths match', () => {
  for (const resource of [COURSE_NEXT_ACTION_RESOURCE, LOCAL_LAB_LOG_RESOURCE]) {
    for (const input of [resource.filename, resource.path, '«' + resource.filename.toUpperCase() + '»،', '\u200e' + resource.path + '\u200f']) {
      assert.deepEqual(matchSharedTrainingResource(input), resource);
    }
    for (const input of [resource.filename.split('.')[0], resource.filename + '.bak', '/' + resource.path, 'some/' + resource.filename, 'https://example.test/' + resource.filename, resource.filename + '?download=1']) {
      assert.equal(matchSharedTrainingResource(input), null, input);
    }
  }
  assert.equal(matchSharedTrainingResource('qa-evidence.md'), null);
});

test('the case study file matches its exact published name or archive path, never as a blank resource', async () => {
  const {matchCaseStudyTrainingResource}=await import('@/src/utils/searchUtils');
  const {BORROWHUB_ACCEPTANCE_PACK_RESOURCE}=await import('@/src/data/sharedTrainingResources');
  const resource=BORROWHUB_ACCEPTANCE_PACK_RESOURCE;
  for(const value of [resource.filename,resource.path,'«'+resource.filename.toUpperCase()+'»،']){
    assert.deepEqual(matchCaseStudyTrainingResource(value),resource);
    assert.equal(matchSharedTrainingResource(value),null);
  }
  for(const value of ['/tmp/'+resource.filename,'https://example.invalid/'+resource.path,resource.filename+'.bak','borrowhub-acceptance','resources/project-drafts/'+resource.filename]){
    assert.equal(matchCaseStudyTrainingResource(value),null,value);
  }
});

test('production CSV lookup matches exactly the three public samples, not local paths or learner files',async()=>{
  const {matchProductionCsvResource,matchCaseStudyTrainingResource}=await import('@/src/utils/searchUtils');
  const {PRODUCTION_CSV_SAMPLE_RESOURCES,productionCsvSampleAnchor}=await import('@/src/data/productionCsvSamples');
  assert.equal(PRODUCTION_CSV_SAMPLE_RESOURCES.length,3);
  for(const sample of PRODUCTION_CSV_SAMPLE_RESOURCES){
    const expected={...sample,href:'/learn/production/18#'+productionCsvSampleAnchor(sample.filename)};
    for(const value of [sample.filename,sample.path,'«'+sample.filename.toUpperCase()+'»،','\u200e'+sample.path+'\u200f']){
      assert.deepEqual(matchProductionCsvResource(value),expected);
      assert.equal(matchSharedTrainingResource(value),null);
      assert.equal(matchCaseStudyTrainingResource(value),null);
      assert.ok(!Object.hasOwn(expected,'contents'));
    }
    for(const value of [sample.filename.replace(/\.csv$/,''),'/tmp/'+sample.filename,'/'+sample.path,'other/'+sample.filename,sample.filename+'.bak','https://example.invalid/'+sample.path,sample.filename+'?download=1']){
      assert.equal(matchProductionCsvResource(value),null,value);
    }
  }
  assert.equal(matchProductionCsvResource('resources/production-data/absent.csv'),null);
});

test('all seven blank production worksheets match only exact names or their published archive paths',async()=>{
  const {matchProductionWorksheetResource,matchProductionCsvResource,matchCaseStudyTrainingResource}=await import('@/src/utils/searchUtils');
  const {PRODUCTION_WORKSHEETS,productionWorksheetPath}=await import('@/src/lib/productionAnchors');
  assert.equal(PRODUCTION_WORKSHEETS.length,7);
  for(const item of PRODUCTION_WORKSHEETS){
    const path='resources/production-worksheets/'+item.artifact;
    const expected={filename:item.artifact,path,href:productionWorksheetPath(item.lesson,item.id),title:'قالب محاضرة '+item.lesson+' · '+item.title,lesson:item.lesson,id:item.id};
    for(const query of [item.artifact,path,'«'+item.artifact.toUpperCase()+'»،','\u200e'+path+'\u200f']){
      assert.deepEqual(matchProductionWorksheetResource(query),expected);
      assert.equal(matchSharedTrainingResource(query),null);
      assert.equal(matchProductionCsvResource(query),null);
      assert.equal(matchCaseStudyTrainingResource(query),null);
    }
    for(const query of [item.artifact.replace(/\.md$/,''),'/tmp/'+item.artifact,'/'+path,'docs/'+item.artifact,item.artifact+'.bak','https://example.invalid/'+path,item.artifact+'?x=1']){
      assert.equal(matchProductionWorksheetResource(query),null,query);
    }
  }
  assert.equal(matchProductionWorksheetResource('docs/OPERATIONS_RUNBOOK.md'),null);
});


test('comparison materials match only published names and archive paths with no learner-data inference',async()=>{
  const {matchModelComparisonResource}=await import('@/src/utils/searchUtils');
  const {MODEL_COMPARISON_LINKS}=await import('@/src/data/modelComparisonResourceMeta');
  for(const item of MODEL_COMPARISON_LINKS){
    for(const input of [item.filename,item.path,'«'+item.filename.toUpperCase()+'»،','\u200e'+item.path+'\u200f']){
      const result=matchModelComparisonResource(input);
      assert.equal(result?.href,item.href);
      assert.equal(result?.scope,item.scope);
      assert.equal(result?.path,item.path);
      assert.ok(!Object.hasOwn(result!,'contents'));
      assert.equal(matchSharedTrainingResource(input),null);
    }
    for(const input of [item.filename.split('.')[0],'/tmp/'+item.filename,'/'+item.path,item.filename+'.bak','https://example.invalid/'+item.path,item.filename+'?download=1']){
      assert.equal(matchModelComparisonResource(input),null,input);
    }
  }
});
