import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseProject, type ProjectV1} from './schema';

const project = (hosting: 'static'|'server'): ProjectV1 => ({
  schemaVersion:1,id:'p-1',title:'مكتبتي',kind:hosting,revision:1,
  createdAt:'2026-02-01T01:00:00Z',updatedAt:'2026-02-01T01:00:00.000Z',
  launch:{idea:'كتب عربية',hosting,results:[],note:'ملاحظتي',url:''},
  decisions:{goal:'قراءة'},documents:{},tasks:[{id:'a',title:'كتابة',status:'todo',dependsOn:[]}]
});
for (const kind of ['static','server'] as const) test('JSON '+kind,()=>{
  const p=project(kind);
  assert.deepEqual(parseProject(JSON.parse(JSON.stringify(p))),{ok:true,value:p});
  p.launch.results=Array(16).fill('نعم');
  assert.equal(parseProject(p).ok,false);
  p.launch.url='https://example.org/';
  assert.deepEqual(parseProject(p),{ok:true,value:p});
});
test('rejects invalid paths without repairing imports',()=>{
  const p=project('server'), [a]=p.tasks;
  for (const bad of [{schemaVersion:2},{id:''},{title:' '.repeat(10)},{title:'أ'.repeat(101)},
    {createdAt:'2026-02-30T00:00:00Z'},{revision:1.5},{extra:true},{documents:{PRD:{}}},
    {decisions:{private:'x'}},{tasks:[a,a]},{tasks:[{...a,dependsOn:['missing']}]},
    {tasks:[{...a,dependsOn:['b']},{...a,id:'b',dependsOn:['a']}]},
    ...[['نعم',' '],['نعم',null,'لا'],Array(17).fill('نعم')].map(results=>({launch:{...p.launch,results}}))]) {
    const input={...p,...bad}, before=structuredClone(input);
    const result=parseProject(input);
    assert.ok(result.ok===false && result.path && result.reason);
    assert.deepEqual(input,before);
  }
});
