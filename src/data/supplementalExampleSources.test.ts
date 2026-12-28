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
    if(file.runtime==='python'){
      const guard = 'if not __debug__:\n    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")\n\n';
      assert.ok(file.source.startsWith(guard));
      const guardAt=topic.htmlContent.indexOf(guard,topic.htmlContent.indexOf('id="'+file.anchor+'"'));
      assert.ok(guardAt>=0&&guardAt<topic.htmlContent.indexOf('<!-- reader-example-return:'+file.anchor+' -->'));
      assert.deepEqual(supplementalExampleSources(topic.slug,topic.htmlContent.slice(0,guardAt)+topic.htmlContent.slice(guardAt+guard.length)),[]);
    }

    assert.match(supplementalExampleSourcePath(file),/\/examples\//);
    assert.doesNotMatch(withReaderHeadingTargets(topic.htmlContent,indexed.filter(([id])=>id!==file.anchor),topic.slug),new RegExp('download="'+file.filename+'"'));
    assert.deepEqual(supplementalExampleSources(topic.slug,topic.htmlContent.replace('<!-- reader-example-return:'+file.anchor+' -->','')),[]);
    assert.deepEqual(supplementalExampleSources('other-topic',topic.htmlContent),[]);
  }
});

test('exact additional source lookup uses only projected real filenames and trusted heading metadata', async () => {
  const {homeCatalogTopicsWithLabs, supplementalExampleDownloadFiles}=await import('@/src/lib/homeCatalogServer');
  const {matchSupplementalExampleFilename}=await import('@/src/utils/searchUtils');
  const {matchLocalLabRecovery}=await import('@/src/lib/topicRecovery');
  const topics=getAllTopics();
  const projected=homeCatalogTopicsWithLabs(topics);
  assert.equal(projected.flatMap(topic=>topic.supplementalExampleDownloadFiles??[]).length,3);
  for(const example of SUPPLEMENTAL_EXAMPLE_SOURCES){
    const topic=topics.find(topic=>topic.slug===example.slug)!;
    const metadata=supplementalExampleDownloadFiles(topic);
    assert.deepEqual(metadata,[{filename:example.filename,anchor:example.anchor}]);
    assert.deepEqual(supplementalExampleDownloadFiles({...topic,htmlContent:topic.htmlContent.replace('<!-- reader-example-return:'+example.anchor+' -->','')}),[]);
    const path=supplementalExampleSourcePath(example);
    for(const query of [example.filename,'«'+example.filename.toUpperCase()+'»،',path]){
      const found=matchSupplementalExampleFilename(query,projected);
      assert.equal(found?.topic.slug,example.slug);
      assert.deepEqual(found?.file,metadata[0]);
      assert.equal(matchLocalLabRecovery(query,projected)?.kind,'supplemental-example-file');
      assert.equal(matchLocalLabRecovery(query,projected)?.href,'/learn/'+example.slug+'#'+example.anchor);
    }
    for(const query of ['./'+example.filename,'/tmp/'+example.filename,'https://example.com/'+example.filename,'../'+path,example.filename+'?download','examples/'+example.filename,example.filename.slice(0,-3)]){
      assert.equal(matchSupplementalExampleFilename(query,projected),null,query);
    }
    const candidate=projected.find(topic=>topic.slug===example.slug)!;
    assert.equal(matchSupplementalExampleFilename(example.filename,[candidate,candidate]),null);
  }
});
