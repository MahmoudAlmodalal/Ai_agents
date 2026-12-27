import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {LOCAL_LAB_LOG} from '@/src/data/localLabs';
import {LOCAL_LAB_LOG_RESOURCE} from '@/src/data/sharedTrainingResources';
import {EXAMPLE_DIRECTORY_LOG_ID} from './exampleDirectory';

test('example directory links the single shared blank worksheet even in a partial materials bundle',()=>{
  const topic=getAllTopics().find(item=>item.slug==='backend-architecture-api-contracts')!;
  for(const topics of [[topic],[]]){
    const files=buildCourseMaterialsExportFiles('2026-12-27T00:00:00Z',topics,[],[],[]);
    const log=files.filter(file=>file.path===LOCAL_LAB_LOG_RESOURCE.path);
    assert.equal(log.length,1);
    assert.equal(log[0].contents,LOCAL_LAB_LOG);
    const index=files.find(file=>file.path==='resources/examples.html');
    assert.ok(index);
    const html=typeof index.contents==='string'?index.contents:new TextDecoder().decode(index.contents);
    assert.equal(html.split('id="'+EXAMPLE_DIRECTORY_LOG_ID+'"').length,2);
    assert.match(html,/href="\.\/local-labs\/local-lab-evidence\.md"/);
    assert.match(html,/خارج ملفات الحزمة؛ هذا القالب الأصلي فارغ/);
    if(topics.length)assert.ok(html.includes('href="#'+EXAMPLE_DIRECTORY_LOG_ID+'"'));
    else assert.doesNotMatch(html,/data-node-practice=/);
  }
});
