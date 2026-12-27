import test from 'node:test';
import assert from 'node:assert/strict';
import {backup,shareArchive} from './transfer';
import {newProject} from './store';
import {generatePRD,generateSRS} from './documents';
import {parseProject} from './schema';

test('only selected Markdown enters a shared ZIP, private backup retains the whole project',()=>{
  const p=newProject('واجبات','أرتب دروسي','static');
  p.launch.note='PRIVATE';
  p.launch.url='https://example.org/admin';
  p.tasks=[{id:'b',title:'تجربة',status:'todo',dependsOn:[]},{id:'a',title:'آخر',status:'todo',dependsOn:['b']}];
  p.documents.PRD={sourceRevision:1,generated:generatePRD(p),edited:'محتوى عربي'};
  p.documents.SRS={sourceRevision:1,generated:generateSRS(p),edited:'PRIVATE'};
  assert.deepEqual(parseProject(JSON.parse(backup(p)).project),{ok:true,value:p});
  assert.throws(()=>shareArchive(p,[]));
  const zip=shareArchive(p,['PRD']);
  const bytes=Buffer.from(zip);
  const files={};
  let i=0;
  while(bytes.readUInt32LE(i)===0x04034b50){
    const start=i+30,end=start+bytes.readUInt16LE(i+26);
    const body=end+bytes.readUInt16LE(i+28);
    i=body+bytes.readUInt32LE(i+18);
    files[bytes.toString('utf8',start,end)]=bytes.toString('utf8',body,i);
  }
  assert.deepEqual(files,{'PRD.md':'محتوى عربي','manifest.json':'{"version":1,"files":["PRD.md"]}'});
  assert.doesNotMatch(bytes.toString(),/PRIVATE|admin/);
});

import {maxBytes,readBackup} from './transfer';
test('reject malformed backups before persistence, including unknown fields, formats and versions',async()=>{
  const p=newProject('أ','ب','server');
  const valid=backup(p);
  assert.deepEqual(await readBackup(new Blob([valid])),p);
  for(const invalid of ['',new Uint8Array(maxBytes+1),'PK','ملخص','{}',
    valid.replace('"schemaVersion":1','"schemaVersion":2'),
    valid.replace('"project":','"other":1,"project":'),
    valid.replace('"documents":{}','"documents":{"evil":1}')]){
    await assert.rejects(()=>readBackup(new Blob([invalid])));
  }
});

test('a large conflict draft is not offered as a restorable backup',()=>{
  const p=newProject('وثيقة','فكرة','static');
  p.documents.PRD={sourceRevision:1,generated:'',edited:'أ'.repeat(maxBytes/2)};
  assert.throws(()=>backup(p),/حد الاستعادة/);
});
