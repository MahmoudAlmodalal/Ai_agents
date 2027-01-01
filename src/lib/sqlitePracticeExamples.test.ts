import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {SQLITE_PRACTICE_ID,SQLITE_PRACTICE_ARCHIVE_ENTRY_ID,SQLITE_PRACTICE_CANDIDATES,sqlitePracticeExamples} from './sqlitePracticeExamples';
import {LOCAL_LABS} from '../data/localLabs';
import {STANDALONE_PYTHON_LABS} from '../data/standalonePythonLabs';
import {STANDALONE_FRAMEWORK_LABS} from '../data/standaloneFrameworkLabs';
import {SUPPLEMENTAL_EXAMPLE_SOURCES} from '../data/supplementalExampleSources';

test('SQLite practice indexes only exact authored copy-only examples and distinguishes temporary files',()=>{
  const topics=exampleDirectory(getAllTopics());
  const practices=sqlitePracticeExamples(topics);
  assert.equal(practices.length,21);
  assert.deepEqual(practices.map(item=>[item.entry.slug,item.entry.anchor,item.entry.codeFilenames[0]]),SQLITE_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  const excluded=new Set([...LOCAL_LABS,...STANDALONE_PYTHON_LABS,...STANDALONE_FRAMEWORK_LABS,...SUPPLEMENTAL_EXAMPLE_SOURCES].map(item=>item.slug+'#'+item.anchor));
  assert.ok(practices.every(item=>!excluded.has(item.slug+'#'+item.anchor)));
  assert.deepEqual(practices.filter(item=>item.runtime.includes('temporary files')).map(item=>item.filename),['conditional_stock.py','wal_snapshot_lab.py','outbox_lab.py','replay_atomicity_lab.py']);
  assert.equal(practices.filter(item=>item.runtime.includes(':memory:')).length,17);
  const subset=topics.filter(topic=>topic.slug==='services-selectors');
  assert.equal(sqlitePracticeExamples(subset).length,8);
  const renamed=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='services-seed-conflict-proof'?{...entry,codeFilenames:['changed.py']}:entry)}));
  assert.deepEqual(sqlitePracticeExamples(renamed).map(item=>item.filename),['conditional_stock.py','wal_snapshot_lab.py','outbox_lab.py','replace_relation_lab.py','batch_atomicity_lab.py','replay_atomicity_lab.py','selector_read_failure_lab.py']);
  assert.equal(sqlitePracticeExamples([...subset,...subset]).length,0);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+SQLITE_PRACTICE_ID+'"'));
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),new RegExp('index\\.html#'+SQLITE_PRACTICE_ARCHIVE_ENTRY_ID));
});

test('partial materials with a subset of SQLite examples use the exact local return and no separate downloads',()=>{
  const services=getAllTopics().find(topic=>topic.slug==='services-selectors')!;
  const files=buildCourseMaterialsExportFiles('2026-12-27T18:40:00Z',[services],[],[],[]);
  const read=(path:string)=>{
    const file=files.find(file=>file.path===path);assert.ok(file,path);
    return typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  };
  const index=read('index.html'),examples=read('resources/examples.html');
  assert.match(index,new RegExp('id="'+SQLITE_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
  assert.match(index,/8 تجربة Python وSQLite للنسخ/);
  assert.match(examples,new RegExp('id="'+SQLITE_PRACTICE_ID+'"[^>]*>[^<]*\\(8\\)'));
  assert.match(examples,new RegExp('href="../index\\.html#'+SQLITE_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
  assert.equal((examples.match(/data-sqlite-practice="/g)||[]).length,8);
  assert.doesNotMatch(examples,/data-sqlite-practice="relational-erd-design#/);
  for(const item of SQLITE_PRACTICE_CANDIDATES.filter(item=>item.slug===services.slug)){
    assert.match(examples,new RegExp('data-sqlite-practice="'+item.slug+'#'+item.anchor+'"'));
    assert.ok(!files.some(file=>file.path.endsWith('/'+item.filename)));
  }
});
