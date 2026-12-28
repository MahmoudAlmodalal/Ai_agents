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
