import test from 'node:test';
import assert from 'node:assert/strict';
import {ProjectStore,newProject,openStore} from './store';

test('explicitly requested database unavailable in node',async()=>{
  assert.equal((await openStore()).status,'blocked');
});
test('session records are independent and concurrent edits preserve the winner',async()=>{
  const store=new ProjectStore(), p=newProject('مثال','فكرة','static');
  assert.equal((await store.create(p)).status,'ok');
  assert.deepEqual((await store.get(p.id)).value,p);
  const [a,b]=await Promise.all([store.save({...p,title:'جديد'},1),store.save(p,1)]);
  assert.equal(a.status,'ok');
  assert.equal(b.status,'conflict');
  assert.equal((await store.get(p.id)).value.title,'جديد');
  assert.equal((await store.remove(p.id,1)).status,'conflict');
  assert.equal((await store.save({...p,title:''},2)).status,'invalid');
  assert.equal((await store.archive(a.value)).status,'ok');
  assert.equal((await store.readMeta('active')).value,undefined);
  assert.equal((await store.select(p.id)).status,'conflict');
  assert.equal((await store.archive(a.value,false)).status,'ok');
  assert.equal((await store.remove(p.id,2)).status,'ok');
  assert.deepEqual((await store.list()).value,[]);
  assert.equal((await store.writeMeta('notes:1',['a'],undefined)).status,'ok');
  assert.equal((await store.writeMeta('notes:1',['b'],undefined)).status,'conflict');
});
