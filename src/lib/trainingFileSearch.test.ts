import test from 'node:test';
import assert from 'node:assert/strict';
import { onlineTrainingFiles } from './onlineTrainingFiles';
import { getAllTopics } from './topicRegistry';
import { searchTrainingFiles, exactTrainingFileMatches, trainingPackReadmeChoices } from './trainingFileSearch';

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

test('copy-only code-header matches are separate from actual downloads and do not guess a path',async()=>{
  const {exampleDirectory}=await import('./exampleDirectory');
  const {onlineSupplementalTrainingFiles,onlineProductionDataFiles}=await import('./onlineTrainingFiles');
  const {trainingCodeReferences,findTrainingCodeReferences}=await import('./trainingFileSearch');
  const topics=getAllTopics(),files=[...entries,...onlineSupplementalTrainingFiles(topics),...onlineProductionDataFiles()];
  const examples=exampleDirectory(topics).flatMap(topic=>topic.entries);
  const references=trainingCodeReferences(examples,files);
  assert.ok(references.length>50);
  assert.equal(new Set(references.map(ref=>ref.key)).size,references.length);
  for(const ref of references){
    assert.ok(!files.some(file=>file.filename.toLowerCase()===ref.filename.toLowerCase()));
    const original=examples.find(entry=>'/learn/'+entry.slug+'#'+entry.anchor===ref.href);
    assert.ok(original?.codeFilenames.includes(ref.filename));
  }
  for(const query of ['read_revalidation_lab.mjs','«READ_REVALIDATION_LAB.MJS»،','\u200eread_revalidation_lab.mjs\u200f']){
    assert.deepEqual(findTrainingCodeReferences(query,references).map(ref=>ref.href),['/learn/frontend-backend-integration#api-read-revalidation-proof']);
  }
  for(const query of ['folder/read_revalidation_lab.mjs','/tmp/read_revalidation_lab.mjs','https://example.test/read_revalidation_lab.mjs','read_revalidation_lab.mjs.bak','quantity_lab.py','runbook.md']){
    assert.deepEqual(findTrainingCodeReferences(query,references),[],query);
  }
  for(const [query,href] of [
    ['read_revalidation','/learn/frontend-backend-integration#api-read-revalidation-proof'],
    ['cache_filter_key_lab','/learn/redis-optional-infrastructure#cache-filter-key-proof'],
    ['csv_literal_cells_lab.p','/learn/python-backend-foundation#python-csv-literal-cells-proof'],
  ])assert.deepEqual(findTrainingCodeReferences(query,references).map(ref=>ref.href),[href],query);
  for(const query of ['folder/cache_filter_key_lab','cache_filter_key_lab.js','app/layout-lab/template','/tmp/csv_literal_cells_lab'])
    assert.deepEqual(findTrainingCodeReferences(query,references),[],query);
  const first=examples.find(entry=>entry.codeFilenames.includes('read_revalidation_lab.mjs'))!;
  const ambiguous=trainingCodeReferences([first,{...first,slug:'different-topic',anchor:'other-example'}],files);
  assert.equal(findTrainingCodeReferences(first.codeFilenames[0],ambiguous).length,2);
});

test('explicit optional training paths resolve to copy-only explanation, never a guessed archive path',async()=>{
  const {exampleDirectory}=await import('./exampleDirectory');
  const {trainingCodeReferences,findTrainingCodeReferences}=await import('./trainingFileSearch');
  const references=trainingCodeReferences(exampleDirectory(getAllTopics()).flatMap(t=>t.entries),entries);
  for(const [path,href] of [
    ['app/layout-lab/template.jsx','/learn/nextjs-app-router#next-template-boundary-proof'],
    ['app/render-dynamic-lab/page.jsx','/learn/vercel-frontend-deployment#next-server-render-env-proof'],
  ]){
    assert.equal(searchTrainingFiles(path,entries).mode,'none');
    assert.deepEqual(findTrainingCodeReferences('“'+path.toUpperCase()+'”',references).map(e=>e.href),[href]);
    for(const query of ['src/'+path,'./'+path,'/tmp/'+path,path+'.bak','https://else.invalid/'+path])
      assert.deepEqual(findTrainingCodeReferences(query,references),[]);
  }
  assert.deepEqual(findTrainingCodeReferences('app/page.jsx',references),[]);
});

