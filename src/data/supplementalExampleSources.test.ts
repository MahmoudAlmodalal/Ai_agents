import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from '@/src/lib/topicRegistry';
import {authoredHeadingSections} from '@/src/lib/readerPlace';
import {withReaderHeadingTargets} from '@/src/lib/readerHeadingTargets';
import {SUPPLEMENTAL_EXAMPLE_SOURCES,supplementalExampleSources,supplementalExampleSourcePath,supplementalExampleLinkId} from './supplementalExampleSources';

test('only the three reviewed additional examples expose their exact native source, separate from core lab inventory',()=>{
  const topics=getAllTopics();
  const files=topics.flatMap(topic=>supplementalExampleSources(topic.slug,topic.htmlContent));
  assert.deepEqual(files.map(file=>file.filename),SUPPLEMENTAL_EXAMPLE_SOURCES.map(file=>file.filename));
  for(const file of files){
    const topic=topics.find(t=>t.slug===file.slug)!;
    const indexed=authoredHeadingSections(topic.htmlContent);
    const html=withReaderHeadingTargets(topic.htmlContent,indexed,topic.slug);
    assert.equal(html.split('id="'+supplementalExampleLinkId(file.filename)+'"').length,2);
    assert.ok(html.includes('href="'+file.dataUrl+'" download="'+file.filename+'"'));
    assert.equal(decodeURIComponent(file.dataUrl.split(',')[1]),file.source);
    assert.match(supplementalExampleSourcePath(file),/\/examples\//);
    assert.doesNotMatch(withReaderHeadingTargets(topic.htmlContent,indexed.filter(([id])=>id!==file.anchor),topic.slug),new RegExp('download="'+file.filename+'"'));
    assert.deepEqual(supplementalExampleSources(topic.slug,topic.htmlContent.replace('<!-- reader-example-return:'+file.anchor+' -->','')),[]);
    assert.deepEqual(supplementalExampleSources('other-topic',topic.htmlContent),[]);
  }
});
