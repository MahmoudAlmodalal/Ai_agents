import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {decodeAuthoredCode,guardedPythonBody} from '../data/authoredLabFileSource';

test('all indexed named Python verification sources preserve checks under optimization by guarding or explicit comparison',()=>{
  const topics=getAllTopics();
  const entries=exampleDirectory(topics).flatMap(topic=>topic.entries)
    .filter(entry=>entry.codeFilenames.some(name=>name.endsWith('.py')));
  assert.equal(entries.length,172);
  const explicit:string[]=[];
  let guarded=0;
  for(const entry of entries){
    assert.equal(entry.codeFilenames.length,1,entry.anchor);
    const filename=entry.codeFilenames[0],html=topics.find(t=>t.slug===entry.slug)!.htmlContent;
    const id='id="'+entry.anchor+'"',slot='<!-- reader-example-return:'+entry.anchor+' -->';
    assert.equal(html.split(id).length,2,filename);assert.equal(html.split(slot).length,2,filename);
    const start=html.indexOf(id),end=html.indexOf(slot);assert.ok(end>start,filename);
    const section=html.slice(start,end);
    // One mixed Mermaid+Python section has two code blocks. Bind the Python
    // file to its own header, never assume the first block is its source.
    const headers=[...section.matchAll(/<div\b[^>]*\sclass=["']code-header["'][^>]*>\s*<span\b[^>]*\sclass=["']code-lang["'][^>]*>([\s\S]*?)<\/span\s*>/gi)]
      .filter(match=>match[1].includes(filename));
    assert.equal(headers.length,1,filename);
    const remaining=section.slice(headers[0].index!+headers[0][0].length);
    const block=/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/g.exec(remaining);
    assert.ok(block,filename);
    const source=decodeAuthoredCode(block[1]);assert.ok(source,filename);
    if(filename==='assert_optimization_lab.py'){
      assert.ok(!guardedPythonBody(source));assert.match(source,/if json\.dumps\(actual, sort_keys=True\) != json\.dumps\(expected, sort_keys=True\):/);
      explicit.push(filename);
    }else if(filename==='calendar_contract.py'){
      assert.ok(!guardedPythonBody(source));assert.doesNotMatch(source,/^\s*assert\b/m);
      assert.match(source,/raise AssertionError\("positive calendar cases mismatch"\)/);
      assert.match(source,/raise AssertionError\(label\)/);explicit.push(filename);
    }else{
      assert.ok(guardedPythonBody(source),filename+' must stop before fixture work');
      guarded++;
    }
  }
  assert.equal(guarded,170);
  assert.deepEqual(explicit.sort(),['assert_optimization_lab.py','calendar_contract.py']);
});