test('copy-only training search uses unique exact runtime context and leaves the offline index without current metadata',async()=>{
  const {exampleDirectory}=await import('./exampleDirectory');
  const {coursePracticeSearchContexts}=await import('./coursePracticeSearchContext');
  const {trainingCodeReferences}=await import('./trainingFileSearch');
  const {onlineSupplementalTrainingFiles,onlineProductionDataFiles}=await import('./onlineTrainingFiles');
  const topics=getAllTopics(),directory=exampleDirectory(topics);
  const examples=directory.flatMap(group=>group.entries);
  const files=[...entries,...onlineSupplementalTrainingFiles(topics),...onlineProductionDataFiles()];
  const contexts=coursePracticeSearchContexts(directory);
  const refs=trainingCodeReferences(examples,files,contexts);
  const offline=trainingCodeReferences(examples,files);
  assert.deepEqual(refs.map(({practice,...ref})=>ref),offline);
  assert.equal(refs.filter(ref=>ref.practice).length,contexts.length);
  for(const context of contexts){
    const ref=refs.find(ref=>ref.href==='/learn/'+context.key&&ref.filename===context.filename)!;
    assert.deepEqual(ref.practice,{runtime:context.runtime,limit:context.limit});
  }
  assert.ok(offline.every(ref=>!Object.hasOwn(ref,'practice')));
  const exact=contexts.find(context=>context.filename==='reset_baseline_lab.html')!;
  const topic=directory.filter(group=>group.slug==='frontend-incremental-implementation');
  const scoped=coursePracticeSearchContexts(topic);
  assert.ok(scoped.some(context=>context.key===exact.key));
  assert.ok(scoped.every(context=>context.key.startsWith('frontend-incremental-implementation#')));
  const ambiguous=trainingCodeReferences(examples,files,[exact,{...exact,runtime:'unverified'}]);
  assert.ok(ambiguous.every(ref=>!Object.hasOwn(ref,'practice')));
  const wrong=trainingCodeReferences(examples,files,[{...exact,filename:'wrong.html'}]);
  assert.ok(wrong.every(ref=>!Object.hasOwn(ref,'practice')));
});

test('only verified topic-bound training listings offer a saved lesson card, not proof of file availability',async()=>{
  const {savedTrainingFileLessonSlug}=await import('./trainingFileSearch');
  const {onlineSupplementalTrainingFiles,onlineProductionDataFiles,onlineCaseStudyTrainingFiles,onlineModelComparisonFiles}=await import('./onlineTrainingFiles');
  const topics=getAllTopics();
  const files=[...entries,...onlineSupplementalTrainingFiles(topics),...onlineProductionDataFiles(),...onlineCaseStudyTrainingFiles(),...onlineModelComparisonFiles()];
  const eligible=files.filter(file=>savedTrainingFileLessonSlug(file));
  assert.equal(eligible.length,64);
  for(const file of eligible){
    const slug=savedTrainingFileLessonSlug(file)!;
    assert.ok(topics.some(topic=>topic.slug===slug));
    assert.ok(file.href.startsWith('/learn/'+slug+'#'));
  }
  for(const kind of ['production-files','production-worksheets','training-log','next-action-card','production-data','case-study-drafts','model-comparison-materials']){
    assert.ok(files.filter(file=>file.kind===kind).every(file=>savedTrainingFileLessonSlug(file)===null),kind);
  }
  for(const href of ['https://else.invalid/learn/python-backend-foundation#x','/learn/production/18#x','/learn/python-backend-foundation','/learn/python-backend-foundation?x=1#x','/learn/python-backend-foundation#x?private=1']){
    assert.equal(savedTrainingFileLessonSlug({kind:'core-files',href}),null,href);
  }
});

test('exact file recovery uses only projected names and paths without partial or guessed targets',()=>{
  const pack=entries.find(entry=>entry.filename==='react-row-keys-sources.zip')!;
  const projection={filename:pack.filename,path:pack.path,href:'/directory#reviewed-entry'};
  assert.deepEqual(exactTrainingFileMatches('«REACT-ROW-KEYS-SOURCES.ZIP»',[projection]),{mode:'exact-name',files:[projection]});
  assert.deepEqual(exactTrainingFileMatches(pack.path,[projection]),{mode:'exact-path',files:[projection]});
  for(const query of ['react-row-keys-sources','sources zip','/tmp/'+pack.filename,'https://example.com/'+pack.filename,'README.md','']){
    assert.equal(exactTrainingFileMatches(query,[projection]),null,query);
  }
  const other={...projection,path:'course/other/README.md',href:'/directory#other-entry'};
  assert.deepEqual(exactTrainingFileMatches(pack.filename,[projection,other])?.files,[projection,other]);
  assert.deepEqual(exactTrainingFileMatches(other.path,[projection,other])?.files,[other]);
});

test('bare README offers actual pack instruction paths without treating it as an exact file result',()=>{
  for(const query of ['README.md','«README.MD»،','\u200eREADME.md\u200f']){
    const choices=trainingPackReadmeChoices(query,entries);
    assert.deepEqual(choices.map(item=>item.filename),['next-layout-lab-sources.zip','next-public-build-sources.zip','react-row-keys-sources.zip']);
    assert.equal(searchTrainingFiles(query,entries).mode,'none');
    for(const choice of choices){
      assert.match(choice.path,/^course\/topics\/.+\/README\.md$/);
      assert.deepEqual(exactTrainingFileMatches(choice.path,entries)?.files,[choice]);
    }
  }
  for(const query of ['README','/tmp/README.md','https://example.invalid/README.md','docs/README.md','README.md.bak']){
    assert.deepEqual(trainingPackReadmeChoices(query,entries),[],query);
  }
  const pack=entries.find(item=>item.kind==='core-packs')!;
  assert.ok(!trainingPackReadmeChoices('README.md',[...entries,{...pack}]).some(item=>item.path===pack.path));
  assert.deepEqual(trainingPackReadmeChoices('README.md',[]),[]);
});
