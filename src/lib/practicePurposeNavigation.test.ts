import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {pythonDataPracticeExamples} from './pythonDataPracticeExamples';
import {sqlitePracticeExamples} from './sqlitePracticeExamples';
import {practicePurposeNavigation} from './practicePurposeNavigation';
import {buildCourseMaterialsExportFiles} from './learningExport';

const topics=exampleDirectory(getAllTopics());
test('Python and SQLite groups answer four and three learner goals without dropping or duplicating any examples',()=>{
  const specs=[
    ['python-data',pythonDataPracticeExamples(topics),[['values',2],['csv',3],['runtime',3],['api',4]]],
    ['sqlite',sqlitePracticeExamples(topics),[['relations',3],['write',4],['report',5]]],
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
  assert.equal(practicePurposeNavigation('framework',pythonDataPracticeExamples(topics)),null);
});

test('focused material ZIPs show only purposes with included authentic examples and preserve exact internal returns',()=>{
  const cases=[
    ['backend-architecture-api-contracts','python-data','api',4],
    ['services-selectors','sqlite','write',4],
    ['database-performance-engineering','sqlite','report',5],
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
