import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {pythonDataPracticeExamples} from './pythonDataPracticeExamples';
import {sqlitePracticeExamples} from './sqlitePracticeExamples';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {cachePracticeExamples,CACHE_PRACTICE_CANDIDATES,CACHE_PRACTICE_ID,CACHE_PRACTICE_ARCHIVE_ENTRY_ID,CACHE_PRACTICE_LINK} from './cachePracticeExamples';

test('cache simulations resolve six authentic source headers and exclude canonical files',()=>{
  const topics=exampleDirectory(getAllTopics());
  const resolved=cachePracticeExamples(topics);
  assert.equal(resolved.length,6);
  assert.deepEqual(resolved.map(i=>[i.entry.slug,i.entry.anchor,i.entry.codeFilenames[0]]),CACHE_PRACTICE_CANDIDATES.map(i=>[i.slug,i.anchor,i.filename]));
  assert.ok(resolved.every(item=>item.runtime.startsWith('Python 3.11+')));
  assert.match(resolved.find(i=>i.filename==='cache_shared_miss_lab.py')!.runtime,/asyncio/);
  assert.match(resolved.find(i=>i.filename==='negative_cache_lab.py')!.runtime,/simulated clock/);
  const other=new Set([...pythonDataPracticeExamples(topics),...sqlitePracticeExamples(topics)].map(i=>i.slug+'#'+i.anchor));
  assert.ok(resolved.every(i=>!other.has(i.slug+'#'+i.anchor)));
  const subset=topics.filter(t=>t.slug==='redis-optional-infrastructure');
  assert.equal(cachePracticeExamples(subset).length,5);
  assert.equal(resolvePythonCopyOnlyPracticeExamples(subset,[{slug:'redis-optional-infrastructure',anchor:'cache-aside-clock-local-lab',filename:'cache_clock_lab.py'}]).length,0);
  assert.equal(cachePracticeExamples([...subset,...subset]).length,0);
  const missing=subset.map(t=>({...t,entries:t.entries.filter(e=>e.anchor!=='cache-schema-version-proof')}));
  assert.equal(cachePracticeExamples(missing).length,4);
  const renamed=subset.map(t=>({...t,entries:t.entries.map(e=>e.anchor==='cache-schema-version-proof'?{...e,codeFilenames:['other.py']}:e)}));
  assert.equal(cachePracticeExamples(renamed).length,4);
  assert.doesNotMatch(renderArchiveExampleDirectory(renamed,true),/data-cache-practice="redis-optional-infrastructure#cache-schema-version-proof"/);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+CACHE_PRACTICE_ID+'"'));
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),new RegExp('index\\.html#'+CACHE_PRACTICE_ARCHIVE_ENTRY_ID));
});

test('partial Redis and Auth bundles include only authentic local cache examples and the exact return',()=>{
  for(const [slug,count] of [['redis-optional-infrastructure',5],['auth-permissions',1]] as const){
    const topic=getAllTopics().find(t=>t.slug===slug)!;
    const archive=buildCourseMaterialsExportFiles('2026-12-28T00:52:00Z',[topic],[],[],[]);
    function content(path:string){
      const file=archive.find(f=>f.path===path);
      assert.ok(file,path);
      return typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
    }
    assert.match(content('index.html'),new RegExp('id="'+CACHE_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
    assert.match(content('index.html'),new RegExp(CACHE_PRACTICE_LINK));
    const html=content('resources/examples.html');
    assert.match(html,new RegExp('index\\.html#'+CACHE_PRACTICE_ARCHIVE_ENTRY_ID));
    assert.equal((html.match(/data-cache-practice=/g)||[]).length,count);
    for(const item of CACHE_PRACTICE_CANDIDATES){
      assert.ok(!archive.some(f=>f.path.endsWith('/'+item.filename)));
      assert.equal(html.includes('data-cache-practice="'+item.slug+'#'+item.anchor+'"'),item.slug===slug);
    }
  }
});
