import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {nodePracticeExamples} from './nodePracticeExamples';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {typescriptPracticeExamples,TYPESCRIPT_PRACTICE_CANDIDATES,TYPESCRIPT_PRACTICE_ID,TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID,TYPESCRIPT_PRACTICE_LINK} from './typescriptPracticeExamples';

test('TypeScript practice resolves eleven authentic source headers and never infers a compiler requirement from an extension',()=>{
  const topics=exampleDirectory(getAllTopics());
  const resolved=typescriptPracticeExamples(topics);
  assert.equal(resolved.length,11);
  assert.deepEqual(resolved.map(i=>[i.entry.slug,i.entry.anchor,i.entry.codeFilenames[0]]),TYPESCRIPT_PRACTICE_CANDIDATES.map(i=>[i.slug,i.anchor,i.filename]));
  assert.ok(resolved.every(item=>item.runtime==='TypeScript 5.9 · tsc + Node.js 24'));
  assert.match(resolved.find(i=>i.filename==='note_patch_lab.ts')!.limit,/exactOptionalPropertyTypes/);
  assert.match(resolved.find(i=>i.filename==='indexed_lookup_lab.ts')!.limit,/noUncheckedIndexedAccess/);
  const other=new Set(nodePracticeExamples(topics).map(i=>i.slug+'#'+i.anchor));
  assert.ok(resolved.every(i=>!other.has(i.slug+'#'+i.anchor)));
  const subset=topics.filter(t=>t.slug==='typescript-types');
  assert.equal(typescriptPracticeExamples(subset).length,11);
  assert.equal(typescriptPracticeExamples([...subset,...subset]).length,0);
  const missing=subset.map(t=>({...t,entries:t.entries.filter(e=>e.anchor!=='ts-predicate-contract-proof')}));
  assert.equal(typescriptPracticeExamples(missing).length,10);
  const renamed=subset.map(t=>({...t,entries:t.entries.map(e=>e.anchor==='ts-predicate-contract-proof'?{...e,codeFilenames:['other.ts']}:e)}));
  assert.equal(typescriptPracticeExamples(renamed).length,10);
  assert.doesNotMatch(renderArchiveExampleDirectory(renamed,true),/data-typescript-practice="typescript-types#ts-predicate-contract-proof"/);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+TYPESCRIPT_PRACTICE_ID+'"'));
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),new RegExp('index\\.html#'+TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID));
});

test('a partial TypeScript bundle includes the exact directory entry, not extra downloads or other runtime claims',()=>{
  const topic=getAllTopics().find(t=>t.slug==='typescript-types')!;
  const archive=buildCourseMaterialsExportFiles('2026-12-28T00:12:00Z',[topic],[],[],[]);
  function content(path:string){
    const file=archive.find(f=>f.path===path);
    assert.ok(file,path);
    return typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  }
  assert.match(content('index.html'),new RegExp('id="'+TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
  assert.match(content('index.html'),new RegExp(TYPESCRIPT_PRACTICE_LINK));
  const html=content('resources/examples.html');
  assert.match(html,new RegExp('index\\.html#'+TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID));
  assert.equal((html.match(/data-typescript-practice=/g)||[]).length,11);
  assert.deepEqual([...html.matchAll(/id="(typescript-practice-purpose-[^"]+)"/g)].map(m=>m[1]),[
    'typescript-practice-purpose-index','typescript-practice-purpose-boundary','typescript-practice-purpose-identity','typescript-practice-purpose-state',
  ]);
  for(const purpose of ['boundary','identity','state']){
    assert.ok(html.includes('href="#typescript-practice-purpose-'+purpose+'"'));
  }
  assert.ok(html.includes('href="#typescript-practice-purpose-index"'));
  for(const item of TYPESCRIPT_PRACTICE_CANDIDATES){
    assert.ok(!archive.some(f=>f.path.endsWith('/'+item.filename)));
    assert.ok(html.includes('lesson.html#'+item.anchor));
  }
});
