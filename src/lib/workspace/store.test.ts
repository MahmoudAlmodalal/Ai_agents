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
test('duplicate imports serialize and preserve valid progress',async()=>{
  const store=new ProjectStore();
  for(const count of [0,2,3,15,16]){
    const p=newProject('نسخة','فكرة','static');
    p.launch={idea:'فكرة',hosting:'static',results:Array(count).fill('جرّبت'),note:'ملاحظتي',url:'https://example.org/'};
    const key='legacy:'+count;
    const copy={...p,id:crypto.randomUUID()};
    const [a,b]=await Promise.all([store.create(p,key),store.create(copy,key)]);
    assert.equal(a.status,'ok');
    assert.equal(b.status,'conflict');
    assert.deepEqual((await store.get(p.id)).value.launch,p.launch);
  }
  assert.equal((await store.list()).value.length,5);
});

test('a restored project stays writable even if the local clock is behind',async()=>{
  const store=new ProjectStore();
  const p=newProject('تجربة','مهمة','static');
  p.createdAt=p.updatedAt='2050-01-01T00:00:00.000Z';
  assert.equal(await store.hasSessionRecords(),false);
  await store.create(p);
  assert.equal(await store.hasSessionRecords(),true);
  assert.equal((await store.save(p,1)).value.updatedAt,p.updatedAt);
});
