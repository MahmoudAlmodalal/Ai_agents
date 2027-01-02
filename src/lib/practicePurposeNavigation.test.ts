import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {pythonDataPracticeExamples} from './pythonDataPracticeExamples';
import {sqlitePracticeExamples} from './sqlitePracticeExamples';
import {frameworkPracticeExamples} from './frameworkPracticeExamples';
import {nodePracticeExamples} from './nodePracticeExamples';
import {gitPracticeExamples} from './gitPracticeExamples';
import {postgresPracticeExamples} from './postgresPracticeExamples';
import {typescriptPracticeExamples} from './typescriptPracticeExamples';
import {practicePurposeNavigation} from './practicePurposeNavigation';
import {buildCourseMaterialsExportFiles} from './learningExport';

const topics=exampleDirectory(getAllTopics());
test('Python, SQLite, PostgreSQL, framework, Node, TypeScript and Git groups preserve all actual examples and their order',()=>{
  const specs=[
    ['python-data',pythonDataPracticeExamples(topics),[['values',3],['csv',3],['runtime',7],['artifacts',4],['api',6]]],
    ['sqlite',sqlitePracticeExamples(topics),[['relations',3],['write',8],['report',10]]],
    ['postgres',postgresPracticeExamples(topics),[['constraints',4],['schema',2],['write',5],['report',1]]],
    ['framework',frameworkPracticeExamples(topics),[['django',13],['fastapi',10]]],
    ['node',nodePracticeExamples(topics),[['node-only',18],['playwright',2]]],
    ['typescript',typescriptPracticeExamples(topics),[['boundary',4],['identity',3],['state',3]]],
    ['git',gitPracticeExamples(topics),[['branches',10],['agent',2],['delivery',3]]],
  ] as const;
  for(const [kind,items,expected] of specs){
    const navigation=practicePurposeNavigation(kind,items)!;
    assert.equal(navigation.id,kind+'-practice-purpose-index');
    assert.deepEqual(navigation.groups.map(group=>[group.id,group.items.length]),expected.map(([key,count])=>[kind+'-practice-purpose-'+key,count]));
    assert.deepEqual(navigation.groups.flatMap(group=>group.items),items);
    assert.equal(new Set(navigation.groups.flatMap(group=>group.items.map(item=>item.slug+'#'+item.anchor))).size,items.length);
    const nav=practicePurposeNavigation(kind,[])!;
    assert.deepEqual(nav.groups,[]);
    const unusual={...items[0],filename:'unexpected-source.py'};
    const fallback=practicePurposeNavigation(kind,[unusual])!;
    assert.deepEqual(fallback.groups.map(group=>[group.id,group.items]),[[kind+'-practice-purpose-other',[unusual]]]);
  }
  assert.equal(practicePurposeNavigation('unclassified',pythonDataPracticeExamples(topics)),null);
});

test('focused material ZIPs show only purposes with included authentic examples and preserve exact internal returns',()=>{
  const cases=[
    ['backend-architecture-api-contracts','python-data','api',5],
    ['database-performance-engineering','sqlite','report',9],
    ['auth-permissions','framework','fastapi',1],
    ['relational-erd-design','postgres','constraints',2],
    ['services-selectors','postgres','write',4],
    ['database-performance-engineering','postgres','report',1],
    ['django-backend','framework','django',9],
    ['backend-architecture-api-contracts','node','node-only',3],
  ] as const;
  for(const [slug,kind,purpose,count] of cases){
    const topic=getAllTopics().find(t=>t.slug===slug)!;
    const files=buildCourseMaterialsExportFiles('2026-12-27T21:21:00Z',[topic],[],[],[]);
    const file=files.find(f=>f.path==='resources/examples.html')!;
    const html=typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
    const ids=[...html.matchAll(new RegExp('id="('+kind+'-practice-purpose-[^"]+)"','g'))].map(m=>m[1]);
    assert.deepEqual(ids,[kind+'-practice-purpose-index',kind+'-practice-purpose-'+purpose]);
    assert.equal((html.match(new RegExp('data-'+kind+'-practice=','g'))||[]).length,count);
    assert.match(html,new RegExp('href="#'+kind+'-practice-purpose-'+purpose+'"'));
    assert.match(html,new RegExp('href="#'+kind+'-practice-purpose-index"'));
  }
});

test('a full-stack testing-only materials pack has built-in and Playwright groups, not just one environment',()=>{
  const topic=getAllTopics().find(item=>item.slug==='full-stack-journey-testing')!;
  const archive=buildCourseMaterialsExportFiles('2026-12-27T21:42:00Z',[topic],[],[],[]);
  const file=archive.find(f=>f.path==='resources/examples.html')!;
  const html=typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  assert.match(html,/id="node-practice-purpose-node-only"/);
  assert.match(html,/id="node-practice-purpose-playwright"/);
  assert.equal((html.match(/data-node-practice=/g)||[]).length,3);
  assert.match(html,/data-node-practice="full-stack-journey-testing#test-async-boundary-proof"/);
});

test('services-only materials distinguish seven writing labs from the selector read-error lab',()=>{
  const topic=getAllTopics().find(item=>item.slug==='services-selectors')!;
  const partial=exampleDirectory([topic]);
  const navigation=practicePurposeNavigation('sqlite',sqlitePracticeExamples(partial))!;
  assert.deepEqual(navigation.groups.map(group=>[group.id,group.items.length]),[
    ['sqlite-practice-purpose-write',7],['sqlite-practice-purpose-report',1],
  ]);
  const archive=buildCourseMaterialsExportFiles('2026-12-27T22:40:00Z',[topic],[],[],[]);
  const file=archive.find(f=>f.path==='resources/examples.html')!;
  const html=typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  assert.match(html,/id="sqlite-practice-purpose-write"/);
  assert.match(html,/id="sqlite-practice-purpose-report"/);
  assert.doesNotMatch(html,/id="sqlite-practice-purpose-relations"/);
  assert.equal((html.match(/data-sqlite-practice=/g)||[]).length,8);
  assert.match(html,/data-sqlite-practice="services-selectors#services-read-failure-proof"/);
  for(const group of navigation.groups){
    assert.ok(html.includes('href="#'+group.id+'"'));
  }
});
