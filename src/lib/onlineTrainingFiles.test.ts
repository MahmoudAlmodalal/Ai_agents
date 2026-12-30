import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { onlineTrainingFiles } from './onlineTrainingFiles';

test('online filename directory projects all seven actual training resource groups with unique archive paths',()=>{
  const entries=onlineTrainingFiles(getAllTopics());
  assert.equal(entries.length,77);
  assert.equal(new Set(entries.map(entry=>entry.path)).size,77);
  assert.deepEqual(['core-files','core-packs','diagram-files','production-files','production-worksheets','training-log','next-action-card'].map(kind=>entries.filter(entry=>entry.kind===kind).length),[53,3,5,7,7,1,1]);
  assert.ok(entries.every(entry=>entry.href.startsWith('/')&&entry.href.includes('#')&&!entry.href.startsWith('//')));
  const pack=entries.find(entry=>entry.filename==='next-layout-lab-sources.zip');
  assert.equal(pack?.path,'course/topics/nextjs-app-router/build-sources/README.md');
  assert.equal(pack?.href,'/learn/nextjs-app-router#next-navigation-state-example');
  const quantity=entries.find(entry=>entry.filename==='quantity_lab.py');
  assert.equal(quantity?.path,'course/topics/python-backend-foundation/labs/quantity_lab.py');
  assert.equal(quantity?.href,'/learn/python-backend-foundation#python-type-hints-lab');
  const partial=onlineTrainingFiles(getAllTopics().filter(topic=>topic.slug!=='python-backend-foundation'));
  assert.equal(partial.some(entry=>entry.filename==='quantity_lab.py'),false);
});

test('additional sources are a separate discoverable group with exact verified heading links and no guessed absent entry',async()=>{
  const {onlineSupplementalTrainingFiles}=await import('./onlineTrainingFiles');
  const {searchTrainingFiles}=await import('./trainingFileSearch');
  const topics=getAllTopics(), core=onlineTrainingFiles(topics), extra=onlineSupplementalTrainingFiles(topics);
  assert.equal(core.length,77);
  assert.equal(extra.length,3);
  assert.equal(new Set([...core,...extra].map(file=>file.path)).size,80);
  for(const file of extra){
    assert.equal(file.kind,'supplemental-examples');
    assert.match(file.path,/\/examples\//);
    assert.deepEqual(searchTrainingFiles(file.filename,[...core,...extra]).files,[file]);
    assert.deepEqual(searchTrainingFiles(file.path,[...core,...extra]).files,[file]);
    assert.equal(searchTrainingFiles('/tmp/'+file.filename,[...core,...extra]).mode,'none');
    const slug=file.href.split('#')[0].split('/').at(-1)!;
    const topic=topics.find(topic=>topic.slug===slug)!;
    assert.deepEqual(onlineSupplementalTrainingFiles([topic]),[file]);
    assert.deepEqual(onlineSupplementalTrainingFiles([{...topic,htmlContent:topic.htmlContent.replace('<!-- reader-example-return:'+file.href.split('#')[1]+' -->','')}]),[]);
  }
});

test('production CSV inputs are separate metadata-only entries with exact archive paths and destinations',async()=>{
  const {onlineProductionDataFiles}=await import('./onlineTrainingFiles');
  const {searchTrainingFiles}=await import('./trainingFileSearch');
  const {PRODUCTION_CSV_SAMPLE_RESOURCES,productionCsvSampleAnchor}=await import('@/src/data/productionCsvSamples');
  const entries=onlineProductionDataFiles();
  assert.equal(entries.length,3);
  assert.deepEqual(entries.map(x=>[x.filename,x.path,x.href,x.kind]),PRODUCTION_CSV_SAMPLE_RESOURCES.map(x=>[x.filename,x.path,'/learn/production/18#'+productionCsvSampleAnchor(x.filename),'production-data']));
  for(const entry of entries){
    assert.deepEqual(Object.keys(entry),['kind','filename','path','label','href']);
    assert.deepEqual(searchTrainingFiles(entry.filename,entries).files,[entry]);
    assert.deepEqual(searchTrainingFiles(entry.path,entries).files,[entry]);
    assert.equal(searchTrainingFiles('/tmp/'+entry.filename,entries).mode,'none');
  }
  assert.equal(searchTrainingFiles('assignment',entries).files.length,3);
});


test('model comparison materials remain two distinct searchable public files outside the core count',async()=>{
  const {onlineModelComparisonFiles}=await import('./onlineTrainingFiles');
  const {MODEL_COMPARISON_MATERIALS}=await import('../data/modelComparisonMaterials');
  const {searchTrainingFiles}=await import('./trainingFileSearch');
  const core=onlineTrainingFiles(getAllTopics()),extra=onlineModelComparisonFiles();
  assert.equal(core.length,77);
  assert.equal(extra.length,2);
  assert.deepEqual(extra.map(({filename,path,href})=>({filename,path,href})),MODEL_COMPARISON_MATERIALS.map(({filename,path,href})=>({filename,path,href})));
  for(const file of extra){
    assert.deepEqual(searchTrainingFiles(file.filename,[...core,...extra]),{mode:'exact-name',files:[file]});
    assert.deepEqual(searchTrainingFiles(file.path,[...core,...extra]),{mode:'exact-path',files:[file]});
    assert.equal(searchTrainingFiles('/tmp/'+file.filename,[...core,...extra]).mode,'none');
    assert.ok(!core.some(item=>item.path===file.path));
    assert.equal(file.kind,'model-comparison-materials');
    assert.ok(!('contents' in file));
  }
});


test('all public directory shortcuts project only reviewed names and stable real card fragments',async()=>{
  const {onlineTrainingDirectoryShortcuts,onlineSupplementalTrainingFiles,onlineProductionDataFiles,onlineCaseStudyTrainingFiles,onlineModelComparisonFiles}=await import('./onlineTrainingFiles');
  const {trainingFileEntryId}=await import('./trainingFileIndex');
  const topics=getAllTopics();
  const actual=[...onlineTrainingFiles(topics),...onlineSupplementalTrainingFiles(topics),...onlineProductionDataFiles(),...onlineCaseStudyTrainingFiles(),...onlineModelComparisonFiles()];
  const projected=onlineTrainingDirectoryShortcuts(topics);
  assert.equal(projected.length,actual.length);
  assert.equal(new Set(projected.map(item=>item.href)).size,projected.length);
  assert.deepEqual(projected,actual.map(({filename,path,label})=>({filename,path,label,href:'/learn/training-files#'+trainingFileEntryId(path)})));
  for(const item of projected)assert.deepEqual(Object.keys(item).sort(),['filename','href','label','path']);
});
