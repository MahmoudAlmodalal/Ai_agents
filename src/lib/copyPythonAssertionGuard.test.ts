import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {decodeAuthoredCode} from '../data/authoredLabFileSource';
import {pythonDataPracticeExamples} from './pythonDataPracticeExamples';
import {sqlitePracticeExamples} from './sqlitePracticeExamples';
import {frameworkPracticeExamples} from './frameworkPracticeExamples';
import {cachePracticeExamples} from './cachePracticeExamples';

test('every curated copy-only Python verification fixture guards assertions, except the explicit optimization observer',()=>{
  const topics=getAllTopics();
  const directory=exampleDirectory(topics);
  const entries=[...pythonDataPracticeExamples(directory),...sqlitePracticeExamples(directory),
    ...frameworkPracticeExamples(directory),...cachePracticeExamples(directory)];
  assert.equal(entries.length,70);
  assert.equal(new Set(entries.map(r=>r.slug+'#'+r.anchor)).size,entries.length);
  let guarded=0,observers=0;
  for(const item of entries){
    const topic=topics.find(t=>t.slug===item.slug)!;
    const id='id="'+item.anchor+'"',slot='<!-- reader-example-return:'+item.anchor+' -->';
    assert.equal(topic.htmlContent.split(id).length,2,item.filename);
    assert.equal(topic.htmlContent.split(slot).length,2,item.filename);
    const start=topic.htmlContent.indexOf(id),end=topic.htmlContent.indexOf(slot);
    assert.ok(end>start,item.filename);
    const section=topic.htmlContent.slice(start,end);
    const blocks=[...section.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/g)];
    assert.equal(blocks.length,1,item.filename);
    const source=decodeAuthoredCode(blocks[0][1]);
    assert.ok(source,item.filename);
    if(item.filename==='assert_optimization_lab.py'){
      observers++;
      assert.doesNotMatch(source,/^if not __debug__:/);
      assert.match(source,/if json\.dumps\(actual, sort_keys=True\) != json\.dumps\(expected, sort_keys=True\):\n        raise RuntimeError/);
      assert.match(source,/"-I", "-B", \*flags, "-c", CHILD/);
      assert.match(section,/استثناء تعليمي مقصود/);
      continue;
    }
    guarded++;
    assert.match(source,/^(?:#[^\n]*\n|\n)*if not __debug__:\n    raise SystemExit\("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun\."\)\n/,item.filename);
    assert.ok(source.indexOf('if not __debug__:')<source.search(/^\s*assert\b/m),item.filename);
    assert.match(section,/«لم يُنفّذ»، لا نجاحًا/,item.filename);
  }
  assert.equal(guarded,69);
  assert.equal(observers,1);
});
