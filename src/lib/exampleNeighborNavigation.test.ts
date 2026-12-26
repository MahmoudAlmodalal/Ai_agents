import test from 'node:test';
import assert from 'node:assert/strict';
import {getAllTopics} from './topicRegistry';
import {authoredHeadingSections} from './readerPlace';
import {navigableExampleSections,exampleNeighborNavigation} from './exampleNeighborNavigation';
import {withReaderHeadingTargets} from './readerHeadingTargets';

test('example navigation is ordered by actual authored headings and only unique opted-in return slots',()=>{
  const html='<h4 id="one">First &amp; &lt;value&gt;</h4><!-- reader-example-return:one -->'
    +'<h4 id="skip">Unmarked</h4>'
    +'<h4 id="duplicate">Duplicate marker</h4><!-- reader-example-return:duplicate --><!-- reader-example-return:duplicate -->'
    +'<h4 id="two">Second</h4><!-- reader-example-return:two -->'
    +'<h4 id="repeat">Repeated id</h4><h4 id="repeat">Repeated again</h4><!-- reader-example-return:repeat -->';
  const sections=authoredHeadingSections(html);
  assert.deepEqual(navigableExampleSections(html,[...sections].reverse()),[['one','First & <value>'],['two','Second']]);
  for(const mode of ['reader','archive'] as const){
    const result=exampleNeighborNavigation(html,sections,mode);
    assert.deepEqual([...result.keys()],['one','two']);
    assert.match(result.get('one')!,/data-example-direction="next" href="#two"/);
    assert.doesNotMatch(result.get('one')!,/data-example-direction="prev"/);
    assert.match(result.get('two')!,/data-example-direction="prev" href="#one"/);
    assert.match(result.get('two')!,/First &amp; &lt;value&gt;/);
    assert.doesNotMatch(result.get('two')!,/data-example-direction="next"/);
    assert.equal(exampleNeighborNavigation(html,sections.filter(([id])=>id!=='two'),mode).size,0);
    assert.equal(exampleNeighborNavigation(html.replace('<!-- reader-example-return:two -->',''),sections,mode).size,0);
  }
});

test('each emitted reader neighbor points to real adjacent opt-in heading in the catalog, and no singleton gets controls',()=>{
  for(const topic of getAllTopics()){
    const sections=authoredHeadingSections(topic.htmlContent);
    const expected=navigableExampleSections(topic.htmlContent,sections);
    const rendered=withReaderHeadingTargets(topic.htmlContent,sections,topic.slug,true);
    const navs=[...rendered.matchAll(/<nav\b[^>]*data-example-neighbors="([^"]+)"[^>]*>([\s\S]*?)<\/nav>/g)];
    assert.deepEqual(navs.map(match=>match[1]),expected.length>1?expected.map(([id])=>id):[],topic.slug);
    for(const [position,match] of navs.entries()){
      const actual=[...match[2].matchAll(/data-example-direction="(prev|next)" href="#([^"]+)"/g)].map(m=>[m[1],m[2]]);
      const adjacent=[...(expected[position-1]?[['prev',expected[position-1][0]]]:[]),...(expected[position+1]?[['next',expected[position+1][0]]]:[])];
      assert.deepEqual(actual,adjacent,topic.slug+':'+match[1]);
    }
  }
});
