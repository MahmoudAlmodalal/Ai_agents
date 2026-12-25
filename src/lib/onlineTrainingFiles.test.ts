import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { onlineTrainingFiles } from './onlineTrainingFiles';

test('online filename directory projects all seven actual training resource groups with unique archive paths',()=>{
  const entries=onlineTrainingFiles(getAllTopics());
  assert.equal(entries.length,77);
  assert.equal(new Set(entries.map(entry=>entry.path)).size,77);
  assert.deepEqual(['core-files','core-packs','diagram-files','production-files','production-worksheets','training-log','next-action-card'].map(kind=>entries.filter(entry=>entry.kind===kind).length),[53,3,5,7,7,1,1]);
  assert.ok(entries.every(entry=>entry.href.startsWith('/')&&entry.href.includes('#')&&!entry.href.startsWith('//')));
  const pack=entries.find(entry=>entry.filename==='next-layout-lab-sources.zip');
  assert.equal(pack?.path,'course/topics/nextjs-app-router/build-sources/README.md');
  assert.equal(pack?.href,'/learn/nextjs-app-router#next-navigation-state-example');
  const quantity=entries.find(entry=>entry.filename==='quantity_lab.py');
  assert.equal(quantity?.path,'course/topics/python-backend-foundation/labs/quantity_lab.py');
  assert.equal(quantity?.href,'/learn/python-backend-foundation#python-type-hints-lab');
  const partial=onlineTrainingFiles(getAllTopics().filter(topic=>topic.slug!=='python-backend-foundation'));
  assert.equal(partial.some(entry=>entry.filename==='quantity_lab.py'),false);
});
