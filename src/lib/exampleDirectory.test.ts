import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory,exampleDirectoryHref,exampleDirectoryKey,searchExampleDirectory} from './exampleDirectory';

test('authored directory has unique stable topic/heading destinations and projects metadata only',()=>{
  const topics=getAllTopics();
  const groups=exampleDirectory(topics);
  const entries=groups.flatMap(topic=>topic.entries);
  assert.equal(groups.length,58);
  assert.ok(entries.length>=209);
  assert.equal(new Set(entries.map(exampleDirectoryKey)).size,entries.length);
  for(const entry of entries){
    assert.deepEqual(Object.keys(entry),['slug','number','topicTitle','anchor','label']);
    assert.match(exampleDirectoryHref(entry),/^\/learn\/[a-z0-9-]+#[a-z][a-z0-9_-]*$/);
    assert.ok(!entry.anchor.startsWith('reader-'));
    assert.ok(!['react-search-practice','react-row-key-practice','frontend-catalog-practice'].includes(entry.anchor));
  }
  assert.equal(entries.filter(entry=>entry.anchor==='linux-resolved-path-proof').length,1);
});
test('directory excludes ambiguous or absent headings and never invents an interactive target',()=>{
  const groups=exampleDirectory([
    {slug:'one',number:'01',title:'One',htmlContent:'<h4 id="same">A</h4><div id="same"></div><h3 id="real">An <b>example</b></h3><h4 id="reader-only">Omit</h4><p id="not-a-heading">No</p><h4 id="empty"> </h4>'},
    {slug:'two',number:'02',title:'Two',htmlContent:'<div id="not-a-heading">No</div>'},
  ]);
  assert.deepEqual(groups,[{slug:'one',number:'01',title:'One',entries:[{slug:'one',number:'01',topicTitle:'One',anchor:'real',label:'An example'}]}]);
});
test('example search distinguishes topic numbers, exact anchor IDs and normalized public titles',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(topic=>topic.entries);
  for(const query of ['درس ٥١','۵۱','#51','موضوع 51']){
    assert.deepEqual(searchExampleDirectory(query,entries),entries.filter(entry=>entry.number==='51'));
  }
  for(const query of ['#linux-resolved-path-proof','LINUX-RESOLVED-PATH-PROOF','linux-server-operations#linux-resolved-path-proof']){
    assert.deepEqual(searchExampleDirectory(query,entries).map(entry=>entry.anchor),['linux-resolved-path-proof']);
  }
  assert.ok(searchExampleDirectory('الرَّابط الرَّمزي',entries).some(entry=>entry.anchor==='linux-resolved-path-proof'));
  assert.ok(searchExampleDirectory('CRC ZIP',entries).length===0); // body text isn't indexed
  for(const query of ['','    ','!!','#unknown-id','محاضرة ٢٠','موضوع 999'])assert.deepEqual(searchExampleDirectory(query,entries),[]);
});

test('pasted public section links resolve only exact indexed current-origin or local paths',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(topic=>topic.entries);
  const origin='https://course.example';
  const path='/learn/linux-server-operations#linux-resolved-path-proof';
  const expected=entries.filter(entry=>exampleDirectoryHref(entry)===path);
  assert.equal(expected.length,1);
  for(const query of [path,origin+path,'  '+origin+path+'  ']){
    assert.deepEqual(searchExampleDirectory(query,entries,origin),expected);
  }
  assert.deepEqual(searchExampleDirectory(path,entries),expected);
  assert.deepEqual(searchExampleDirectory(origin+path,entries),[]);
  for(const query of [
    'https://elsewhere.example'+path,'http://course.example'+path,
    origin+'.elsewhere.example'+path,'https://course.example@elsewhere.example'+path,
    'https://elsewhere.example@course.example'+path,'//course.example'+path,
    origin+'/learn/../'+path.slice(1),origin+path+'?private=marker',
    origin+'/learn/linux-server-operations?learner=marker#linux-resolved-path-proof',
    '/learn/linux-server-operations','/learn/srs#linux-resolved-path-proof',
    '/learn/linux-server-operations#reader-explanation',origin+'/learn/linux-server-operations#%6cinux-resolved-path-proof',
    '/LEARN/linux-server-operations#linux-resolved-path-proof',
    'srs#linux-resolved-path-proof','linux-server-operations#reader-explanation',
  ])assert.deepEqual(searchExampleDirectory(query,entries,origin),[],query);
});
