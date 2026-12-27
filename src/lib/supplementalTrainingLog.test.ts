import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {authoredHeadingSections} from './readerPlace';
import {LOCAL_LABS,LOCAL_LAB_LOG,LOCAL_LAB_LOG_FILENAME} from '@/src/data/localLabs';
import {withReaderHeadingTargets} from './readerHeadingTargets';
import {supplementalTrainingLogSections,supplementalTrainingLogId} from './supplementalTrainingLog';

test('each supplemental training form is the existing blank file, linked only from its own bounded example',()=>{
  let count=0;
  for(const topic of getAllTopics()){
    const sections=authoredHeadingSections(topic.htmlContent);
    const lab=LOCAL_LABS.find(l=>l.slug===topic.slug);
    const expected=lab?supplementalTrainingLogSections(topic.htmlContent,sections,lab.anchor):[];
    const html=withReaderHeadingTargets(topic.htmlContent,sections,topic.slug,true);
    assert.deepEqual([...html.matchAll(/data-supplemental-training-log="([^"]+)"/g)].map(m=>m[1]),expected.map(([id])=>id),topic.slug);
    assert.deepEqual([...html.matchAll(/data-supplemental-training-return="([^"]+)"/g)].map(m=>m[1]),expected.map(([id])=>id),topic.slug);
    for(const [id] of expected){
      const start=html.indexOf('id="'+supplementalTrainingLogId(id,'reader')+'"');
      const end=html.indexOf('</aside>',start);
      const guide=html.slice(start,end);
      assert.ok(guide.includes('data:text/plain;charset=utf-8,'+encodeURIComponent(LOCAL_LAB_LOG)+'" download="'+LOCAL_LAB_LOG_FILENAME+'"'));
      assert.ok(html.includes('href="#'+supplementalTrainingLogId(id,'reader')+'"'));
    }
    if(lab)assert.ok(!html.includes('data-supplemental-training-log="'+lab.anchor+'"'));
    count+=expected.length;
  }
  assert.ok(count>50);
});
