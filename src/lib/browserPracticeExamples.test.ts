import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {BROWSER_PRACTICE_ID,BROWSER_PRACTICE_LINK,browserPracticeExamples,BROWSER_PRACTICE_CANDIDATES} from './browserPracticeExamples';

test('browser practice shortcuts require the actual unique included heading and exact copy-only filename',()=>{
  const topics=exampleDirectory(getAllTopics());
  const practices=browserPracticeExamples(topics);
  assert.equal(practices.length,16);
  assert.deepEqual(practices.map(item=>[item.entry.slug,item.entry.anchor,item.entry.codeFilenames[0]]),BROWSER_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  const subset=topics.filter(topic=>topic.slug==='stitch-reference-screen');
  assert.equal(browserPracticeExamples(subset).length,1);
  const html=renderArchiveExampleDirectory(subset,true);
  assert.match(html,new RegExp('id="'+BROWSER_PRACTICE_ID+'"'));
  assert.match(html,/data-browser-practice="stitch-reference-screen#reference-image-fit-proof"/);
  assert.match(html,/index\.html#archive-browser-practice-entry/);
  assert.doesNotMatch(html,/data-browser-practice="ux-blueprint#/);
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),/index\.html#archive-browser-practice-entry/);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+BROWSER_PRACTICE_ID+'"'));
  const mismatched=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='reference-image-fit-proof'?{...entry,codeFilenames:['different.html']}:entry)}));
  assert.equal(browserPracticeExamples(mismatched).length,0);
  assert.equal(browserPracticeExamples([...subset,...subset]).length,0);
});

test('a materials archive with one copy-only browser example has a real return even without a native lab group',()=>{
  const topic=getAllTopics().find(item=>item.slug==='stitch-reference-screen')!;
  const archive=buildCourseMaterialsExportFiles('2026-12-26T00:00:00Z',[topic],[],[],[]);
  const content=(path:string)=>{
    const file=archive.find(file=>file.path===path);
    assert.ok(file,path);
    return typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  };
  const index=content('index.html');
  assert.match(index,/id="archive-browser-practice-entry"/);
  assert.match(index,new RegExp(BROWSER_PRACTICE_LINK));
  assert.doesNotMatch(index,/id="archive-lab-runtime-browser"/);
  assert.match(content('resources/examples.html'),/href="..\/index\.html#archive-browser-practice-entry"/);
  assert.ok(!archive.some(file=>file.path.endsWith('/labs/reference_image_fit_lab.html')));
});
