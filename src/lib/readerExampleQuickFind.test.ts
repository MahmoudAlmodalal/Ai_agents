import assert from 'node:assert/strict';
import test from 'node:test';
import {matchReaderExamples} from './readerExampleQuickFind';

const entries=[
  {id:'cleanup',label:'مُختبر تنظيف الاشتراك',codeNames:['listener_cleanup_lab.mjs']},
  {id:'state',label:'مراجعة الحالة المتداخلة',codeNames:['nested_state_lab.mjs']},
  {id:'practice',label:'جرّب أثر النسخ السطحي',codeNames:[]},
];
const ids=(query:string)=>matchReaderExamples(query,entries).map(item=>item.id);
test('local example lookup matches labels and real header names without inferring paths or downloads',()=>{
  assert.deepEqual(ids('تنظيف الاشتراك'),['cleanup']);
  assert.deepEqual(ids('مختبر'),['cleanup']);
  assert.deepEqual(ids(' LISTENER_CLEANUP_LAB.MJS '),['cleanup']);
  assert.deepEqual(ids('listener_cleanup'),['cleanup']);
  assert.deepEqual(ids('listener_cleanup_lab.m'),['cleanup']);
  assert.deepEqual(ids('جرّب'),['practice']);
  assert.deepEqual(ids('listener_cleanup_lab.py'),[]);
  assert.deepEqual(ids('/elsewhere/listener_cleanup_lab.mjs'),[]);
  assert.deepEqual(ids('https://example.test/listener_cleanup_lab.mjs'),[]);
  assert.deepEqual(ids('arbitrary code body'),[]);
  assert.deepEqual(ids('   '),[]);
  assert.equal(entries.length,3);
});
